const crypto = require("crypto");
const env = require("../config/env");
const AppError = require("../errors/AppError");
const authRepository = require("../repositories/authRepository");
const { hashPassword, verifyPassword, hashToken } = require("../utils/hash");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/token");

const LOGIN_FAILED_MESSAGE = "Invalid email or password";

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const assertSecurityConfig = () => {
  if (!env.auth.jwtPrivateKey || !env.auth.jwtPublicKey) {
    throw new AppError("JWT keys are not configured", 500);
  }
  if (!env.auth.refreshTokenPepper) {
    throw new AppError("REFRESH_TOKEN_PEPPER is not configured", 500);
  }
};

const getRefreshExpiryDate = () => {
  return new Date(Date.now() + env.auth.refreshTokenMaxAgeMs);
};

const createSessionWithTokens = async ({ user, userAgent, ipAddress }) => {
  const sessionId = crypto.randomUUID();
  const refreshToken = signRefreshToken({
    userId: user.id,
    role: user.role,
    sessionId,
  });
  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
    sessionId,
  });

  await authRepository.createSession({
    id: sessionId,
    userId: user.id,
    refreshToken: hashToken(refreshToken),
    expiresAt: getRefreshExpiryDate(),
    userAgent: userAgent || null,
    ipAddress: ipAddress || null,
  });

  return { accessToken, refreshToken };
};

const register = async ({ name, email, password, userAgent, ipAddress }) => {
  assertSecurityConfig();
  const existing = await authRepository.findUserIdByEmail(email);
  if (existing) {
    throw new AppError("Email is already registered", 409);
  }

  const user = await authRepository.createUser({
    name,
    email,
    password: await hashPassword(password),
  });

  const tokens = await createSessionWithTokens({ user, userAgent, ipAddress });
  return {
    user: sanitizeUser(user),
    ...tokens,
  };
};

const failLoginAttempt = async (user) => {
  const nextFailedAttempts = user.failedLoginAttempts + 1;
  const shouldLock = nextFailedAttempts >= env.auth.maxLoginAttempts;
  const lockUntil = shouldLock
    ? new Date(Date.now() + env.auth.lockMinutes * 60 * 1000)
    : null;

  await authRepository.updateUserLoginState({
    userId: user.id,
    failedLoginAttempts: shouldLock ? 0 : nextFailedAttempts,
    lockUntil,
  });
};

const assertUserNotLocked = (user) => {
  if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
    throw new AppError(
      `Account is locked. Try again after ${user.lockUntil.toISOString()}`,
      423
    );
  }
};

const login = async ({ email, password, userAgent, ipAddress }) => {
  assertSecurityConfig();
  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    throw new AppError(LOGIN_FAILED_MESSAGE, 401);
  }

  assertUserNotLocked(user);

  const isValidPassword = await verifyPassword(user.password, password);
  if (!isValidPassword) {
    await failLoginAttempt(user);
    throw new AppError(LOGIN_FAILED_MESSAGE, 401);
  }

  await authRepository.updateUserLoginState({
    userId: user.id,
    failedLoginAttempts: 0,
    lockUntil: null,
  });

  const tokens = await createSessionWithTokens({ user, userAgent, ipAddress });
  return {
    user: sanitizeUser(user),
    ...tokens,
  };
};

const invalidateAllUserSessions = async (userId) => {
  await authRepository.deleteAllSessionsByUserId(userId);
};

const refresh = async ({ refreshToken, userAgent, ipAddress }) => {
  assertSecurityConfig();

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_error) {
    throw new AppError("Invalid refresh token", 401);
  }

  if (!payload?.sub || !payload?.sid || payload.type !== "refresh") {
    throw new AppError("Invalid refresh token payload", 401);
  }

  const userId = payload.sub;
  const sessionId = payload.sid;
  const incomingRefreshTokenHash = hashToken(refreshToken);

  const session = await authRepository.findSessionWithUserById(sessionId);

  if (!session) {
    await invalidateAllUserSessions(userId);
    throw new AppError("Refresh token reuse detected. Sessions invalidated.", 401);
  }

  if (session.userId !== userId || session.refreshToken !== incomingRefreshTokenHash) {
    // Token mismatch for a valid session id indicates possible replay/reuse.
    await invalidateAllUserSessions(userId);
    throw new AppError("Refresh token reuse detected. Sessions invalidated.", 401);
  }

  if (session.expiresAt.getTime() <= Date.now()) {
    await authRepository.deleteSessionById(session.id);
    throw new AppError("Refresh token expired", 401);
  }

  const newSessionId = crypto.randomUUID();
  const newRefreshToken = signRefreshToken({
    userId,
    role: session.user.role,
    sessionId: newSessionId,
  });
  const newAccessToken = signAccessToken({
    userId,
    role: session.user.role,
    sessionId: newSessionId,
  });

  // Rotation: old refresh token session is removed and replaced atomically.
  await authRepository.replaceSession({
    oldSessionId: session.id,
    newSessionId,
    userId,
    refreshToken: hashToken(newRefreshToken),
    expiresAt: getRefreshExpiryDate(),
    userAgent: userAgent || session.userAgent || null,
    ipAddress: ipAddress || session.ipAddress || null,
  });

  return {
    user: sanitizeUser(session.user),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

const logout = async ({ refreshToken }) => {
  if (!refreshToken) return;

  try {
    const payload = verifyRefreshToken(refreshToken);
    if (!payload?.sid || !payload?.sub) return;

    const session = await authRepository.findSessionForLogoutById(payload.sid);
    if (!session) return;

    if (session.userId !== payload.sub) {
      await invalidateAllUserSessions(payload.sub);
      return;
    }

    if (session.refreshToken !== hashToken(refreshToken)) {
      await invalidateAllUserSessions(payload.sub);
      return;
    }

    await authRepository.deleteSessionById(session.id);
  } catch (_error) {
    return;
  }
};

const getCurrentUser = async (userId) => {
  const user = await authRepository.findUserById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return sanitizeUser(user);
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getCurrentUser,
};

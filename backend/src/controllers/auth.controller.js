const AppError = require("../errors/AppError");
const authService = require("../services/auth.service");
const {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  accessCookieOptions,
  refreshCookieOptions,
} = require("../utils/token");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validatePassword = (password) => {
  if (typeof password !== "string" || password.length < 8) {
    throw new AppError("Password must be at least 8 characters long", 400);
  }
};

const getRequestMetadata = (req) => ({
  userAgent: req.get("user-agent") || null,
  ipAddress: req.ip || req.socket?.remoteAddress || null,
});

const setAuthCookies = (res, { accessToken, refreshToken }) => {
  // Keep refresh token in secure httpOnly cookie. Access token is returned to client for header auth.
  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, refreshCookieOptions);
};

const clearAuthCookies = (res) => {
  res.clearCookie(ACCESS_TOKEN_COOKIE, { ...accessCookieOptions, maxAge: undefined });
  res.clearCookie(REFRESH_TOKEN_COOKIE, { ...refreshCookieOptions, maxAge: undefined });
};

const signup = async (req, res) => {
  // Ignore any role coming from clients; backend decides role policy.
  const { name, email, password } = req.body || {};
  if (!name || typeof name !== "string" || !name.trim()) {
    throw new AppError("Name is required", 400);
  }
  if (!email || typeof email !== "string" || !emailRegex.test(email.trim().toLowerCase())) {
    throw new AppError("A valid email is required", 400);
  }
  validatePassword(password);

  const result = await authService.register({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    ...getRequestMetadata(req),
  });

  setAuthCookies(res, result);
  res.status(201).json({ data: { user: result.user, accessToken: result.accessToken } });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || typeof email !== "string" || !emailRegex.test(email.trim().toLowerCase())) {
    throw new AppError("A valid email is required", 400);
  }
  validatePassword(password);

  const result = await authService.login({
    email: email.trim().toLowerCase(),
    password,
    ...getRequestMetadata(req),
  });

  setAuthCookies(res, result);
  res.status(200).json({ data: { user: result.user, accessToken: result.accessToken } });
};

const refresh = async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
  if (!refreshToken) {
    throw new AppError("Refresh token is required", 401);
  }

  const result = await authService.refresh({
    refreshToken,
    ...getRequestMetadata(req),
  });
  setAuthCookies(res, result);
  res.status(200).json({ data: { user: result.user, accessToken: result.accessToken } });
};

const logout = async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
  await authService.logout({ refreshToken });
  clearAuthCookies(res);
  res.status(204).send();
};

const me = async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  res.status(200).json({ data: user });
};

module.exports = {
  signup,
  login,
  refresh,
  logout,
  me,
};

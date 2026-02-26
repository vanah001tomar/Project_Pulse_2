const jwt = require("jsonwebtoken");
const env = require("../config/env");

const ACCESS_TOKEN_COOKIE = "accessToken";
const REFRESH_TOKEN_COOKIE = "refreshToken";

const normalizeKey = (value) => {
  if (!value || typeof value !== "string") return null;
  return value.replace(/\\n/g, "\n");
};

const privateKey = normalizeKey(env.auth.jwtPrivateKey);
const publicKey = normalizeKey(env.auth.jwtPublicKey);

const accessCookieOptions = {
  httpOnly: true,
  // Cookies are intentionally not readable by JS to reduce XSS token theft risk.
  secure: true,
  sameSite: "strict",
  maxAge: env.auth.accessTokenMaxAgeMs,
  path: "/",
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  maxAge: env.auth.refreshTokenMaxAgeMs,
  path: "/",
};

const signAccessToken = ({ userId, role, sessionId }) => {
  return jwt.sign({ sub: userId, userId, role, sid: sessionId, type: "access" }, privateKey, {
    algorithm: "RS256",
    expiresIn: env.auth.accessTokenExpiresIn,
    issuer: env.auth.jwtIssuer,
    audience: env.auth.jwtAudience,
  });
};

const signRefreshToken = ({ userId, role, sessionId }) => {
  return jwt.sign({ sub: userId, userId, role, sid: sessionId, type: "refresh" }, privateKey, {
    algorithm: "RS256",
    expiresIn: env.auth.refreshTokenExpiresIn,
    issuer: env.auth.jwtIssuer,
    audience: env.auth.jwtAudience,
  });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, publicKey, {
    algorithms: ["RS256"],
    issuer: env.auth.jwtIssuer,
    audience: env.auth.jwtAudience,
  });
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, publicKey, {
    algorithms: ["RS256"],
    issuer: env.auth.jwtIssuer,
    audience: env.auth.jwtAudience,
  });
};

module.exports = {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  accessCookieOptions,
  refreshCookieOptions,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};

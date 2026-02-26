const AppError = require("../errors/AppError");
const { ACCESS_TOKEN_COOKIE, verifyAccessToken } = require("../utils/token");

const extractBearerToken = (authorizationHeader) => {
  if (!authorizationHeader || typeof authorizationHeader !== "string") return null;
  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
};

const authenticate = (req, res, next) => {
  try {
    const token =
      req.cookies?.[ACCESS_TOKEN_COOKIE] || extractBearerToken(req.get("authorization"));
    if (!token) {
      throw new AppError("Unauthorized", 401);
    }

    const payload = verifyAccessToken(token);
    if (!payload?.sub || payload.type !== "access") {
      throw new AppError("Invalid access token", 401);
    }

    req.user = {
      id: payload.userId || payload.sub,
      role: payload.role,
      sessionId: payload.sid,
    };
    next();
  } catch (_error) {
    next(new AppError("Unauthorized", 401));
  }
};

module.exports = authenticate;

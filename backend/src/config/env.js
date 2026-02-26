const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const env = {
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  pg: {
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT) || 5432,
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "postgres",
    database: process.env.PGDATABASE || "project_pulse",
    sslmode: process.env.PGSSLMODE || null,
    sslRejectUnauthorized: process.env.PGSSLREJECTUNAUTHORIZED
      ? process.env.PGSSLREJECTUNAUTHORIZED === "true"
      : false,
  },
  auth: {
    accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "30d",
    accessTokenMaxAgeMs: Number(process.env.ACCESS_TOKEN_MAX_AGE_MS) || 15 * 60 * 1000,
    refreshTokenMaxAgeMs:
      Number(process.env.REFRESH_TOKEN_MAX_AGE_MS) || 30 * 24 * 60 * 60 * 1000,
    jwtIssuer: process.env.JWT_ISSUER || "project-pulse-api",
    jwtAudience: process.env.JWT_AUDIENCE || "project-pulse-client",
    jwtPrivateKey: process.env.JWT_PRIVATE_KEY || "",
    jwtPublicKey: process.env.JWT_PUBLIC_KEY || "",
    refreshTokenPepper: process.env.REFRESH_TOKEN_PEPPER || "",
    maxLoginAttempts: Number(process.env.MAX_LOGIN_ATTEMPTS) || 5,
    lockMinutes: Number(process.env.LOGIN_LOCK_MINUTES) || 15,
  },
};

module.exports = env;

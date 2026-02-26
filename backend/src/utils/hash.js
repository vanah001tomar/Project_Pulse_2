const crypto = require("crypto");
const argon2 = require("argon2");
const env = require("../config/env");

const hashPassword = async (plainPassword) => {
  return argon2.hash(plainPassword, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 3,
    parallelism: 1,
  });
};

const verifyPassword = async (hashedPassword, plainPassword) => {
  return argon2.verify(hashedPassword, plainPassword, { type: argon2.argon2id });
};

const hashToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(`${token}.${env.auth.refreshTokenPepper}`)
    .digest("hex");
};

module.exports = {
  hashPassword,
  verifyPassword,
  hashToken,
};

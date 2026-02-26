const prisma = require("../db/prisma");

const findUserIdByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
};

const createUser = async ({ name, email, password }) => {
  return prisma.user.create({
    data: {
      name,
      email,
      password,
      // Role is intentionally omitted so Prisma default(USER) is always used.
    },
  });
};

const findUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
  });
};

const updateUserLoginState = async ({ userId, failedLoginAttempts, lockUntil }) => {
  return prisma.user.update({
    where: { id: userId },
    data: {
      failedLoginAttempts,
      lockUntil,
    },
  });
};

const createSession = async ({ id, userId, refreshToken, expiresAt, userAgent, ipAddress }) => {
  return prisma.session.create({
    data: {
      id,
      userId,
      refreshToken,
      expiresAt,
      userAgent,
      ipAddress,
    },
  });
};

const findSessionWithUserById = async (sessionId) => {
  return prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });
};

const deleteSessionById = async (sessionId) => {
  return prisma.session.delete({
    where: { id: sessionId },
  });
};

const replaceSession = async ({
  oldSessionId,
  newSessionId,
  userId,
  refreshToken,
  expiresAt,
  userAgent,
  ipAddress,
}) => {
  return prisma.$transaction([
    prisma.session.delete({ where: { id: oldSessionId } }),
    prisma.session.create({
      data: {
        id: newSessionId,
        userId,
        refreshToken,
        expiresAt,
        userAgent,
        ipAddress,
      },
    }),
  ]);
};

const deleteAllSessionsByUserId = async (userId) => {
  return prisma.session.deleteMany({
    where: { userId },
  });
};

const findSessionForLogoutById = async (sessionId) => {
  return prisma.session.findUnique({
    where: { id: sessionId },
    select: { id: true, userId: true, refreshToken: true },
  });
};

const findUserById = async (userId) => {
  return prisma.user.findUnique({
    where: { id: userId },
  });
};

module.exports = {
  findUserIdByEmail,
  createUser,
  findUserByEmail,
  updateUserLoginState,
  createSession,
  findSessionWithUserById,
  deleteSessionById,
  replaceSession,
  deleteAllSessionsByUserId,
  findSessionForLogoutById,
  findUserById,
};

const prisma = require("../db/prisma");

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

const listUsers = async () => {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: safeUserSelect,
  });
};

const findUserById = async (userId) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: safeUserSelect,
  });
};

const updateUserRoleById = async ({ userId, role }) => {
  return prisma.user.update({
    where: { id: userId },
    data: { role },
    select: safeUserSelect,
  });
};

module.exports = {
  listUsers,
  findUserById,
  updateUserRoleById,
};

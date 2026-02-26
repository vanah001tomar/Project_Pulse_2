const AppError = require("../errors/AppError");
const userRepository = require("../repositories/userRepository");

const listUsers = async () => {
  return userRepository.listUsers();
};

const updateUserRole = async ({ userId, role }) => {
  const existingUser = await userRepository.findUserById(userId);
  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  return userRepository.updateUserRoleById({ userId, role });
};

module.exports = {
  listUsers,
  updateUserRole,
};

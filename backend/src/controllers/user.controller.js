const AppError = require("../errors/AppError");
const userService = require("../services/user.service");
const { isValidRole } = require("../constants/roles");

const listUsers = async (req, res) => {
  const users = await userService.listUsers();
  res.status(200).json({ data: users });
};

const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body || {};

  if (!role || typeof role !== "string" || !isValidRole(role)) {
    throw new AppError("Role must be either ADMIN or USER", 400);
  }

  const user = await userService.updateUserRole({ userId: id, role });
  res.status(200).json({ data: user });
};

module.exports = {
  listUsers,
  updateUserRole,
};

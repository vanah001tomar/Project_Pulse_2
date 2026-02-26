const ROLES = Object.freeze({
  ADMIN: "ADMIN",
  USER: "USER",
});

const isValidRole = (role) => Object.values(ROLES).includes(role);

module.exports = {
  ROLES,
  isValidRole,
};

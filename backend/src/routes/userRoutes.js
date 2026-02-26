const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const userController = require("../controllers/user.controller");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize.middleware");
const { ROLES } = require("../constants/roles");

const router = express.Router();

// Manage users - ADMIN only.
router.get("/", authenticate, authorize(ROLES.ADMIN), asyncHandler(userController.listUsers));

// PATCH /users/:id/role - ADMIN only.
router.patch(
  "/:id/role",
  authenticate,
  authorize(ROLES.ADMIN),
  asyncHandler(userController.updateUserRole)
);

module.exports = router;

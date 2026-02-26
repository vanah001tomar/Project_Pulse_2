const express = require("express");
const AppError = require("../errors/AppError");
const themeController = require("../controllers/themeController");
const epicRoutes = require("./epicRoutes");
const asyncHandler = require("../utils/asyncHandler");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize.middleware");
const { ROLES } = require("../constants/roles");
const { requireThemeAssignment, requireThemeOwner } = require("../middlewares/domainAccess.middleware");

const router = express.Router();
const requireThemeAssignmentForWrite = async (req, res, next) => {
  if (req.method === "GET") return next();
  return requireThemeAssignment()(req, res, next);
};
const requireAdminToDeleteTheme = (req, res, next) => {
  if (req.user?.role === ROLES.ADMIN) return next();
  return next(new AppError("You are not allowed to delete this theme.", 403));
};

router.post(
  "/",
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN),
  asyncHandler(themeController.createTheme)
);
router.get(
  "/",
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN),
  asyncHandler(themeController.listThemes)
);
router.get(
  "/:themeId",
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN),
  asyncHandler(themeController.getTheme)
);
router.patch(
  "/:themeId",
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN),
  asyncHandler(requireThemeOwner()),
  asyncHandler(themeController.updateTheme)
);
router.delete(
  "/:themeId",
  authenticate,
  requireAdminToDeleteTheme,
  asyncHandler(themeController.deleteTheme)
);

router.use(
  "/:themeId/epics",
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN),
  asyncHandler(requireThemeAssignmentForWrite),
  epicRoutes
);

module.exports = router;

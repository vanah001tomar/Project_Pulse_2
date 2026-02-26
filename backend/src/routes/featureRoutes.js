const express = require("express");
const featureController = require("../controllers/featureController");
const asyncHandler = require("../utils/asyncHandler");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize.middleware");
const { ROLES } = require("../constants/roles");
const { requireEpicThemeAssignment } = require("../middlewares/domainAccess.middleware");

const router = express.Router({ mergeParams: true });
const requireEpicAssignmentForWrite = async (req, res, next) => {
  if (req.method === "GET") return next();
  return requireEpicThemeAssignment()(req, res, next);
};

router.use(
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN),
  asyncHandler(requireEpicAssignmentForWrite)
);

router.post("/", asyncHandler(featureController.createFeature));
router.get("/", asyncHandler(featureController.listFeatures));
router.get("/:featureId", asyncHandler(featureController.getFeature));
router.patch("/:featureId", asyncHandler(featureController.updateFeature));
router.delete("/:featureId", asyncHandler(featureController.deleteFeature));
router.put("/:featureId/dependencies", asyncHandler(featureController.updateDependencies));

module.exports = router;

const express = require("express");
const suggestionController = require("../controllers/suggestionController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.patch("/:suggestionId/like", asyncHandler(suggestionController.toggleLike));
router.delete("/:suggestionId", asyncHandler(suggestionController.deleteSuggestion));

module.exports = router;

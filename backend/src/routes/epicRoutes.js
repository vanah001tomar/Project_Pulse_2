const express = require("express");
const epicController = require("../controllers/epicController");
const noteController = require("../controllers/noteController");
const suggestionController = require("../controllers/suggestionController");
const activityController = require("../controllers/activityController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router({ mergeParams: true });

// POST /themes/:themeId/epics
router.post("/", asyncHandler(epicController.createEpic));

// GET /themes/:themeId/epics
router.get("/", asyncHandler(epicController.listEpics));

// GET /themes/:themeId/epics/:epicId
router.get("/:epicId", asyncHandler(epicController.getEpic));
router.patch("/:epicId", asyncHandler(epicController.updateEpic));
router.delete("/:epicId", asyncHandler(epicController.deleteEpic));

// Notes and suggestions scoped to epic
router.post("/:epicId/notes", asyncHandler(noteController.createNote));
router.get("/:epicId/notes", asyncHandler(noteController.listNotes));
router.delete("/:epicId/notes/:noteId", asyncHandler(noteController.deleteNote));

router.post("/:epicId/suggestions", asyncHandler(suggestionController.createSuggestion));
router.get("/:epicId/suggestions", asyncHandler(suggestionController.listSuggestions));

router.get("/:epicId/activity", asyncHandler(activityController.listActivity));
module.exports = router;

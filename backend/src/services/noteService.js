const AppError = require("../errors/AppError");
const noteRepository = require("../repositories/noteRepository");
const activityRepository = require("../repositories/activityRepository");
const { normalizeString } = require("../utils/portfolioUtils");

const createNote = async ({ epicId, title, detail, category }) => {
  const note = await noteRepository.createNote({
    epicId,
    title: title.trim(),
    detail: detail.trim(),
    category: normalizeString(category) || "Note",
  });

  await activityRepository.createActivity({
    epicId,
    entityType: "note",
    entityId: note.id,
    message: `New ${note.category.toLowerCase()} posted: "${note.title}".`,
  });

  return note;
};

const listNotes = async (epicId) => {
  return noteRepository.listNotesByEpic(epicId);
};

const deleteNote = async (noteId) => {
  const deleted = await noteRepository.deleteNoteById(noteId);
  if (!deleted) {
    throw new AppError("Note not found", 404);
  }
  return deleted;
};

module.exports = {
  createNote,
  listNotes,
  deleteNote,
};

const AppError = require("../errors/AppError");
const noteService = require("../services/noteService");

const createNote = async (req, res) => {
  const { epicId } = req.params;
  const parsedEpicId = Number(epicId);

  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  const { title, detail, category } = req.body || {};
  if (!title || typeof title !== "string" || !title.trim()) {
    throw new AppError("Note title is required", 400);
  }
  if (!detail || typeof detail !== "string" || !detail.trim()) {
    throw new AppError("Note detail is required", 400);
  }
  if (category !== undefined && typeof category !== "string") {
    throw new AppError("Note category must be a string", 400);
  }

  const note = await noteService.createNote({
    epicId: parsedEpicId,
    title,
    detail,
    category,
  });

  res.status(201).json({ data: note });
};

const listNotes = async (req, res) => {
  const { epicId } = req.params;
  const parsedEpicId = Number(epicId);

  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  const notes = await noteService.listNotes(parsedEpicId);
  res.status(200).json({ data: notes });
};

const deleteNote = async (req, res) => {
  const { noteId } = req.params;
  const parsedNoteId = Number(noteId);

  if (!Number.isInteger(parsedNoteId) || parsedNoteId <= 0) {
    throw new AppError("noteId must be a positive integer", 400);
  }

  await noteService.deleteNote(parsedNoteId);
  res.status(204).send();
};

module.exports = {
  createNote,
  listNotes,
  deleteNote,
};

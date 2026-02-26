const AppError = require("../errors/AppError");
const suggestionService = require("../services/suggestionService");

const createSuggestion = async (req, res) => {
  const { epicId } = req.params;
  const parsedEpicId = Number(epicId);

  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  const { title, detail, category } = req.body || {};
  if (!title || typeof title !== "string" || !title.trim()) {
    throw new AppError("Suggestion title is required", 400);
  }
  if (detail !== undefined && typeof detail !== "string") {
    throw new AppError("Suggestion detail must be a string", 400);
  }
  if (category !== undefined && typeof category !== "string") {
    throw new AppError("Suggestion category must be a string", 400);
  }

  const suggestion = await suggestionService.createSuggestion({
    epicId: parsedEpicId,
    title,
    detail,
    category,
  });

  res.status(201).json({ data: suggestion });
};

const listSuggestions = async (req, res) => {
  const { epicId } = req.params;
  const parsedEpicId = Number(epicId);

  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  const suggestions = await suggestionService.listSuggestions(parsedEpicId);
  res.status(200).json({ data: suggestions });
};

const toggleLike = async (req, res) => {
  const { suggestionId } = req.params;
  const parsedId = Number(suggestionId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("suggestionId must be a positive integer", 400);
  }

  const { liked } = req.body || {};
  if (liked !== undefined && typeof liked !== "boolean") {
    throw new AppError("liked must be a boolean", 400);
  }

  const suggestion = await suggestionService.toggleSuggestionLike(
    parsedId,
    liked === undefined ? null : liked
  );
  res.status(200).json({ data: suggestion });
};

const deleteSuggestion = async (req, res) => {
  const { suggestionId } = req.params;
  const parsedId = Number(suggestionId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("suggestionId must be a positive integer", 400);
  }

  await suggestionService.deleteSuggestion(parsedId);
  res.status(204).send();
};

module.exports = {
  createSuggestion,
  listSuggestions,
  toggleLike,
  deleteSuggestion,
};

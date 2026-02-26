const AppError = require("../errors/AppError");
const suggestionRepository = require("../repositories/suggestionRepository");
const activityRepository = require("../repositories/activityRepository");
const { normalizeString } = require("../utils/portfolioUtils");

const createSuggestion = async ({ epicId, title, detail, category }) => {
  const suggestion = await suggestionRepository.createSuggestion({
    epicId,
    title: title.trim(),
    detail: normalizeString(detail),
    category: normalizeString(category) || "Other",
  });

  await activityRepository.createActivity({
    epicId,
    entityType: "suggestion",
    entityId: suggestion.id,
    message: `New suggestion submitted: "${suggestion.title}".`,
  });

  return suggestion;
};

const listSuggestions = async (epicId) => {
  return suggestionRepository.listSuggestionsByEpic(epicId);
};

const toggleSuggestionLike = async (suggestionId, likedOverride = null) => {
  const existing = await suggestionRepository.getSuggestionById(suggestionId);
  if (!existing) {
    throw new AppError("Suggestion not found", 404);
  }

  const nextLiked = likedOverride === null ? !existing.liked : likedOverride;
  const nextCount = Math.max(0, existing.likeCount + (nextLiked ? 1 : -1));

  const updated = await suggestionRepository.updateSuggestionLike(
    suggestionId,
    nextLiked,
    nextCount
  );

  await activityRepository.createActivity({
    epicId: updated.epicId,
    entityType: "suggestion",
    entityId: updated.id,
    message: nextLiked
      ? `Suggestion "${updated.title}" received a like.`
      : `Suggestion "${updated.title}" had a like removed.`,
  });

  return updated;
};

const deleteSuggestion = async (suggestionId) => {
  const deleted = await suggestionRepository.deleteSuggestionById(suggestionId);
  if (!deleted) {
    throw new AppError("Suggestion not found", 404);
  }
  return deleted;
};

module.exports = {
  createSuggestion,
  listSuggestions,
  toggleSuggestionLike,
  deleteSuggestion,
};

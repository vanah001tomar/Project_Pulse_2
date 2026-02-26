const prisma = require("../db/prisma");

const suggestionSelect = {
  id: true,
  epicId: true,
  title: true,
  detail: true,
  category: true,
  likeCount: true,
  liked: true,
  createdAt: true,
};

const createSuggestion = async ({ epicId, title, detail, category }) => {
  return prisma.epicSuggestion.create({
    data: {
      epicId,
      title,
      detail: detail || null,
      category,
    },
    select: suggestionSelect,
  });
};

const listSuggestionsByEpic = async (epicId) => {
  return prisma.epicSuggestion.findMany({
    where: { epicId },
    orderBy: { createdAt: "desc" },
    select: suggestionSelect,
  });
};

const getSuggestionById = async (suggestionId) => {
  return prisma.epicSuggestion.findUnique({
    where: { id: suggestionId },
    select: suggestionSelect,
  });
};

const updateSuggestionLike = async (suggestionId, liked, likeCount) => {
  return prisma.epicSuggestion.update({
    where: { id: suggestionId },
    data: {
      liked,
      likeCount,
    },
    select: suggestionSelect,
  });
};

const deleteSuggestionById = async (suggestionId) => {
  return prisma.epicSuggestion.delete({
    where: { id: suggestionId },
    select: { id: true },
  });
};

module.exports = {
  createSuggestion,
  listSuggestionsByEpic,
  getSuggestionById,
  updateSuggestionLike,
  deleteSuggestionById,
};

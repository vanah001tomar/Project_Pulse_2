const prisma = require("../db/prisma");

const themeSelect = {
  id: true,
  title: true,
  description: true,
  status: true,
  color: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
};

const createTheme = async ({ title, description, status, color, createdById }) => {
  return prisma.theme.create({
    data: {
      title,
      description: description || null,
      status,
      color,
      createdById,
      // Creator is assigned by default so USER can immediately access their own theme.
      assignments: {
        create: {
          userId: createdById,
        },
      },
    },
    select: themeSelect,
  });
};

const getAllThemes = async () => {
  return prisma.theme.findMany({
    orderBy: { id: "asc" },
    select: themeSelect,
  });
};

const getAssignedThemesByUserId = async (userId) => {
  return prisma.theme.findMany({
    where: {
      assignments: {
        some: { userId },
      },
    },
    orderBy: { id: "asc" },
    select: themeSelect,
  });
};

const getThemeById = async (themeId) => {
  return prisma.theme.findUnique({
    where: { id: themeId },
    select: themeSelect,
  });
};

const updateThemeById = async ({ themeId, title, description, status, color }) => {
  return prisma.theme.update({
    where: { id: themeId },
    data: {
      title,
      description,
      status,
      color,
    },
    select: themeSelect,
  });
};

const deleteThemeById = async (themeId) => {
  return prisma.theme.delete({
    where: { id: themeId },
    select: { id: true },
  });
};

module.exports = {
  createTheme,
  getAllThemes,
  getAssignedThemesByUserId,
  getThemeById,
  updateThemeById,
  deleteThemeById,
};

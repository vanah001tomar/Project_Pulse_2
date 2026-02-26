const AppError = require("../errors/AppError");
const themeRepository = require("../repositories/themeRepository");
const activityRepository = require("../repositories/activityRepository");
const { VALID_STATUSES, normalizeString } = require("../utils/portfolioUtils");

// Services contain business rules and orchestration.
const createTheme = async ({ title, description, status, color, createdById }) => {
  const trimmedTitle = title.trim();
  const safeStatus = VALID_STATUSES.includes(status) ? status : "Planned";
  const theme = await themeRepository.createTheme({
    title: trimmedTitle,
    description: normalizeString(description),
    status: safeStatus,
    color: color || "#6366f1",
    createdById,
  });
  await activityRepository.createActivity({
    epicId: null,
    entityType: "theme",
    entityId: theme.id,
    message: `Theme "${theme.title}" created.`,
  });
  return theme;
};

const listThemes = async () => {
  // Users can browse all themes in portfolio views.
  return themeRepository.getAllThemes();
};

const getTheme = async (themeId) => {
  const theme = await themeRepository.getThemeById(themeId);
  if (!theme) {
    throw new AppError("Theme not found", 404);
  }
  return theme;
};

const updateTheme = async (themeId, updates) => {
  const existing = await themeRepository.getThemeById(themeId);
  if (!existing) {
    throw new AppError("Theme not found", 404);
  }

  const nextStatus = updates.status && VALID_STATUSES.includes(updates.status)
    ? updates.status
    : existing.status;

  const nextDescription =
    updates.description === undefined ? existing.description : normalizeString(updates.description);
  const updated = await themeRepository.updateThemeById({
    themeId,
    title: normalizeString(updates.title) || existing.title,
    description: nextDescription,
    status: nextStatus,
    color: normalizeString(updates.color) || existing.color,
  });

  await activityRepository.createActivity({
    epicId: null,
    entityType: "theme",
    entityId: themeId,
    message: `Theme "${updated.title}" updated.`,
  });

  return updated;
};

const deleteTheme = async (themeId) => {
  const existing = await themeRepository.getThemeById(themeId);
  if (!existing) {
    throw new AppError("Theme not found", 404);
  }
  await themeRepository.deleteThemeById(themeId);
  await activityRepository.createActivity({
    epicId: null,
    entityType: "theme",
    entityId: themeId,
    message: `Theme "${existing.title}" was deleted.`,
  });
  return { id: themeId };
};

module.exports = {
  createTheme,
  listThemes,
  getTheme,
  updateTheme,
  deleteTheme,
};

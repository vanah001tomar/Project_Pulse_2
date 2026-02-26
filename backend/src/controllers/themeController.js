const AppError = require("../errors/AppError");
const themeService = require("../services/themeService");
const { VALID_STATUSES } = require("../utils/portfolioUtils");

// Controllers only handle HTTP concerns.
const createTheme = async (req, res) => {
  const { title, name, description, status, color } = req.body || {};
  const resolvedTitle = title ?? name;

  if (!resolvedTitle || typeof resolvedTitle !== "string" || !resolvedTitle.trim()) {
    throw new AppError("Theme title is required", 400);
  }

  if (description !== undefined && typeof description !== "string") {
    throw new AppError("Theme description must be a string", 400);
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new AppError("Theme status is invalid", 400);
  }

  if (color !== undefined && typeof color !== "string") {
    throw new AppError("Theme color must be a string", 400);
  }

  const theme = await themeService.createTheme({
    title: resolvedTitle,
    description,
    status,
    color,
    createdById: req.user.id,
  });
  res.status(201).json({ data: theme });
};

const listThemes = async (req, res) => {
  const themes = await themeService.listThemes({
    role: req.user.role,
    userId: req.user.id,
  });
  res.status(200).json({ data: themes });
};

const getTheme = async (req, res) => {
  const { themeId } = req.params;
  const parsedId = Number(themeId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("themeId must be a positive integer", 400);
  }

  const theme = await themeService.getTheme(parsedId);
  res.status(200).json({ data: theme });
};

const updateTheme = async (req, res) => {
  const { themeId } = req.params;
  const parsedId = Number(themeId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("themeId must be a positive integer", 400);
  }

  const { title, name, description, status, color } = req.body || {};
  const resolvedTitle = title ?? name;

  if (resolvedTitle !== undefined && (typeof resolvedTitle !== "string" || !resolvedTitle.trim())) {
    throw new AppError("Theme title must be a non-empty string", 400);
  }

  if (description !== undefined && typeof description !== "string") {
    throw new AppError("Theme description must be a string", 400);
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new AppError("Theme status is invalid", 400);
  }

  if (color !== undefined && typeof color !== "string") {
    throw new AppError("Theme color must be a string", 400);
  }

  const theme = await themeService.updateTheme(parsedId, {
    title: resolvedTitle,
    description,
    status,
    color,
  });

  res.status(200).json({ data: theme });
};

const deleteTheme = async (req, res) => {
  const { themeId } = req.params;
  const parsedId = Number(themeId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("themeId must be a positive integer", 400);
  }

  await themeService.deleteTheme(parsedId);
  res.status(204).send();
};

module.exports = {
  createTheme,
  listThemes,
  getTheme,
  updateTheme,
  deleteTheme,
};

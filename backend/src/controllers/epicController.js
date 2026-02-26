const AppError = require("../errors/AppError");
const epicService = require("../services/epicService");
const { VALID_STATUSES } = require("../utils/portfolioUtils");

const createEpic = async (req, res) => {
  const { themeId } = req.params;
  const {
    title,
    name,
    description,
    status,
    startDate,
    targetDate,
    owner,
    businessValue,
    timeCriticality,
    riskReduction,
    effort,
  } = req.body || {};
  const resolvedTitle = title ?? name;

  const parsedThemeId = Number(themeId);
  if (!Number.isInteger(parsedThemeId) || parsedThemeId <= 0) {
    throw new AppError("themeId must be a positive integer", 400);
  }

  if (!resolvedTitle || typeof resolvedTitle !== "string" || !resolvedTitle.trim()) {
    throw new AppError("Epic title is required", 400);
  }

  if (description !== undefined && typeof description !== "string") {
    throw new AppError("Epic description must be a string", 400);
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new AppError("Epic status is invalid", 400);
  }

  if (owner !== undefined && typeof owner !== "string") {
    throw new AppError("Epic owner must be a string", 400);
  }

  if (startDate !== undefined && typeof startDate !== "string") {
    throw new AppError("startDate must be a string", 400);
  }

  if (targetDate !== undefined && typeof targetDate !== "string") {
    throw new AppError("targetDate must be a string", 400);
  }

  const numericFields = { businessValue, timeCriticality, riskReduction, effort };
  Object.entries(numericFields).forEach(([key, value]) => {
    if (value !== undefined && (!Number.isFinite(value) || value <= 0)) {
      throw new AppError(`${key} must be a positive number`, 400);
    }
  });

  const epic = await epicService.createEpic({
    themeId: parsedThemeId,
    title: resolvedTitle,
    description,
    status,
    startDate,
    targetDate,
    owner,
    businessValue,
    timeCriticality,
    riskReduction,
    effort,
  });

  res.status(201).json({ data: epic });
};

const listEpics = async (req, res) => {
  const themeId = req.params.themeId ?? req.query.themeId;
  const parsedThemeId =
    themeId === undefined || themeId === null || themeId === "" ? undefined : Number(themeId);
  if (parsedThemeId !== undefined && (!Number.isInteger(parsedThemeId) || parsedThemeId <= 0)) {
    throw new AppError("themeId must be a positive integer", 400);
  }

  const epics = await epicService.listEpics(parsedThemeId);
  res.status(200).json({ data: epics });
};

const getEpic = async (req, res) => {
  const { epicId } = req.params;
  const parsedEpicId = Number(epicId);

  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  const epic = await epicService.getEpic(parsedEpicId);
  res.status(200).json({ data: epic });
};

const updateEpic = async (req, res) => {
  const { epicId } = req.params;
  const parsedEpicId = Number(epicId);

  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  const {
    title,
    name,
    description,
    status,
    startDate,
    targetDate,
    owner,
    businessValue,
    timeCriticality,
    riskReduction,
    effort,
  } = req.body || {};
  const resolvedTitle = title ?? name;

  if (resolvedTitle !== undefined && (typeof resolvedTitle !== "string" || !resolvedTitle.trim())) {
    throw new AppError("Epic title must be a non-empty string", 400);
  }

  if (description !== undefined && typeof description !== "string") {
    throw new AppError("Epic description must be a string", 400);
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new AppError("Epic status is invalid", 400);
  }

  if (owner !== undefined && typeof owner !== "string") {
    throw new AppError("Epic owner must be a string", 400);
  }

  if (startDate !== undefined && typeof startDate !== "string") {
    throw new AppError("startDate must be a string", 400);
  }

  if (targetDate !== undefined && typeof targetDate !== "string") {
    throw new AppError("targetDate must be a string", 400);
  }

  const numericFields = { businessValue, timeCriticality, riskReduction, effort };
  Object.entries(numericFields).forEach(([key, value]) => {
    if (value !== undefined && (!Number.isFinite(value) || value <= 0)) {
      throw new AppError(`${key} must be a positive number`, 400);
    }
  });

  const epic = await epicService.updateEpic(parsedEpicId, {
    title: resolvedTitle,
    description,
    status,
    startDate,
    targetDate,
    owner,
    businessValue,
    timeCriticality,
    riskReduction,
    effort,
  });

  res.status(200).json({ data: epic });
};

const deleteEpic = async (req, res) => {
  const { epicId } = req.params;
  const parsedEpicId = Number(epicId);

  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  await epicService.deleteEpic(parsedEpicId);
  res.status(204).send();
};

module.exports = {
  createEpic,
  listEpics,
  getEpic,
  updateEpic,
  deleteEpic,
};

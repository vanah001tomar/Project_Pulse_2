const AppError = require("../errors/AppError");
const featureService = require("../services/featureService");
const { VALID_STATUSES } = require("../utils/portfolioUtils");

const createFeature = async (req, res) => {
  const { epicId } = req.params;
  const {
    title,
    name,
    description,
    status,
    startDate,
    targetDate,
    completedDate,
    owner,
    businessValue,
    timeCriticality,
    riskReduction,
    effort,
    blockedBy,
  } = req.body || {};
  const resolvedTitle = title ?? name;

  const parsedEpicId = Number(epicId);
  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  if (!resolvedTitle || typeof resolvedTitle !== "string" || !resolvedTitle.trim()) {
    throw new AppError("Feature title is required", 400);
  }

  if (description !== undefined && typeof description !== "string") {
    throw new AppError("Feature description must be a string", 400);
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new AppError("Feature status is invalid", 400);
  }

  if (owner !== undefined && typeof owner !== "string") {
    throw new AppError("Feature owner must be a string", 400);
  }

  if (startDate !== undefined && typeof startDate !== "string") {
    throw new AppError("startDate must be a string", 400);
  }

  if (targetDate !== undefined && typeof targetDate !== "string") {
    throw new AppError("targetDate must be a string", 400);
  }

  if (completedDate !== undefined && typeof completedDate !== "string") {
    throw new AppError("completedDate must be a string", 400);
  }

  const numericFields = { businessValue, timeCriticality, riskReduction, effort };
  Object.entries(numericFields).forEach(([key, value]) => {
    if (value !== undefined && (!Number.isFinite(value) || value <= 0)) {
      throw new AppError(`${key} must be a positive number`, 400);
    }
  });

  if (blockedBy !== undefined && !Array.isArray(blockedBy)) {
    throw new AppError("blockedBy must be an array of feature ids", 400);
  }
  if (Array.isArray(blockedBy) && blockedBy.some((id) => !Number.isInteger(id) || id <= 0)) {
    throw new AppError("blockedBy must contain positive integers", 400);
  }

  const feature = await featureService.createFeature({
    epicId: parsedEpicId,
    title: resolvedTitle,
    description,
    status,
    startDate,
    targetDate,
    completedDate,
    owner,
    businessValue,
    timeCriticality,
    riskReduction,
    effort,
    blockedBy,
  });

  res.status(201).json({ data: feature });
};

const listFeatures = async (req, res) => {
  const epicId = req.params.epicId ?? req.query.epicId;
  const parsedEpicId =
    epicId === undefined || epicId === null || epicId === "" ? undefined : Number(epicId);
  if (parsedEpicId !== undefined && (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0)) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  const features = await featureService.listFeatures(parsedEpicId);
  res.status(200).json({ data: features });
};

const getFeature = async (req, res) => {
  const { featureId } = req.params;
  const parsedId = Number(featureId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("featureId must be a positive integer", 400);
  }

  const feature = await featureService.getFeature(parsedId);
  res.status(200).json({ data: feature });
};

const updateFeature = async (req, res) => {
  const { featureId } = req.params;
  const parsedId = Number(featureId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("featureId must be a positive integer", 400);
  }

  const {
    title,
    name,
    description,
    status,
    startDate,
    targetDate,
    completedDate,
    owner,
    businessValue,
    timeCriticality,
    riskReduction,
    effort,
    blockedBy,
  } = req.body || {};
  const resolvedTitle = title ?? name;

  if (resolvedTitle !== undefined && (typeof resolvedTitle !== "string" || !resolvedTitle.trim())) {
    throw new AppError("Feature title must be a non-empty string", 400);
  }

  if (description !== undefined && typeof description !== "string") {
    throw new AppError("Feature description must be a string", 400);
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new AppError("Feature status is invalid", 400);
  }

  if (owner !== undefined && typeof owner !== "string") {
    throw new AppError("Feature owner must be a string", 400);
  }

  if (startDate !== undefined && typeof startDate !== "string") {
    throw new AppError("startDate must be a string", 400);
  }

  if (targetDate !== undefined && typeof targetDate !== "string") {
    throw new AppError("targetDate must be a string", 400);
  }

  if (completedDate !== undefined && typeof completedDate !== "string") {
    throw new AppError("completedDate must be a string", 400);
  }

  const numericFields = { businessValue, timeCriticality, riskReduction, effort };
  Object.entries(numericFields).forEach(([key, value]) => {
    if (value !== undefined && (!Number.isFinite(value) || value <= 0)) {
      throw new AppError(`${key} must be a positive number`, 400);
    }
  });

  if (blockedBy !== undefined && !Array.isArray(blockedBy)) {
    throw new AppError("blockedBy must be an array of feature ids", 400);
  }
  if (Array.isArray(blockedBy) && blockedBy.some((id) => !Number.isInteger(id) || id <= 0)) {
    throw new AppError("blockedBy must contain positive integers", 400);
  }

  const feature = await featureService.updateFeature(parsedId, {
    title: resolvedTitle,
    description,
    status,
    startDate,
    targetDate,
    completedDate,
    owner,
    businessValue,
    timeCriticality,
    riskReduction,
    effort,
    blockedBy,
  });

  res.status(200).json({ data: feature });
};

const updateDependencies = async (req, res) => {
  const { featureId } = req.params;
  const parsedId = Number(featureId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("featureId must be a positive integer", 400);
  }

  const { blockedBy } = req.body || {};
  if (!Array.isArray(blockedBy)) {
    throw new AppError("blockedBy must be an array of feature ids", 400);
  }
  if (blockedBy.some((id) => !Number.isInteger(id) || id <= 0)) {
    throw new AppError("blockedBy must contain positive integers", 400);
  }

  const feature = await featureService.updateDependencies(parsedId, blockedBy);
  res.status(200).json({ data: feature });
};

const deleteFeature = async (req, res) => {
  const { featureId } = req.params;
  const parsedId = Number(featureId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("featureId must be a positive integer", 400);
  }

  await featureService.deleteFeature(parsedId);
  res.status(204).send();
};

module.exports = {
  createFeature,
  listFeatures,
  getFeature,
  updateFeature,
  updateDependencies,
  deleteFeature,
};

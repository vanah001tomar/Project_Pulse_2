const featureRepository = require("../repositories/featureRepository");
const featureDependencyRepository = require("../repositories/featureDependencyRepository");
const activityRepository = require("../repositories/activityRepository");
const AppError = require("../errors/AppError");
const { VALID_STATUSES, normalizeString, calculateWSJF } = require("../utils/portfolioUtils");

const ensureNoCircularDependencies = async (featureId, blockerIds) => {
  if (!Array.isArray(blockerIds) || blockerIds.length === 0) return;

  for (const blockerId of blockerIds) {
    const blocker = await featureRepository.getFeatureById(blockerId);
    if (blocker && Array.isArray(blocker.blockedBy) && blocker.blockedBy.includes(featureId)) {
      throw new AppError("Circular dependency prevented", 400);
    }
  }
};

const ensureDependenciesAreDone = async (blockerIds) => {
  if (!Array.isArray(blockerIds) || blockerIds.length === 0) return;

  const pendingBlockers = [];
  for (const blockerId of blockerIds) {
    const blocker = await featureRepository.getFeatureById(blockerId);
    if (!blocker) {
      throw new AppError(`Dependency feature ${blockerId} not found`, 400);
    }
    if (blocker.status !== "Done") {
      pendingBlockers.push(blocker.title || `#${blockerId}`);
    }
  }

  if (pendingBlockers.length > 0) {
    throw new AppError(
      `Cannot mark feature as Done until dependencies are Done: ${pendingBlockers.join(", ")}`,
      400
    );
  }
};

const createFeature = async ({
  epicId,
  title,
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
}) => {
  const wsjfScore = calculateWSJF({
    businessValue: Number.isFinite(businessValue) ? businessValue : 5,
    timeCriticality: Number.isFinite(timeCriticality) ? timeCriticality : 5,
    riskReduction: Number.isFinite(riskReduction) ? riskReduction : 5,
    effort: Number.isFinite(effort) ? effort : 3,
  });

  const safeBusinessValue = Number.isFinite(businessValue) ? businessValue : 5;
  const safeTimeCriticality = Number.isFinite(timeCriticality) ? timeCriticality : 5;
  const safeRiskReduction = Number.isFinite(riskReduction) ? riskReduction : 5;
  const safeEffort = Number.isFinite(effort) ? effort : 3;

  const finalStatus = VALID_STATUSES.includes(status) ? status : "Planned";
  const resolvedCompletedDate =
    finalStatus === "Done" ? completedDate || new Date().toISOString().split("T")[0] : null;

  if (finalStatus === "Done") {
    await ensureDependenciesAreDone(blockedBy);
  }

  const feature = await featureRepository.createFeature({
    epicId,
    title: title.trim(),
    description: normalizeString(description),
    status: finalStatus,
    startDate,
    targetDate,
    completedDate: resolvedCompletedDate,
    owner: normalizeString(owner),
    businessValue: safeBusinessValue,
    timeCriticality: safeTimeCriticality,
    riskReduction: safeRiskReduction,
    effort: safeEffort,
    wsjfScore,
  });

  if (Array.isArray(blockedBy) && blockedBy.length > 0) {
    await ensureNoCircularDependencies(feature.id, blockedBy);
    await featureDependencyRepository.replaceDependencies(feature.id, blockedBy);
  }

  const fullFeature = await featureRepository.getFeatureById(feature.id);

  await activityRepository.createActivity({
    epicId,
    entityType: "feature",
    entityId: feature.id,
    message: `Feature "${feature.title}" created.`,
  });

  return fullFeature;
};

const listFeatures = async (epicId) => {
  if (epicId === undefined) {
    return featureRepository.getAllFeatures();
  }

  if (!Number.isInteger(epicId) || epicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }
  return featureRepository.getAllFeaturesByEpic(epicId);
};

const getFeature = async (featureId) => {
  const feature = await featureRepository.getFeatureById(featureId);
  if (!feature) {
    throw new AppError("Feature not found", 404);
  }
  return feature;
};

const updateFeature = async (featureId, updates) => {
  const existing = await featureRepository.getFeatureById(featureId);
  if (!existing) {
    throw new AppError("Feature not found", 404);
  }

  const nextBusinessValue = Number.isFinite(updates.businessValue)
    ? updates.businessValue
    : existing.businessValue;
  const nextTimeCriticality = Number.isFinite(updates.timeCriticality)
    ? updates.timeCriticality
    : existing.timeCriticality;
  const nextRiskReduction = Number.isFinite(updates.riskReduction)
    ? updates.riskReduction
    : existing.riskReduction;
  const nextEffort = Number.isFinite(updates.effort)
    ? updates.effort
    : existing.effort;

  const wsjfScore = calculateWSJF({
    businessValue: nextBusinessValue,
    timeCriticality: nextTimeCriticality,
    riskReduction: nextRiskReduction,
    effort: nextEffort,
  });

  const nextStatus = VALID_STATUSES.includes(updates.status) ? updates.status : existing.status;
  let completedDate = existing.completedDate;
  if (nextStatus === "Done") {
    completedDate = updates.completedDate || existing.completedDate || new Date().toISOString().split("T")[0];
  } else {
    completedDate = null;
  }

  const nextBlockedBy = Array.isArray(updates.blockedBy)
    ? updates.blockedBy.filter((id) => id !== featureId)
    : existing.blockedBy;

  if (nextStatus === "Done") {
    await ensureDependenciesAreDone(nextBlockedBy);
  }

  const nextDescription =
    updates.description === undefined ? existing.description : normalizeString(updates.description);
  const nextOwner = updates.owner === undefined ? existing.owner : normalizeString(updates.owner);

  const updated = await featureRepository.updateFeatureById({
    featureId,
    title: normalizeString(updates.title) || existing.title,
    description: nextDescription,
    status: nextStatus,
    startDate: updates.startDate ?? existing.startDate,
    targetDate: updates.targetDate ?? existing.targetDate,
    completedDate,
    owner: nextOwner,
    businessValue: nextBusinessValue,
    timeCriticality: nextTimeCriticality,
    riskReduction: nextRiskReduction,
    effort: nextEffort,
    wsjfScore,
  });

  if (Array.isArray(updates.blockedBy)) {
    await ensureNoCircularDependencies(featureId, nextBlockedBy);
    await featureDependencyRepository.replaceDependencies(featureId, nextBlockedBy);
  }

  const fullFeature = await featureRepository.getFeatureById(featureId);

  await activityRepository.createActivity({
    epicId: fullFeature.epicId,
    entityType: "feature",
    entityId: featureId,
    message: `Feature "${fullFeature.title}" updated.`,
  });

  return fullFeature;
};

const updateDependencies = async (featureId, blockedBy) => {
  const existing = await featureRepository.getFeatureById(featureId);
  if (!existing) {
    throw new AppError("Feature not found", 404);
  }

  const filtered = Array.isArray(blockedBy)
    ? blockedBy.filter((id) => id !== featureId)
    : [];

  await ensureNoCircularDependencies(featureId, filtered);
  if (existing.status === "Done") {
    await ensureDependenciesAreDone(filtered);
  }
  await featureDependencyRepository.replaceDependencies(featureId, filtered);
  const fullFeature = await featureRepository.getFeatureById(featureId);

  await activityRepository.createActivity({
    epicId: fullFeature.epicId,
    entityType: "feature",
    entityId: featureId,
    message: `Dependencies updated for feature "${fullFeature.title}".`,
  });

  return fullFeature;
};

const deleteFeature = async (featureId) => {
  const existing = await featureRepository.getFeatureById(featureId);
  if (!existing) {
    throw new AppError("Feature not found", 404);
  }
  await featureRepository.deleteFeatureById(featureId);
  await activityRepository.createActivity({
    epicId: existing.epicId,
    entityType: "feature",
    entityId: featureId,
    message: `Feature "${existing.title}" was deleted.`,
  });
  return { id: featureId };
};

module.exports = {
  createFeature,
  listFeatures,
  getFeature,
  updateFeature,
  updateDependencies,
  deleteFeature,
};

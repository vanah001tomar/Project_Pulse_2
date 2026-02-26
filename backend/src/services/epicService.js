const epicRepository = require("../repositories/epicRepository");
const AppError = require("../errors/AppError");
const activityRepository = require("../repositories/activityRepository");
const { VALID_STATUSES, normalizeString, calculateWSJF } = require("../utils/portfolioUtils");

const createEpic = async ({
  themeId,
  title,
  description,
  status,
  startDate,
  targetDate,
  owner,
  businessValue,
  timeCriticality,
  riskReduction,
  effort,
}) => {
  const wsjfScore = calculateWSJF({
    businessValue: Number.isFinite(businessValue) ? businessValue : 5,
    timeCriticality: Number.isFinite(timeCriticality) ? timeCriticality : 5,
    riskReduction: Number.isFinite(riskReduction) ? riskReduction : 5,
    effort: Number.isFinite(effort) ? effort : 5,
  });

  const safeBusinessValue = Number.isFinite(businessValue) ? businessValue : 5;
  const safeTimeCriticality = Number.isFinite(timeCriticality) ? timeCriticality : 5;
  const safeRiskReduction = Number.isFinite(riskReduction) ? riskReduction : 5;
  const safeEffort = Number.isFinite(effort) ? effort : 5;

  const epic = await epicRepository.createEpic({
    themeId,
    title: title.trim(),
    description: normalizeString(description),
    status: VALID_STATUSES.includes(status) ? status : "Planned",
    startDate,
    targetDate,
    owner: normalizeString(owner),
    businessValue: safeBusinessValue,
    timeCriticality: safeTimeCriticality,
    riskReduction: safeRiskReduction,
    effort: safeEffort,
    wsjfScore,
  });

  await activityRepository.createActivity({
    epicId: epic.id,
    entityType: "epic",
    entityId: epic.id,
    message: `Epic "${epic.title}" created.`,
  });

  return epic;
};

const listEpics = async (themeId) => {
  if (themeId === undefined) {
    return epicRepository.getAllEpics();
  }

  if (!Number.isInteger(themeId) || themeId <= 0) {
    throw new AppError("themeId must be a positive integer", 400);
  }
  return epicRepository.getEpicsByThemeId(themeId);
};

const getEpic = async (epicId) => {
  const epic = await epicRepository.getEpicById(epicId);

  if (!epic) {
    throw new AppError("Epic not found", 404);
  }

  return epic;
};

const updateEpic = async (epicId, updates) => {
  const existing = await epicRepository.getEpicById(epicId);
  if (!existing) {
    throw new AppError("Epic not found", 404);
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

  const nextDescription =
    updates.description === undefined ? existing.description : normalizeString(updates.description);
  const nextOwner = updates.owner === undefined ? existing.owner : normalizeString(updates.owner);

  const updated = await epicRepository.updateEpicById({
    epicId,
    title: normalizeString(updates.title) || existing.title,
    description: nextDescription,
    status: VALID_STATUSES.includes(updates.status) ? updates.status : existing.status,
    startDate: updates.startDate ?? existing.startDate,
    targetDate: updates.targetDate ?? existing.targetDate,
    owner: nextOwner,
    businessValue: nextBusinessValue,
    timeCriticality: nextTimeCriticality,
    riskReduction: nextRiskReduction,
    effort: nextEffort,
    wsjfScore,
  });

  await activityRepository.createActivity({
    epicId: updated.id,
    entityType: "epic",
    entityId: updated.id,
    message: `Epic "${updated.title}" updated.`,
  });

  return updated;
};

const deleteEpic = async (epicId) => {
  const existing = await epicRepository.getEpicById(epicId);
  if (!existing) {
    throw new AppError("Epic not found", 404);
  }
  await epicRepository.deleteEpicById(epicId);
  await activityRepository.createActivity({
    epicId: existing.id,
    entityType: "epic",
    entityId: existing.id,
    message: `Epic "${existing.title}" was deleted.`,
  });
  return { id: epicId };
};

module.exports = {
  createEpic,
  listEpics,
  getEpic,
  updateEpic,
  deleteEpic,
};

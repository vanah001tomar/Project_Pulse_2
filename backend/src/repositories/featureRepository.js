const prisma = require("../db/prisma");
const { withDateOnlyFields, parseDateOnlyInput } = require("../utils/prismaUtils");

const featureSelect = {
  id: true,
  epicId: true,
  title: true,
  description: true,
  status: true,
  startDate: true,
  targetDate: true,
  completedDate: true,
  owner: true,
  businessValue: true,
  timeCriticality: true,
  riskReduction: true,
  effort: true,
  wsjfScore: true,
  createdAt: true,
  updatedAt: true,
  dependencies: {
    select: {
      blockerId: true,
    },
  },
};

const mapFeature = (feature) => {
  if (!feature) return feature;
  const blockedBy = Array.isArray(feature.dependencies)
    ? feature.dependencies.map((dep) => dep.blockerId).sort((a, b) => a - b)
    : [];
  const base = withDateOnlyFields(feature, ["startDate", "targetDate", "completedDate"]);
  const { dependencies, ...rest } = base;
  return {
    ...rest,
    blockedBy,
  };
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
  wsjfScore,
}) => {
  const feature = await prisma.feature.create({
    data: {
      epicId,
      title,
      description: description || null,
      status,
      startDate: parseDateOnlyInput(startDate),
      targetDate: parseDateOnlyInput(targetDate),
      completedDate: parseDateOnlyInput(completedDate),
      owner: owner || null,
      businessValue,
      timeCriticality,
      riskReduction,
      effort,
      wsjfScore,
    },
    select: featureSelect,
  });
  return mapFeature(feature);
};

const getAllFeaturesByEpic = async (epicId) => {
  const features = await prisma.feature.findMany({
    where: { epicId },
    orderBy: { id: "asc" },
    select: featureSelect,
  });
  return features.map(mapFeature);
};

const getAllFeatures = async () => {
  const features = await prisma.feature.findMany({
    orderBy: { id: "asc" },
    select: featureSelect,
  });
  return features.map(mapFeature);
};

const getFeatureById = async (featureId) => {
  const feature = await prisma.feature.findUnique({
    where: { id: featureId },
    select: featureSelect,
  });
  return feature ? mapFeature(feature) : null;
};

const updateFeatureById = async ({
  featureId,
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
  wsjfScore,
}) => {
  const feature = await prisma.feature.update({
    where: { id: featureId },
    data: {
      title,
      description,
      status,
      startDate: parseDateOnlyInput(startDate),
      targetDate: parseDateOnlyInput(targetDate),
      completedDate: parseDateOnlyInput(completedDate),
      owner: owner || null,
      businessValue,
      timeCriticality,
      riskReduction,
      effort,
      wsjfScore,
    },
    select: featureSelect,
  });
  return mapFeature(feature);
};

const deleteFeatureById = async (featureId) => {
  return prisma.feature.delete({
    where: { id: featureId },
    select: { id: true },
  });
};

module.exports = {
  createFeature,
  getAllFeatures,
  getAllFeaturesByEpic,
  getFeatureById,
  updateFeatureById,
  deleteFeatureById,
};

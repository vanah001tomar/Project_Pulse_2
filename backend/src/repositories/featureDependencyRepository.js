const prisma = require("../db/prisma");

const replaceDependencies = async (featureId, blockerIds) => {
  await prisma.featureDependency.deleteMany({
    where: { featureId },
  });

  if (!blockerIds || blockerIds.length === 0) {
    return [];
  }

  await prisma.featureDependency.createMany({
    data: blockerIds.map((blockerId) => ({
      featureId,
      blockerId,
    })),
  });

  return blockerIds.map((blockerId) => ({ blockerId }));
};

const listDependenciesForFeature = async (featureId) => {
  const rows = await prisma.featureDependency.findMany({
    where: { featureId },
    orderBy: { blockerId: "asc" },
    select: { blockerId: true },
  });
  return rows.map((row) => row.blockerId);
};

module.exports = {
  replaceDependencies,
  listDependenciesForFeature,
};

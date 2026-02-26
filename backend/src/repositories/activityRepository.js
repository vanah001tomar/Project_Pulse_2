const prisma = require("../db/prisma");

const activitySelect = {
  id: true,
  epicId: true,
  entityType: true,
  entityId: true,
  message: true,
  occurredAt: true,
};

const createActivity = async ({ epicId, entityType, entityId, message }) => {
  return prisma.activity.create({
    data: {
      epicId: epicId || null,
      entityType,
      entityId: entityId || null,
      message,
    },
    select: activitySelect,
  });
};

const listActivityByEpic = async (epicId, limit = 20) => {
  return prisma.activity.findMany({
    where: { epicId },
    orderBy: { occurredAt: "desc" },
    take: limit,
    select: activitySelect,
  });
};

module.exports = {
  createActivity,
  listActivityByEpic,
};

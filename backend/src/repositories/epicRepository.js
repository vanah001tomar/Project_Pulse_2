const prisma = require("../db/prisma");
const { withDateOnlyFields, parseDateOnlyInput } = require("../utils/prismaUtils");

const epicSelect = {
  id: true,
  themeId: true,
  title: true,
  description: true,
  status: true,
  startDate: true,
  targetDate: true,
  owner: true,
  businessValue: true,
  timeCriticality: true,
  riskReduction: true,
  effort: true,
  wsjfScore: true,
  createdAt: true,
  updatedAt: true,
};

const mapEpic = (epic) => withDateOnlyFields(epic, ["startDate", "targetDate"]);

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
  wsjfScore,
}) => {
  const epic = await prisma.epic.create({
    data: {
      themeId,
      title,
      description: description || null,
      status,
      startDate: parseDateOnlyInput(startDate),
      targetDate: parseDateOnlyInput(targetDate),
      owner: owner || null,
      businessValue,
      timeCriticality,
      riskReduction,
      effort,
      wsjfScore,
    },
    select: epicSelect,
  });
  return mapEpic(epic);
};

const getEpicsByThemeId = async (themeId) => {
  const epics = await prisma.epic.findMany({
    where: { themeId },
    orderBy: { id: "asc" },
    select: epicSelect,
  });
  return epics.map(mapEpic);
};

const getAllEpics = async () => {
  const epics = await prisma.epic.findMany({
    orderBy: { id: "asc" },
    select: epicSelect,
  });
  return epics.map(mapEpic);
};

const getEpicById = async (epicId) => {
  const epic = await prisma.epic.findUnique({
    where: { id: epicId },
    select: epicSelect,
  });
  return epic ? mapEpic(epic) : null;
};

const updateEpicById = async ({
  epicId,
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
  wsjfScore,
}) => {
  const epic = await prisma.epic.update({
    where: { id: epicId },
    data: {
      title,
      description,
      status,
      startDate: parseDateOnlyInput(startDate),
      targetDate: parseDateOnlyInput(targetDate),
      owner: owner || null,
      businessValue,
      timeCriticality,
      riskReduction,
      effort,
      wsjfScore,
    },
    select: epicSelect,
  });
  return mapEpic(epic);
};

const deleteEpicById = async (epicId) => {
  return prisma.epic.delete({
    where: { id: epicId },
    select: { id: true },
  });
};

module.exports = {
  createEpic,
  getAllEpics,
  getEpicsByThemeId,
  getEpicById,
  updateEpicById,
  deleteEpicById,
};

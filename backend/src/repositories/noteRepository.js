const prisma = require("../db/prisma");

const noteSelect = {
  id: true,
  epicId: true,
  title: true,
  detail: true,
  category: true,
  createdAt: true,
};

const createNote = async ({ epicId, title, detail, category }) => {
  return prisma.epicNote.create({
    data: {
      epicId,
      title,
      detail,
      category,
    },
    select: noteSelect,
  });
};

const listNotesByEpic = async (epicId) => {
  return prisma.epicNote.findMany({
    where: { epicId },
    orderBy: { createdAt: "desc" },
    select: noteSelect,
  });
};

const deleteNoteById = async (noteId) => {
  return prisma.epicNote.delete({
    where: { id: noteId },
    select: { id: true },
  });
};

module.exports = {
  createNote,
  listNotesByEpic,
  deleteNoteById,
};

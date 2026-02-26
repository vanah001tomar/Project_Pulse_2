const AppError = require("../errors/AppError");
const activityService = require("../services/activityService");

const listActivity = async (req, res) => {
  const { epicId } = req.params;
  const parsedEpicId = Number(epicId);
  const limit = req.query.limit ? Number(req.query.limit) : 20;

  if (!Number.isInteger(parsedEpicId) || parsedEpicId <= 0) {
    throw new AppError("epicId must be a positive integer", 400);
  }

  if (!Number.isInteger(limit) || limit <= 0 || limit > 100) {
    throw new AppError("limit must be between 1 and 100", 400);
  }

  const activity = await activityService.listActivity(parsedEpicId, limit);
  res.status(200).json({ data: activity });
};

module.exports = {
  listActivity,
};

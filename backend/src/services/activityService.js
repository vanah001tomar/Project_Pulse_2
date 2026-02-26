const activityRepository = require("../repositories/activityRepository");

const listActivity = async (epicId, limit) => {
  return activityRepository.listActivityByEpic(epicId, limit);
};

module.exports = {
  listActivity,
};

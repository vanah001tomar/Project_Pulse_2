const VALID_STATUSES = ["Planned", "In Progress", "Done"];

const normalizeString = (value) => {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

const calculateWSJF = ({ businessValue = 0, timeCriticality = 0, riskReduction = 0, effort = 1 }) => {
  const effortValue = Number.isFinite(effort) && effort > 0 ? effort : 1;
  const numerator =
    (Number.isFinite(businessValue) ? businessValue : 0) +
    (Number.isFinite(timeCriticality) ? timeCriticality : 0) +
    (Number.isFinite(riskReduction) ? riskReduction : 0);
  return Math.round((numerator / effortValue) * 100) / 100;
};

module.exports = {
  VALID_STATUSES,
  normalizeString,
  calculateWSJF,
};

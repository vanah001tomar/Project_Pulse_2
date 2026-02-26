const padTwo = (value) => String(value).padStart(2, "0");

const parseDateOnlyInput = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00.000Z`);
  }
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
};

const formatDateOnly = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return `${date.getUTCFullYear()}-${padTwo(date.getUTCMonth() + 1)}-${padTwo(
    date.getUTCDate()
  )}`;
};

const withDateOnlyFields = (record, fields) => {
  if (!record) return record;
  const next = { ...record };
  fields.forEach((field) => {
    next[field] = formatDateOnly(record[field]);
  });
  return next;
};

module.exports = {
  parseDateOnlyInput,
  formatDateOnly,
  withDateOnlyFields,
};

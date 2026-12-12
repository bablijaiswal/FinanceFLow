// All dates are stored at UTC midnight so a "day" never shifts between time zones.
exports.monthRange = (year, month) => ({
  start: new Date(Date.UTC(year, month - 1, 1)),
  end: new Date(Date.UTC(year, month, 1)),
});
exports.daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

exports.parseYM = (q) => {
  const now = new Date();
  const year = parseInt(q.year, 10) || now.getUTCFullYear();
  const month = Math.min(12, Math.max(1, parseInt(q.month, 10) || now.getUTCMonth() + 1));
  return { year, month };
};

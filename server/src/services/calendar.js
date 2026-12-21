const { query } = require('../db');

const MAX_RANGE_DAYS = 366;

function parseDateOnly(value, label) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw Object.assign(new Error(`${label} must use YYYY-MM-DD format.`), { status: 400 });
  }
  const date = new Date(`${value}T12:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw Object.assign(new Error(`${label} is not a valid calendar date.`), { status: 400 });
  }
  return date;
}

function validateDateRange(from, to, maxDays = MAX_RANGE_DAYS) {
  const start = parseDateOnly(from, 'Start date');
  const end = parseDateOnly(to, 'End date');
  if (end < start) {
    throw Object.assign(new Error('End date must be on or after start date.'), { status: 400 });
  }
  const dayCount = Math.floor((end.getTime() - start.getTime()) / 86_400_000) + 1;
  if (dayCount > maxDays) {
    throw Object.assign(new Error(`Date range cannot exceed ${maxDays} days.`), { status: 400 });
  }
  return { start, end, dayCount };
}

async function workingDates(from, to) {
  const { start, end } = validateDateRange(from, to);
  const holidays = await query(
    'SELECT holiday_date::text date FROM holidays WHERE holiday_date BETWEEN $1 AND $2',
    [from, to]
  );
  const holidaySet = new Set(holidays.rows.map((item) => item.date));
  const days = [];
  for (const date = new Date(start); date <= end; date.setUTCDate(date.getUTCDate() + 1)) {
    const value = date.toISOString().slice(0, 10);
    if (date.getUTCDay() !== 0 && !holidaySet.has(value)) days.push(value);
  }
  return days;
}

module.exports = { workingDates, validateDateRange };

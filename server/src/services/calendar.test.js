const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDateRange } = require('./calendar');

test('accepts valid inclusive date ranges across month and year boundaries', () => {
  const result = validateDateRange('2026-12-30', '2027-01-02');
  assert.equal(result.dayCount, 4);
  assert.equal(result.start.toISOString().slice(0, 10), '2026-12-30');
  assert.equal(result.end.toISOString().slice(0, 10), '2027-01-02');
});

test('rejects invalid formats and impossible calendar dates', () => {
  for (const value of ['2026/12/21', '2026-2-01', '2026-02-30', '', null]) {
    assert.throws(() => validateDateRange(value, '2026-12-21'), { status: 400 });
  }
  assert.throws(() => validateDateRange('2026-12-01', '2026-13-01'), { status: 400 });
});

test('rejects reversed and excessively long date ranges', () => {
  assert.throws(() => validateDateRange('2026-12-22', '2026-12-21'), /End date/);
  assert.throws(() => validateDateRange('2025-01-01', '2026-01-02'), /cannot exceed 366 days/);
});

test('accepts the maximum supported inclusive range', () => {
  assert.equal(validateDateRange('2025-01-01', '2026-01-01').dayCount, 366);
});

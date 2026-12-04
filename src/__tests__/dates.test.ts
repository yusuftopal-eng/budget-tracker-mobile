import { addMonths, dayLabel, daysInMonth, isValidIsoDate, monthLabel, monthsBetween } from '@/domain/dates';

test('month arithmetic crosses year boundaries', () => {
  expect(addMonths('2026-12', 1)).toBe('2027-01');
  expect(addMonths('2026-01', -1)).toBe('2025-12');
  expect(addMonths('2026-03', -14)).toBe('2025-01');
  expect(monthsBetween('2026-11', '2027-02')).toEqual(['2026-11', '2026-12', '2027-01', '2027-02']);
  expect(monthsBetween('2026-05', '2026-04')).toEqual([]);
});

test('days in month handles leap years', () => {
  expect(daysInMonth('2028-02')).toBe(29);
  expect(daysInMonth('2026-02')).toBe(28);
  expect(daysInMonth('2026-04')).toBe(30);
});

test('validates real calendar dates only', () => {
  expect(isValidIsoDate('2026-02-28')).toBe(true);
  expect(isValidIsoDate('2026-02-30')).toBe(false);
  expect(isValidIsoDate('2026-2-3')).toBe(false);
});

test('Turkish labels', () => {
  expect(monthLabel('2026-08')).toBe('Ağustos 2026');
  expect(dayLabel('2026-11-29', '2026-11-29')).toBe('Bugün');
  expect(dayLabel('2026-11-28', '2026-11-29')).toBe('Dün');
  expect(dayLabel('2026-03-01', '2026-03-02')).toBe('Dün');
  expect(dayLabel('2026-11-22', '2026-11-29')).toBe('22 Kasım Pazar');
  expect(dayLabel('2025-12-31', '2026-11-29')).toBe('31 Aralık 2025 Çarşamba');
});

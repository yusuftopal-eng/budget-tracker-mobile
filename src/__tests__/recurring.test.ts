import { dueRecurring } from '@/domain/recurring';
import type { RecurringRule } from '@/domain/types';

const rule = (over: Partial<RecurringRule> = {}): RecurringRule => ({
  id: 'rent',
  type: 'expense',
  amount: 1800000,
  categoryId: 'rent',
  note: 'Kira',
  dayOfMonth: 5,
  startMonth: '2026-11',
  lastGenerated: null,
  active: true,
  ...over,
});

test('nothing is due before the day of the month', () => {
  expect(dueRecurring([rule()], '2026-11-04').transactions).toEqual([]);
});

test('generates on the day and records the month', () => {
  const run = dueRecurring([rule()], '2026-11-05');
  expect(run.transactions.map((t) => t.date)).toEqual(['2026-11-05']);
  expect(run.updates).toEqual({ rent: '2026-11' });
});

test('is idempotent once the month is recorded', () => {
  expect(dueRecurring([rule({ lastGenerated: '2026-11' })], '2026-11-30').transactions).toEqual([]);
});

test('catches up months missed while the app was closed', () => {
  const run = dueRecurring([rule({ lastGenerated: '2026-11' })], '2027-02-10');
  expect(run.transactions.map((t) => t.date)).toEqual(['2026-12-05', '2027-01-05', '2027-02-05']);
  expect(run.updates.rent).toBe('2027-02');
});

test('clamps the 31st to the last day of shorter months', () => {
  const run = dueRecurring([rule({ dayOfMonth: 31, startMonth: '2027-02' })], '2027-04-30');
  expect(run.transactions.map((t) => t.date)).toEqual(['2027-02-28', '2027-03-31', '2027-04-30']);
});

test('skips paused rules', () => {
  expect(dueRecurring([rule({ active: false })], '2027-01-01').transactions).toEqual([]);
});

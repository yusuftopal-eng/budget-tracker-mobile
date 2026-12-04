import { DEFAULT_CATEGORIES } from '@/domain/defaults';
import { budgetStatuses, filterTransactions, groupByDay, monthSummary } from '@/domain/summary';
import type { Transaction } from '@/domain/types';

const tx = (
  id: string,
  type: Transaction['type'],
  amount: number,
  categoryId: string,
  date: string,
  note = '',
): Transaction => ({
  id,
  type,
  amount,
  categoryId,
  date,
  note,
});

const data: Transaction[] = [
  tx('1', 'income', 5000000, 'salary', '2026-11-01'),
  tx('2', 'expense', 500000, 'market', '2026-11-03', 'Haftalık alışveriş'),
  tx('3', 'expense', 150000, 'market', '2026-11-10'),
  tx('4', 'expense', 320000, 'food', '2026-11-10', 'Doğum günü yemeği'),
  tx('5', 'expense', 999999, 'market', '2026-10-31'),
];

test('month summary totals only that month', () => {
  const s = monthSummary(data, '2026-11');
  expect(s).toMatchObject({ income: 5000000, expense: 970000, balance: 4030000 });
  expect(s.expenseByCategory.map((c) => [c.categoryId, c.total])).toEqual([
    ['market', 650000],
    ['food', 320000],
  ]);
  expect(s.expenseByCategory[0].share).toBeCloseTo(650000 / 970000);
});

test('budget states: ok, warning at 80 %, over above 100 %', () => {
  const cats = DEFAULT_CATEGORIES.map((c) =>
    c.id === 'market' ? { ...c, budget: 600000 } : c.id === 'food' ? { ...c, budget: 400000 } : { ...c, budget: null },
  );
  const statuses = budgetStatuses(cats, monthSummary(data, '2026-11'));
  expect(statuses.map((b) => [b.category.id, b.state])).toEqual([
    ['market', 'over'],
    ['food', 'warning'],
  ]);
  expect(statuses[0].remaining).toBe(-50000);
});

test('groups by day newest first with daily net', () => {
  const groups = groupByDay(data.filter((t) => t.date.startsWith('2026-11')));
  expect(groups.map((g) => g.date)).toEqual(['2026-11-10', '2026-11-03', '2026-11-01']);
  expect(groups[0].net).toBe(-470000);
});

test('search ignores case and Turkish characters and matches category names', () => {
  const ids = (q: string) => filterTransactions(data, DEFAULT_CATEGORIES, { query: q }).map((t) => t.id);
  expect(ids('DOGUM')).toEqual(['4']);
  expect(ids('alisveris')).toEqual(['2']);
  expect(ids('yeme')).toEqual(['4']);
  expect(filterTransactions(data, DEFAULT_CATEGORIES, { type: 'income' })).toHaveLength(1);
  expect(filterTransactions(data, DEFAULT_CATEGORIES, { month: '2026-10' }).map((t) => t.id)).toEqual(['5']);
});

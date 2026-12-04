import { monthOf } from './dates';
import type { Category, IsoDate, Kurus, MonthKey, Transaction } from './types';

export interface CategoryTotal {
  categoryId: string;
  total: Kurus;
  /** Share of the month's expenses (or income), 0–1. */
  share: number;
}

export interface MonthSummary {
  month: MonthKey;
  income: Kurus;
  expense: Kurus;
  balance: Kurus;
  expenseByCategory: CategoryTotal[];
  incomeByCategory: CategoryTotal[];
}

function totals(txs: Transaction[]): CategoryTotal[] {
  const map = new Map<string, Kurus>();
  for (const t of txs) map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount);
  const sum = txs.reduce((s, t) => s + t.amount, 0);
  return [...map.entries()]
    .map(([categoryId, total]) => ({ categoryId, total, share: sum ? total / sum : 0 }))
    .sort((a, b) => b.total - a.total);
}

export function monthSummary(transactions: Transaction[], month: MonthKey): MonthSummary {
  const inMonth = transactions.filter((t) => monthOf(t.date) === month);
  const expenses = inMonth.filter((t) => t.type === 'expense');
  const incomes = inMonth.filter((t) => t.type === 'income');
  const income = incomes.reduce((s, t) => s + t.amount, 0);
  const expense = expenses.reduce((s, t) => s + t.amount, 0);
  return {
    month,
    income,
    expense,
    balance: income - expense,
    expenseByCategory: totals(expenses),
    incomeByCategory: totals(incomes),
  };
}

export type BudgetState = 'ok' | 'warning' | 'over';

export interface BudgetStatus {
  category: Category;
  spent: Kurus;
  limit: Kurus;
  remaining: Kurus;
  ratio: number;
  state: BudgetState;
}

/** Budget progress for every expense category that has a limit. Warning starts at 80 % of the limit. */
export function budgetStatuses(categories: Category[], summary: MonthSummary): BudgetStatus[] {
  const spentBy = new Map(summary.expenseByCategory.map((c) => [c.categoryId, c.total]));
  return categories
    .filter((c) => c.type === 'expense' && c.budget)
    .map((category) => {
      const limit = category.budget as Kurus;
      const spent = spentBy.get(category.id) ?? 0;
      const ratio = spent / limit;
      const state: BudgetState = ratio > 1 ? 'over' : ratio >= 0.8 ? 'warning' : 'ok';
      return { category, spent, limit, remaining: limit - spent, ratio, state };
    })
    .sort((a, b) => b.ratio - a.ratio);
}

export interface DayGroup {
  date: IsoDate;
  net: Kurus;
  data: Transaction[];
}

/** Groups transactions by day, newest first, with each day's net amount. */
export function groupByDay(transactions: Transaction[]): DayGroup[] {
  const map = new Map<IsoDate, Transaction[]>();
  for (const t of [...transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))) {
    const list = map.get(t.date) ?? [];
    list.push(t);
    map.set(t.date, list);
  }
  return [...map.entries()].map(([date, data]) => ({
    date,
    data,
    net: data.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0),
  }));
}

export interface TxFilter {
  query?: string;
  type?: 'all' | 'expense' | 'income';
  month?: MonthKey | null;
}

const fold = (s: string) => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

export function filterTransactions(txs: Transaction[], categories: Category[], f: TxFilter): Transaction[] {
  const names = new Map(categories.map((c) => [c.id, fold(c.name)]));
  const q = f.query ? fold(f.query.trim()) : '';
  return txs.filter(
    (t) =>
      (!f.type || f.type === 'all' || t.type === f.type) &&
      (!f.month || monthOf(t.date) === f.month) &&
      (!q || fold(t.note).includes(q) || (names.get(t.categoryId) ?? '').includes(q)),
  );
}

import { addMonths, daysInMonth, monthOf, monthsBetween } from './dates';
import type { IsoDate, MonthKey, RecurringRule, Transaction } from './types';

export interface RecurringRun {
  transactions: Omit<Transaction, 'id'>[];
  /** New `lastGenerated` per rule id, only for rules that produced something. */
  updates: Record<string, MonthKey>;
}

/**
 * Generates the transactions recurring rules owe up to `todayDate`.
 *
 * Idempotent: running it twice on the same day creates nothing the second time, because each rule remembers the
 * last month it generated. Months missed while the app was closed are caught up. A rule's day is clamped to the
 * month's length, so "31st" means the last day of shorter months.
 */
export function dueRecurring(rules: RecurringRule[], todayDate: IsoDate): RecurringRun {
  const current = monthOf(todayDate);
  const todayDay = Number(todayDate.slice(8, 10));
  const run: RecurringRun = { transactions: [], updates: {} };

  for (const rule of rules) {
    if (!rule.active) continue;
    const from = rule.lastGenerated ? addMonths(rule.lastGenerated, 1) : rule.startMonth;
    let last: MonthKey | null = null;
    for (const month of monthsBetween(from, current)) {
      const day = Math.min(rule.dayOfMonth, daysInMonth(month));
      if (month === current && day > todayDay) break; // not due yet this month
      run.transactions.push({
        type: rule.type,
        amount: rule.amount,
        categoryId: rule.categoryId,
        note: rule.note,
        date: `${month}-${String(day).padStart(2, '0')}`,
        recurringId: rule.id,
      });
      last = month;
    }
    if (last) run.updates[rule.id] = last;
  }
  return run;
}

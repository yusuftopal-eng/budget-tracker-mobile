import { useBudget } from '@/store/budget-store';

beforeEach(() => useBudget.getState().reset());

test('adds, updates and deletes transactions', () => {
  const { addTransaction, updateTransaction, deleteTransaction } = useBudget.getState();
  const tx = addTransaction({ type: 'expense', amount: 1000, categoryId: 'market', date: '2026-11-01', note: 'a' });
  updateTransaction(tx.id, { ...tx, amount: 2000 });
  expect(useBudget.getState().transactions).toEqual([{ ...tx, amount: 2000 }]);
  deleteTransaction(tx.id);
  expect(useBudget.getState().transactions).toEqual([]);
});

test('recurring rules generate once per month, even when run repeatedly', () => {
  const { addRecurring, runRecurring } = useBudget.getState();
  addRecurring({ type: 'income', amount: 4500000, categoryId: 'salary', note: 'Maaş', dayOfMonth: 1 }, '2026-10');
  expect(runRecurring('2026-11-15')).toBe(2);
  expect(runRecurring('2026-11-15')).toBe(0);
  expect(runRecurring('2026-12-01')).toBe(1);
  expect(
    useBudget
      .getState()
      .transactions.map((t) => t.date)
      .sort(),
  ).toEqual(['2026-10-01', '2026-11-01', '2026-12-01']);
});

test('deleting a recurring rule keeps its history', () => {
  const { addRecurring, runRecurring, deleteRecurring } = useBudget.getState();
  const rule = addRecurring(
    { type: 'expense', amount: 100, categoryId: 'bills', note: 'Abonelik', dayOfMonth: 1 },
    '2026-11',
  );
  runRecurring('2026-11-02');
  deleteRecurring(rule.id);
  expect(useBudget.getState().transactions).toHaveLength(1);
  expect(useBudget.getState().recurring).toEqual([]);
});

test('demo data does not double-count the recurring rent', () => {
  useBudget.getState().loadDemoData('2026-11-29');
  const before = useBudget.getState().transactions.length;
  expect(useBudget.getState().runRecurring('2026-11-29')).toBe(0);
  expect(useBudget.getState().transactions).toHaveLength(before);
});

test('budgets can be set and cleared', () => {
  useBudget.getState().setBudget('fun', 50000);
  expect(useBudget.getState().categories.find((c) => c.id === 'fun')?.budget).toBe(50000);
  useBudget.getState().setBudget('fun', null);
  expect(useBudget.getState().categories.find((c) => c.id === 'fun')?.budget).toBeNull();
});

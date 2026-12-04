import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { addMonths, monthLabel, monthOf, today } from '@/domain/dates';
import { DEFAULT_CATEGORIES } from '@/domain/defaults';
import { dueRecurring } from '@/domain/recurring';
import type { Category, IsoDate, Kurus, RecurringRule, Transaction } from '@/domain/types';

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export type TransactionInput = Omit<Transaction, 'id'>;
export type RecurringInput = Pick<RecurringRule, 'type' | 'amount' | 'categoryId' | 'note' | 'dayOfMonth'>;

interface BudgetState {
  categories: Category[];
  transactions: Transaction[];
  recurring: RecurringRule[];
  hydrated: boolean;

  addTransaction: (input: TransactionInput) => Transaction;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;

  addRecurring: (input: RecurringInput, startMonth?: string) => RecurringRule;
  setRecurringActive: (id: string, active: boolean) => void;
  deleteRecurring: (id: string) => void;
  /** Creates transactions owed by recurring rules; returns how many were added. */
  runRecurring: (on?: IsoDate) => number;

  setBudget: (categoryId: string, budget: Kurus | null) => void;
  loadDemoData: (on?: IsoDate) => void;
  reset: () => void;
}

const initial = { categories: DEFAULT_CATEGORIES, transactions: [] as Transaction[], recurring: [] as RecurringRule[] };

export const useBudget = create<BudgetState>()(
  persist(
    (set, get) => ({
      ...initial,
      hydrated: false,

      addTransaction: (input) => {
        const tx = { ...input, id: newId() };
        set((s) => ({ transactions: [...s.transactions, tx] }));
        return tx;
      },
      updateTransaction: (id, input) =>
        set((s) => ({ transactions: s.transactions.map((t) => (t.id === id ? { ...input, id } : t)) })),
      deleteTransaction: (id) => set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),

      addRecurring: (input, startMonth = monthOf(today())) => {
        const rule: RecurringRule = { ...input, id: newId(), startMonth, lastGenerated: null, active: true };
        set((s) => ({ recurring: [...s.recurring, rule] }));
        return rule;
      },
      setRecurringActive: (id, active) =>
        set((s) => ({ recurring: s.recurring.map((r) => (r.id === id ? { ...r, active } : r)) })),
      // Deleting a rule keeps the transactions it already created; they are real history.
      deleteRecurring: (id) => set((s) => ({ recurring: s.recurring.filter((r) => r.id !== id) })),
      runRecurring: (on = today()) => {
        const { transactions, updates } = dueRecurring(get().recurring, on);
        if (!transactions.length) return 0;
        set((s) => ({
          transactions: [...s.transactions, ...transactions.map((t) => ({ ...t, id: newId() }))],
          recurring: s.recurring.map((r) => (updates[r.id] ? { ...r, lastGenerated: updates[r.id] } : r)),
        }));
        return transactions.length;
      },

      setBudget: (categoryId, budget) =>
        set((s) => ({ categories: s.categories.map((c) => (c.id === categoryId ? { ...c, budget } : c)) })),

      loadDemoData: (on = today()) => {
        const month = monthOf(on);
        const prev = addMonths(month, -1);
        const day = Number(on.slice(8, 10));
        const d = (m: string, dd: number) => `${m}-${String(Math.min(dd, m === month ? day : 28)).padStart(2, '0')}`;
        const demo: TransactionInput[] = [
          {
            type: 'income',
            amount: 4500000,
            categoryId: 'salary',
            note: `${monthLabel(month).split(' ')[0]} maaşı`,
            date: d(month, 1),
          },
          { type: 'expense', amount: 1800000, categoryId: 'rent', note: 'Ev kirası', date: d(month, 2) },
          { type: 'expense', amount: 184550, categoryId: 'market', note: 'Haftalık alışveriş', date: d(month, 3) },
          { type: 'expense', amount: 92000, categoryId: 'bills', note: 'Elektrik', date: d(month, 5) },
          { type: 'expense', amount: 64990, categoryId: 'bills', note: 'İnternet', date: d(month, 6) },
          { type: 'expense', amount: 120000, categoryId: 'transport', note: 'Akbil dolum', date: d(month, 7) },
          { type: 'expense', amount: 236000, categoryId: 'food', note: 'Arkadaşlarla akşam yemeği', date: d(month, 9) },
          { type: 'income', amount: 750000, categoryId: 'freelance', note: 'Web sitesi işi', date: d(month, 12) },
          {
            type: 'expense',
            amount: 312075,
            categoryId: 'market',
            note: 'Aylık temizlik + market',
            date: d(month, 14),
          },
          { type: 'expense', amount: 89900, categoryId: 'fun', note: 'Konser bileti', date: d(month, 16) },
          { type: 'expense', amount: 145000, categoryId: 'food', note: 'Kahve ve öğle yemekleri', date: d(month, 20) },
          { type: 'expense', amount: 59900, categoryId: 'education', note: 'Online kurs', date: d(month, 22) },
          {
            type: 'income',
            amount: 4500000,
            categoryId: 'salary',
            note: `${monthLabel(prev).split(' ')[0]} maaşı`,
            date: d(prev, 1),
          },
          { type: 'expense', amount: 1800000, categoryId: 'rent', note: 'Ev kirası', date: d(prev, 2) },
          { type: 'expense', amount: 512000, categoryId: 'market', note: 'Market', date: d(prev, 10) },
          { type: 'expense', amount: 140000, categoryId: 'bills', note: 'Doğalgaz', date: d(prev, 15) },
        ];
        set({ ...initial, transactions: demo.map((t) => ({ ...t, id: newId() })) });
        const rule = get().addRecurring(
          { type: 'expense', amount: 1800000, categoryId: 'rent', note: 'Ev kirası', dayOfMonth: 2 },
          month,
        );
        set((s) => ({ recurring: s.recurring.map((r) => (r.id === rule.id ? { ...r, lastGenerated: month } : r)) }));
      },

      reset: () => set({ ...initial }),
    }),
    {
      name: 'budget-tracker',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ categories, transactions, recurring }) => ({ categories, transactions, recurring }),
      onRehydrateStorage: () => () => {
        useBudget.setState({ hydrated: true });
      },
    },
  ),
);

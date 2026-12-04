import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import TransactionScreen from '@/app/transaction/[id]';
import { useBudget } from '@/store/budget-store';

beforeEach(() => useBudget.getState().reset());

const routes = { index: () => null, 'transaction/[id]': TransactionScreen };

test('validates and saves a new expense', async () => {
  await renderRouter(routes, { initialUrl: '/transaction/new' });

  await fireEvent.press(screen.getByText('Kaydet'));
  expect(screen.getByText('Geçerli bir tutar girin (ör. 1.250,50).')).toBeTruthy();
  expect(screen.getByText('Bir kategori seçin.')).toBeTruthy();
  expect(useBudget.getState().transactions).toHaveLength(0);

  await fireEvent.changeText(screen.getByLabelText('Tutar'), '1.249,90');
  await fireEvent.press(screen.getByText('Market'));
  await fireEvent.changeText(screen.getByLabelText('Not'), '  Haftalık alışveriş ');
  await fireEvent.press(screen.getByText('Kaydet'));

  const [tx] = useBudget.getState().transactions;
  expect(tx).toMatchObject({ type: 'expense', amount: 124990, categoryId: 'market', note: 'Haftalık alışveriş' });
  expect(screen).toHavePathname('/');
});

test('a repeating income creates a rule that will not duplicate this month', async () => {
  await renderRouter(routes, { initialUrl: '/transaction/new' });
  await fireEvent.press(screen.getByText('Gelir'));
  await fireEvent.changeText(screen.getByLabelText('Tutar'), '45000');
  await fireEvent.press(screen.getByText('Maaş'));
  await fireEvent(screen.getByLabelText('Her ay tekrarla'), 'valueChange', true);
  await fireEvent.press(screen.getByText('Kaydet'));

  const { transactions, recurring, runRecurring } = useBudget.getState();
  expect(recurring).toHaveLength(1);
  expect(transactions[0].recurringId).toBe(recurring[0].id);
  expect(runRecurring()).toBe(0);
});

import { toCsv } from '@/domain/csv';
import { DEFAULT_CATEGORIES } from '@/domain/defaults';

test('Excel-friendly CSV with BOM, semicolons, signed decimal-comma amounts and escaping', () => {
  const csv = toCsv(
    [
      { id: '1', type: 'expense', amount: 123456, categoryId: 'market', date: '2026-11-03', note: 'Süt; "organik"' },
      { id: '2', type: 'income', amount: 5000000, categoryId: 'salary', date: '2026-11-05', note: '' },
    ],
    DEFAULT_CATEGORIES,
  );
  expect(csv.startsWith('﻿')).toBe(true);
  expect(csv.slice(1).split('\r\n')).toEqual([
    'Tarih;Tür;Kategori;Tutar;Not',
    '2026-11-05;Gelir;Maaş;50000,00;',
    '2026-11-03;Gider;Market;-1234,56;"Süt; ""organik"""',
    '',
  ]);
});

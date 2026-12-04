import type { Category, Transaction } from './types';

const SEP = ';'; // Excel in Turkish locale expects ';' because ',' is the decimal separator

function cell(value: string): string {
  return /[";\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** CSV that opens correctly in Turkish Excel: BOM for UTF-8, ';' separator, decimal comma, newest first. */
export function toCsv(transactions: Transaction[], categories: Category[]): string {
  const names = new Map(categories.map((c) => [c.id, c.name]));
  const header = ['Tarih', 'Tür', 'Kategori', 'Tutar', 'Not'].join(SEP);
  const rows = [...transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((t) =>
      [
        t.date,
        t.type === 'income' ? 'Gelir' : 'Gider',
        cell(names.get(t.categoryId) ?? 'Silinmiş kategori'),
        (((t.type === 'income' ? 1 : -1) * t.amount) / 100).toFixed(2).replace('.', ','),
        cell(t.note),
      ].join(SEP),
    );
  return '﻿' + [header, ...rows].join('\r\n') + '\r\n';
}

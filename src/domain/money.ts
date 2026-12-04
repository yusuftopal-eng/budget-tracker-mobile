import type { Kurus } from './types';

const formatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 });
const compact = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });

/** 123456 → "₺1.234,56" */
export function formatMoney(amount: Kurus): string {
  return formatter.format(amount / 100);
}

/** 123456 → "1.235" (whole lira, for chart labels) */
export function formatCompact(amount: Kurus): string {
  return compact.format(Math.round(amount / 100));
}

/**
 * Parses what a Turkish user types into kuruş: "1.234,56", "1234,5", "1234.56", "₺ 250".
 * Returns null for anything that is not a positive amount.
 */
export function parseMoney(input: string): Kurus | null {
  const s = input.replace(/[₺\s]|TL/gi, '');
  if (!s || /[^\d.,]/.test(s)) return null;
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');

  let whole: string;
  let frac = '';
  if (lastComma > -1 && lastDot > -1) {
    // Both present: the later one is the decimal separator, the other groups thousands.
    const decimalAt = Math.max(lastComma, lastDot);
    const thousands = decimalAt === lastComma ? '.' : ',';
    whole = s.slice(0, decimalAt);
    frac = s.slice(decimalAt + 1);
    if (!groupedOk(whole, thousands)) return null;
    whole = whole.split(thousands).join('');
  } else if (lastComma > -1 || lastDot > -1) {
    const sep = lastComma > -1 ? ',' : '.';
    const parts = s.split(sep);
    // "1.234" and "1.234.567" group thousands (Turkish style); "12,5" / "12.50" carry decimals.
    const looksGrouped = parts.length > 2 || parts[1].length === 3;
    if (looksGrouped && sep === '.') {
      if (!groupedOk(s, '.')) return null;
      whole = parts.join('');
    } else if (parts.length === 2) {
      [whole, frac] = parts;
    } else {
      return null;
    }
  } else {
    whole = s;
  }
  if (!/^\d+$/.test(whole) || !/^\d{0,2}$/.test(frac)) return null;
  const kurus = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  return kurus > 0 && Number.isSafeInteger(kurus) ? kurus : null;
}

/** "1.234.567" is valid grouping; "12.34.5" is not. */
function groupedOk(value: string, sep: string): boolean {
  const [head, ...rest] = value.split(sep);
  return /^\d{1,3}$/.test(head) && rest.every((g) => /^\d{3}$/.test(g));
}

/** Inverse of parseMoney for pre-filling an input: 123450 → "1234,50" */
export function toInputValue(amount: Kurus): string {
  const whole = Math.floor(amount / 100);
  const frac = amount % 100;
  return frac ? `${whole},${String(frac).padStart(2, '0')}` : String(whole);
}

import { formatMoney, parseMoney, toInputValue } from '@/domain/money';

describe('parseMoney', () => {
  it.each([
    ['1.234,56', 123456],
    ['1234,5', 123450],
    ['1234.56', 123456],
    ['12.500', 1250000],
    ['₺ 250', 25000],
    ['250 TL', 25000],
    ['0,01', 1],
    ['1,234.50', 123450],
  ])('%s → %i kuruş', (input, expected) => {
    expect(parseMoney(input)).toBe(expected);
  });

  it.each(['', 'abc', '0', '-5', '1,234', '12,345,67', '1.5.6,7,8'])('rejects %p', (input) => {
    expect(parseMoney(input)).toBeNull();
  });
});

describe('formatting', () => {
  it('formats Turkish lira with thousands dots and decimal comma', () => {
    expect(formatMoney(123456).replace(/\s/g, '')).toBe('₺1.234,56');
  });

  it('round-trips through the input format', () => {
    for (const k of [1, 50, 100, 123450, 999999]) expect(parseMoney(toInputValue(k))).toBe(k);
  });
});

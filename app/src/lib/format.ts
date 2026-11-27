import type { Money } from './types';

export function formatMoney(money: Money): string {
  const amount = Number(money.amount);
  // Currencies like COP are normally shown without cents.
  const digits = Number.isInteger(amount) ? 0 : 2;
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: money.currencyCode,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(amount);
  } catch {
    return `${money.currencyCode} ${amount.toFixed(digits)}`;
  }
}

/** True when a compare-at price is set and higher than the selling price. */
export function isOnSale(price: Money, compareAt?: Money | null): compareAt is Money {
  return !!compareAt && Number(compareAt.amount) > Number(price.amount);
}

import type { Pricing } from '../types';

const numberFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2,
});

export function formatPrice(value: number): string {
  return `${numberFormatter.format(value)} Br`;
}

export function formatQuantity(value: number, pricing: Pricing): string {
  const unit = pricing === 'perKg' ? 'кг' : 'шт.';
  return `${numberFormatter.format(value)} ${unit}`;
}

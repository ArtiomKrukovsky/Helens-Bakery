import type { Pricing, Product } from '../types';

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

export function weightCaptionParts(
  product: Pick<Product, 'pricing' | 'minQuantity' | 'weightLabel'>,
): string[] {
  if (product.pricing === 'perKg') {
    const base = `вес от ${numberFormatter.format(product.minQuantity)} кг`;
    return product.weightLabel ? [base, `1 шт. — ${product.weightLabel}`] : [base];
  }

  return [product.weightLabel ? `${product.weightLabel} за шт.` : 'за шт.'];
}

export function formatWeightCaption(
  product: Pick<Product, 'pricing' | 'minQuantity' | 'weightLabel'>,
): string {
  return weightCaptionParts(product).join(' · ');
}

export function formatDialogPrice(
  product: Pick<Product, 'pricing' | 'price' | 'minQuantity' | 'weightLabel'>,
): string {
  if (product.pricing === 'perKg') {
    return `${formatPrice(product.price)}/кг · вес от ${numberFormatter.format(product.minQuantity)} кг`;
  }

  return `${formatPrice(product.price)} · ${formatWeightCaption(product)}`;
}

const orderDayFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  timeZone: 'Europe/Minsk',
});

const orderYearFormatter = new Intl.DateTimeFormat('ru-RU', {
  year: 'numeric',
  timeZone: 'Europe/Minsk',
});

/** «5 января 2027» for an ISO timestamp, shown in Minsk time. */
export function formatOrderDate(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  return `${orderDayFormatter.format(date)} ${orderYearFormatter.format(date)}`;
}

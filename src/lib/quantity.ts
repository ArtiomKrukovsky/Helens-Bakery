import type { Product } from '../types';

export const MAX_KG = 10;
export const MAX_PIECES = 20;

export function stepOf(product: Pick<Product, 'pricing'>): number {
  return product.pricing === 'perKg' ? 0.5 : 1;
}

export function maxOf(product: Pick<Product, 'pricing'>): number {
  return product.pricing === 'perKg' ? MAX_KG : MAX_PIECES;
}

export function roundQuantity(value: number): number {
  return Math.round(value * 100) / 100;
}

export function clampQuantity(
  product: Pick<Product, 'pricing' | 'minQuantity'>,
  value: number,
): number {
  return Math.min(Math.max(roundQuantity(value), product.minQuantity), maxOf(product));
}

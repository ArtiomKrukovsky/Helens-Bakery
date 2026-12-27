import type { CartLine } from '../context/cartContext';
import type { Pricing } from '../types';
import { formatPrice, formatQuantity } from './format';

const HEADER = "Заказ с сайта Helen's Bakery";

function formatUnitPrice(price: number, pricing: Pricing): string {
  return `${formatPrice(price)}/${pricing === 'perKg' ? 'кг' : 'шт.'}`;
}

/** Plain-text order formatted for pasting into Instagram Direct. */
export function buildOrderMessage(lines: CartLine[], subtotal: number): string {
  const items = lines.map((line) => {
    const options = line.options.map(
      (option) => `${option.groupLabel}: ${option.optionLabel}`,
    );
    const summary = [
      formatQuantity(line.quantity, line.product.pricing),
      formatUnitPrice(line.product.price, line.product.pricing),
      formatPrice(line.product.price * line.quantity),
    ].join(' · ');

    return [`• ${line.product.name}`, ...options, summary].join('\n');
  });

  return [HEADER, ...items, `Итого: ${formatPrice(subtotal)}`].join('\n\n');
}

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

export const TELEGRAM_MESSAGE_LIMIT = 4096;
const TRUNCATION_NOTE = '\n… Текст сокращён: сообщение длиннее лимита Telegram.';
const MINSK_OFFSET_MS = 3 * 60 * 60 * 1000;

export interface OrderNotificationOption {
  groupLabel: string;
  optionLabel: string;
}

export interface OrderNotificationItem {
  name: string;
  pricing: Pricing;
  quantity: number;
  unitPrice: number;
  options: OrderNotificationOption[];
}

export interface OrderNotification {
  orderId: string;
  createdAt: string;
  customer: {
    name: string;
    contact: string;
  };
  receiptDate: string;
  receiptTime: string;
  fulfillment: 'pickup' | 'delivery';
  comment?: string;
  items: OrderNotificationItem[];
  total: number;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function minskParts(date: Date) {
  const shifted = new Date(date.getTime() + MINSK_OFFSET_MS);

  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes(),
  };
}

function formatMinskDateTime(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  const { year, month, day, hours, minutes } = minskParts(date);
  return `${pad2(day)}.${pad2(month)}.${year} ${pad2(hours)}:${pad2(minutes)}`;
}

function formatReceiptDate(value: string): string {
  const parts = value.split('-');

  return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : value;
}

function formatLineTotal(item: OrderNotificationItem): number {
  return Math.round(item.quantity * item.unitPrice * 100) / 100;
}

function sliceSafe(text: string, length: number): string {
  let result = text.slice(0, length);
  const lastCode = result.charCodeAt(result.length - 1);

  if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
    result = result.slice(0, -1);
  }

  return result;
}

export function truncateTelegramText(
  text: string,
  limit: number = TELEGRAM_MESSAGE_LIMIT,
): string {
  if (text.length <= limit) {
    return text;
  }

  if (limit <= TRUNCATION_NOTE.length) {
    return sliceSafe(text, limit);
  }

  return `${sliceSafe(text, limit - TRUNCATION_NOTE.length).trimEnd()}${TRUNCATION_NOTE}`;
}

/** Plain-text owner notification for Telegram (sent without parse_mode). */
export function buildTelegramMessage(order: OrderNotification): string {
  const lines: string[] = [
    "Новый заказ — Helen's Bakery",
    '',
    `Номер: ${order.orderId}`,
    `Время: ${formatMinskDateTime(order.createdAt)} (Минск)`,
    '',
    `Клиент: ${order.customer.name}`,
    `Контакт: ${order.customer.contact}`,
    `Получение: ${order.fulfillment === 'delivery' ? 'доставка' : 'самовывоз'}`,
    `Дата получения: ${formatReceiptDate(order.receiptDate)}`,
    `Время получения: ${order.receiptTime}`,
  ];

  if (order.comment) {
    lines.push(`Комментарий: ${order.comment}`);
  }

  lines.push('', 'Состав:');

  for (const item of order.items) {
    lines.push(
      `• ${item.name} — ${formatQuantity(item.quantity, item.pricing)} × ${formatUnitPrice(
        item.unitPrice,
        item.pricing,
      )} = ${formatPrice(formatLineTotal(item))}`,
    );

    for (const option of item.options) {
      lines.push(`  ${option.groupLabel}: ${option.optionLabel}`);
    }
  }

  lines.push('', `Итого: ${formatPrice(order.total)}`);

  return truncateTelegramText(lines.join('\n'));
}

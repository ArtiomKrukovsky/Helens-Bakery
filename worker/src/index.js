const DEFAULT_ALLOWED_ORIGINS = 'http://localhost:5173';
const MAX_BODY_BYTES = 16 * 1024;
const MIN_ITEMS = 1;
const MAX_ITEMS = 50;
const MAX_OPTIONS_PER_ITEM = 20;
const TELEGRAM_MAX_LENGTH = 4096;
const MINSK_OFFSET_MS = 3 * 60 * 60 * 1000;
const ORDER_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const TRUNCATION_NOTE = '\n… Текст сокращён: сообщение длиннее лимита Telegram.';
const RECEIPT_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE_LIKE_PATTERN = /^[+\d][\d\s()\-]*$/;
const BY_PHONE_PATTERN = /^(?:\+?375|80)(?:17|25|29|33|44)\d{7}$/;

const LIMITS = {
  name: 100,
  contact: 100,
  comment: 1000,
  itemName: 200,
  optionText: 100,
  productId: 100,
};

function pad2(value) {
  return String(value).padStart(2, '0');
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getAllowedOrigins(env = {}) {
  const raw =
    typeof env.ALLOWED_ORIGINS === 'string' && env.ALLOWED_ORIGINS.trim()
      ? env.ALLOWED_ORIGINS
      : DEFAULT_ALLOWED_ORIGINS;

  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function isOriginAllowed(origin, env = {}) {
  return typeof origin === 'string' && origin !== '' && getAllowedOrigins(env).includes(origin);
}

function corsHeaders(origin, env) {
  if (!isOriginAllowed(origin, env)) {
    return {};
  }

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(status, body, origin, env, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(origin, env),
      ...extraHeaders,
    },
  });
}

function errorResponse(status, code, origin, env, extraHeaders = {}) {
  return jsonResponse(status, { ok: false, error: code }, origin, env, extraHeaders);
}

export function minskParts(date) {
  const shifted = new Date(date.getTime() + MINSK_OFFSET_MS);

  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes(),
  };
}

export function todayInMinsk(now = new Date()) {
  const { year, month, day } = minskParts(now);
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function generateOrderNumber(now = new Date(), randomBytes) {
  const { year, month, day, hours, minutes } = minskParts(now);
  const bytes = randomBytes ?? crypto.getRandomValues(new Uint8Array(2));
  const first = Number(bytes[0]) || 0;
  const second = Number(bytes[1]) || 0;
  const suffix =
    ORDER_ID_ALPHABET[first % ORDER_ID_ALPHABET.length] +
    ORDER_ID_ALPHABET[second % ORDER_ID_ALPHABET.length];

  return `HB-${year}${pad2(month)}${pad2(day)}-${pad2(hours)}${pad2(minutes)}-${suffix}`;
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isValidReceiptTime(value) {
  return typeof value === 'string' && RECEIPT_TIME_PATTERN.test(value);
}

function normalizePhone(value) {
  return value.replace(/[\s()\-]/g, '');
}

export function isValidBelarusianPhone(value) {
  return BY_PHONE_PATTERN.test(normalizePhone(value));
}

/** A contact is valid when it is phone-like only if it is a Belarusian phone number. */
export function isValidContact(value) {
  const phoneLike = PHONE_LIKE_PATTERN.test(value);
  return !phoneLike || isValidBelarusianPhone(value);
}

/** Europe/Minsk is a fixed UTC+3 all year round. */
function minskDateTimeToTimestamp(dateString, timeString) {
  const [year, month, day] = dateString.split('-').map(Number);
  const [hours, minutes] = timeString.split(':').map(Number);
  return Date.UTC(year, month - 1, day, hours - 3, minutes);
}

function readTrimmedString(value, maxLength, required = true) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();

  if (required && !trimmed) {
    return null;
  }

  if (trimmed.length > maxLength) {
    return null;
  }

  return trimmed;
}

/**
 * Validates and normalises the order payload; returns null on any invalid data.
 * `total` from the client is checked for type only and recomputed from the items.
 */
export function validateOrderPayload(payload, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const today = todayInMinsk(now);

  if (!isRecord(payload)) {
    return null;
  }

  if (!isRecord(payload.customer)) {
    return null;
  }

  const name = readTrimmedString(payload.customer.name, LIMITS.name);
  const contact = readTrimmedString(payload.customer.contact, LIMITS.contact);

  if (!name || !contact || !isValidContact(contact)) {
    return null;
  }

  const receiptDate = payload.receiptDate;
  const receiptTime = payload.receiptTime;

  if (
    !isValidDateString(receiptDate) ||
    !isValidReceiptTime(receiptTime) ||
    receiptDate < today
  ) {
    return null;
  }

  const receiptTimestamp = minskDateTimeToTimestamp(receiptDate, receiptTime);

  if (!Number.isFinite(receiptTimestamp) || receiptTimestamp < now.getTime()) {
    return null;
  }

  const fulfillment = payload.fulfillment;

  if (fulfillment !== 'pickup' && fulfillment !== 'delivery') {
    return null;
  }

  // Delivery address and cost are agreed on confirmation; any `address` sent by a client is ignored.

  let comment;

  if (payload.comment !== undefined && payload.comment !== null) {
    if (typeof payload.comment !== 'string') {
      return null;
    }

    const trimmedComment = payload.comment.trim();

    if (trimmedComment.length > LIMITS.comment) {
      return null;
    }

    if (trimmedComment) {
      comment = trimmedComment;
    }
  }

  if (typeof payload.total !== 'number' || !Number.isFinite(payload.total)) {
    return null;
  }

  if (payload.website !== undefined && typeof payload.website !== 'string') {
    return null;
  }

  if (
    !Array.isArray(payload.items) ||
    payload.items.length < MIN_ITEMS ||
    payload.items.length > MAX_ITEMS
  ) {
    return null;
  }

  const items = [];

  for (const rawItem of payload.items) {
    if (!isRecord(rawItem)) {
      return null;
    }

    const productId = readTrimmedString(rawItem.productId, LIMITS.productId);
    const itemName = readTrimmedString(rawItem.name, LIMITS.itemName);

    if (!productId || !itemName) {
      return null;
    }

    if (rawItem.pricing !== 'perKg' && rawItem.pricing !== 'perPiece') {
      return null;
    }

    const quantity = rawItem.quantity;

    if (typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity <= 0) {
      return null;
    }

    const unitPrice = rawItem.unitPrice;

    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice) || unitPrice < 0) {
      return null;
    }

    if (!Array.isArray(rawItem.options) || rawItem.options.length > MAX_OPTIONS_PER_ITEM) {
      return null;
    }

    const itemOptions = [];

    for (const rawOption of rawItem.options) {
      if (!isRecord(rawOption)) {
        return null;
      }

      const groupId = readTrimmedString(rawOption.groupId, LIMITS.optionText);
      const groupLabel = readTrimmedString(rawOption.groupLabel, LIMITS.optionText);
      const optionId = readTrimmedString(rawOption.optionId, LIMITS.optionText);
      const optionLabel = readTrimmedString(rawOption.optionLabel, LIMITS.optionText);

      if (!groupId || !groupLabel || !optionId || !optionLabel) {
        return null;
      }

      itemOptions.push({ groupId, groupLabel, optionId, optionLabel });
    }

    const lineTotal = roundMoney(quantity * unitPrice);

    if (!Number.isFinite(lineTotal)) {
      return null;
    }

    items.push({
      productId,
      name: itemName,
      pricing: rawItem.pricing,
      quantity,
      unitPrice,
      options: itemOptions,
      lineTotal,
    });
  }

  const total = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));

  if (!Number.isFinite(total)) {
    return null;
  }

  return {
    customer: { name, contact },
    receiptDate,
    receiptTime,
    fulfillment,
    ...(comment ? { comment } : {}),
    items,
    total,
  };
}

export function formatNumber(value) {
  const rounded = Math.round(value * 100) / 100;
  const fixed = rounded.toFixed(2);
  const [integerPart, fractionPart] = fixed.split('.');
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const fraction = fractionPart.replace(/0+$/, '');

  return fraction ? `${grouped},${fraction}` : grouped;
}

export function formatPrice(value) {
  return `${formatNumber(value)} Br`;
}

function formatQuantity(quantity, pricing) {
  return `${formatNumber(quantity)} ${pricing === 'perKg' ? 'кг' : 'шт.'}`;
}

function formatUnitPrice(price, pricing) {
  return `${formatPrice(price)}/${pricing === 'perKg' ? 'кг' : 'шт.'}`;
}

function formatReceiptDate(value) {
  const parts = value.split('-');

  return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : value;
}

function formatMinskDateTime(iso) {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  const { year, month, day, hours, minutes } = minskParts(date);

  return `${pad2(day)}.${pad2(month)}.${year} ${pad2(hours)}:${pad2(minutes)}`;
}

function sliceSafe(text, length) {
  let result = text.slice(0, length);
  const lastCode = result.charCodeAt(result.length - 1);

  if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
    result = result.slice(0, -1);
  }

  return result;
}

export function truncateTelegramText(text, limit = TELEGRAM_MAX_LENGTH) {
  if (text.length <= limit) {
    return text;
  }

  if (limit <= TRUNCATION_NOTE.length) {
    return sliceSafe(text, limit);
  }

  return `${sliceSafe(text, limit - TRUNCATION_NOTE.length).trimEnd()}${TRUNCATION_NOTE}`;
}

/** Plain-text owner notification for Telegram; sent without parse_mode. */
export function buildTelegramMessage(order) {
  const lines = [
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
    const lineTotal = roundMoney(item.quantity * item.unitPrice);
    lines.push(
      `• ${item.name} — ${formatQuantity(item.quantity, item.pricing)} × ${formatUnitPrice(
        item.unitPrice,
        item.pricing,
      )} = ${formatPrice(lineTotal)}`,
    );

    for (const option of item.options) {
      lines.push(`  ${option.groupLabel}: ${option.optionLabel}`);
    }
  }

  lines.push('', `Итого: ${formatPrice(order.total)}`);

  return truncateTelegramText(lines.join('\n'));
}

async function sendTelegramMessage(token, chatId, text) {
  let response;

  try {
    response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: truncateTelegramText(text),
        disable_web_page_preview: true,
      }),
    });
  } catch {
    return false;
  }

  if (!response.ok) {
    return false;
  }

  try {
    const data = await response.json();
    return isRecord(data) && data.ok === true;
  } catch {
    return false;
  }
}

async function handleRequest(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = isOriginAllowed(origin, env);
  const method = (request.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    if (!allowed) {
      return errorResponse(403, 'forbidden_origin', origin, env);
    }

    return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
  }

  if (method !== 'POST') {
    return errorResponse(405, 'method_not_allowed', origin, env, {
      Allow: 'POST, OPTIONS',
    });
  }

  if (!allowed) {
    return errorResponse(403, 'forbidden_origin', origin, env);
  }

  const contentType = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();

  if (contentType !== 'application/json') {
    return errorResponse(415, 'unsupported_media_type', origin, env);
  }

  const contentLength = request.headers.get('Content-Length');

  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return errorResponse(413, 'payload_too_large', origin, env);
  }

  let rawBody;

  try {
    rawBody = await request.text();
  } catch {
    return errorResponse(400, 'invalid_request', origin, env);
  }

  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    return errorResponse(413, 'payload_too_large', origin, env);
  }

  let payload;

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return errorResponse(400, 'invalid_request', origin, env);
  }

  if (!isRecord(payload)) {
    return errorResponse(400, 'invalid_request', origin, env);
  }

  const now = new Date();

  // Honeypot: acknowledge a bot without sending anything to Telegram.
  if (typeof payload.website === 'string' && payload.website.trim() !== '') {
    return jsonResponse(
      200,
      { ok: true, orderId: generateOrderNumber(now), createdAt: now.toISOString() },
      origin,
      env,
    );
  }

  const order = validateOrderPayload(payload, { now });

  if (!order) {
    return errorResponse(400, 'invalid_request', origin, env);
  }

  const token = typeof env.TELEGRAM_BOT_TOKEN === 'string' ? env.TELEGRAM_BOT_TOKEN.trim() : '';
  const chatId = typeof env.TELEGRAM_CHAT_ID === 'string' ? env.TELEGRAM_CHAT_ID.trim() : '';

  if (!token || !chatId) {
    return errorResponse(500, 'not_configured', origin, env);
  }

  const orderId = generateOrderNumber(now);
  const createdAt = now.toISOString();
  const text = buildTelegramMessage({ ...order, orderId, createdAt });
  const sent = await sendTelegramMessage(token, chatId, text);

  if (!sent) {
    return errorResponse(502, 'telegram_failed', origin, env);
  }

  return jsonResponse(200, { ok: true, orderId, createdAt }, origin, env);
}

export default {
  async fetch(request, env = {}) {
    return handleRequest(request, env);
  },
};

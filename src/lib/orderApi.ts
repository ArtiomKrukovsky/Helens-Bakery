import { ORDER_ENDPOINT } from '../config';
import type { Pricing } from '../types';

export type Fulfillment = 'pickup' | 'delivery';

export interface OrderItemOptionPayload {
  groupId: string;
  groupLabel: string;
  optionId: string;
  optionLabel: string;
}

export interface OrderItemPayload {
  productId: string;
  name: string;
  pricing: Pricing;
  quantity: number;
  unitPrice: number;
  options: OrderItemOptionPayload[];
}

export interface OrderPayload {
  customer: {
    name: string;
    contact: string;
  };
  receiptDate: string;
  receiptTime: string;
  fulfillment: Fulfillment;
  comment?: string;
  items: OrderItemPayload[];
  total: number;
  website: string;
}

export interface OrderResponse {
  ok: true;
  orderId: string;
  createdAt: string;
}

export type OrderSubmitErrorCode =
  | 'not_configured'
  | 'network'
  | 'timeout'
  | 'rejected'
  | 'invalid_response';

export class OrderSubmitError extends Error {
  readonly code: OrderSubmitErrorCode;

  constructor(code: OrderSubmitErrorCode) {
    super('Не удалось отправить заказ');
    this.name = 'OrderSubmitError';
    this.code = code;
  }
}

const ORDER_TIMEOUT_MS = 15_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOrderResponse(value: unknown): value is OrderResponse {
  return (
    isRecord(value) &&
    value.ok === true &&
    typeof value.orderId === 'string' &&
    value.orderId.length > 0 &&
    typeof value.createdAt === 'string' &&
    value.createdAt.length > 0
  );
}

/**
 * Sends the order as JSON POST to the configured endpoint.
 * All failures are collapsed into a single generic error without server details.
 */
export async function submitOrder(payload: OrderPayload): Promise<OrderResponse> {
  if (!ORDER_ENDPOINT) {
    throw new OrderSubmitError('not_configured');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ORDER_TIMEOUT_MS);

  try {
    let response: Response;

    try {
      response = await fetch(ORDER_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch {
      throw new OrderSubmitError(controller.signal.aborted ? 'timeout' : 'network');
    }

    if (!response.ok) {
      throw new OrderSubmitError('rejected');
    }

    let data: unknown;

    try {
      data = await response.json();
    } catch {
      throw new OrderSubmitError('invalid_response');
    }

    if (!isOrderResponse(data)) {
      throw new OrderSubmitError('invalid_response');
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}

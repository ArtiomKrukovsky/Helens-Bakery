import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { getFilling, isFillingId } from '../data/fillings';
import { products } from '../data/products';
import type { Filling, FillingId, Product } from '../types';
import { CartContext, type CartLine, type CartValue } from './cartContext';

const STORAGE_KEY = 'helens-cart-v1';
const MAX_PIECES = 20;
const MAX_KG = 10;
const FILLING_SEPARATOR = '::';

const productById = new Map(products.map((product) => [product.id, product]));

type Quantities = Record<string, number>;

type Action =
  | { type: 'add'; key: string }
  | { type: 'increment'; key: string }
  | { type: 'decrement'; key: string }
  | { type: 'remove'; key: string };

interface LineMeta {
  product: Product;
  filling?: Filling;
}

function lineKeysOf(product: Product): string[] {
  if (!product.fillingIds?.length) {
    return [product.id];
  }

  return product.fillingIds.map(
    (fillingId) => `${product.id}${FILLING_SEPARATOR}${fillingId}`,
  );
}

function parseLineKey(key: string): LineMeta | undefined {
  const [productId, fillingId] = key.split(FILLING_SEPARATOR);
  const product = productById.get(productId);

  if (!product) {
    return undefined;
  }

  if (!product.fillingIds?.length) {
    return { product };
  }

  if (!fillingId || !isFillingId(fillingId) || !product.fillingIds.includes(fillingId)) {
    return undefined;
  }

  return { product, filling: getFilling(fillingId) };
}

function stepOf(product: Product): number {
  return product.pricing === 'perKg' ? 0.5 : 1;
}

function maxOf(product: Product): number {
  return product.pricing === 'perKg' ? MAX_KG : MAX_PIECES;
}

function roundQuantity(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(product: Product, value: number): number {
  return Math.min(Math.max(roundQuantity(value), product.minQuantity), maxOf(product));
}

function reducer(state: Quantities, action: Action): Quantities {
  const meta = parseLineKey(action.key);

  if (!meta) {
    return state;
  }

  const current = state[action.key] ?? 0;
  const step = stepOf(meta.product);

  switch (action.type) {
    case 'add':
    case 'increment': {
      const next = current === 0 ? meta.product.minQuantity : current + step;
      return { ...state, [action.key]: clamp(meta.product, next) };
    }

    case 'decrement': {
      const next = roundQuantity(current - step);

      if (next < meta.product.minQuantity) {
        const remaining = { ...state };
        delete remaining[action.key];
        return remaining;
      }

      return { ...state, [action.key]: next };
    }

    case 'remove': {
      const remaining = { ...state };
      delete remaining[action.key];
      return remaining;
    }
  }
}

function loadQuantities(): Quantities {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);

    if (!parsed || typeof parsed !== 'object') {
      return {};
    }

    const stored = parsed as Record<string, unknown>;
    const quantities: Quantities = {};

    for (const [key, value] of Object.entries(stored)) {
      const meta = parseLineKey(key);

      if (!meta) {
        continue;
      }

      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        quantities[key] = clamp(meta.product, value);
      }
    }

    return quantities;
  } catch {
    return {};
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [quantities, dispatch] = useReducer(reducer, undefined, loadQuantities);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
    } catch {
      // Storage can be unavailable in private mode; the cart still works for the session.
    }
  }, [quantities]);

  const lines = useMemo<CartLine[]>(() => {
    const result: CartLine[] = [];

    for (const product of products) {
      for (const key of lineKeysOf(product)) {
        const quantity = quantities[key] ?? 0;

        if (quantity <= 0) {
          continue;
        }

        const meta = parseLineKey(key);

        if (!meta) {
          continue;
        }

        result.push({
          key,
          product: meta.product,
          filling: meta.filling,
          quantity,
        });
      }
    }

    return result;
  }, [quantities]);

  const count = useMemo(
    () =>
      lines.reduce(
        (total, line) => total + (line.product.pricing === 'perKg' ? 1 : line.quantity),
        0,
      ),
    [lines],
  );

  const subtotal = useMemo(
    () => lines.reduce((total, line) => total + line.product.price * line.quantity, 0),
    [lines],
  );

  const add = useCallback((productId: string, fillingId?: FillingId) => {
    const product = productById.get(productId);

    if (!product) {
      return;
    }

    const key = product.fillingIds?.length
      ? `${productId}${FILLING_SEPARATOR}${fillingId ?? ''}`
      : productId;

    dispatch({ type: 'add', key });
  }, []);

  const increment = useCallback((key: string) => dispatch({ type: 'increment', key }), []);
  const decrement = useCallback((key: string) => dispatch({ type: 'decrement', key }), []);
  const remove = useCallback((key: string) => dispatch({ type: 'remove', key }), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartValue>(
    () => ({
      lines,
      count,
      subtotal,
      isOpen,
      add,
      increment,
      decrement,
      remove,
      open,
      close,
    }),
    [lines, count, subtotal, isOpen, add, increment, decrement, remove, open, close],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

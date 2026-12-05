import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { products } from '../data/products';
import type { Product } from '../types';
import { CartContext, type CartLine, type CartValue } from './cartContext';

const STORAGE_KEY = 'helens-cart-v1';
const MAX_PIECES = 20;
const MAX_KG = 10;

const productById = new Map(products.map((product) => [product.id, product]));

type Quantities = Record<string, number>;

type Action =
  | { type: 'add'; id: string }
  | { type: 'increment'; id: string }
  | { type: 'decrement'; id: string }
  | { type: 'remove'; id: string };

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
  const product = productById.get(action.id);

  if (!product) {
    return state;
  }

  const current = state[action.id] ?? 0;
  const step = stepOf(product);

  switch (action.type) {
    case 'add':
    case 'increment': {
      const next = current === 0 ? product.minQuantity : current + step;
      return { ...state, [action.id]: clamp(product, next) };
    }

    case 'decrement': {
      const next = roundQuantity(current - step);

      if (next < product.minQuantity) {
        const remaining = { ...state };
        delete remaining[action.id];
        return remaining;
      }

      return { ...state, [action.id]: next };
    }

    case 'remove': {
      const remaining = { ...state };
      delete remaining[action.id];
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

    for (const product of products) {
      const value = stored[product.id];

      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        quantities[product.id] = clamp(product, value);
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

  const lines = useMemo<CartLine[]>(
    () =>
      products
        .filter((product) => (quantities[product.id] ?? 0) > 0)
        .map((product) => ({ product, quantity: quantities[product.id] })),
    [quantities],
  );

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

  const add = useCallback((id: string) => dispatch({ type: 'add', id }), []);
  const increment = useCallback((id: string) => dispatch({ type: 'increment', id }), []);
  const decrement = useCallback((id: string) => dispatch({ type: 'decrement', id }), []);
  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), []);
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

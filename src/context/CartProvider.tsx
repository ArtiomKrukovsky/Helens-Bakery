import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { products } from '../data/products';
import { CartContext, type CartLine, type CartValue } from './cartContext';

const STORAGE_KEY = 'helens-cart-v1';
const MAX_QUANTITY = 20;

const minimumById = new Map(products.map((product) => [product.id, product.minimumOrderCount]));

type Quantities = Record<string, number>;

type Action =
  | { type: 'add'; id: string }
  | { type: 'increment'; id: string }
  | { type: 'decrement'; id: string }
  | { type: 'remove'; id: string };

function reducer(state: Quantities, action: Action): Quantities {
  const current = state[action.id] ?? 0;
  const minimum = minimumById.get(action.id) ?? 1;

  switch (action.type) {
    case 'add':
    case 'increment': {
      const next = current === 0 ? minimum : current + 1;
      return { ...state, [action.id]: Math.min(next, MAX_QUANTITY) };
    }

    case 'decrement': {
      if (current <= minimum) {
        const next = { ...state };
        delete next[action.id];
        return next;
      }

      return { ...state, [action.id]: current - 1 };
    }

    case 'remove': {
      const next = { ...state };
      delete next[action.id];
      return next;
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

      if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
        quantities[product.id] = Math.min(
          Math.max(value, product.minimumOrderCount),
          MAX_QUANTITY,
        );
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

  const count = useMemo(() => lines.reduce((total, line) => total + line.quantity, 0), [lines]);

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

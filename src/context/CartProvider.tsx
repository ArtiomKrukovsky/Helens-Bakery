import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { getOption } from '../data/options';
import { products } from '../data/products';
import { clampQuantity, roundQuantity, stepOf } from '../lib/quantity';
import type { OptionGroup, Product, ProductOption } from '../types';
import {
  CartContext,
  type CartLine,
  type CartValue,
  type OptionSelection,
  type SelectedOption,
} from './cartContext';

const STORAGE_KEY = 'helens-cart-v2';
const KEY_SEPARATOR = '::';
const OPTIONS_SEPARATOR = '|';
const OPTION_SEPARATOR = '=';

const productById = new Map(products.map((product) => [product.id, product]));

type Quantities = Record<string, number>;

type Action =
  | { type: 'add'; key: string; quantity: number }
  | { type: 'increment'; key: string }
  | { type: 'decrement'; key: string }
  | { type: 'remove'; key: string }
  | { type: 'clear' };

interface ResolvedOption {
  group: OptionGroup;
  option: ProductOption;
}

interface LineMeta {
  product: Product;
  options: SelectedOption[];
}

function resolveOptions(
  product: Product,
  selection?: OptionSelection,
): ResolvedOption[] | undefined {
  const resolved: ResolvedOption[] = [];

  for (const group of product.optionGroups ?? []) {
    const chosenId = selection?.[group.id] || group.defaultOptionId;

    if (!chosenId) {
      if (group.optional) {
        continue;
      }

      return undefined;
    }

    if (!group.optionIds.includes(chosenId)) {
      return undefined;
    }

    const option = getOption(chosenId);

    if (!option) {
      return undefined;
    }

    resolved.push({ group, option });
  }

  return resolved;
}

function buildLineKey(product: Product, selection?: OptionSelection): string | undefined {
  const resolved = resolveOptions(product, selection);

  if (!resolved) {
    return undefined;
  }

  if (resolved.length === 0) {
    return product.id;
  }

  const parts = resolved.map(({ group, option }) => `${group.id}${OPTION_SEPARATOR}${option.id}`);

  return `${product.id}${KEY_SEPARATOR}${parts.join(OPTIONS_SEPARATOR)}`;
}

function parseLineKey(key: string): LineMeta | undefined {
  const separatorIndex = key.indexOf(KEY_SEPARATOR);
  const productId = separatorIndex === -1 ? key : key.slice(0, separatorIndex);
  const product = productById.get(productId);

  if (!product) {
    return undefined;
  }

  const selection: OptionSelection = {};

  if (separatorIndex !== -1) {
    const suffix = key.slice(separatorIndex + KEY_SEPARATOR.length);

    if (!suffix) {
      return undefined;
    }

    for (const part of suffix.split(OPTIONS_SEPARATOR)) {
      const [groupId, optionId, ...rest] = part.split(OPTION_SEPARATOR);

      if (!groupId || !optionId || rest.length > 0 || selection[groupId]) {
        return undefined;
      }

      const group = product.optionGroups?.find((item) => item.id === groupId);

      if (!group || !group.optionIds.includes(optionId)) {
        return undefined;
      }

      selection[groupId] = optionId;
    }
  }

  const resolved = resolveOptions(product, selection);

  if (!resolved) {
    return undefined;
  }

  // Only the canonical key is accepted: required defaults are written to the key,
  // optional groups left empty are omitted, and unknown groups never pass.
  if (buildLineKey(product, selection) !== key) {
    return undefined;
  }

  return {
    product,
    options: resolved.map(({ group, option }) => ({
      groupId: group.id,
      groupLabel: group.label,
      optionId: option.id,
      optionLabel: option.label,
    })),
  };
}

function reducer(state: Quantities, action: Action): Quantities {
  if (action.type === 'clear') {
    return {};
  }

  const meta = parseLineKey(action.key);

  if (!meta) {
    return state;
  }

  const current = state[action.key] ?? 0;
  const step = stepOf(meta.product);

  switch (action.type) {
    case 'add': {
      const next = current === 0 ? action.quantity : current + action.quantity;
      return { ...state, [action.key]: clampQuantity(meta.product, next) };
    }

    case 'increment': {
      const next = current === 0 ? meta.product.minQuantity : current + step;
      return { ...state, [action.key]: clampQuantity(meta.product, next) };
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
        quantities[key] = clampQuantity(meta.product, value);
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

    for (const [key, quantity] of Object.entries(quantities)) {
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
        options: meta.options,
        quantity,
      });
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

  const add = useCallback(
    (productId: string, selection?: OptionSelection, quantity?: number) => {
      const product = productById.get(productId);

      if (!product) {
        return;
      }

      const key = buildLineKey(product, selection);

      if (key) {
        dispatch({ type: 'add', key, quantity: quantity ?? product.minQuantity });
      }
    },
    [],
  );

  const increment = useCallback((key: string) => dispatch({ type: 'increment', key }), []);
  const decrement = useCallback((key: string) => dispatch({ type: 'decrement', key }), []);
  const remove = useCallback((key: string) => dispatch({ type: 'remove', key }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);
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
      clear,
      open,
      close,
    }),
    [lines, count, subtotal, isOpen, add, increment, decrement, remove, clear, open, close],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

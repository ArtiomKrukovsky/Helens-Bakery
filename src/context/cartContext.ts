import { createContext, useContext } from 'react';
import type { Product } from '../types';

/** Group id → chosen option id. */
export type OptionSelection = Record<string, string>;

export interface SelectedOption {
  groupId: string;
  groupLabel: string;
  optionId: string;
  optionLabel: string;
}

export interface CartLine {
  /** `productId` or `productId::groupId=optionId|groupId=optionId`. */
  key: string;
  product: Product;
  options: SelectedOption[];
  quantity: number;
}

export interface CartValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  add: (productId: string, selection?: OptionSelection, quantity?: number) => void;
  increment: (lineKey: string) => void;
  decrement: (lineKey: string) => void;
  remove: (lineKey: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

export const CartContext = createContext<CartValue | null>(null);

export function useCart(): CartValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}

import { createContext, useContext } from 'react';
import type { Filling, FillingId, Product } from '../types';

export interface CartLine {
  /** `productId` or `productId::fillingId` for cakes with a chosen filling. */
  key: string;
  product: Product;
  filling?: Filling;
  quantity: number;
}

export interface CartValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  add: (productId: string, fillingId?: FillingId) => void;
  increment: (lineKey: string) => void;
  decrement: (lineKey: string) => void;
  remove: (lineKey: string) => void;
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

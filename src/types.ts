export type CategoryId = 'all' | 'cakes' | 'desserts' | 'tartelettes';

export interface Category {
  id: CategoryId;
  label: string;
}

export type Pricing = 'perKg' | 'perPiece';

export type FillingId = 'cherry' | 'strawberry' | 'mango-passion' | 'raspberry';

export interface Filling {
  id: FillingId;
  label: string;
}

export type ToppingKind =
  | 'strawberry'
  | 'raspberry'
  | 'cherry'
  | 'mango'
  | 'lemon'
  | 'chocolate'
  | 'pecan'
  | 'pistachio'
  | 'crumb'
  | 'dollop'
  | 'sprig'
  | 'mixed';

export interface Palette {
  bg: string;
  bg2: string;
  sponge: string;
  sponge2: string;
  frosting: string;
  accent: string;
  leaf: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  pricing: Pricing;
  /** Price per kilogram for cakes, per piece for desserts. */
  price: number;
  /** Piece weight in grams. */
  weight?: number;
  description: string;
  /** Local photo path. Missing photos fall back to the illustrated cake. */
  image?: string;
  /** Minimum quantity: kilograms for cakes, pieces for desserts. */
  minQuantity: number;
  isOrderCountLimited: boolean;
  isOutOfStock: boolean;
  /** Fillings offered for this product. Absent or empty means no choice. */
  fillingIds?: FillingId[];
  palette: Palette;
  topping: ToppingKind;
}

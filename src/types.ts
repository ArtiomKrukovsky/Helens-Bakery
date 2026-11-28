export type CategoryId = 'all' | 'cakes' | 'desserts' | 'tartelettes';

export interface Category {
  id: CategoryId;
  label: string;
}

export type ToppingKind =
  | 'strawberry'
  | 'raspberry'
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
  price: number;
  /** Weight in grams, as in the source catalogue. */
  weight: number;
  description: string;
  /** Local photo path. Missing photos fall back to the illustrated cake. */
  image?: string;
  minimumOrderCount: number;
  isOrderCountLimited: boolean;
  isOutOfStock: boolean;
  palette: Palette;
  topping: ToppingKind;
}

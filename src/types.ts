export type CategoryId =
  | 'all'
  | 'cakes'
  | 'desserts'
  | 'trifles'
  | 'cupcakes'
  | 'bonbonnieres'
  | 'pops';

export interface Category {
  id: CategoryId;
  label: string;
}

/** Request from the footer to scroll the catalogue to a section. */
export interface CatalogNavigationRequest {
  category: CategoryId;
  nonce: number;
}

export type Pricing = 'perKg' | 'perPiece';

export interface OrderSnapshotOption {
  groupLabel: string;
  optionLabel: string;
}

export interface OrderSnapshotItem {
  key: string;
  name: string;
  pricing: Pricing;
  quantity: number;
  lineTotal: number;
  options: OrderSnapshotOption[];
}

/** What the success step may show: no customer name or contact. */
export interface OrderSnapshot {
  orderId: string;
  createdAt: string;
  items: OrderSnapshotItem[];
  total: number;
}

export interface ProductOption {
  id: string;
  label: string;
}

export interface OptionGroup {
  id: string;
  label: string;
  optionIds: string[];
  /** «По желанию»: the group may be left empty and offers «Без начинки». */
  optional?: boolean;
  /** Preselected option, counted even when the group stays collapsed. */
  defaultOptionId?: string;
  /** Rendered collapsed under «Дополнительно». */
  advanced?: boolean;
}

export type ToppingKind =
  | 'strawberry'
  | 'raspberry'
  | 'blueberry'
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
  /** Price per kilogram for weight items, per piece for piece items. */
  price: number;
  /** Weight of one piece for piece items and weight items with a known piece weight. */
  weightLabel?: string;
  description: string;
  /** Local photo path. Missing photos fall back to the illustrated cake. */
  image?: string;
  /** Minimum quantity: kilograms for weight items, pieces for piece items. */
  minQuantity: number;
  /** Price-list order condition shown under the description. */
  note?: string;
  /** Option groups offered for this product. Absent or empty means no choice. */
  optionGroups?: OptionGroup[];
  palette: Palette;
  topping: ToppingKind;
}

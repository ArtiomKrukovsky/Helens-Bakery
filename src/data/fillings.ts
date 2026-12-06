import type { Filling, FillingId } from '../types';

export const fillings: Filling[] = [
  { id: 'cherry', label: 'Вишня' },
  { id: 'strawberry', label: 'Клубника' },
  { id: 'mango-passion', label: 'Манго-маракуйя' },
  { id: 'raspberry', label: 'Малина' },
];

const fillingsById = new Map(fillings.map((filling) => [filling.id, filling]));

export function getFilling(id: FillingId): Filling | undefined {
  return fillingsById.get(id);
}

export function isFillingId(value: string): value is FillingId {
  return fillingsById.has(value as FillingId);
}

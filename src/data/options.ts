import type { ProductOption } from '../types';

export const options: ProductOption[] = [
  { id: 'homemade-caramel', label: 'Домашняя карамель' },
  { id: 'prune', label: 'Чернослив' },
  { id: 'berry', label: 'Ягодная' },
  { id: 'caramel', label: 'Карамельная' },
  { id: 'digit', label: 'Цифра' },
  { id: 'letter', label: 'Буква' },
  { id: 'heart', label: 'Сердце' },
  { id: 'circle', label: 'Круг' },
  { id: 'square', label: 'Квадрат' },
  { id: 'star', label: 'Звезда' },
  { id: 'tree', label: 'Ёлочка' },
  { id: 'cherry', label: 'Вишневая' },
  { id: 'strawberry', label: 'Клубничная' },
  { id: 'raspberry', label: 'Малиновая' },
  { id: 'mango-passion', label: 'Манго-маракуйя' },
  { id: 'orange', label: 'Апельсиновая' },
  { id: 'banana-caramelized', label: 'Карамелизованный банан' },
  { id: 'roll-cherry', label: 'Вишня' },
  { id: 'lemon-curd', label: 'Лимонный курд' },
  { id: 'roll-raspberry', label: 'Малина' },
  { id: 'roll-strawberry', label: 'Клубника' },
  { id: 'blueberry', label: 'Черника' },
  { id: 'white', label: 'Белый' },
  { id: 'milk', label: 'Молочный' },
  { id: 'dark', label: 'Тёмный' },
  { id: 'cashew', label: 'Орех кешью' },
  { id: 'hazelnut', label: 'Орех фундук' },
  { id: 'almond', label: 'Орех миндаль' },
  { id: 'cranberry', label: 'Сушеная клюква' },
  { id: 'pumpkin-seeds', label: 'Семечки тыквы (зеленые)' },
  { id: 'freeze-dried-strawberry', label: 'Сублимированная клубника' },
];

const optionsById = new Map(options.map((option) => [option.id, option]));

export function getOption(id: string): ProductOption | undefined {
  return optionsById.get(id);
}

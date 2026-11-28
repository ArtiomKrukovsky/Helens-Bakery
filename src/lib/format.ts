const numberFormatter = new Intl.NumberFormat('ru-RU');

export function formatPrice(value: number): string {
  return `${numberFormatter.format(value)} Br`;
}

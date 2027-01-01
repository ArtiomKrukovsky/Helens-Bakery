export const INSTAGRAM_URL = 'https://www.instagram.com/helen_bakery_grodno/';

const configuredOrderEndpoint = import.meta.env.VITE_ORDER_ENDPOINT;

export const ORDER_ENDPOINT =
  typeof configuredOrderEndpoint === 'string' ? configuredOrderEndpoint.trim() : '';

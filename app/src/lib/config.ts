// Values come from app/.env (see .env.example). EXPO_PUBLIC_* variables are
// inlined into the app bundle at build time. The Storefront token is meant to
// be public (it only grants the read/cart permissions you enable), but never
// put an Admin API token here.

const domain = (process.env.EXPO_PUBLIC_SHOPIFY_DOMAIN ?? '')
  .trim()
  .replace(/^https?:\/\//, '')
  .replace(/\/+$/, '');

export const config = {
  storeName: process.env.EXPO_PUBLIC_STORE_NAME?.trim() || 'Mi Tienda',
  shopifyDomain: domain,
  storefrontToken: (process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN ?? '').trim(),
  apiVersion: process.env.EXPO_PUBLIC_SHOPIFY_API_VERSION?.trim() || '2026-10',
};

/** Without credentials the app runs on sample products so it can be tried right away. */
export const isDemo = !config.shopifyDomain || !config.storefrontToken;

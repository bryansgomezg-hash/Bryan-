import { config } from './config';
import type { Cart, CartLineInput, CartLineUpdate, Collection, Product, ProductSummary, StoreApi } from './types';

const MONEY = 'amount currencyCode';
const IMAGE = 'url altText width height';

const PRODUCT_SUMMARY = `
  fragment ProductSummary on Product {
    id handle title availableForSale
    featuredImage { ${IMAGE} }
    priceRange { minVariantPrice { ${MONEY} } }
    compareAtPriceRange { minVariantPrice { ${MONEY} } }
  }`;

const CART_FIELDS = `
  fragment CartFields on Cart {
    id checkoutUrl totalQuantity
    cost { subtotalAmount { ${MONEY} } totalAmount { ${MONEY} } }
    lines(first: 100) {
      nodes {
        id quantity
        cost { totalAmount { ${MONEY} } }
        merchandise {
          ... on ProductVariant {
            id title
            price { ${MONEY} }
            image { ${IMAGE} }
            product { title handle }
          }
        }
      }
    }
  }`;

export class ShopifyError extends Error {}

async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const url = `https://${config.shopifyDomain}/api/${config.apiVersion}/graphql.json`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': config.storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) {
    throw new ShopifyError(
      res.status === 401 || res.status === 403
        ? 'Shopify rechazó el token. Revisa EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN.'
        : `Shopify respondió ${res.status}.`,
    );
  }
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new ShopifyError(json.errors.map((e) => e.message).join('\n'));
  if (!json.data) throw new ShopifyError('Respuesta vacía de Shopify.');
  return json.data;
}

type CartPayload = { cart: Cart | null; userErrors: { message: string }[] };

function unwrapCart(payload: CartPayload): Cart {
  if (payload.userErrors.length) throw new ShopifyError(payload.userErrors.map((e) => e.message).join('\n'));
  if (!payload.cart) throw new ShopifyError('No se pudo actualizar el carrito.');
  return payload.cart;
}

const CART_PAYLOAD = 'cart { ...CartFields } userErrors { message }';

export const shopifyApi: StoreApi = {
  async getHome() {
    const data = await storefront<{
      collections: { nodes: Collection[] };
      products: { nodes: ProductSummary[] };
    }>(`
      ${PRODUCT_SUMMARY}
      query Home {
        collections(first: 20, sortKey: TITLE) {
          nodes { id handle title description image { ${IMAGE} } }
        }
        products(first: 12, sortKey: BEST_SELLING) { nodes { ...ProductSummary } }
      }`);
    return { collections: data.collections.nodes, featured: data.products.nodes };
  },

  async getCollection(handle) {
    const data = await storefront<{
      collection: (Collection & { products: { nodes: ProductSummary[] } }) | null;
    }>(
      `
      ${PRODUCT_SUMMARY}
      query Collection($handle: String!) {
        collection(handle: $handle) {
          id handle title description image { ${IMAGE} }
          products(first: 100) { nodes { ...ProductSummary } }
        }
      }`,
      { handle },
    );
    if (!data.collection) return null;
    const { products, ...collection } = data.collection;
    return { collection, products: products.nodes };
  },

  async getProduct(handle) {
    const data = await storefront<{ product: Product | null }>(
      `
      ${PRODUCT_SUMMARY}
      query Product($handle: String!) {
        product(handle: $handle) {
          ...ProductSummary
          description
          images(first: 10) { nodes { ${IMAGE} } }
          options { name optionValues { name } }
          variants(first: 100) {
            nodes {
              id title availableForSale
              price { ${MONEY} }
              compareAtPrice { ${MONEY} }
              selectedOptions { name value }
              image { ${IMAGE} }
            }
          }
        }
      }`,
      { handle },
    );
    return data.product;
  },

  async searchProducts(query) {
    const data = await storefront<{ products: { nodes: ProductSummary[] } }>(
      `
      ${PRODUCT_SUMMARY}
      query Search($query: String!) {
        products(first: 40, query: $query, sortKey: RELEVANCE) { nodes { ...ProductSummary } }
      }`,
      { query },
    );
    return data.products.nodes;
  },

  async getCart(cartId) {
    const data = await storefront<{ cart: Cart | null }>(
      `${CART_FIELDS} query Cart($id: ID!) { cart(id: $id) { ...CartFields } }`,
      { id: cartId },
    );
    return data.cart;
  },

  async createCart(lines: CartLineInput[]) {
    const data = await storefront<{ cartCreate: CartPayload }>(
      `${CART_FIELDS}
      mutation CartCreate($lines: [CartLineInput!]) {
        cartCreate(input: { lines: $lines }) { ${CART_PAYLOAD} }
      }`,
      { lines },
    );
    return unwrapCart(data.cartCreate);
  },

  async addLines(cartId, lines: CartLineInput[]) {
    const data = await storefront<{ cartLinesAdd: CartPayload }>(
      `${CART_FIELDS}
      mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) { ${CART_PAYLOAD} }
      }`,
      { cartId, lines },
    );
    return unwrapCart(data.cartLinesAdd);
  },

  async updateLines(cartId, lines: CartLineUpdate[]) {
    const data = await storefront<{ cartLinesUpdate: CartPayload }>(
      `${CART_FIELDS}
      mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) { ${CART_PAYLOAD} }
      }`,
      { cartId, lines },
    );
    return unwrapCart(data.cartLinesUpdate);
  },

  async removeLines(cartId, lineIds) {
    const data = await storefront<{ cartLinesRemove: CartPayload }>(
      `${CART_FIELDS}
      mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
        cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { ${CART_PAYLOAD} }
      }`,
      { cartId, lineIds },
    );
    return unwrapCart(data.cartLinesRemove);
  },
};

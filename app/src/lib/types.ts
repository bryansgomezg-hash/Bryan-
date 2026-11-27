export type Money = { amount: string; currencyCode: string };

export type ShopImage = {
  url: string;
  altText: string | null;
  width?: number | null;
  height?: number | null;
};

export type ProductSummary = {
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  featuredImage: ShopImage | null;
  priceRange: { minVariantPrice: Money };
  compareAtPriceRange: { minVariantPrice: Money };
};

export type Variant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  compareAtPrice: Money | null;
  selectedOptions: { name: string; value: string }[];
  image: ShopImage | null;
};

export type ProductOption = { name: string; optionValues: { name: string }[] };

export type Product = ProductSummary & {
  description: string;
  images: { nodes: ShopImage[] };
  options: ProductOption[];
  variants: { nodes: Variant[] };
};

export type Collection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ShopImage | null;
};

export type CartLine = {
  id: string;
  quantity: number;
  cost: { totalAmount: Money };
  merchandise: {
    id: string;
    title: string;
    price: Money;
    image: ShopImage | null;
    product: { title: string; handle: string };
  };
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: { nodes: CartLine[] };
};

export type CartLineInput = { merchandiseId: string; quantity: number };
export type CartLineUpdate = { id: string; quantity: number };

/** Everything the screens need from the store. Implemented by Shopify and by the demo store. */
export interface StoreApi {
  getHome(): Promise<{ collections: Collection[]; featured: ProductSummary[] }>;
  getCollection(handle: string): Promise<{ collection: Collection; products: ProductSummary[] } | null>;
  getProduct(handle: string): Promise<Product | null>;
  searchProducts(query: string): Promise<ProductSummary[]>;
  getCart(cartId: string): Promise<Cart | null>;
  createCart(lines: CartLineInput[]): Promise<Cart>;
  addLines(cartId: string, lines: CartLineInput[]): Promise<Cart>;
  updateLines(cartId: string, lines: CartLineUpdate[]): Promise<Cart>;
  removeLines(cartId: string, lineIds: string[]): Promise<Cart>;
}

// Sample catalog used when the app has no Shopify credentials yet.
// Once .env is filled in, none of this is used.
import type { Cart, CartLine, Collection, Money, Product, ProductSummary, StoreApi, Variant } from './types';

const cop = (amount: number): Money => ({ amount: amount.toFixed(2), currencyCode: 'COP' });

type Seed = {
  handle: string;
  title: string;
  collection: 'perfumes' | 'manillas';
  description: string;
  option: string;
  values: [string, number][];
  compareAt?: number;
};

const seeds: Seed[] = [
  { handle: 'perfume-noir-intense', title: 'Noir Intense', collection: 'perfumes', description: 'Notas de oud, vainilla y pimienta negra. Una fragancia intensa para la noche.', option: 'Tamaño', values: [['50 ml', 189000], ['100 ml', 279000]], compareAt: 320000 },
  { handle: 'perfume-flor-de-azahar', title: 'Flor de Azahar', collection: 'perfumes', description: 'Floral y fresco, con azahar, jazmín y almizcle blanco.', option: 'Tamaño', values: [['50 ml', 165000], ['100 ml', 245000]] },
  { handle: 'perfume-citrus-bloom', title: 'Citrus Bloom', collection: 'perfumes', description: 'Bergamota, limón siciliano y cedro. Ideal para el día.', option: 'Tamaño', values: [['50 ml', 149000], ['100 ml', 219000]] },
  { handle: 'perfume-ambar-dorado', title: 'Ámbar Dorado', collection: 'perfumes', description: 'Ámbar cálido, canela y sándalo. Elegante y duradero.', option: 'Tamaño', values: [['50 ml', 199000], ['100 ml', 299000]] },
  { handle: 'manilla-tejida-clasica', title: 'Manilla Tejida Clásica', collection: 'manillas', description: 'Tejida a mano con hilo encerado y cierre ajustable.', option: 'Color', values: [['Negro', 35000], ['Café', 35000], ['Rojo', 35000]] },
  { handle: 'manilla-acero-minimal', title: 'Manilla Acero Minimal', collection: 'manillas', description: 'Acero inoxidable 316L, no se oxida ni da alergia.', option: 'Color', values: [['Plateado', 59000], ['Dorado', 65000]], compareAt: 80000 },
  { handle: 'manilla-piedras-naturales', title: 'Manilla Piedras Naturales', collection: 'manillas', description: 'Piedras naturales de 8 mm con elástico resistente.', option: 'Piedra', values: [['Ojo de tigre', 45000], ['Ónix', 45000], ['Lava', 42000]] },
  { handle: 'manilla-cuero-trenzado', title: 'Manilla Cuero Trenzado', collection: 'manillas', description: 'Cuero genuino trenzado con broche magnético.', option: 'Color', values: [['Negro', 52000], ['Miel', 52000]] },
];

const products: Product[] = seeds.map((s) => {
  const variants: Variant[] = s.values.map(([value, price], i) => ({
    id: `demo-variant-${s.handle}-${i}`,
    title: value,
    availableForSale: true,
    price: cop(price),
    compareAtPrice: s.compareAt && i === 0 ? cop(s.compareAt) : null,
    selectedOptions: [{ name: s.option, value }],
    image: null,
  }));
  const minPrice = Math.min(...s.values.map(([, p]) => p));
  return {
    id: `demo-product-${s.handle}`,
    handle: s.handle,
    title: s.title,
    availableForSale: true,
    featuredImage: null,
    priceRange: { minVariantPrice: cop(minPrice) },
    compareAtPriceRange: { minVariantPrice: cop(s.compareAt ?? 0) },
    description: s.description,
    images: { nodes: [] },
    options: [{ name: s.option, optionValues: s.values.map(([name]) => ({ name })) }],
    variants: { nodes: variants },
  };
});

const collections: Collection[] = [
  { id: 'demo-col-perfumes', handle: 'perfumes', title: 'Perfumes', description: 'Fragancias para cada momento.', image: null },
  { id: 'demo-col-manillas', handle: 'manillas', title: 'Manillas', description: 'Hechas a mano y en acero.', image: null },
];

const summary = (p: Product): ProductSummary => ({
  id: p.id,
  handle: p.handle,
  title: p.title,
  availableForSale: p.availableForSale,
  featuredImage: p.featuredImage,
  priceRange: p.priceRange,
  compareAtPriceRange: p.compareAtPriceRange,
});

const variantById = new Map(
  products.flatMap((p) => p.variants.nodes.map((v) => [v.id, { variant: v, product: p }] as const)),
);

// In-memory cart: it resets when the app restarts, which is fine for a demo.
let lines: { id: string; merchandiseId: string; quantity: number }[] = [];
let lineSeq = 0;

function buildCart(): Cart {
  const nodes: CartLine[] = lines.map((l) => {
    const { variant, product } = variantById.get(l.merchandiseId)!;
    return {
      id: l.id,
      quantity: l.quantity,
      cost: { totalAmount: cop(Number(variant.price.amount) * l.quantity) },
      merchandise: {
        id: variant.id,
        title: variant.title,
        price: variant.price,
        image: null,
        product: { title: product.title, handle: product.handle },
      },
    };
  });
  const total = nodes.reduce((sum, l) => sum + Number(l.cost.totalAmount.amount), 0);
  return {
    id: 'demo-cart',
    checkoutUrl: '',
    totalQuantity: lines.reduce((n, l) => n + l.quantity, 0),
    cost: { subtotalAmount: cop(total), totalAmount: cop(total) },
    lines: { nodes },
  };
}

function add(newLines: { merchandiseId: string; quantity: number }[]) {
  for (const nl of newLines) {
    const existing = lines.find((l) => l.merchandiseId === nl.merchandiseId);
    if (existing) existing.quantity += nl.quantity;
    else lines.push({ id: `demo-line-${++lineSeq}`, ...nl });
  }
}

const wait = <T,>(value: T) => new Promise<T>((r) => setTimeout(() => r(value), 150));

export const demoApi: StoreApi = {
  getHome: () => wait({ collections, featured: products.slice(0, 6).map(summary) }),
  getCollection: (handle) => {
    const collection = collections.find((c) => c.handle === handle);
    if (!collection) return wait(null);
    const seedHandles = new Set(seeds.filter((s) => s.collection === handle).map((s) => s.handle));
    return wait({ collection, products: products.filter((p) => seedHandles.has(p.handle)).map(summary) });
  },
  getProduct: (handle) => wait(products.find((p) => p.handle === handle) ?? null),
  searchProducts: (query) => {
    const q = query.toLowerCase();
    return wait(
      products.filter((p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)).map(summary),
    );
  },
  getCart: () => wait(buildCart()),
  createCart: (newLines) => {
    lines = [];
    add(newLines);
    return wait(buildCart());
  },
  addLines: (_id, newLines) => {
    add(newLines);
    return wait(buildCart());
  },
  updateLines: (_id, updates) => {
    for (const u of updates) {
      const line = lines.find((l) => l.id === u.id);
      if (line) line.quantity = u.quantity;
    }
    lines = lines.filter((l) => l.quantity > 0);
    return wait(buildCart());
  },
  removeLines: (_id, ids) => {
    lines = lines.filter((l) => !ids.includes(l.id));
    return wait(buildCart());
  },
};

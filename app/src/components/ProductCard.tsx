import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space } from '../lib/theme';
import type { ProductSummary } from '../lib/types';
import { Price } from './Price';
import { ProductImage } from './ProductImage';

export function ProductCard({ product, width }: { product: ProductSummary; width?: number }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/product/[handle]', params: { handle: product.handle } })}
      style={({ pressed }) => [styles.card, width ? { width } : styles.flex, pressed && styles.pressed]}
    >
        <View>
          <ProductImage image={product.featuredImage} style={styles.image} />
          {!product.availableForSale && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Agotado</Text>
            </View>
          )}
        </View>
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={2}>
            {product.title}
          </Text>
          <Price price={product.priceRange.minVariantPrice} compareAt={product.compareAtPriceRange.minVariantPrice} />
        </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  image: { width: '100%', aspectRatio: 1 },
  body: { padding: space.sm + 2, gap: space.xs },
  title: { fontSize: 14, color: colors.text, minHeight: 36 },
  badge: {
    position: 'absolute',
    top: space.sm,
    left: space.sm,
    backgroundColor: colors.text,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
});

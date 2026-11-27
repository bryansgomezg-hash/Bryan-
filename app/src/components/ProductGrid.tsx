import type { ReactElement } from 'react';
import { FlatList, StyleSheet, useWindowDimensions } from 'react-native';

import { space } from '../lib/theme';
import type { ProductSummary } from '../lib/types';
import { ProductCard } from './ProductCard';

const GAP = 12;

type Props = {
  products: ProductSummary[];
  header?: ReactElement;
  empty?: ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
};

/** Two-column product grid with a fixed card width so a lone last card doesn't stretch. */
export function ProductGrid({ products, header, empty, refreshing, onRefresh }: Props) {
  const { width } = useWindowDimensions();
  const cardWidth = (Math.min(width, 900) - space.md * 2 - GAP) / 2;

  return (
    <FlatList
      data={products}
      keyExtractor={(p) => p.id}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      renderItem={({ item }) => <ProductCard product={item} width={cardWidth} />}
      refreshing={refreshing}
      onRefresh={onRefresh}
      keyboardDismissMode="on-drag"
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: space.md, gap: GAP, flexGrow: 1 },
  row: { gap: GAP },
});

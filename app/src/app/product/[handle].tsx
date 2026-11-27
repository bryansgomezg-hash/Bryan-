import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Price } from '../../components/Price';
import { ProductImage } from '../../components/ProductImage';
import { Empty, ErrorView, Loading } from '../../components/States';
import { api } from '../../lib/api';
import { useCart } from '../../lib/cart';
import { colors, radius, space } from '../../lib/theme';
import type { Product, Variant } from '../../lib/types';
import { useAsync } from '../../lib/useAsync';

export default function ProductScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const { data, error, loading, reload } = useAsync(() => api.getProduct(handle), [handle]);

  if (loading && data === undefined) return <Loading />;
  if (error) return <ErrorView message={error} onRetry={reload} />;
  if (!data) return <Empty title="Producto no encontrado" />;
  return <ProductDetail key={data.id} product={data} />;
}

function initialSelection(product: Product): Record<string, string> {
  const variant = product.variants.nodes.find((v) => v.availableForSale) ?? product.variants.nodes[0];
  return Object.fromEntries((variant?.selectedOptions ?? []).map((o) => [o.name, o.value]));
}

function ProductDetail({ product }: { product: Product }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { addToCart, busy } = useCart();
  const [selection, setSelection] = useState(() => initialSelection(product));
  const [quantity, setQuantity] = useState(1);

  const variant: Variant | undefined = useMemo(
    () => product.variants.nodes.find((v) => v.selectedOptions.every((o) => selection[o.name] === o.value)),
    [product, selection],
  );

  // Shopify gives single-variant products one option named "Title" with value "Default Title".
  const options = product.options.filter((o) => !(o.optionValues.length === 1 && o.optionValues[0].name === 'Default Title'));

  const images = product.images.nodes.length ? product.images.nodes : [variant?.image ?? product.featuredImage];
  const available = !!variant?.availableForSale;

  const isValueAvailable = (optionName: string, value: string) =>
    product.variants.nodes.some(
      (v) =>
        v.availableForSale &&
        v.selectedOptions.every((o) => (o.name === optionName ? o.value === value : selection[o.name] === o.value)),
    );

  const onAdd = async () => {
    if (!variant) return;
    const ok = await addToCart(variant.id, quantity);
    if (ok) {
      Alert.alert('Agregado al carrito', `${product.title} × ${quantity}`, [
        { text: 'Seguir comprando', style: 'cancel' },
        { text: 'Ver carrito', onPress: () => router.navigate('/cart') },
      ]);
    }
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: product.title }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <FlatList
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(img, i) => img?.url ?? String(i)}
          renderItem={({ item }) => <ProductImage image={item} style={{ width, height: width }} iconSize={56} />}
        />

        <View style={styles.info}>
          <Text style={styles.title}>{product.title}</Text>
          {variant && <Price price={variant.price} compareAt={variant.compareAtPrice} size="lg" />}

          {options.map((option) => (
            <View key={option.name} style={styles.option}>
              <Text style={styles.optionName}>
                {option.name}: <Text style={styles.optionValue}>{selection[option.name]}</Text>
              </Text>
              <View style={styles.chips}>
                {option.optionValues.map(({ name: value }) => {
                  const selected = selection[option.name] === value;
                  const enabled = isValueAvailable(option.name, value);
                  return (
                    <Pressable
                      key={value}
                      onPress={() => setSelection((s) => ({ ...s, [option.name]: value }))}
                      style={[styles.chip, selected && styles.chipSelected, !enabled && styles.chipDisabled]}
                    >
                      <Text style={[styles.chipText, selected && styles.chipTextSelected, !enabled && styles.strike]}>
                        {value}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          <View style={styles.option}>
            <Text style={styles.optionName}>Cantidad</Text>
            <View style={styles.stepper}>
              <Pressable style={styles.stepButton} onPress={() => setQuantity((q) => Math.max(1, q - 1))}>
                <Text style={styles.stepText}>−</Text>
              </Pressable>
              <Text style={styles.quantity}>{quantity}</Text>
              <Pressable style={styles.stepButton} onPress={() => setQuantity((q) => Math.min(99, q + 1))}>
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
          </View>

          {!!product.description && <Text style={styles.description}>{product.description}</Text>}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: space.md + insets.bottom }]}>
        <Pressable
          onPress={onAdd}
          disabled={!available || busy}
          style={({ pressed }) => [styles.addButton, (!available || busy) && styles.addDisabled, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.addText}>{!variant || !available ? 'Agotado' : busy ? 'Agregando…' : 'Agregar al carrito'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  info: { padding: space.md, gap: space.md },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  option: { gap: space.sm },
  optionName: { fontSize: 14, fontWeight: '600', color: colors.text },
  optionValue: { fontWeight: '400', color: colors.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: { borderColor: colors.text, backgroundColor: colors.text },
  chipDisabled: { opacity: 0.5 },
  chipText: { color: colors.text, fontSize: 14 },
  chipTextSelected: { color: '#fff' },
  strike: { textDecorationLine: 'line-through' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  stepButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  stepText: { fontSize: 20, color: colors.text },
  quantity: { fontSize: 17, fontWeight: '600', minWidth: 24, textAlign: 'center', color: colors.text },
  description: { fontSize: 15, lineHeight: 22, color: colors.text },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.md,
    paddingTop: space.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  addButton: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: 16, alignItems: 'center' },
  addDisabled: { backgroundColor: colors.muted },
  addText: { color: colors.accentText, fontSize: 16, fontWeight: '700' },
});

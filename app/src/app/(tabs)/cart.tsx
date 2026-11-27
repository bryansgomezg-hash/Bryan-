import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Price } from '../../components/Price';
import { ProductImage } from '../../components/ProductImage';
import { Empty } from '../../components/States';
import { useCart } from '../../lib/cart';
import { formatMoney } from '../../lib/format';
import { colors, radius, space } from '../../lib/theme';

export default function CartScreen() {
  const { cart, busy, setQuantity, removeLine, refresh, checkout } = useCart();

  // Re-read the cart whenever the tab is opened (e.g. after paying in the checkout).
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const lines = cart?.lines.nodes ?? [];
  if (!cart || lines.length === 0) {
    return <Empty title="Tu carrito está vacío" message="Explora los perfumes y manillas y agrega tus favoritos." />;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.line}>
            <Pressable
              onPress={() => router.push({ pathname: '/product/[handle]', params: { handle: item.merchandise.product.handle } })}
            >
              <ProductImage image={item.merchandise.image} style={styles.image} iconSize={22} />
            </Pressable>
            <View style={styles.lineBody}>
              <Text style={styles.lineTitle} numberOfLines={2}>
                {item.merchandise.product.title}
              </Text>
              {item.merchandise.title !== 'Default Title' && <Text style={styles.variant}>{item.merchandise.title}</Text>}
              <Price price={item.cost.totalAmount} />
              <View style={styles.lineActions}>
                <View style={styles.stepper}>
                  <Pressable disabled={busy} onPress={() => setQuantity(item.id, item.quantity - 1)} style={styles.step} hitSlop={6}>
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Text style={styles.qty}>{item.quantity}</Text>
                  <Pressable disabled={busy} onPress={() => setQuantity(item.id, item.quantity + 1)} style={styles.step} hitSlop={6}>
                    <Text style={styles.stepText}>+</Text>
                  </Pressable>
                </View>
                <Pressable disabled={busy} onPress={() => removeLine(item.id)} hitSlop={8} accessibilityLabel="Quitar del carrito">
                  <Ionicons name="trash-outline" size={20} color={colors.muted} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal</Text>
          <Text style={styles.total}>{formatMoney(cart.cost.subtotalAmount)}</Text>
        </View>
        <Text style={styles.note}>Envío e impuestos se calculan al pagar.</Text>
        <Pressable
          onPress={checkout}
          disabled={busy}
          style={({ pressed }) => [styles.checkout, busy && { opacity: 0.6 }, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.checkoutText}>Finalizar compra</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: space.md, gap: 12 },
  line: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.sm + 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  image: { width: 84, height: 84, borderRadius: radius.sm },
  lineBody: { flex: 1, gap: 4 },
  lineTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  variant: { fontSize: 13, color: colors.muted },
  lineActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  step: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 16, color: colors.text },
  qty: { fontSize: 15, fontWeight: '600', minWidth: 18, textAlign: 'center', color: colors.text },
  footer: {
    padding: space.md,
    gap: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  totalLabel: { fontSize: 16, color: colors.text },
  total: { fontSize: 20, fontWeight: '700', color: colors.text },
  note: { fontSize: 12, color: colors.muted },
  checkout: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  checkoutText: { color: colors.accentText, fontSize: 16, fontWeight: '700' },
});

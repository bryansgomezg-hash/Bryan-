import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ProductGrid } from '../../components/ProductGrid';
import { ProductImage } from '../../components/ProductImage';
import { ErrorView, Loading } from '../../components/States';
import { api } from '../../lib/api';
import { isDemo } from '../../lib/config';
import { colors, radius, space } from '../../lib/theme';
import { useAsync } from '../../lib/useAsync';

export default function HomeScreen() {
  const { data, error, loading, reload } = useAsync(() => api.getHome(), []);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView message={error} onRetry={reload} />;
  if (!data) return null;

  const header = (
    <View style={styles.header}>
      {isDemo && (
        <View style={styles.demo}>
          <Text style={styles.demoTitle}>Modo demo</Text>
          <Text style={styles.demoText}>
            Estos son productos de ejemplo. Agrega tu dominio y token de Shopify en el archivo .env para ver tu tienda real.
          </Text>
        </View>
      )}

      {data.collections.length > 0 && (
        <>
          <Text style={styles.section}>Colecciones</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.collections}>
            {data.collections.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => router.push({ pathname: '/collection/[handle]', params: { handle: c.handle } })}
                style={({ pressed }) => [styles.collection, pressed && { opacity: 0.85 }]}
              >
                <ProductImage image={c.image} style={styles.collectionImage} />
                <View style={styles.collectionLabel}>
                  <Text style={styles.collectionTitle}>{c.title}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}

      {data.featured.length > 0 && <Text style={styles.section}>Más vendidos</Text>}
    </View>
  );

  return <ProductGrid products={data.featured} header={header} refreshing={loading} onRefresh={reload} />;
}

const styles = StyleSheet.create({
  header: { gap: space.sm + 4, marginBottom: space.xs },
  demo: { backgroundColor: '#F3EADB', borderRadius: radius.md, padding: space.md, gap: space.xs },
  demoTitle: { fontWeight: '700', color: colors.accent },
  demoText: { color: colors.text, fontSize: 13, lineHeight: 18 },
  section: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: space.sm },
  collections: { gap: 12, paddingRight: space.md },
  collection: { width: 160, height: 110, borderRadius: radius.md, overflow: 'hidden' },
  collectionImage: { ...StyleSheet.absoluteFill },
  collectionLabel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: space.sm,
    backgroundColor: 'rgba(26,23,20,0.55)',
  },
  collectionTitle: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

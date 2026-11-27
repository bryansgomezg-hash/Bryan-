import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { ProductGrid } from '../../components/ProductGrid';
import { Empty, ErrorView, Loading } from '../../components/States';
import { api } from '../../lib/api';
import { colors } from '../../lib/theme';
import { useAsync } from '../../lib/useAsync';

export default function CollectionScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const { data, error, loading, reload } = useAsync(() => api.getCollection(handle), [handle]);

  if (loading && data === undefined) return <Loading />;
  if (error) return <ErrorView message={error} onRetry={reload} />;
  if (!data) return <Empty title="Colección no encontrada" />;

  return (
    <>
      <Stack.Screen options={{ title: data.collection.title }} />
      <ProductGrid
        products={data.products}
        refreshing={loading}
        onRefresh={reload}
        header={data.collection.description ? <Text style={styles.description}>{data.collection.description}</Text> : undefined}
        empty={<Empty title="Esta colección aún no tiene productos" />}
      />
    </>
  );
}

const styles = StyleSheet.create({
  description: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});

import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ProductGrid } from '../../components/ProductGrid';
import { Empty, ErrorView, Loading } from '../../components/States';
import { api } from '../../lib/api';
import { colors, radius, space } from '../../lib/theme';
import { useAsync } from '../../lib/useAsync';

export default function SearchScreen() {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  // Wait until the user stops typing before asking Shopify.
  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 350);
    return () => clearTimeout(t);
  }, [text]);

  const { data, error, loading, reload } = useAsync(
    () => (query ? api.searchProducts(query) : Promise.resolve([])),
    [query],
  );

  let body;
  if (!query) body = <Empty title="Busca perfumes o manillas" message="Escribe el nombre, una nota o un material." />;
  else if (loading && !data?.length) body = <Loading />;
  else if (error) body = <ErrorView message={error} onRetry={reload} />;
  else
    body = (
      <ProductGrid
        products={data ?? []}
        empty={<Empty title="Sin resultados" message={`No encontramos productos para “${query}”.`} />}
      />
    );

  return (
    <View style={styles.screen}>
      <View style={styles.inputWrap}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Buscar productos"
          placeholderTextColor={colors.muted}
          style={styles.input}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginHorizontal: space.md,
    marginTop: space.sm,
    paddingHorizontal: space.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 16, color: colors.text },
});

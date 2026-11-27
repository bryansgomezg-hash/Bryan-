import { StyleSheet, Text, View } from 'react-native';

import { formatMoney, isOnSale } from '../lib/format';
import { colors } from '../lib/theme';
import type { Money } from '../lib/types';

type Props = { price: Money; compareAt?: Money | null; size?: 'sm' | 'lg'; prefix?: string };

export function Price({ price, compareAt, size = 'sm', prefix }: Props) {
  const sale = isOnSale(price, compareAt);
  const fontSize = size === 'lg' ? 22 : 15;
  return (
    <View style={styles.row}>
      <Text style={[styles.price, { fontSize }, sale && { color: colors.sale }]}>
        {prefix ? `${prefix} ` : ''}
        {formatMoney(price)}
      </Text>
      {sale && <Text style={[styles.compare, { fontSize: fontSize - 3 }]}>{formatMoney(compareAt)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 8 },
  price: { fontWeight: '600', color: colors.text },
  compare: { color: colors.muted, textDecorationLine: 'line-through' },
});

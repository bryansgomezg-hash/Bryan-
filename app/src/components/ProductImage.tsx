import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../lib/theme';
import type { ShopImage } from '../lib/types';

type Props = { image: ShopImage | null; style?: StyleProp<ViewStyle>; iconSize?: number };

export function ProductImage({ image, style, iconSize = 32 }: Props) {
  if (!image) {
    return (
      <View style={[styles.placeholder, style]}>
        <Ionicons name="sparkles-outline" size={iconSize} color={colors.accent} />
      </View>
    );
  }
  return (
    <Image
      source={{ uri: image.url }}
      accessibilityLabel={image.altText ?? undefined}
      style={[styles.image, style as object]}
      contentFit="cover"
      transition={200}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: { backgroundColor: colors.placeholder, alignItems: 'center', justifyContent: 'center' },
  image: { backgroundColor: colors.placeholder },
});

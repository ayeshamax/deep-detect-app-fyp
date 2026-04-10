import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { BRAND } from '../constants/branding';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';

type Size = 'sm' | 'md' | 'lg' | 'xl';

const MARK_SIZES: Record<Size, { box: number; icon: number; title: number; tag: number }> = {
  sm: { box: 32, icon: 18, title: 14, tag: 9 },
  md: { box: 44, icon: 22, title: 18, tag: 10 },
  lg: { box: 56, icon: 28, title: 22, tag: 11 },
  xl: { box: 72, icon: 36, title: 28, tag: 12 },
};

type Props = {
  size?: Size;
  /** Show wordmark next to the mark */
  showWordmark?: boolean;
  wordmarkVariant?: 'full' | 'nameOnly';
  /** Stack wordmark below mark */
  layout?: 'row' | 'column';
  align?: 'start' | 'center';
  style?: ViewStyle;
};

/**
 * DeepDetect shield mark — use in header, auth, footer, loading.
 */
const BrandLogo: React.FC<Props> = ({
  size = 'md',
  showWordmark = true,
  wordmarkVariant = 'full',
  layout = 'row',
  align = 'start',
  style,
}) => {
  const Colors = useThemeColors();
  const dim = MARK_SIZES[size];
  const styles = useMemo(() => createStyles(Colors, dim, layout, align), [Colors, dim, layout, align]);

  return (
    <View style={[styles.root, style]} accessibilityRole="image" accessibilityLabel={`${BRAND.name} logo`}>
      <View style={styles.mark}>
        <Ionicons name="shield-checkmark" size={dim.icon} color={Colors.verificationBlue} />
      </View>
      {showWordmark ? (
        <View style={styles.wordmark}>
          <Text style={styles.name}>{BRAND.name}</Text>
          {wordmarkVariant === 'full' ? (
            <Text style={styles.tag} numberOfLines={2}>
              {BRAND.tagline}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

function createStyles(
  Colors: ThemeColors,
  dim: (typeof MARK_SIZES)['md'],
  layout: 'row' | 'column',
  align: 'start' | 'center'
) {
  const alignItems =
    layout === 'row'
      ? align === 'center'
        ? 'center'
        : 'center'
      : align === 'center'
        ? 'center'
        : 'flex-start';
  return StyleSheet.create({
    root: {
      flexDirection: layout === 'row' ? 'row' : 'column',
      alignItems,
      gap: layout === 'row' ? Sizes.md : Sizes.sm,
    },
    mark: {
      width: dim.box,
      height: dim.box,
      borderRadius: dim.box * 0.22,
      backgroundColor: Colors.verificationBlueDim,
      borderWidth: 1,
      borderColor: Colors.borderAccent,
      justifyContent: 'center',
      alignItems: 'center',
    },
    wordmark: {
      justifyContent: 'center',
      alignItems: align === 'center' ? 'center' : 'flex-start',
    },
    name: {
      fontFamily: FontFamily.bold,
      fontSize: dim.title,
      color: Colors.text,
      letterSpacing: -0.4,
    },
    tag: {
      fontFamily: FontFamily.medium,
      fontSize: dim.tag,
      color: Colors.textSecondary,
      marginTop: 2,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
  });
}

export default BrandLogo;

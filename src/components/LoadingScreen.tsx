import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
import BrandLogo from './BrandLogo';

const LoadingScreen: React.FC = () => {
  const Colors = useThemeColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <BrandLogo size="xl" layout="column" align="center" wordmarkVariant="full" />
        <ActivityIndicator size="large" color={Colors.verificationBlue} style={styles.loader} />
        <Text style={styles.subtitle}>Preparing your desk…</Text>
      </View>
    </View>
  );
};

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      alignItems: 'center',
      paddingHorizontal: Sizes.lg,
    },
    loader: {
      marginTop: Sizes.xl,
      marginBottom: Sizes.lg,
    },
    subtitle: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.md,
      color: Colors.textMuted,
    },
  });
}

export default LoadingScreen;

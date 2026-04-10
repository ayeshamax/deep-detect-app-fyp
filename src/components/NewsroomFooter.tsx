import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { BRAND } from '../constants/branding';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
import { useResponsive } from '../hooks/useResponsive';
import BrandLogo from './BrandLogo';

/**
 * Editorial footer: record line, policy note, copyright.
 * Use at the bottom of main tab scroll areas for web + native parity.
 */
const NewsroomFooter: React.FC = () => {
  const Colors = useThemeColors();
  const { gutter, isMobile } = useResponsive();
  const styles = useMemo(() => createStyles(Colors, gutter, isMobile), [Colors, gutter, isMobile]);

  return (
    <View style={styles.wrap}>
      <View style={styles.logoRow}>
        <BrandLogo size="sm" wordmarkVariant="nameOnly" layout="row" />
      </View>
      <View style={styles.topRow}>
        <View style={styles.recordBlock}>
          <View style={styles.recordDot} accessibilityLabel="Desk status active" />
          <Text style={styles.recordText}>{BRAND.recordLabel}</Text>
          <Text style={styles.pipe}>·</Text>
          <Text style={styles.meta}>Chain-of-custody logging · HTTPS transport</Text>
        </View>
      </View>

      <View style={[styles.grid, isMobile && styles.gridStack]}>
        <View style={styles.col}>
          <Text style={styles.colTitle}>Desk</Text>
          <Text style={styles.colBody}>
            Stills and footage are scored before publication. Treat outputs as advisory alongside your
            outlet’s verification workflow.
          </Text>
        </View>
        <View style={styles.col}>
          <Text style={styles.colTitle}>Archive</Text>
          <Text style={styles.colBody}>
            History is stored on-device or per your deployment. Purge sensitive material under your
            editorial policy.
          </Text>
        </View>
        {!isMobile && (
          <View style={styles.col}>
            <Text style={styles.colTitle}>Integrity</Text>
            <Text style={styles.colBody}>
              Model: EfficientNet-B0 screening. Confidence scores are probabilistic—not legal proof.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.copyright}>© {new Date().getFullYear()} {BRAND.name}</Text>
        <Text style={styles.version}>v1.0 · {Platform.OS === 'web' ? 'Web' : 'Native'} client</Text>
      </View>
    </View>
  );
};

function createStyles(Colors: ThemeColors, gutter: number, isMobile: boolean) {
  return StyleSheet.create({
    wrap: {
      marginTop: Sizes.xxl,
      paddingTop: Sizes.xl,
      paddingBottom: Sizes.xxl,
      paddingHorizontal: gutter,
      maxWidth: 1200,
      width: '100%',
      alignSelf: 'center',
      borderTopWidth: 1,
      borderTopColor: Colors.border,
    },
    logoRow: {
      marginBottom: Sizes.lg,
      opacity: 0.95,
    },
    topRow: {
      marginBottom: Sizes.lg,
    },
    recordBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: Sizes.sm,
    },
    recordDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: Colors.success,
    },
    recordText: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.xs,
      color: Colors.text,
      letterSpacing: 1.2,
      textTransform: 'uppercase',
    },
    pipe: {
      fontFamily: FontFamily.regular,
      color: Colors.textMuted,
      fontSize: Sizes.fontSize.sm,
    },
    meta: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      flexShrink: 1,
    },
    grid: {
      flexDirection: 'row',
      gap: Sizes.xl,
      marginBottom: Sizes.xl,
    },
    gridStack: {
      flexDirection: 'column',
      gap: Sizes.lg,
    },
    col: {
      flex: isMobile ? undefined : 1,
    },
    colTitle: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.xs,
      color: Colors.verificationBlue,
      letterSpacing: 1,
      textTransform: 'uppercase',
      marginBottom: Sizes.sm,
    },
    colBody: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 20,
    },
    bottomRow: {
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'flex-start' : 'center',
      justifyContent: 'space-between',
      gap: Sizes.sm,
      paddingTop: Sizes.md,
      borderTopWidth: 1,
      borderTopColor: Colors.border,
    },
    copyright: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
    },
    version: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      letterSpacing: 0.3,
    },
  });
}

export default NewsroomFooter;

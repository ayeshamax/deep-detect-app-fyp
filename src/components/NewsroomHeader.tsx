import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { BRAND } from '../constants/branding';
import BrandLogo from './BrandLogo';
import { useThemeColors, useTheme } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
import { useResponsive } from '../hooks/useResponsive';

type TabName = 'Home' | 'Upload' | 'History' | 'Profile';

const WEB_NAV: { name: TabName; label: string }[] = [
  { name: 'Home', label: 'Dashboard' },
  { name: 'Upload', label: 'Analyze' },
  { name: 'History', label: 'Archive' },
  { name: 'Profile', label: 'Account' },
];

function formatEditionLine(): string {
  const d = new Date();
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatClock(): string {
  return new Date().toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function WebNavItem({
  label,
  active,
  onPress,
  styles,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  styles: ReturnType<typeof buildStyles>;
}) {
  const [hover, setHover] = useState(false);
  const webHandlers =
    Platform.OS === 'web'
      ? {
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => setHover(false),
        }
      : {};

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.navItem,
        active && styles.navItemActive,
        Platform.OS === 'web' && hover && !active && styles.navItemHover,
      ]}
      {...webHandlers}
    >
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const NewsroomHeader: React.FC = () => {
  const Colors = useThemeColors();
  const { toggleLightDark, resolved } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isMobile, isSmallPhone } = useResponsive();
  const styles = useMemo(() => buildStyles(Colors, isMobile), [Colors, isMobile]);
  const [clock, setClock] = useState(formatClock);

  useEffect(() => {
    setClock(formatClock());
    const t = setInterval(() => setClock(formatClock()), 30_000);
    return () => clearInterval(t);
  }, []);

  const navigation = useNavigation();
  const route = useRoute();
  const current = route.name as TabName;
  const isWeb = Platform.OS === 'web';
  const narrowEdition = width < 400;

  /** Extra air below status bar + between ticker and main bar */
  const topPad = insets.top + 10;

  return (
    <View
      style={[
        styles.safe,
        {
          paddingTop: topPad,
          backgroundColor: Colors.navBar,
        },
      ]}
    >
      <View style={[styles.editionStrip, narrowEdition && styles.editionStripCompact]}>
        <View style={styles.editionLeft}>
          {!isSmallPhone ? (
            <Text style={styles.editionLabel}>{BRAND.desk.toUpperCase()}</Text>
          ) : null}
          {!isSmallPhone ? <Text style={styles.editionPipe}>|</Text> : null}
          <Text style={styles.editionDate} numberOfLines={1}>
            {formatEditionLine()}
          </Text>
        </View>
        <View style={styles.editionRight}>
          <View style={styles.liveDot} accessibilityLabel="Recording session indicator" />
          {!narrowEdition ? (
            <Text style={styles.sessionText}>{BRAND.sessionLabel}</Text>
          ) : null}
          <Text style={styles.clock}>{clock}</Text>
        </View>
      </View>

      <View style={styles.headerSpacerRule} />

      <View style={[styles.bar, isMobile && styles.barMobile]}>
        <View style={styles.brand}>
          <BrandLogo size={isMobile ? 'sm' : 'md'} wordmarkVariant="full" layout="row" />
        </View>

        <View style={styles.right}>
          <TouchableOpacity onPress={toggleLightDark} style={styles.themeBtn} accessibilityLabel="Toggle theme">
            <Ionicons
              name={resolved === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={20}
              color={Colors.verificationBlue}
            />
          </TouchableOpacity>

          {isWeb ? (
            <View style={styles.webNav}>
              {WEB_NAV.map(({ name, label }) => (
                <WebNavItem
                  key={name}
                  label={label}
                  active={current === name}
                  onPress={() => navigation.navigate(name as never)}
                  styles={styles}
                />
              ))}
            </View>
          ) : (
            <View style={styles.nativeSpacer} />
          )}
        </View>
      </View>
    </View>
  );
};

function buildStyles(Colors: ThemeColors, isMobile: boolean) {
  return StyleSheet.create({
    safe: {
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },
    editionStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: isMobile ? Sizes.xs : Sizes.sm,
      paddingHorizontal: isMobile ? Sizes.md : Sizes.lg,
      maxWidth: 1400,
      width: '100%',
      alignSelf: 'center',
      backgroundColor: Colors.background,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
      flexWrap: 'wrap',
      gap: Sizes.xs,
    },
    editionStripCompact: {
      paddingVertical: 6,
    },
    headerSpacerRule: {
      height: 10,
      backgroundColor: Colors.background,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: Colors.border,
    },
    editionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: Sizes.sm,
      flex: 1,
      minWidth: 0,
    },
    editionLabel: {
      fontFamily: FontFamily.semiBold,
      fontSize: 10,
      color: Colors.textMuted,
      letterSpacing: 2,
    },
    editionPipe: {
      fontFamily: FontFamily.regular,
      color: Colors.border,
      fontSize: Sizes.fontSize.xs,
    },
    editionDate: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textSecondary,
      letterSpacing: 0.3,
      flexShrink: 1,
    },
    editionRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.sm,
      flexShrink: 0,
    },
    liveDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: Colors.success,
    },
    sessionText: {
      fontFamily: FontFamily.medium,
      fontSize: 10,
      color: Colors.textSecondary,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    clock: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.xs,
      color: Colors.text,
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Sizes.lg,
      paddingVertical: Sizes.md,
      maxWidth: 1400,
      width: '100%',
      alignSelf: 'center',
      flexWrap: 'wrap',
      gap: Sizes.sm,
      minHeight: 52,
    },
    barMobile: {
      paddingHorizontal: Sizes.md,
      paddingVertical: Sizes.sm,
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.md,
      flexShrink: 1,
      minWidth: 0,
    },
    right: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.sm,
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      flex: 1,
    },
    themeBtn: {
      padding: Sizes.sm,
      borderRadius: Sizes.borderRadiusSmall,
      borderWidth: 1,
      borderColor: Colors.border,
      backgroundColor: Colors.surface,
    },
    webNav: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.xs,
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
    },
    navItem: {
      paddingVertical: Sizes.sm,
      paddingHorizontal: Sizes.md,
      borderRadius: Sizes.borderRadiusSmall,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    navItemActive: {
      backgroundColor: Colors.verificationBlueDim,
      borderColor: Colors.borderAccent,
    },
    navItemHover: {
      backgroundColor: Colors.surfaceHover,
    },
    navLabel: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
    },
    navLabelActive: {
      color: Colors.verificationBlue,
      fontFamily: FontFamily.semiBold,
    },
    nativeSpacer: {
      width: 8,
    },
  });
}

export default NewsroomHeader;

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';

type Props = {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  testID?: string;
};

const AnalyzeUploadCard: React.FC<Props> = ({
  title,
  description,
  icon,
  onPress,
  testID,
}) => {
  const Colors = useThemeColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const [hover, setHover] = useState(false);
  const webHover =
    Platform.OS === 'web'
      ? {
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => setHover(false),
        }
      : {};

  const elevated: ViewStyle =
    Platform.OS === 'web' && hover
      ? {
          borderColor: Colors.borderAccent,
          backgroundColor: Colors.surfaceHover,
        }
      : {};

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={[styles.card, elevated]}
      {...webHover}
    >
      <View style={styles.topRule} />
      <View style={styles.inner}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={28} color={Colors.verificationBlue} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <View style={styles.ctaRow}>
          <Text style={styles.cta}>Select file</Text>
          <Ionicons name="arrow-forward" size={16} color={Colors.verificationBlue} />
        </View>
      </View>
    </Pressable>
  );
};

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      flex: 1,
      minWidth: 260,
      backgroundColor: Colors.surface,
      borderRadius: Sizes.borderRadiusLarge,
      borderWidth: 1,
      borderColor: Colors.border,
      overflow: 'hidden',
      ...Platform.select({
        web: {
          boxShadow: `0 1px 0 ${Colors.border}, 0 8px 24px ${Colors.shadow}`,
        },
        default: {
          shadowColor: Colors.shadow,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
          elevation: 4,
        },
      }),
    },
    topRule: {
      height: 3,
      backgroundColor: Colors.verificationBlue,
      opacity: 0.85,
    },
    inner: {
      padding: Sizes.lg,
    },
    iconWrap: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: Colors.verificationBlueDim,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Sizes.md,
      borderWidth: 1,
      borderColor: Colors.borderAccent,
    },
    title: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.lg,
      color: Colors.text,
      marginBottom: Sizes.sm,
      letterSpacing: -0.3,
    },
    description: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 22,
      marginBottom: Sizes.lg,
    },
    ctaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.sm,
    },
    cta: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.xs,
      color: Colors.verificationBlue,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
  });
}

export default AnalyzeUploadCard;

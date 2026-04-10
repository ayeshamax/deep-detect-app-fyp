import React, { useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Modal,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';

type Props = {
  visible: boolean;
  fileLabel?: string;
};

const ScanningLoader: React.FC<Props> = ({ visible, fileLabel }) => {
  const Colors = useThemeColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const { width, height } = useWindowDimensions();
  const scanY = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.4)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      scanY.setValue(0);
      progress.setValue(0);
      return;
    }

    const loopScan = Animated.loop(
      Animated.sequence([
        Animated.timing(scanY, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scanY, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const loopPulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    const loopProgress = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );

    loopScan.start();
    loopPulse.start();
    loopProgress.start();

    return () => {
      loopScan.stop();
      loopPulse.stop();
      loopProgress.stop();
    };
  }, [visible, scanY, pulse, progress]);

  const scanTranslate = scanY.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.min(height * 0.35, 280)],
  });

  const trackW = Math.max(200, Math.min(width - 80, 440));
  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [trackW * 0.06, trackW * 0.94],
  });

  if (!visible) return null;

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent>
      <View style={[styles.backdrop, { width, height }]}>
        <Animated.View style={[styles.glow, { opacity: pulse }]} />

        <View style={styles.panel}>
          <View style={styles.scanFrame}>
            <Animated.View
              style={[
                styles.scanBeam,
                {
                  transform: [{ translateY: scanTranslate }],
                },
              ]}
            />
            <View style={styles.scanGrid}>
              {[0, 1, 2, 3, 4].map((i) => (
                <View key={i} style={[styles.gridLine, { top: `${i * 25}%` }]} />
              ))}
            </View>
          </View>

          <View style={styles.iconRow}>
            <Ionicons name="scan-outline" size={28} color={Colors.verificationBlue} />
            <Text style={styles.headline}>Neural verification</Text>
          </View>
          <Text style={styles.sub}>Scanning media fingerprints and temporal consistency…</Text>
          {fileLabel ? (
            <Text style={styles.file} numberOfLines={1}>
              {fileLabel}
            </Text>
          ) : null}

          <View style={[styles.progressTrack, { width: trackW }]}>
            <Animated.View style={[styles.progressFill, { width: barWidth }]} />
          </View>

          <View style={styles.techRow}>
            <Text style={styles.tech}>EFFICIENTNET • ENSEMBLE • SECURE CHANNEL</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    backdrop: {
      backgroundColor: 'rgba(6, 10, 18, 0.92)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: Sizes.lg,
    },
    glow: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: Colors.verificationBlue,
      opacity: 0.08,
    },
    panel: {
      width: '100%',
      maxWidth: 480,
      backgroundColor: Colors.slate,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: Colors.borderAccent,
      padding: Sizes.xl,
      overflow: 'hidden',
    },
    scanFrame: {
      height: 120,
      borderRadius: 12,
      backgroundColor: Colors.charcoal,
      marginBottom: Sizes.lg,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: Colors.border,
    },
    scanGrid: {
      ...StyleSheet.absoluteFillObject,
    },
    gridLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: 'rgba(59, 130, 246, 0.08)',
    },
    scanBeam: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 48,
      backgroundColor: 'rgba(59, 130, 246, 0.25)',
      borderTopWidth: 2,
      borderBottomWidth: 2,
      borderColor: Colors.verificationBlue,
      ...(Platform.OS === 'web'
        ? { boxShadow: '0 0 24px rgba(59, 130, 246, 0.5)' }
        : {}),
    },
    iconRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.sm,
      marginBottom: Sizes.sm,
    },
    headline: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.xl,
      color: Colors.text,
      letterSpacing: -0.3,
    },
    sub: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 20,
      marginBottom: Sizes.md,
    },
    file: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.xs,
      color: Colors.verificationBlue,
      marginBottom: Sizes.lg,
    },
    progressTrack: {
      height: 4,
      borderRadius: 2,
      backgroundColor: Colors.charcoal,
      overflow: 'hidden',
      marginBottom: Sizes.md,
      alignSelf: 'center',
    },
    progressFill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: Colors.verificationBlue,
    },
    techRow: {
      alignItems: 'center',
    },
    tech: {
      fontFamily: FontFamily.medium,
      fontSize: 10,
      color: Colors.textMuted,
      letterSpacing: 1.2,
    },
  });
}

export default ScanningLoader;

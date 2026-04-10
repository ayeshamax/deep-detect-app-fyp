import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
import { DetectionResult } from '../types';
import { useResponsive } from '../hooks/useResponsive';

const MAX_CONTENT = 880;

const ResultScreen: React.FC = () => {
  const Colors = useThemeColors();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { gutter, isMobile, isDesktop } = useResponsive();
  const contentW = Math.min(MAX_CONTENT, width - gutter * 2);

  const route = useRoute();
  const navigation = useNavigation();
  const { result } = route.params as { result: DetectionResult };

  const isReal = result.prediction === 'real';
  const confidencePct = Math.round(result.confidence * 100);
  const realPct = Math.round(result.classProbabilities.real * 100);
  const fakePct = Math.round(result.classProbabilities.fake * 100);

  const verdictColor = isReal ? Colors.success : Colors.error;
  const styles = useMemo(
    () => createStyles(Colors, contentW, gutter, isMobile),
    [Colors, contentW, gutter, isMobile]
  );

  const formatDate = (date: Date) =>
    date.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

  const filingRef = result.id.slice(0, 12).toUpperCase();

  const imageFrameH = Math.min(Math.round(width * 0.52), isDesktop ? 420 : 340);

  const scrollContentPad = {
    paddingTop: Sizes.lg + 6,
    paddingBottom: Sizes.xxl + Math.max(insets.bottom, 16),
    paddingHorizontal: gutter,
  };

  return (
    <View style={styles.outer}>
      <ScrollView
        style={[styles.screen, Platform.OS === 'web' && styles.screenWeb]}
        contentContainerStyle={[styles.scrollInner, scrollContentPad]}
        showsVerticalScrollIndicator
        keyboardShouldPersistTaps="handled"
        bounces
        nestedScrollEnabled
      >
        <View style={styles.shell}>
          <View style={styles.masthead}>
            <Text style={styles.kicker}>Verification result</Text>
            <Text style={styles.filingRef}>Filing · {filingRef}</Text>
            <Text style={styles.deck}>
              Model-assisted screening for editorial use. Interpret alongside sourcing, metadata, and outlet policy.
            </Text>
          </View>

          <View style={styles.verdictCard}>
            <View style={[styles.verdictBadge, { backgroundColor: verdictColor }]}>
              <Ionicons name={isReal ? 'checkmark-circle' : 'close-circle'} size={28} color={Colors.white} />
              <Text style={styles.verdictText}>{isReal ? 'AUTHENTIC' : 'SYNTHETIC / MANIPULATED'}</Text>
            </View>
            <Text style={styles.filename} numberOfLines={2}>
              {result.filename}
            </Text>
            <Text style={styles.timestamp}>{formatDate(result.timestamp)}</Text>
            <Text style={styles.verdictNote}>
              {isReal
                ? 'Classifier leans authentic for this clip. Confirm with independent checks before publication.'
                : 'Classifier flags synthetic or heavily manipulated cues. Escalate to senior editors and forensics if needed.'}
            </Text>
          </View>

          {result.fileType === 'image' && Boolean(result.fileUri) ? (
            <View style={styles.mediaSection}>
              <Text style={styles.sectionLabel}>Source preview</Text>
              <View style={[styles.imageFrame, { height: imageFrameH }]}>
                <Image
                  source={{ uri: result.fileUri }}
                  style={styles.imageInner}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.mediaHint}>Contained fit — aspect preserved for review (not cropped for layout).</Text>
            </View>
          ) : null}

          {result.fileType === 'video' ? (
            <View style={styles.videoNote}>
              <Ionicons name="videocam-outline" size={22} color={Colors.verificationBlue} />
              <Text style={styles.videoNoteText}>
                Video scored on sampled frames / temporal cues. Thumbnail may not reflect full timeline—re-watch source in
                your NLE if borderline.
              </Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Desk confidence</Text>
            <Text style={styles.cardSubtitle}>Aggregated score for the winning class (not a legal metric).</Text>
            <View style={styles.meterTrack}>
              <View
                style={[
                  styles.meterFill,
                  {
                    width: `${confidencePct}%`,
                    backgroundColor: verdictColor,
                  },
                ]}
              />
            </View>
            <Text style={styles.meterPct}>{confidencePct}%</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Class breakdown</Text>
            <Text style={styles.cardSubtitle}>Independent probabilities for authentic vs manipulated labels.</Text>

            <View style={styles.splitRow}>
              <View style={styles.splitCol}>
                <View style={styles.splitHead}>
                  <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                  <Text style={styles.splitLabel}>Authentic</Text>
                </View>
                <View style={styles.miniTrack}>
                  <View style={[styles.miniFill, { width: `${realPct}%`, backgroundColor: Colors.success }]} />
                </View>
                <Text style={styles.splitPct}>{realPct}%</Text>
              </View>
              <View style={styles.splitCol}>
                <View style={styles.splitHead}>
                  <Ionicons name="close-circle" size={18} color={Colors.error} />
                  <Text style={styles.splitLabel}>Synthetic / manipulated</Text>
                </View>
                <View style={styles.miniTrack}>
                  <View style={[styles.miniFill, { width: `${fakePct}%`, backgroundColor: Colors.error }]} />
                </View>
                <Text style={styles.splitPct}>{fakePct}%</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Filing metadata</Text>
            <View style={styles.metaGrid}>
              <View style={styles.metaCell}>
                <Text style={styles.metaK}>Asset type</Text>
                <Text style={styles.metaV}>{result.fileType === 'image' ? 'Still image' : 'Video'}</Text>
              </View>
              <View style={styles.metaCell}>
                <Text style={styles.metaK}>Model</Text>
                <Text style={styles.metaV}>EfficientNet-B0</Text>
              </View>
              <View style={styles.metaCell}>
                <Text style={styles.metaK}>Record ID</Text>
                <Text style={styles.metaV} selectable>
                  {result.id}
                </Text>
              </View>
              <View style={styles.metaCell}>
                <Text style={styles.metaK}>Analyzed</Text>
                <Text style={styles.metaV}>{formatDate(result.timestamp)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.btnGhost} onPress={() => navigation.goBack()} activeOpacity={0.88}>
              <Ionicons name="arrow-back" size={20} color={Colors.verificationBlue} />
              <Text style={styles.btnGhostText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => navigation.navigate('History' as never)}
              activeOpacity={0.88}
            >
              <Ionicons name="archive-outline" size={20} color={Colors.white} />
              <Text style={styles.btnPrimaryText}>Open archive</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

function createStyles(Colors: ThemeColors, contentW: number, gutter: number, isMobile: boolean) {
  return StyleSheet.create({
    outer: {
      flex: 1,
      minHeight: 0,
      backgroundColor: Colors.background,
    },
    screen: {
      flex: 1,
    },
    screenWeb: {
      overflow: 'scroll' as const,
    },
    scrollInner: {
      alignItems: 'center',
      flexGrow: 1,
    },
    shell: {
      width: '100%',
      maxWidth: contentW,
    },
    masthead: {
      marginBottom: Sizes.lg,
      paddingLeft: Sizes.md,
      borderLeftWidth: 3,
      borderLeftColor: Colors.verificationBlue,
    },
    kicker: {
      fontFamily: FontFamily.semiBold,
      fontSize: 10,
      color: Colors.verificationBlue,
      letterSpacing: 2,
      textTransform: 'uppercase',
      marginBottom: Sizes.xs,
    },
    filingRef: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      marginBottom: Sizes.sm,
      letterSpacing: 1,
    },
    deck: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 22,
      maxWidth: 560,
    },
    verdictCard: {
      backgroundColor: Colors.surface,
      borderRadius: Sizes.borderRadiusLarge,
      borderWidth: 1,
      borderColor: Colors.border,
      padding: Sizes.lg,
      marginBottom: Sizes.lg,
    },
    verdictBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: Sizes.sm,
      paddingHorizontal: Sizes.lg,
      paddingVertical: Sizes.sm,
      borderRadius: Sizes.borderRadius,
      marginBottom: Sizes.md,
    },
    verdictText: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.sm,
      color: Colors.white,
      letterSpacing: 1.2,
    },
    filename: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.lg,
      color: Colors.text,
      marginBottom: Sizes.xs,
    },
    timestamp: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textMuted,
      marginBottom: Sizes.md,
    },
    verdictNote: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 22,
    },
    mediaSection: {
      marginBottom: Sizes.lg,
    },
    sectionLabel: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.sm,
      color: Colors.text,
      marginBottom: Sizes.sm,
    },
    imageFrame: {
      width: '100%',
      borderRadius: Sizes.borderRadiusLarge,
      overflow: 'hidden',
      backgroundColor: Colors.charcoal,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    imageInner: {
      width: '100%',
      height: '100%',
    },
    mediaHint: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      marginTop: Sizes.sm,
      fontStyle: 'italic',
    },
    videoNote: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Sizes.md,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: Sizes.borderRadiusLarge,
      padding: Sizes.lg,
      marginBottom: Sizes.lg,
    },
    videoNoteText: {
      flex: 1,
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 22,
    },
    card: {
      backgroundColor: Colors.surface,
      borderRadius: Sizes.borderRadiusLarge,
      borderWidth: 1,
      borderColor: Colors.border,
      padding: Sizes.lg,
      marginBottom: Sizes.lg,
    },
    cardTitle: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.md,
      color: Colors.text,
      marginBottom: 4,
    },
    cardSubtitle: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      marginBottom: Sizes.md,
      lineHeight: 18,
    },
    meterTrack: {
      height: 14,
      borderRadius: 7,
      backgroundColor: Colors.lightGray,
      overflow: 'hidden',
      marginBottom: Sizes.sm,
    },
    meterFill: {
      height: '100%',
      borderRadius: 7,
    },
    meterPct: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.xxl,
      color: Colors.text,
    },
    splitRow: {
      flexDirection: isMobile ? 'column' : 'row',
      gap: Sizes.lg,
    },
    splitCol: {
      flex: 1,
    },
    splitHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.sm,
      marginBottom: Sizes.sm,
    },
    splitLabel: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.sm,
      color: Colors.text,
    },
    miniTrack: {
      height: 10,
      borderRadius: 5,
      backgroundColor: Colors.lightGray,
      overflow: 'hidden',
      marginBottom: 4,
    },
    miniFill: {
      height: '100%',
      borderRadius: 5,
    },
    splitPct: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      textAlign: 'right',
    },
    metaGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Sizes.md,
    },
    metaCell: {
      width: '47%',
      minWidth: 140,
      marginBottom: Sizes.sm,
    },
    metaK: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: 4,
    },
    metaV: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.text,
    },
    actions: {
      flexDirection: isMobile ? 'column' : 'row',
      gap: Sizes.md,
      marginTop: Sizes.sm,
    },
    btnGhost: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Sizes.sm,
      paddingVertical: Sizes.md,
      borderRadius: Sizes.borderRadius,
      borderWidth: 1,
      borderColor: Colors.border,
      backgroundColor: Colors.background,
    },
    btnGhostText: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.md,
      color: Colors.verificationBlue,
    },
    btnPrimary: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Sizes.sm,
      paddingVertical: Sizes.md,
      borderRadius: Sizes.borderRadius,
      backgroundColor: Colors.primary,
    },
    btnPrimaryText: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.md,
      color: Colors.white,
    },
  });
}

export default ResultScreen;

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { BRAND } from '../constants/branding';
import { useAuth } from '../contexts/AuthContext';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
import { useResponsive } from '../hooks/useResponsive';
import NewsroomFooter from '../components/NewsroomFooter';

const HomeScreen: React.FC = () => {
  const Colors = useThemeColors();
  const { gutter, isMobile } = useResponsive();
  const styles = useMemo(() => createStyles(Colors, gutter, isMobile), [Colors, gutter, isMobile]);

  const navigation = useNavigation();
  const { user } = useAuth();

  const navigateToUpload = () => {
    navigation.navigate('Upload' as never);
  };

  const navigateToHistory = () => {
    navigation.navigate('History' as never);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={Platform.OS === 'web'}
    >
      <View style={styles.masthead}>
        <Text style={styles.kicker}>Editorial briefing</Text>
        <Text style={styles.headline}>Welcome back, {user?.displayName || 'Correspondent'}</Text>
        <Text style={styles.deck}>
          Screen imagery and video before it ships. {BRAND.name} applies model-assisted checks at
          desk speed—use it as one layer in your outlet’s verification stack.
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={navigateToUpload}
          activeOpacity={0.88}
        >
          <View style={styles.actionAccent} />
          <View style={styles.actionInner}>
            <View style={styles.actionTop}>
              <Ionicons name="cloud-upload-outline" size={22} color={Colors.verificationBlue} />
              <Text style={styles.actionEyebrow}>Desk</Text>
            </View>
            <Text style={styles.actionTitle}>Run analysis</Text>
            <Text style={styles.actionBody}>
              Queue stills or clips from wires, social, or field—then review the scorecard.
            </Text>
            <Text style={styles.actionLink}>Open verification →</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={navigateToHistory}
          activeOpacity={0.88}
        >
          <View style={styles.actionAccentMuted} />
          <View style={styles.actionInner}>
            <View style={styles.actionTop}>
              <Ionicons name="archive-outline" size={22} color={Colors.textSecondary} />
              <Text style={styles.actionEyebrow}>Archive</Text>
            </View>
            <Text style={styles.actionTitle}>Past filings</Text>
            <Text style={styles.actionBody}>
              Revisit confidence scores, filenames, and timestamps for your audit trail.
            </Text>
            <Text style={styles.actionLink}>Browse archive →</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionKicker}>Standards</Text>
          <Text style={styles.sectionTitle}>What this desk covers</Text>
        </View>
        <View style={styles.grid2}>
          <View style={styles.standardCard}>
            <Ionicons name="finger-print-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.standardTitle}>Model screening</Text>
            <Text style={styles.standardText}>
              EfficientNet-B0-based signals for synthetic manipulation—not a verdict on intent or
              context.
            </Text>
          </View>
          <View style={styles.standardCard}>
            <Ionicons name="images-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.standardTitle}>Formats</Text>
            <Text style={styles.standardText}>
              Common image and video containers up to your configured size limit. Match codec to your
              pipeline.
            </Text>
          </View>
          <View style={styles.standardCard}>
            <Ionicons name="lock-closed-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.standardTitle}>Handling</Text>
            <Text style={styles.standardText}>
              Transmit over HTTPS. Clear sensitive material per your editorial policy after review.
            </Text>
          </View>
          <View style={styles.standardCard}>
            <Ionicons name="reader-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.standardTitle}>Output</Text>
            <Text style={styles.standardText}>
              Confidence and class probabilities—pair with sourcing, metadata, and reverse image
              work.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionKicker}>Workflow</Text>
          <Text style={styles.sectionTitle}>Three-step filing line</Text>
        </View>
        <View style={styles.timeline}>
          <View style={styles.timelineLine} />
          <View style={styles.stepRow}>
            <View style={styles.stepBullet}>
              <Text style={styles.stepNum}>1</Text>
            </View>
            <View style={styles.stepCopy}>
              <Text style={styles.stepTitle}>Ingest</Text>
              <Text style={styles.stepDesc}>Select media from your device or library.</Text>
            </View>
          </View>
          <View style={styles.stepRow}>
            <View style={styles.stepBullet}>
              <Text style={styles.stepNum}>2</Text>
            </View>
            <View style={styles.stepCopy}>
              <Text style={styles.stepTitle}>Analyze</Text>
              <Text style={styles.stepDesc}>Run the model; wait for the scoring pass to complete.</Text>
            </View>
          </View>
          <View style={styles.stepRow}>
            <View style={styles.stepBullet}>
              <Text style={styles.stepNum}>3</Text>
            </View>
            <View style={styles.stepCopy}>
              <Text style={styles.stepTitle}>Record</Text>
              <Text style={styles.stepDesc}>File the result—archive for later review or escalation.</Text>
            </View>
          </View>
        </View>
      </View>

      <NewsroomFooter />
    </ScrollView>
  );
};

function createStyles(Colors: ThemeColors, gutter: number, isMobile: boolean) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    scrollContent: {
      maxWidth: 1200,
      width: '100%',
      alignSelf: 'center',
      paddingTop: Sizes.xl,
      paddingBottom: Sizes.md,
    },
    masthead: {
      paddingHorizontal: gutter,
      marginBottom: Sizes.xl,
      borderLeftWidth: 3,
      borderLeftColor: Colors.verificationBlue,
      paddingLeft: Sizes.lg,
    },
    kicker: {
      fontFamily: FontFamily.semiBold,
      fontSize: 10,
      color: Colors.verificationBlue,
      letterSpacing: 2,
      textTransform: 'uppercase',
      marginBottom: Sizes.sm,
    },
    headline: {
      fontFamily: FontFamily.bold,
      fontSize: isMobile ? Sizes.fontSize.xxl : Sizes.fontSize.xxxl,
      color: Colors.text,
      letterSpacing: -0.8,
      lineHeight: isMobile ? 32 : 40,
      marginBottom: Sizes.md,
      maxWidth: 720,
    },
    deck: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.md,
      color: Colors.textSecondary,
      lineHeight: 26,
      maxWidth: 680,
    },
    actionsRow: {
      flexDirection: isMobile ? 'column' : 'row',
      paddingHorizontal: gutter,
      gap: Sizes.md,
      marginBottom: Sizes.xxl,
    },
    actionCard: {
      flex: 1,
      backgroundColor: Colors.surface,
      borderRadius: Sizes.borderRadiusLarge,
      borderWidth: 1,
      borderColor: Colors.border,
      overflow: 'hidden',
      flexDirection: 'row',
      minHeight: 168,
    },
    actionAccent: {
      width: 4,
      backgroundColor: Colors.verificationBlue,
    },
    actionAccentMuted: {
      width: 4,
      backgroundColor: Colors.border,
    },
    actionInner: {
      flex: 1,
      padding: Sizes.lg,
    },
    actionTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: Sizes.sm,
    },
    actionEyebrow: {
      fontFamily: FontFamily.semiBold,
      fontSize: 10,
      color: Colors.textMuted,
      letterSpacing: 1.5,
      textTransform: 'uppercase',
    },
    actionTitle: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.lg,
      color: Colors.text,
      marginBottom: Sizes.sm,
      letterSpacing: -0.3,
    },
    actionBody: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 22,
      marginBottom: Sizes.md,
    },
    actionLink: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.sm,
      color: Colors.verificationBlue,
      letterSpacing: 0.2,
    },
    section: {
      paddingHorizontal: gutter,
      marginBottom: Sizes.xxl,
    },
    sectionHeader: {
      marginBottom: Sizes.lg,
      paddingBottom: Sizes.md,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },
    sectionKicker: {
      fontFamily: FontFamily.semiBold,
      fontSize: 10,
      color: Colors.textMuted,
      letterSpacing: 2,
      textTransform: 'uppercase',
      marginBottom: Sizes.xs,
    },
    sectionTitle: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.xl,
      color: Colors.text,
      letterSpacing: -0.4,
    },
    grid2: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Sizes.md,
    },
    standardCard: {
      flexGrow: 1,
      flexBasis: isMobile ? '100%' : '46%',
      minWidth: isMobile ? '100%' : 280,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: Sizes.borderRadius,
      padding: Sizes.lg,
      gap: Sizes.sm,
    },
    standardTitle: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.md,
      color: Colors.text,
    },
    standardText: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 21,
    },
    timeline: {
      position: 'relative',
      paddingLeft: Sizes.md,
    },
    timelineLine: {
      position: 'absolute',
      left: 15,
      top: 8,
      bottom: 8,
      width: 2,
      backgroundColor: Colors.border,
    },
    stepRow: {
      flexDirection: 'row',
      marginBottom: Sizes.xl,
      alignItems: 'flex-start',
    },
    stepBullet: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: Colors.surface,
      borderWidth: 2,
      borderColor: Colors.verificationBlue,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1,
    },
    stepNum: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.sm,
      color: Colors.verificationBlue,
    },
    stepCopy: {
      flex: 1,
      marginLeft: Sizes.lg,
      paddingBottom: Sizes.xs,
    },
    stepTitle: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.md,
      color: Colors.text,
      marginBottom: 4,
    },
    stepDesc: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textSecondary,
      lineHeight: 22,
    },
  });
}

export default HomeScreen;

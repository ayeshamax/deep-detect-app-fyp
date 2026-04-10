import React, { useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

const BODY_MAX = 640;

/**
 * Full-screen sheet: safe areas, centered max-width column (readable on desktop web).
 */
const DetailModal: React.FC<Props> = ({ visible, title, onClose, children }) => {
  const Colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const bodyWidth = Math.min(BODY_MAX, width - Sizes.lg * 2);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, Sizes.md) }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close" hitSlop={12}>
            <Ionicons name="close" size={26} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.headerSpacer} />
        </View>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Sizes.xxl + insets.bottom }]}
          showsVerticalScrollIndicator
        >
          <View style={[styles.bodyColumn, { width: bodyWidth, maxWidth: '100%' }]}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    flex: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Sizes.md,
      paddingBottom: Sizes.md,
      backgroundColor: Colors.navBar,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },
    closeBtn: {
      padding: Sizes.sm,
      borderRadius: Sizes.borderRadiusSmall,
    },
    headerTitle: {
      flex: 1,
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.lg,
      color: Colors.text,
      textAlign: 'center',
    },
    headerSpacer: {
      width: 44,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      alignItems: 'center',
      paddingHorizontal: Sizes.lg,
      paddingTop: Sizes.lg,
    },
    bodyColumn: {
      alignSelf: 'center',
    },
  });
}

/** Reusable panel for info modals */
export function InfoPanel({
  icon,
  title,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  children: React.ReactNode;
}) {
  const Colors = useThemeColors();
  const styles = useMemo(() => panelStyles(Colors), [Colors]);
  return (
    <View style={styles.panel}>
      <View style={styles.panelHead}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={20} color={Colors.verificationBlue} />
        </View>
        <Text style={styles.panelTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function panelStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    panel: {
      backgroundColor: Colors.surface,
      borderRadius: Sizes.borderRadiusLarge,
      borderWidth: 1,
      borderColor: Colors.border,
      padding: Sizes.lg,
      marginBottom: Sizes.md,
      width: '100%',
    },
    panelHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.sm,
      marginBottom: Sizes.sm,
    },
    iconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: Colors.verificationBlueDim,
      borderWidth: 1,
      borderColor: Colors.borderAccent,
      justifyContent: 'center',
      alignItems: 'center',
    },
    panelTitle: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.md,
      color: Colors.text,
      flex: 1,
    },
  });
}

export default DetailModal;

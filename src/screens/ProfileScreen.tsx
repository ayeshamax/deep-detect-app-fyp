import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Modal,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { BRAND } from '../constants/branding';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
import { useAuth } from '../contexts/AuthContext';
import { HistoryService } from '../services/historyService';
import { useResponsive } from '../hooks/useResponsive';
import NewsroomFooter from '../components/NewsroomFooter';
import BrandLogo from '../components/BrandLogo';
import DetailModal, { InfoPanel } from '../components/DetailModal';

const ProfileScreen: React.FC = () => {
  const Colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { gutter, isMobile } = useResponsive();
  const styles = useMemo(() => createStyles(Colors, isMobile), [Colors, isMobile]);
  const navigation = useNavigation();

  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [loading, setLoading] = useState(false);
  const [infoSheet, setInfoSheet] = useState<'privacy' | 'help' | 'about' | null>(null);

  const { user, signOut } = useAuth();

  const handleEditProfile = () => {
    setEditName(user?.displayName || '');
    setShowEditModal(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Please enter a valid name');
      return;
    }

    try {
      setLoading(true);
      // In a real app, you would update the user's profile in Firestore here
      // For now, we'll just show a success message
      Alert.alert('Success', 'Profile updated successfully');
      setShowEditModal(false);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error: any) {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  const handleClearHistory = () => {
    if (!user) return;

    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all your detection history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await HistoryService.clearHistory(user.uid);
              Alert.alert('Success', 'History cleared successfully');
            } catch (error: any) {
              Alert.alert('Error', 'Failed to clear history');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This will permanently delete all your data and cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Account Deletion',
              'Account deletion is not implemented in this demo. In a real app, this would delete your account and all associated data.',
              [{ text: 'OK' }]
            );
          },
        },
      ]
    );
  };

  const renderProfileItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    destructive?: boolean
  ) => (
    <TouchableOpacity
      style={styles.profileItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.profileItemLeft}>
        <View style={[
          styles.profileItemIcon,
          destructive && styles.destructiveIcon
        ]}>
          <Ionicons 
            name={icon} 
            size={Sizes.iconSize} 
            color={destructive ? Colors.error : Colors.primary} 
          />
        </View>
        <View style={styles.profileItemText}>
          <Text style={[
            styles.profileItemTitle,
            destructive && styles.destructiveText
          ]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={styles.profileItemSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      {onPress && (
        <Ionicons 
          name="chevron-forward" 
          size={Sizes.iconSize} 
          color={Colors.gray} 
        />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.scrollInner,
        {
          paddingHorizontal: gutter,
          paddingTop: Sizes.md,
          paddingBottom: Sizes.xxl + Math.max(insets.bottom, 12),
        },
      ]}
      showsVerticalScrollIndicator={Platform.OS === 'web'}
      keyboardShouldPersistTaps="handled"
      bounces
    >
      <View style={styles.masthead}>
        <Text style={styles.mastheadKicker}>{BRAND.desk}</Text>
        <Text style={styles.mastheadTitle}>Account & credentials</Text>
        <Text style={styles.mastheadDeck}>
          Manage how you appear in {BRAND.name}. Sensitive actions require confirmation.
        </Text>
      </View>

      <View style={[styles.identityCard, isMobile && styles.identityCardStack]}>
        <BrandLogo size="md" showWordmark={false} layout="row" />
        <View style={styles.identityText}>
          <Text style={styles.userName}>{user?.displayName || 'Correspondent'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        {renderProfileItem(
          'person-outline',
          'Edit Profile',
          'Update your personal information',
          handleEditProfile
        )}
        
        {renderProfileItem(
          'shield-checkmark-outline',
          'Privacy & Security',
          'Data handling, retention, and your rights',
          () => setInfoSheet('privacy')
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        
        {renderProfileItem(
          'time-outline',
          'Detection History',
          'Open the verification archive',
          () => navigation.navigate('History' as never)
        )}
        
        {renderProfileItem(
          'trash-outline',
          'Clear History',
          'Delete all detection results',
          handleClearHistory,
          true
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        
        {renderProfileItem(
          'help-circle-outline',
          'Help & Support',
          'Workflow, troubleshooting, and contacts',
          () => setInfoSheet('help')
        )}
        
        {renderProfileItem(
          'information-circle-outline',
          'About',
          'Version, model, and credits',
          () => setInfoSheet('about')
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        
        {renderProfileItem(
          'log-out-outline',
          'Logout',
          'Sign out of your account',
          handleLogout,
          true
        )}
        
        {renderProfileItem(
          'trash-outline',
          'Delete Account',
          'Permanently delete your account',
          handleDeleteAccount,
          true
        )}
      </View>

      <NewsroomFooter />

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowEditModal(false)}
              style={styles.modalCancelButton}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            
            <Text style={styles.modalTitle}>Edit Profile</Text>
            
            <TouchableOpacity
              onPress={handleSaveProfile}
              style={styles.modalSaveButton}
              disabled={loading}
            >
              <Text style={styles.modalSaveText}>
                {loading ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.textInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Enter your full name"
                placeholderTextColor={Colors.gray}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={[styles.textInput, styles.disabledInput]}
                value={user?.email || ''}
                editable={false}
                placeholderTextColor={Colors.gray}
              />
              <Text style={styles.inputNote}>
                Email cannot be changed
              </Text>
            </View>
          </View>
        </View>
      </Modal>

      <DetailModal
        visible={infoSheet !== null}
        title={
          infoSheet === 'privacy'
            ? 'Privacy & security'
            : infoSheet === 'help'
              ? 'Help & support'
              : 'About DeepDetect'
        }
        onClose={() => setInfoSheet(null)}
      >
        {infoSheet === 'privacy' ? (
          <>
            <Text style={styles.infoLead}>
              {BRAND.name} processes media you submit for authenticity screening. This build stores analysis history
              locally on your device unless you connect a backend.
            </Text>
            <InfoPanel icon="document-text-outline" title="What we collect">
              <Text style={styles.infoP}>
                Account identifiers from your sign-in provider, filenames you analyze, model outputs (scores, class
                probabilities), and timestamps. Nothing is sold or used for advertising in this demo.
              </Text>
            </InfoPanel>
            <InfoPanel icon="trash-outline" title="Retention & deletion">
              <Text style={styles.infoP}>
                Use “Clear history” in Profile or “Purge archive” in the filing log to remove stored results. Signing out
                ends your session on this device; it does not erase server-side accounts if you use Firebase.
              </Text>
            </InfoPanel>
            <InfoPanel icon="lock-closed-outline" title="Transport & storage">
              <Text style={styles.infoP}>
                API traffic should use HTTPS in production. Treat sensitive leaks like any other newsroom material—copy
                to secure drives and redact per policy.
              </Text>
            </InfoPanel>
          </>
        ) : null}
        {infoSheet === 'help' ? (
          <>
            <Text style={styles.infoLead}>Structured answers for producers and verification editors.</Text>
            <InfoPanel icon="cloud-upload-outline" title="Upload fails">
              <Text style={styles.infoP}>
                Confirm JPEG/PNG for stills and MP4 (or your backend’s allowed codecs) for video. Reduce file size if you
                hit limits; check VPN or firewall rules if the request never reaches the API.
              </Text>
            </InfoPanel>
            <InfoPanel icon="analytics-outline" title="Reading scores">
              <Text style={styles.infoP}>
                Confidence reflects the model’s top class only. Always compare with the class breakdown, metadata
                (EXIF), chain of custody, and human review—especially for high-stakes claims.
              </Text>
            </InfoPanel>
            <InfoPanel icon="people-outline" title="Escalation & contact">
              <Text style={styles.infoP}>
                Route forensic questions to your outlet’s standards desk or legal. For app bugs, contact your project
                administrator or IT with steps to reproduce.
              </Text>
            </InfoPanel>
          </>
        ) : null}
        {infoSheet === 'about' ? (
          <>
            <View style={styles.aboutLogoRow}>
              <BrandLogo size="lg" layout="column" align="center" wordmarkVariant="full" />
            </View>
            <Text style={styles.versionBadge}>Version 1.0.0 · demonstration build</Text>
            <InfoPanel icon="hardware-chip-outline" title="Model stack">
              <Text style={styles.infoP}>
                EfficientNet-B0–style screening head over frame features. Tuned for manipulated vs authentic cues—not
                face recognition, intent detection, or courtroom forensics.
              </Text>
            </InfoPanel>
            <InfoPanel icon="ribbon-outline" title="Credits">
              <Text style={styles.infoP}>
                Built for editorial verification workflows — {BRAND.name}. UI and copy aim for newsroom-grade clarity,
                not consumer “gamified” scores.
              </Text>
            </InfoPanel>
          </>
        ) : null}
      </DetailModal>
    </ScrollView>
  );
};

function createStyles(Colors: ThemeColors, isMobile: boolean) {
  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollInner: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
  },
  masthead: {
    marginBottom: Sizes.lg,
    paddingLeft: Sizes.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.verificationBlue,
  },
  mastheadKicker: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: Colors.verificationBlue,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: Sizes.xs,
  },
  mastheadTitle: {
    fontFamily: FontFamily.bold,
    fontSize: Sizes.fontSize.xxl,
    color: Colors.text,
    letterSpacing: -0.5,
    marginBottom: Sizes.sm,
  },
  mastheadDeck: {
    fontFamily: FontFamily.regular,
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    maxWidth: 520,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Sizes.lg,
    padding: Sizes.lg,
    backgroundColor: Colors.surface,
    marginBottom: Sizes.lg,
    borderRadius: Sizes.borderRadiusLarge,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  identityCardStack: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  identityText: {
    flex: 1,
  },
  userName: {
    fontFamily: FontFamily.bold,
    fontSize: Sizes.fontSize.xl,
    color: Colors.text,
    marginBottom: 4,
  },
  userEmail: {
    fontFamily: FontFamily.regular,
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
  },
  section: {
    backgroundColor: Colors.surface,
    marginBottom: Sizes.md,
    borderRadius: Sizes.borderRadius,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    paddingHorizontal: Sizes.lg,
    paddingTop: Sizes.lg,
    paddingBottom: Sizes.sm,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  profileItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.slateElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Sizes.md,
  },
  destructiveIcon: {
    backgroundColor: Colors.error + '20',
  },
  profileItemText: {
    flex: 1,
  },
  profileItemTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: Sizes.fontSize.md,
    color: Colors.text,
    marginBottom: Sizes.xs,
  },
  destructiveText: {
    color: Colors.error,
  },
  profileItemSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Sizes.lg,
    paddingVertical: Sizes.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalCancelButton: {
    padding: Sizes.sm,
  },
  modalCancelText: {
    fontSize: Sizes.fontSize.md,
    color: Colors.primary,
  },
  modalTitle: {
    fontSize: Sizes.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  modalSaveButton: {
    padding: Sizes.sm,
  },
  modalSaveText: {
    fontSize: Sizes.fontSize.md,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
    padding: Sizes.lg,
  },
  inputContainer: {
    marginBottom: Sizes.lg,
  },
  inputLabel: {
    fontSize: Sizes.fontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Sizes.sm,
  },
  textInput: {
    backgroundColor: Colors.charcoal,
    borderRadius: Sizes.borderRadius,
    paddingHorizontal: Sizes.md,
    paddingVertical: Sizes.md,
    fontSize: Sizes.fontSize.md,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  disabledInput: {
    backgroundColor: Colors.slateElevated,
    color: Colors.textSecondary,
  },
  inputNote: {
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Sizes.xs,
  },
  infoLead: {
    fontFamily: FontFamily.regular,
    fontSize: Sizes.fontSize.md,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: Sizes.lg,
  },
  infoP: {
    fontFamily: FontFamily.regular,
    fontSize: Sizes.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Sizes.sm,
  },
  aboutLogoRow: {
    marginBottom: Sizes.md,
    alignItems: 'center',
    width: '100%',
  },
  versionBadge: {
    fontFamily: FontFamily.medium,
    fontSize: Sizes.fontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Sizes.lg,
    letterSpacing: 0.4,
  },
});
}

export default ProfileScreen;

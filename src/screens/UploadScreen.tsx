import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
import { useResponsive } from '../hooks/useResponsive';
import { DetectionService } from '../services/detectionService';
import { HistoryService } from '../services/historyService';
import { useAuth } from '../contexts/AuthContext';
import { DetectionResult } from '../types';
import AnalyzeUploadCard from '../components/AnalyzeUploadCard';
import ScanningLoader from '../components/ScanningLoader';
import NewsroomFooter from '../components/NewsroomFooter';

const DESKTOP_BREAKPOINT = 900;

const UploadScreen: React.FC = () => {
  const Colors = useThemeColors();
  const { width } = useWindowDimensions();
  const { gutter } = useResponsive();
  const styles = useMemo(() => createStyles(Colors, gutter), [Colors, gutter]);

  const isWide = width >= DESKTOP_BREAKPOINT;
  const [selectedFile, setSelectedFile] = useState<{
    uri: string;
    type: 'image' | 'video';
    name: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);

  const navigation = useNavigation<NavigationProp<any>>();
  const { user } = useAuth();

  // ── Request media library permission ──────────────────────────────────────
  const requestPermission = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to your photo library to analyze images and videos.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  // ── Pick Image ────────────────────────────────────────────────────────────
  const pickImage = async () => {
    try {
      const hasPermission = await requestPermission();
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });

      console.log('Image picker result:', JSON.stringify(result));

      if (result.canceled) return;

      const asset = result.assets?.[0];
      const uri = asset?.uri ?? (result as any).uri;

      if (!uri) {
        Alert.alert('Error', 'Could not get image URI');
        return;
      }

      setSelectedFile({
        uri,
        type: 'image',
        name: asset?.fileName ?? uri.split('/').pop() ?? 'image.jpg',
      });
    } catch (e) {
      Alert.alert('Error', 'Failed to pick image: ' + e);
    }
  };

  // ── Pick Video ────────────────────────────────────────────────────────────
  const pickVideo = async () => {
    try {
      const hasPermission = await requestPermission();
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.85,
      });

      console.log('Video picker result:', JSON.stringify(result));

      if (result.canceled) return;

      const asset = result.assets?.[0];
      const uri = asset?.uri ?? (result as any).uri;

      if (!uri) {
        Alert.alert('Error', 'Could not get video URI');
        return;
      }

      setSelectedFile({
        uri,
        type: 'video',
        name: asset?.fileName ?? uri.split('/').pop() ?? 'video.mp4',
      });
    } catch (e) {
      Alert.alert('Error', 'Failed to pick video: ' + e);
    }
  };

  // ── Run Analysis ──────────────────────────────────────────────────────────
  const handleUpload = async () => {
    if (!selectedFile || !user) {
      Alert.alert('Error', 'Please select a file and make sure you are logged in.');
      return;
    }

    try {
      setUploading(true);

      const prediction =
        selectedFile.type === 'image'
          ? await DetectionService.predictImage(selectedFile.uri)
          : await DetectionService.predictVideo(selectedFile.uri);

      const result: DetectionResult = {
        id: Date.now().toString(),
        filename: selectedFile.name,
        fileType: selectedFile.type,
        fileUri: selectedFile.uri,
        prediction: prediction.prediction,
        confidence: prediction.confidence,
        classProbabilities: prediction.class_probabilities,
        timestamp: new Date(),
        userId: user.uid,
      };

      await HistoryService.saveResult(result);
      navigation.navigate('Result', { result });
      setSelectedFile(null);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Analysis failed';
      Alert.alert('Analysis failed', message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScanningLoader visible={uploading} fileLabel={selectedFile?.name} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.shell}>
          <View style={styles.hero}>
            <Text style={styles.heroEyebrow}>Verification desk</Text>
            <Text style={styles.heroTitle}>Analyze media for authenticity</Text>
            <Text style={styles.heroSub}>
              Upload stills or footage from your investigation. Our model screens for synthetic
              manipulation—built for newsroom deadlines.
            </Text>
          </View>

          <View style={[styles.cardsRow, !isWide && styles.cardsRowStack]}>
            <AnalyzeUploadCard
              title="Analyze Image"
              description="JPEG or PNG from wires, social grabs, or agency feeds. Ideal for still frames and screenshots."
              icon="image-outline"
              onPress={pickImage}
              testID="card-image"
            />
            <AnalyzeUploadCard
              title="Analyze Video"
              description="MP4 and common broadcast formats. We score temporal artifacts and compression cues."
              icon="videocam-outline"
              onPress={pickVideo}
              testID="card-video"
            />
          </View>

          {selectedFile && (
            <View style={styles.selectionPanel}>
              <View style={styles.selectionHead}>
                <View style={styles.selectionIcon}>
                  <Ionicons
                    name={selectedFile.type === 'image' ? 'document-text' : 'film-outline'}
                    size={22}
                    color={Colors.verificationBlue}
                  />
                </View>
                <View style={styles.selectionMeta}>
                  <Text style={styles.selectionLabel}>Ready for analysis</Text>
                  <Text style={styles.selectionName} numberOfLines={2}>
                    {selectedFile.name}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.runButton, uploading && styles.runButtonDisabled]}
                onPress={handleUpload}
                disabled={uploading}
                activeOpacity={0.85}
              >
                <Ionicons name="shield-checkmark" size={22} color={Colors.white} />
                <Text style={styles.runButtonText}>
                  {uploading ? 'Running verification…' : 'Run deepfake analysis'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.footerNote}>
            Files are sent to your configured API over HTTPS. Clear sensitive material per your
            outlet's policy.
          </Text>

          <NewsroomFooter />
        </View>
      </ScrollView>
    </View>
  );
};

function createStyles(Colors: ThemeColors, gutter: number) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: Sizes.xxl,
    },
    shell: {
      width: '100%',
      maxWidth: 1200,
      alignSelf: 'center',
      paddingHorizontal: gutter,
      paddingTop: Sizes.lg,
    },
    hero: {
      marginBottom: Sizes.xl,
    },
    heroEyebrow: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.xs,
      color: Colors.verificationBlue,
      letterSpacing: 2,
      textTransform: 'uppercase',
      marginBottom: Sizes.sm,
    },
    heroTitle: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.xxxl,
      color: Colors.text,
      letterSpacing: -0.8,
      marginBottom: Sizes.md,
      maxWidth: 720,
    },
    heroSub: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.md,
      color: Colors.textSecondary,
      lineHeight: 26,
      maxWidth: 640,
    },
    cardsRow: {
      flexDirection: 'row',
      gap: Sizes.lg,
      alignItems: 'stretch',
    },
    cardsRowStack: {
      flexDirection: 'column',
    },
    selectionPanel: {
      marginTop: Sizes.xl,
      backgroundColor: Colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border,
      padding: Sizes.lg,
    },
    selectionHead: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Sizes.lg,
      gap: Sizes.md,
    },
    selectionIcon: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: Colors.verificationBlueDim,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Colors.borderAccent,
    },
    selectionMeta: {
      flex: 1,
    },
    selectionLabel: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 4,
    },
    selectionName: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.md,
      color: Colors.text,
    },
    runButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Sizes.sm,
      backgroundColor: Colors.verificationBlue,
      paddingVertical: Sizes.md,
      borderRadius: 12,
    },
    runButtonDisabled: {
      opacity: 0.65,
    },
    runButtonText: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.md,
      color: Colors.white,
    },
    footerNote: {
      marginTop: Sizes.xl,
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      lineHeight: 18,
      maxWidth: 560,
    },
  });
}

export default UploadScreen;

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Image,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Sizes } from '../constants/sizes';
import { FontFamily } from '../constants/typography';
import { useThemeColors } from '../contexts/ThemeContext';
import type { ThemeColors } from '../theme/palettes';
import { useAuth } from '../contexts/AuthContext';
import { DEMO_SEED_KEY } from '../constants/demoHistory';
import { HistoryService, ensureDemoHistoryIfNew, restoreDemoArchive } from '../services/historyService';
import { DetectionResult, HistoryFilter } from '../types';
import { useResponsive } from '../hooks/useResponsive';
import NewsroomFooter from '../components/NewsroomFooter';

const HistoryScreen: React.FC = () => {
  const [history, setHistory] = useState<DetectionResult[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<DetectionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>({ type: 'all' });
  const [showRestoreDemo, setShowRestoreDemo] = useState(false);

  const Colors = useThemeColors();
  const { gutter } = useResponsive();
  const styles = useMemo(() => createStyles(Colors, gutter), [Colors, gutter]);

  const navigation = useNavigation<NavigationProp<any>>();
  const { user } = useAuth();

  const loadHistory = async () => {
    if (!user) return;

    try {
      await ensureDemoHistoryIfNew(user.uid);
      const results = await HistoryService.getHistory(user.uid, filter);
      setHistory(results);
      setFilteredHistory(results);
      const seeded = await AsyncStorage.getItem(DEMO_SEED_KEY);
      setShowRestoreDemo(results.length === 0 && seeded === '1');
    } catch {
      Alert.alert('Error', 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreDemo = async () => {
    if (!user) return;
    try {
      await restoreDemoArchive(user.uid);
      await loadHistory();
    } catch {
      Alert.alert('Error', 'Could not restore samples');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [user, filter])
  );

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredHistory(history);
    } else {
      const filtered = history.filter(item =>
        item.filename.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredHistory(filtered);
    }
  }, [searchQuery, history]);

  const handleItemPress = (item: DetectionResult) => {
    navigation.navigate('Result', { result: item });
  };

  const handleDeleteItem = async (item: DetectionResult) => {
    Alert.alert('Delete Item', 'Remove this record from your archive?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await HistoryService.deleteResult(item.id);
            await loadHistory();
          } catch {
            Alert.alert('Error', 'Failed to delete item');
          }
        },
      },
    ]);
  };

  const handleClearHistory = () => {
    if (!user) return;

    Alert.alert(
      'Clear archive',
      'Remove all verification records on this device? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: async () => {
            try {
              await HistoryService.clearHistory(user.uid);
              await loadHistory();
            } catch {
              Alert.alert('Error', 'Failed to clear history');
            }
          },
        },
      ]
    );
  };

  const formatDate = (date: Date) => {
    return `${date.toLocaleDateString()} · ${date.toLocaleTimeString()}`;
  };

  const getStatusColor = (prediction: 'real' | 'fake') => {
    return prediction === 'real' ? Colors.success : Colors.error;
  };

  const getStatusIcon = (prediction: 'real' | 'fake') => {
    return prediction === 'real' ? 'checkmark-circle' : 'close-circle';
  };

  const renderFilterButton = (
    type: 'all' | 'image' | 'video',
    label: string,
    icon: keyof typeof Ionicons.glyphMap
  ) => (
    <TouchableOpacity
      style={[styles.filterButton, filter.type === type && styles.activeFilter]}
      onPress={() => setFilter({ ...filter, type })}
    >
      <Ionicons
        name={icon}
        size={16}
        color={filter.type === type ? Colors.white : Colors.primary}
      />
      <Text style={[styles.filterText, filter.type === type && styles.activeFilterText]}>{label}</Text>
    </TouchableOpacity>
  );

  const renderHistoryItem = ({ item }: { item: DetectionResult }) => (
    <TouchableOpacity style={styles.historyItem} onPress={() => handleItemPress(item)} activeOpacity={0.85}>
      <View style={styles.itemLeft}>
        {item.fileType === 'image' ? (
          <Image source={{ uri: item.fileUri }} style={styles.itemThumbnail} />
        ) : (
          <View style={styles.videoThumbnail}>
            <Ionicons name="videocam" size={22} color={Colors.verificationBlue} />
          </View>
        )}

        <View style={styles.itemInfo}>
          <Text style={styles.itemFilename} numberOfLines={1}>
            {item.filename}
          </Text>
          <Text style={styles.itemDate}>{formatDate(item.timestamp)}</Text>

          <View style={styles.itemStatus}>
            <Ionicons
              name={getStatusIcon(item.prediction)}
              size={16}
              color={getStatusColor(item.prediction)}
            />
            <Text style={[styles.itemStatusText, { color: getStatusColor(item.prediction) }]}>
              {item.prediction.toUpperCase()}
            </Text>
            <Text style={styles.itemConfidence}>({Math.round(item.confidence * 100)}%)</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteItem(item)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name="trash-outline" size={20} color={Colors.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderListHeader = () => (
    <>
      <View style={styles.masthead}>
        <Text style={styles.mastheadKicker}>Archive</Text>
        <Text style={styles.mastheadTitle}>Verification log</Text>
        <Text style={styles.mastheadDeck}>
          Read-only index of analyses run under your account. Open any row for the full scorecard.
        </Text>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Filter by filename…"
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filtersRow}>
          <View style={styles.filtersContainer}>
            {renderFilterButton('all', 'All', 'list-outline')}
            {renderFilterButton('image', 'Stills', 'image-outline')}
            {renderFilterButton('video', 'Video', 'videocam-outline')}
          </View>
          {history.length > 0 && (
            <TouchableOpacity style={styles.clearButton} onPress={handleClearHistory}>
              <Ionicons name="trash-outline" size={16} color={Colors.error} />
              <Text style={styles.clearButtonText}>Purge archive</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </>
  );

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      {history.length === 0 ? (
        <>
          <Ionicons name="folder-open-outline" size={56} color={Colors.textMuted} />
          <Text style={styles.emptyStateTitle}>
            {showRestoreDemo ? 'Archive is empty' : 'No filings yet'}
          </Text>
          <Text style={styles.emptyStateText}>
            {showRestoreDemo
              ? 'You removed all records. Restore the sample filings to preview the list, or run new analysis from the desk.'
              : 'When you run analysis from the desk, each result is listed here with timestamp and score.'}
          </Text>
          {showRestoreDemo ? (
            <TouchableOpacity style={styles.restoreButton} onPress={handleRestoreDemo} activeOpacity={0.88}>
              <Ionicons name="refresh-outline" size={18} color={Colors.verificationBlue} />
              <Text style={styles.restoreButtonText}>Restore sample filings</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={styles.uploadButton} onPress={() => navigation.navigate('Upload' as never)}>
            <Text style={styles.uploadButtonText}>Go to verification desk</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyStateTitle}>No matching files</Text>
          <Text style={styles.emptyStateText}>Try a different search term or clear the filter.</Text>
        </>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading archive…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredHistory}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={<NewsroomFooter />}
        contentContainerStyle={[
          styles.listContent,
          filteredHistory.length === 0 && styles.listContentEmpty,
        ]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.verificationBlue} />}
        showsVerticalScrollIndicator={Platform.OS === 'web'}
      />
    </View>
  );
};

function createStyles(Colors: ThemeColors, gutter: number) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.md,
      color: Colors.textSecondary,
    },
    listContent: {
      maxWidth: 1200,
      width: '100%',
      alignSelf: 'center',
      paddingHorizontal: gutter,
      paddingTop: Sizes.lg,
      paddingBottom: Sizes.md,
    },
    listContentEmpty: {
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
      maxWidth: 560,
    },
    toolbar: {
      backgroundColor: Colors.surface,
      borderRadius: Sizes.borderRadiusLarge,
      borderWidth: 1,
      borderColor: Colors.border,
      padding: Sizes.lg,
      marginBottom: Sizes.lg,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background,
      borderRadius: Sizes.borderRadius,
      paddingHorizontal: Sizes.md,
      paddingVertical: Sizes.sm,
      marginBottom: Sizes.md,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    searchInput: {
      flex: 1,
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.md,
      color: Colors.text,
      marginLeft: Sizes.sm,
      paddingVertical: Sizes.sm,
    },
    filtersRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Sizes.md,
    },
    filtersContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Sizes.sm,
    },
    filterButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Sizes.md,
      paddingVertical: Sizes.sm,
      borderRadius: Sizes.borderRadius,
      borderWidth: 1,
      borderColor: Colors.border,
      backgroundColor: Colors.background,
    },
    activeFilter: {
      backgroundColor: Colors.verificationBlue,
      borderColor: Colors.verificationBlue,
    },
    filterText: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.sm,
      color: Colors.verificationBlue,
      marginLeft: Sizes.xs,
    },
    activeFilterText: {
      color: Colors.white,
    },
    clearButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.xs,
    },
    clearButtonText: {
      fontFamily: FontFamily.medium,
      fontSize: Sizes.fontSize.sm,
      color: Colors.error,
    },
    historyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: Sizes.borderRadius,
      padding: Sizes.md,
      marginBottom: Sizes.md,
    },
    itemLeft: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
    itemThumbnail: {
      width: 52,
      height: 52,
      borderRadius: Sizes.borderRadiusSmall,
      backgroundColor: Colors.lightGray,
    },
    videoThumbnail: {
      width: 52,
      height: 52,
      borderRadius: Sizes.borderRadiusSmall,
      backgroundColor: Colors.charcoal,
      justifyContent: 'center',
      alignItems: 'center',
    },
    itemInfo: {
      flex: 1,
      marginLeft: Sizes.md,
    },
    itemFilename: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.md,
      color: Colors.text,
      marginBottom: 4,
    },
    itemDate: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.xs,
      color: Colors.textMuted,
      marginBottom: 6,
    },
    itemStatus: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    itemStatusText: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.sm,
      marginLeft: Sizes.xs,
    },
    itemConfidence: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.sm,
      color: Colors.textMuted,
      marginLeft: Sizes.xs,
    },
    deleteButton: {
      padding: Sizes.sm,
    },
    emptyWrap: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: Sizes.xxl,
      paddingHorizontal: Sizes.lg,
      minHeight: 320,
    },
    emptyStateTitle: {
      fontFamily: FontFamily.bold,
      fontSize: Sizes.fontSize.xl,
      color: Colors.text,
      marginTop: Sizes.lg,
      marginBottom: Sizes.sm,
      textAlign: 'center',
    },
    emptyStateText: {
      fontFamily: FontFamily.regular,
      fontSize: Sizes.fontSize.md,
      color: Colors.textSecondary,
      textAlign: 'center',
      marginBottom: Sizes.lg,
      lineHeight: 24,
      maxWidth: 400,
    },
    restoreButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Sizes.sm,
      paddingVertical: Sizes.md,
      paddingHorizontal: Sizes.lg,
      borderRadius: Sizes.borderRadius,
      borderWidth: 1,
      borderColor: Colors.verificationBlue,
      backgroundColor: Colors.surface,
      marginBottom: Sizes.md,
    },
    restoreButtonText: {
      fontFamily: FontFamily.semiBold,
      fontSize: Sizes.fontSize.md,
      color: Colors.verificationBlue,
    },
    uploadButton: {
      backgroundColor: Colors.verificationBlue,
      borderRadius: Sizes.borderRadius,
      paddingHorizontal: Sizes.xl,
      paddingVertical: Sizes.md,
    },
    uploadButtonText: {
      fontFamily: FontFamily.semiBold,
      color: Colors.white,
      fontSize: Sizes.fontSize.md,
    },
  });
}

export default HistoryScreen;

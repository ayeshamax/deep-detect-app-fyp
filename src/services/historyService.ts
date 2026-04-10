import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildDemoHistoryEntries, DEMO_SEED_KEY } from '../constants/demoHistory';
import { DetectionResult, HistoryFilter } from '../types';

const HISTORY_STORAGE_KEY = 'detection_history';

export class HistoryService {
  static async saveResult(result: DetectionResult): Promise<void> {
    try {
      // Save to AsyncStorage for offline access (skip Firestore for now)
      const existingHistory = await this.getLocalHistory();
      const updatedHistory = [result, ...existingHistory];
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
    } catch (error: any) {
      throw new Error(`Failed to save result: ${error.message}`);
    }
  }

  static async getHistory(userId: string, filter?: HistoryFilter): Promise<DetectionResult[]> {
    try {
      // Use local storage for now (skip Firestore)
      const results = await this.getLocalHistory();

      // Apply filters
      let filteredResults = results;

      if (filter?.type && filter.type !== 'all') {
        filteredResults = filteredResults.filter(result => result.fileType === filter.type);
      }

      if (filter?.searchQuery) {
        const searchLower = filter.searchQuery.toLowerCase();
        filteredResults = filteredResults.filter(result => 
          result.filename.toLowerCase().includes(searchLower)
        );
      }

      return filteredResults;
    } catch (error) {
      console.warn('Failed to get history:', error);
      return [];
    }
  }

  static async getLocalHistory(): Promise<DetectionResult[]> {
    try {
      const historyJson = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (historyJson) {
        const history = JSON.parse(historyJson);
        return history.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }));
      }
      return [];
    } catch (error) {
      console.error('Failed to get local history:', error);
      return [];
    }
  }

  static async deleteResult(resultId: string): Promise<void> {
    try {
      // Delete from local storage only
      const localHistory = await this.getLocalHistory();
      const updatedHistory = localHistory.filter(item => item.id !== resultId);
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
    } catch (error: any) {
      throw new Error(`Failed to delete result: ${error.message}`);
    }
  }

  static async clearHistory(userId: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
      await AsyncStorage.removeItem(DEMO_SEED_KEY);
    } catch (error: any) {
      throw new Error(`Failed to clear history: ${error.message}`);
    }
  }
}

/**
 * Inserts sample archive rows when storage is empty (first open or after “purge archive”).
 * Skips re-seed when the user deleted items one-by-one and the list is empty (demo flag still set).
 */
export async function ensureDemoHistoryIfNew(userId: string): Promise<void> {
  try {
    const existing = await HistoryService.getLocalHistory();
    if (existing.length > 0) return;
    const seeded = await AsyncStorage.getItem(DEMO_SEED_KEY);
    if (seeded === '1') return;
    const demo = buildDemoHistoryEntries(userId);
    await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(demo));
    await AsyncStorage.setItem(DEMO_SEED_KEY, '1');
  } catch (e) {
    console.warn('ensureDemoHistoryIfNew', e);
  }
}

/** Clears demo lock and re-inserts sample rows (e.g. user removed all items manually). */
export async function restoreDemoArchive(userId: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(DEMO_SEED_KEY);
    await ensureDemoHistoryIfNew(userId);
  } catch (e) {
    console.warn('restoreDemoArchive', e);
  }
}

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '../types';

export const LOCAL_AUTH_BYPASS_KEY = '@veritas_local_auth_bypass';

/** Stable mock user for localhost / preview — no Firebase */
export const LOCAL_BYPASS_USER: User = {
  uid: 'local-bypass-user',
  email: 'anas@gmail.com',
  displayName: 'Anas',
};

export function isLocalhostWeb(): boolean {
  if (Platform.OS !== 'web') return false;
  if (typeof window === 'undefined' || !window.location?.hostname) return false;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
}

/** Show “no Firebase” login on dev server or localhost web */
export function allowLocalBypassUI(): boolean {
  return (
    isLocalhostWeb() ||
    (typeof __DEV__ !== 'undefined' && __DEV__) ||
    process.env.EXPO_PUBLIC_LOCAL_AUTH === '1'
  );
}

export async function getLocalBypassActive(): Promise<boolean> {
  try {
    const v = await AsyncStorage.getItem(LOCAL_AUTH_BYPASS_KEY);
    return v === '1';
  } catch {
    return false;
  }
}

export async function setLocalBypassActive(active: boolean): Promise<void> {
  if (active) {
    await AsyncStorage.setItem(LOCAL_AUTH_BYPASS_KEY, '1');
  } else {
    await AsyncStorage.removeItem(LOCAL_AUTH_BYPASS_KEY);
  }
}

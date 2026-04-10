import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

import { darkPalette, lightPalette, type ThemeColors } from '../theme/palettes';

const THEME_STORAGE_KEY = '@veritas_theme_mode';

export type ThemeMode = 'light' | 'dark' | 'system';

type ThemeContextValue = {
  colors: ThemeColors;
  /** Resolved light or dark (when mode is system, follows OS) */
  resolved: 'light' | 'dark';
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggleLightDark: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function resolveMode(mode: ThemeMode, system: string | null | undefined): 'light' | 'dark' {
  if (mode === 'system') {
    return system === 'light' ? 'light' : 'dark';
  }
  return mode;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('dark');

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setModeState(stored);
        }
      } catch {
        /* ignore */
      }
    })();
  }, []);

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    AsyncStorage.setItem(THEME_STORAGE_KEY, m).catch(() => {});
  }, []);

  const toggleLightDark = useCallback(() => {
    const r = resolveMode(mode, systemScheme);
    setMode(r === 'dark' ? 'light' : 'dark');
  }, [mode, systemScheme]);

  const resolved = resolveMode(mode, systemScheme);

  const colors = useMemo(
    () => (resolved === 'dark' ? darkPalette : lightPalette),
    [resolved]
  );

  const value = useMemo(
    (): ThemeContextValue => ({
      colors,
      resolved,
      mode,
      setMode,
      toggleLightDark,
    }),
    [colors, resolved, mode, setMode, toggleLightDark]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}

/** Convenience: same as `useTheme().colors` */
export function useThemeColors(): ThemeColors {
  return useTheme().colors;
}

/** Shared shape for all screens — use via ThemeContext */
export type ThemeColors = {
  charcoal: string;
  slate: string;
  slateElevated: string;
  verificationBlue: string;
  verificationBlueDim: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  background: string;
  surface: string;
  surfaceHover: string;
  navBar: string;
  white: string;
  black: string;
  gray: string;
  lightGray: string;
  darkGray: string;
  success: string;
  error: string;
  warning: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderAccent: string;
  shadow: string;
};

export const darkPalette: ThemeColors = {
  charcoal: '#121212',
  slate: '#1e293b',
  slateElevated: '#334155',
  verificationBlue: '#3b82f6',
  verificationBlueDim: 'rgba(59, 130, 246, 0.14)',
  primary: '#3b82f6',
  primaryDark: '#2563eb',
  primaryLight: '#60a5fa',
  background: '#121212',
  surface: '#1e293b',
  surfaceHover: '#273549',
  navBar: '#0f172a',
  white: '#ffffff',
  black: '#000000',
  gray: '#64748b',
  lightGray: '#334155',
  darkGray: '#475569',
  success: '#22c55e',
  error: '#ef4444',
  warning: '#f59e0b',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  border: '#334155',
  borderAccent: 'rgba(59, 130, 246, 0.4)',
  shadow: 'rgba(0, 0, 0, 0.5)',
};

/**
 * Light mode: warm neutral canvas + indigo accents (distinct from cold “office gray”).
 */
export const lightPalette: ThemeColors = {
  charcoal: '#f4f4f5',
  slate: '#fafafa',
  slateElevated: '#e4e4e7',
  verificationBlue: '#6366f1',
  verificationBlueDim: 'rgba(99, 102, 241, 0.14)',
  primary: '#4f46e5',
  primaryDark: '#4338ca',
  primaryLight: '#818cf8',
  background: '#ececef',
  surface: '#ffffff',
  surfaceHover: '#f4f4f5',
  navBar: '#f5f5f7',
  white: '#ffffff',
  black: '#000000',
  gray: '#71717a',
  lightGray: '#e4e4e7',
  darkGray: '#3f3f46',
  success: '#15803d',
  error: '#dc2626',
  warning: '#d97706',
  text: '#18181b',
  textSecondary: '#3f3f46',
  textMuted: '#71717a',
  border: '#d4d4d8',
  borderAccent: 'rgba(99, 102, 241, 0.38)',
  shadow: 'rgba(24, 24, 27, 0.1)',
};

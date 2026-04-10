import { TextStyle } from 'react-native';

/** Loaded via @expo-google-fonts/inter in App.tsx */
export const FontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const textBase = (weight: keyof typeof FontFamily = 'regular'): TextStyle => ({
  fontFamily: FontFamily[weight],
});

import { useWindowDimensions } from 'react-native';

export const BREAKPOINTS = {
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  return {
    width,
    height,
    isMobile: width < BREAKPOINTS.md,
    isTablet: width >= BREAKPOINTS.md && width < BREAKPOINTS.lg,
    isDesktop: width >= BREAKPOINTS.lg,
    isSmallPhone: width < BREAKPOINTS.sm,
    /** Horizontal padding: tighter on phones */
    gutter: width < BREAKPOINTS.md ? 16 : width < BREAKPOINTS.lg ? 24 : 32,
    /** Max content width for centered layouts */
    maxContentWidth: Math.min(1200, width - 32),
  };
}

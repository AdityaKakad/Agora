import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

// Responsive breakpoints
export const BREAKPOINTS = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
  largeDesktop: 1440,
} as const;

// Get current screen category
export const getScreenCategory = () => {
  if (width >= BREAKPOINTS.largeDesktop) return 'largeDesktop';
  if (width >= BREAKPOINTS.desktop) return 'desktop';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'mobile';
};

// Responsive scaling functions
export const scale = (size: number) => {
  const baseWidth = 375; // iPhone X width as base
  return (width / baseWidth) * size;
};

export const verticalScale = (size: number) => {
  const baseHeight = 812; // iPhone X height as base
  return (height / baseHeight) * size;
};

export const moderateScale = (size: number, factor: number = 0.5) => {
  return size + (scale(size) - size) * factor;
};

// Responsive font sizes
export const getFontSize = (mobileSize: number) => {
  const category = getScreenCategory();
  
  switch (category) {
    case 'largeDesktop':
      return Math.min(mobileSize * 1.1, mobileSize + 2); // Much smaller scaling for web
    case 'desktop':
      return Math.min(mobileSize * 1.05, mobileSize + 1);
    case 'tablet':
      return Math.min(mobileSize * 1.1, mobileSize + 2);
    default:
      return mobileSize;
  }
};

// Responsive padding/margin
export const getSpacing = (mobileSpacing: number) => {
  const category = getScreenCategory();
  
  switch (category) {
    case 'largeDesktop':
      return Math.min(mobileSpacing * 1.2, mobileSpacing + 8); // Much more compact
    case 'desktop':
      return Math.min(mobileSpacing * 1.1, mobileSpacing + 4);
    case 'tablet':
      return Math.min(mobileSpacing * 1.2, mobileSpacing + 8);
    default:
      return mobileSpacing;
  }
};

// Responsive container width
export const getContainerWidth = () => {
  const category = getScreenCategory();
  
  switch (category) {
    case 'largeDesktop':
      return Math.min(width * 0.3, 500);
    case 'desktop':
      return Math.min(width * 0.4, 450);
    case 'tablet':
      return Math.min(width * 0.6, 400);
    default:
      return width - 48; // 24px padding on each side
  }
};

// Get responsive margins for centering content
export const getCenterMargins = () => {
  const category = getScreenCategory();
  const containerWidth = getContainerWidth();
  const sideMargin = (width - containerWidth) / 2;
  
  if (category === 'mobile') {
    return { marginHorizontal: 24 };
  }
  
  return {
    marginHorizontal: sideMargin,
    maxWidth: containerWidth,
    alignSelf: 'center' as const,
  };
};

// Get refined form field styling for different platforms
export const getFormFieldStyle = () => {
  const category = getScreenCategory();
  const isWeb = Platform.OS === 'web';
  
  if (isWeb && (category === 'desktop' || category === 'largeDesktop')) {
    return {
      borderRadius: 8, // Smaller border radius for web
      paddingHorizontal: 16, // Smaller horizontal padding
      paddingVertical: 12, // Smaller vertical padding
      fontSize: 14, // Smaller font size
      marginBottom: 12, // Tighter spacing
    };
  } else if (isWeb && category === 'tablet') {
    return {
      borderRadius: 10,
      paddingHorizontal: 18,
      paddingVertical: 14,
      fontSize: 15,
      marginBottom: 14,
    };
  } else {
    // Mobile - keep original larger sizing
    return {
      borderRadius: 12,
      paddingHorizontal: 20,
      paddingVertical: 16,
      fontSize: 16,
      marginBottom: 16,
    };
  }
};

// Get refined button styling for different platforms
export const getButtonStyle = () => {
  const category = getScreenCategory();
  const isWeb = Platform.OS === 'web';
  
  if (isWeb && (category === 'desktop' || category === 'largeDesktop')) {
    return {
      borderRadius: 8, // Smaller border radius for web
      paddingVertical: 12, // Smaller vertical padding
      fontSize: 14, // Smaller font size
    };
  } else if (isWeb && category === 'tablet') {
    return {
      borderRadius: 10,
      paddingVertical: 14,
      fontSize: 15,
    };
  } else {
    // Mobile - keep original larger sizing
    return {
      borderRadius: 12,
      paddingVertical: 16,
      fontSize: 16,
    };
  }
};

// Platform-specific responsive styles
export const getResponsiveStyle = () => {
  const isWeb = Platform.OS === 'web';
  const category = getScreenCategory();
  
  return {
    isWeb,
    isMobile: category === 'mobile',
    isTablet: category === 'tablet',
    isDesktop: category === 'desktop' || category === 'largeDesktop',
    width,
    height,
    category,
  };
}; 
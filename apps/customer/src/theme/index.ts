export const theme = {
  // Primary Colors - Deep navy blue for trust and professionalism
  primary: {
    main: '#1B365D',      // Deep navy blue
    light: '#2D4A70',     // Lighter navy for hover states
    dark: '#0F2A47',      // Darker navy for active states
    background: '#F8FAFC', // Very light blue background
  },
  
  // Success/Deals - Modern green for positive actions
  success: {
    main: '#10B981',      // Modern green
    light: '#34D399',     // Light green for subtle backgrounds
    dark: '#047857',      // Dark green for text
    background: '#ECFDF5', // Very light green background
  },
  
  // Warning/Alerts - Professional amber
  warning: {
    main: '#F59E0B',      // Professional amber
    light: '#FDE68A',     // Light amber background
    dark: '#D97706',      // Dark amber text
    background: '#FFFBEB', // Very light amber background
  },
  
  // Error/Urgent - Clean red, not bright
  error: {
    main: '#EF4444',      // Clean red
    light: '#FEF2F2',     // Light red background
    dark: '#DC2626',      // Dark red text
    background: '#FEF2F2', // Very light red background
  },
  
  // Neutral Grays - Main content hierarchy
  neutral: {
    50: '#FAFAFA',        // Background
    100: '#F5F5F5',       // Card backgrounds
    200: '#E5E5E5',       // Borders
    300: '#D4D4D4',       // Disabled elements
    400: '#A3A3A3',       // Placeholder text
    500: '#737373',       // Secondary text
    600: '#525252',       // Primary text
    700: '#404040',       // Headings
    800: '#262626',       // Strong emphasis
    900: '#171717',       // Maximum contrast
  },
  
  // Backgrounds
  background: {
    primary: '#FFFFFF',   // Main background
    secondary: '#FAFAFA', // Secondary background
    tertiary: '#F5F5F5',  // Card backgrounds
  },
  
  // Text colors
  text: {
    primary: '#404040',   // Main text
    secondary: '#737373', // Secondary text
    tertiary: '#A3A3A3',  // Tertiary text
    inverse: '#FFFFFF',   // Text on dark backgrounds
    link: '#1B365D',      // Links
  }
};

export const typography = {
  // Headings
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    color: theme.text.primary,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
    color: theme.text.primary,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
    color: theme.text.primary,
  },
  h4: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    color: theme.text.primary,
  },
  
  // Body text
  body1: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    color: theme.text.primary,
  },
  body2: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
    color: theme.text.secondary,
  },
  
  // UI elements
  button: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
    color: theme.text.tertiary,
  },
  overline: {
    fontSize: 10,
    fontWeight: '600' as const,
    lineHeight: 16,
    letterSpacing: 1.5,
    color: theme.text.secondary,
    textTransform: 'uppercase' as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  massive: 64,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
};

// Component-specific styles
export const components = {
  // Button variants
  button: {
    primary: {
      backgroundColor: theme.primary.main,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      minHeight: 48,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      ...shadows.sm,
    },
    secondary: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: theme.primary.main,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      minHeight: 48,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
    },
    success: {
      backgroundColor: theme.success.main,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      minHeight: 48,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      ...shadows.sm,
    },
  },
  
  // Input fields
  input: {
    backgroundColor: theme.background.primary,
    borderWidth: 1,
    borderColor: theme.neutral[200],
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    fontSize: 16,
    color: theme.text.primary,
    minHeight: 48,
  },
  
  // Cards
  card: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  
  // Tab bar
  tabBar: {
    activeTintColor: theme.primary.main,
    inactiveTintColor: theme.neutral[400],
    backgroundColor: theme.background.primary,
    borderTopColor: theme.neutral[200],
  },
};

// Icon sizes
export const iconSizes = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  xxl: 48,
}; 
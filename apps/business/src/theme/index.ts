export const theme = {
  // Primary Colors - Deep forest green for business growth and trust
  primary: {
    main: '#0F5132',        // Deep forest green
    light: '#198754',       // Medium forest green for hover states  
    dark: '#0A3D2A',        // Darker green for active states
    background: '#F8FBF9',  // Very light green background
  },
  
  // Success/Profit - Vibrant green for positive business outcomes
  success: {
    main: '#28A745',        // Success green
    light: '#D4EDDA',       // Light green for subtle backgrounds
    dark: '#155724',        // Dark green for text
    background: '#ECFEF3',  // Very light green background
  },
  
  // Warning/Attention - Professional amber for business alerts
  warning: {
    main: '#FFC107',        // Business amber
    light: '#FFF3CD',       // Light amber background
    dark: '#856404',        // Dark amber text
    background: '#FFFDF0',  // Very light amber background
  },
  
  // Error/Loss - Professional red for business issues
  error: {
    main: '#DC3545',        // Business red
    light: '#F8D7DA',       // Light red background
    dark: '#721C24',        // Dark red text
    background: '#FDF2F3',  // Very light red background
  },

  // Revenue/Premium - Rich gold for premium features and revenue
  premium: {
    main: '#B8860B',        // Rich gold
    light: '#F4E4BC',       // Light gold background
    dark: '#8B6914',        // Dark gold text
    background: '#FEFCF4',  // Very light gold background
  },
  
  // Neutral Grays - Same as customer app for consistency
  neutral: {
    50: '#FAFAFA',          // Lightest background
    100: '#F5F5F5',         // Card backgrounds
    200: '#E5E5E5',         // Borders
    300: '#D4D4D4',         // Disabled elements
    400: '#A3A3A3',         // Placeholder text
    500: '#737373',         // Secondary text
    600: '#525252',         // Primary text
    700: '#404040',         // Headings
    800: '#262626',         // Strong emphasis
    900: '#171717',         // Maximum contrast
  },
  
  // Backgrounds
  background: {
    primary: '#FFFFFF',     // Main background
    secondary: '#FAFAFA',   // Secondary background
    tertiary: '#F5F5F5',    // Card backgrounds
  },
  
  // Text colors
  text: {
    primary: '#404040',     // Main text
    secondary: '#737373',   // Secondary text
    tertiary: '#A3A3A3',    // Tertiary text
    inverse: '#FFFFFF',     // Text on dark backgrounds
    link: '#0F5132',        // Links (primary green)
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
    premium: {
      backgroundColor: theme.premium.main,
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

  // Business-specific cards
  statCard: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center' as const,
    ...shadows.md,
  },

  revenueCard: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.premium.main,
    ...shadows.sm,
  },

  bookingCard: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.primary.main,
    ...shadows.sm,
  },
  
  // Tab bar
  tabBar: {
    activeTintColor: theme.primary.main,
    inactiveTintColor: theme.neutral[400],
    backgroundColor: theme.background.primary,
    borderTopColor: theme.neutral[200],
  },

  // Status badges
  badge: {
    confirmed: {
      backgroundColor: theme.success.background,
      borderRadius: borderRadius.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    pending: {
      backgroundColor: theme.warning.background,
      borderRadius: borderRadius.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    cancelled: {
      backgroundColor: theme.error.background,
      borderRadius: borderRadius.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    premium: {
      backgroundColor: theme.premium.background,
      borderRadius: borderRadius.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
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

// Business-specific color mappings for different states
export const businessColors = {
  revenue: theme.premium.main,
  profit: theme.success.main,
  loss: theme.error.main,
  pending: theme.warning.main,
  confirmed: theme.success.main,
  cancelled: theme.error.main,
  active: theme.primary.main,
  inactive: theme.neutral[400],
}; 
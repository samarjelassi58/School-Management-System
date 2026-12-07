/**
 * Design Tokens - Smansys School Management Admin Dashboard
 * Figma: https://www.figma.com/design/0Yuvaa9kbMhUqowi6sCI11/Smansys---School-Management-Admin-Dashboard
 * 
 * Color Palette, Typography, Spacing, Border Radius, Shadows, and other design system values
 * This is the single source of truth for visual consistency across the application.
 */

export const colors = {
  // Primary Colors
  primary: '#6B4EFF',      // Purple - Main brand color (buttons, links, hover states)
  primaryLight: '#E7E7FF', // Light purple for backgrounds
  primaryDark: '#5B3EEB',  // Darker purple for hover states

  // Neutral Colors - Grays
  white: '#FFFFFF',
  gray50: '#F9FAFB',       // Very light gray
  gray100: '#F3F4F6',      // Light background
  gray200: '#E5E7EB',      // Light borders
  gray300: '#D1D5DB',      // Borders
  gray400: '#9CA3AF',      // Muted text
  gray500: '#6B7280',      // Secondary text
  gray600: '#4B5563',      // Dark text
  gray700: '#374151',      // Darker text
  gray800: '#1F2937',      // Very dark
  gray900: '#111827',      // Darkest
  black: '#000000',        // Pure black (sidebar)

  // Semantic Colors
  success: '#22C55E',      // Green
  successLight: '#ECFDF5', // Light green background
  warning: '#F59E0B',      // Orange/Amber
  warningLight: '#FFFBEB', // Light amber background
  danger: '#EF4444',       // Red
  dangerLight: '#FEF2F2',  // Light red background
  info: '#3B82F6',         // Blue
  infoLight: '#EFF6FF',    // Light blue background

  // Chart/Accent Colors
  chart: {
    blue: '#818CF8',
    yellow: '#FDE047',
    orange: '#FB923C',
    teal: '#14B8A6',
    purple: '#A78BFA',
    cyan: '#67E8F9',
    lightblue: '#BFDBFE',
  },

  // Background Colors
  bg: '#F5F4F9',           // Main background (light purple-tinted)
  bgCard: '#FFFFFF',       // Card/modal background
  bgNeutral: '#F3F4F6',    // Neutral background (inputs, etc.)

  // Text Colors
  text: {
    primary: '#111827',    // Primary text
    secondary: '#6B7280',  // Secondary text
    muted: '#9CA3AF',      // Muted text
    placeholder: '#9CA3AF',
    inverse: '#FFFFFF',    // Text on dark backgrounds
  },

  // Status Badge Colors
  status: {
    paid: { bg: '#ECFDF5', text: '#166534', dot: '#22C55E' },
    pending: { bg: '#FFFBE4', text: '#92400E', dot: '#F59E0B' },
    overdue: { bg: '#FEF2F2', text: '#991B1B', dot: '#EF4444' },
    active: { bg: '#E7E7FF', text: '#4B4EFC', dot: '#6B4EFF' },
    inactive: { bg: '#F3F4F6', text: '#6B7280', dot: '#9CA3AF' },
  },

  // Border Colors
  border: {
    default: '#E5E7EB',
    input: '#D1D5DB',
    hover: '#9CA3AF',
    focus: '#6B4EFF',
    error: '#EF4444',
  },
};

export const typography = {
  // Font Families
  families: {
    sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
    display: ['Urbanist', 'Inter', 'system-ui', 'sans-serif'],
    mono: ['Fira Code', 'monospace'],
  },

  // Font Sizes
  sizes: {
    xs: '0.75rem',      // 12px
    sm: '0.875rem',     // 14px
    base: '1rem',       // 16px
    lg: '1.125rem',     // 18px
    xl: '1.25rem',      // 20px
    '2xl': '1.5rem',    // 24px
    '3xl': '1.875rem',  // 30px
    '4xl': '2.25rem',   // 36px
  },

  // Font Weights
  weights: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  // Line Heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const spacing = {
  0: '0',
  1: '0.25rem',    // 4px
  2: '0.5rem',     // 8px
  3: '0.75rem',    // 12px
  4: '1rem',       // 16px
  5: '1.25rem',    // 20px
  6: '1.5rem',     // 24px
  7: '1.75rem',    // 28px
  8: '2rem',       // 32px
  10: '2.5rem',    // 40px
  12: '3rem',      // 48px
  16: '4rem',      // 64px
};

export const borderRadius = {
  none: '0',
  xs: '0.25rem',    // 4px
  sm: '0.375rem',   // 6px
  base: '0.5rem',   // 8px
  md: '0.625rem',   // 10px
  lg: '0.75rem',    // 12px
  xl: '1rem',       // 16px
  '2xl': '1.25rem', // 20px
  '3xl': '1.5rem',  // 24px
  full: '9999px',
};

export const shadows = {
  // Subtle shadows
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  
  // Card shadows
  card: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  cardHover: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  
  // Input focus
  inputFocus: '0 0 0 3px rgba(107, 78, 255, 0.2)',
  
  // Dropdown
  dropdown: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  
  // Modal
  modal: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  
  // Inset
  inset: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)',
};

export const transitions = {
  fast: '100ms ease-in-out',
  normal: '200ms ease-in-out',
  slow: '300ms ease-in-out',
};

export const layout = {
  // Header height
  headerHeight: '66px',
  
  // Sidebar width
  sidebarWidth: '284px',
  
  // Container max-width
  containerMaxWidth: '1536px',
  
  // Z-index scale
  zIndex: {
    dropdown: 50,
    sticky: 50,
    fixed: 60,
    overlay: 90,
    modal: 100,
    tooltip: 110,
  },
};

// Responsive breakpoints
export const breakpoints = {
  xs: '375px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

export default {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  transitions,
  layout,
  breakpoints,
};

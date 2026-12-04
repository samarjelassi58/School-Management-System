const theme = {
  colors: {
    // Figma Design System Colors
    // Primary Brand (Dark sidebar theme)
    brand: {
      DEFAULT: '#000000',
      light: '#1a1a1a',
      lighter: '#2d2d2d',
    },
    // Background
    surface: '#F5F4F9',      // fill_eed029a8 - Main background
    white: '#FFFFFF',         // fill_658ab2fa - Cards, modals
    // Gray Scale
    gray: {
      50: '#F5F4F9',
      100: '#ECEBF1',         // Notification/message/settings button bg
      200: '#D1D1D1',         // Table borders
      300: '#C9C9C9',         // Borders
      400: '#B5BEC6',         // Base/Gray 40
      500: '#A0A0A0',         // Table text secondary
      600: '#969696',         // Muted text
      700: '#8E8D93',         // Placeholder text
      800: '#777777',         // Secondary text
      900: '#4A5660',         // Base/Gray 80
      950: '#484848',         // Darker text
      1000: '#3C3C3C',        // Very dark
      1100: '#000000',        // Brand black
    },
    // Semantic Colors
    primary: {
      DEFAULT: '#F04D23',     // Secondary/100 - Orange/Red accent
      hover: '#D43D1A',
      light: '#FFF0ED',
    },
    success: {
      DEFAULT: '#4BD670',     // fill_dfe27009 - Green
      light: '#E8FFF0',
    },
    warning: {
      DEFAULT: '#FFAE43',     // fill_c01a640d - Orange
      light: '#FFFBE4',       // Pending badge bg
    },
    danger: {
      DEFAULT: '#FF414B',     // fill_73e9510a - Red
      light: '#FFEDED',       // Overdue badge bg
    },
    info: {
      DEFAULT: '#00997E',     // fill_b02077a1 - Teal
      light: '#E8FFF9',       // Paid badge bg
    },
    // Chart/Accent Colors
    chart: {
      blue: '#CFCEFF',        // fill_4dbb2071 - Pie chart blue
      yellow: '#FFED9F',      // fill_d4d84972 - Pie chart yellow
      orange: '#FFBE66',      // fill_ec6090ed - Pending dot
      teal: '#00997E',        // Success/paid
      purple: '#E2D8FC',      // Teachers card bg
      cyan: '#C3EBFA',        // Fee overview card bg
      lightBlue: '#D6DAFF',   // Notice card bg
    },
    // Background variants
    bg: {
      DEFAULT: '#F5F4F9',
      card: '#FFFFFF',
      input: '#FFFFFF',
      neutral: '#F5F4F9',
    },
    // Border
    border: {
      DEFAULT: '#D1D1D1',
      input: '#D1D1D1',
      hover: '#C9C9C9',
      focus: '#F04D23',
      error: '#FF414B',
    },
    // Text
    text: {
      primary: '#000000',
      secondary: '#777777',
      muted: '#969696',
      placeholder: '#8E8D93',
      inverse: '#FFFFFF',
      link: '#F04D23',
    },
    // Status badges
    status: {
      paid: { bg: '#E8FFF9', text: '#00997E', dot: '#4BD670' },
      pending: { bg: '#FFFBE4', text: '#FFAE43', dot: '#FFBE66' },
      overdue: { bg: '#FFEDED', text: '#FF414B', dot: '#FF414B' },
      active: { bg: '#F04D23', text: '#FFFFFF' },
      inactive: { bg: '#F5F4F9', text: '#777777' },
    },
  },
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
    display: ['Urbanist', 'Inter', 'system-ui', 'sans-serif'],
    mono: ['Roboto', 'monospace'],
    poppins: ['Poppins', 'Inter', 'sans-serif'],
  },
  fontSize: {
    xs: ['0.75rem', { lineHeight: '1.2em', letterSpacing: '0' }],      // 12px
    sm: ['0.875rem', { lineHeight: '1.2em', letterSpacing: '0' }],     // 14px
    base: ['1rem', { lineHeight: '1.2em', letterSpacing: '0' }],       // 16px
    lg: ['1.125rem', { lineHeight: '1.2em', letterSpacing: '0' }],     // 18px
    xl: ['1.25rem', { lineHeight: '1.2em', letterSpacing: '0' }],      // 20px
    '2xl': ['1.5rem', { lineHeight: '1.2em', letterSpacing: '0' }],    // 24px
    '3xl': ['1.875rem', { lineHeight: '1.2em', letterSpacing: '0.01em' }], // 30px
    '4xl': ['2rem', { lineHeight: '1.2em', letterSpacing: '0.01em' }], // 32px
    '5xl': ['2.125rem', { lineHeight: '1.2em', letterSpacing: '0' }],  // 34px
    'overline': ['0.625rem', { lineHeight: '1.2em', letterSpacing: '0.15em', textTransform: 'uppercase' }], // 10px
  },
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  spacing: {
    0: '0',
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    7: '1.75rem',   // 28px
    8: '2rem',      // 32px
    9: '2.25rem',   // 36px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
    24: '6rem',     // 96px
  },
  borderRadius: {
    none: '0',
    sm: '0.25rem',      // 4px
    DEFAULT: '0.375rem', // 6px
    md: '0.5rem',       // 8px
    lg: '0.625rem',     // 10px
    xl: '0.75rem',      // 12px
    '2xl': '0.875rem',  // 14px
    '3xl': '1rem',      // 16px
    '4xl': '1.25rem',   // 20px
    '5xl': '1.5rem',    // 24px
    '6xl': '1.875rem',  // 30px
    full: '9999px',
    pill: '9999px',
    card: '1.5rem',     // 24px
    button: '1rem',     // 16px
    input: '0.5rem',    // 8px
    badge: '1.875rem',  // 30px
  },
  boxShadow: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    // Figma specific shadows
    card: '0 12px 35px rgb(0 0 0 / 0.06)',
    cardHover: '0 20px 40px rgb(0 0 0 / 0.08)',
    button: '0 2px 4px 0 rgb(0 0 0 / 0.1)',
    buttonHover: '0 4px 12px rgb(0 0 0 / 0.15)',
    dropdown: '0 10px 40px rgb(0 0 0 / 0.12)',
    modal: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    sidebar: '0 0 0 1px rgb(209 209 209 / 0.5), 0 4px 20px rgb(0 0 0 / 0.08)',
    header: '0 2px 4px 0 rgb(0 0 0 / 0.1)',
    inputFocus: '0 0 0 3px rgb(240 77 35 / 0.2)',
    inset: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.19)',
  },
  transitionDuration: {
    75: '75ms',
    100: '100ms',
    150: '150ms',
    200: '200ms',
    300: '300ms',
    500: '500ms',
  },
  transitionTimingFunction: {
    DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  zIndex: {
    0: '0',
    10: '10',
    20: '20',
    30: '30',
    40: '40',
    50: '50',     // Dropdown
    60: '60',
    70: '70',
    80: '80',
    90: '90',     // Overlay
    100: '100',   // Modal
    110: '110',   // Tooltip
    sidebar: '50',
    header: '40',
    dropdown: '50',
    modal: '100',
    overlay: '90',
    tooltip: '110',
  },
  screens: {
    xs: '375px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
    '3xl': '1652px', // Figma design width
  },
};

module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: theme,
  },
  plugins: [],
};
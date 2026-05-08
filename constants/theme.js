export const COLORS = {
    primary: '#6366f1',
    primaryDark: '#4f46e5',
    primaryLight: '#a5b4fc',

    secondary: '#ec4899',
    secondaryDark: '#db2777',
    secondaryLight: '#f9a8d4',

    accent: '#f59e0b',
    accentDark: '#d97706',
    accentLight: '#fcd34d',
    accentGlow: '#f59e0b44',

    background: '#fafafa',
    surface: '#ffffff',
    surfaceVariant: '#f8fafc',
    text: '#1f2937',
    textSecondary: '#6b7280',
    textMuted: '#9ca3af',
    textPrimary: '#ffffff',
    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    divider: '#e5e7eb',

    bgPrimary: '#1a1a1a',
    bgCard: '#2a2a2a',

    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',

    gradientPrimary: ['#6366f1', '#8b5cf6'],
    gradientSecondary: ['#ec4899', '#f97316'],
    gradientAccent: ['#f59e0b', '#f97316'],
};

export const FONTS = {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
};

export const SIZES = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
};

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const TYPOGRAPHY = {
    h1: { fontSize: 32, fontWeight: 'bold', color: COLORS.text },
    h2: { fontSize: 24, fontWeight: 'bold', color: COLORS.textPrimary },
    h3: { fontSize: 20, fontWeight: '600', color: COLORS.text },
    h4: { fontSize: 18, fontWeight: '600', color: COLORS.text },
    body: { fontSize: 16, color: COLORS.text },
    small: { fontSize: 14, color: COLORS.textSecondary },
    label: { fontSize: 12, color: COLORS.textMuted },
};

export const SHADOWS = {
    light: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 6,
    },
    heavy: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 8,
    },
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
    },
    glow: {
        shadowColor: COLORS.accent,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
};

export const RADIUS = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    round: 50,
};

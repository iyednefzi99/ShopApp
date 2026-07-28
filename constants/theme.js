// Both palettes expose exactly the same keys, so any screen can be styled with
// either one. `useTheme().currentTheme` selects between them at runtime — see
// context/ThemeContext.js. Text ratios are measured against that palette's
// `background`; WCAG AA needs 4.5:1 for body text.
//
// Note on gradients: they stay dark in both themes so `textPrimary` (white)
// remains the correct foreground on any gradient fill in light *and* dark mode.

export const LIGHT_COLORS = {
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

    text: '#1f2937',          // 14.1:1
    textSecondary: '#4b5563', //  7.2:1
    textMuted: '#6b7280',     //  4.6:1
    textPrimary: '#ffffff',   // foreground on primary/gradient fills

    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    divider: '#e5e7eb',

    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',

    gradientPrimary: ['#6366f1', '#8b5cf6'],
    gradientSecondary: ['#ec4899', '#f97316'],
    gradientAccent: ['#f59e0b', '#f97316'],

    shadowColor: '#000000',
};

export const DARK_COLORS = {
    primary: '#818cf8',
    primaryDark: '#6366f1',
    primaryLight: '#c7d2fe',

    secondary: '#f472b6',
    secondaryDark: '#ec4899',
    secondaryLight: '#f9a8d4',

    accent: '#fbbf24',
    accentDark: '#f59e0b',
    accentLight: '#fde68a',
    accentGlow: '#fbbf2444',

    background: '#0f172a',
    surface: '#1e293b',
    surfaceVariant: '#334155',

    text: '#f1f5f9',          // 13.4:1 on surface
    textSecondary: '#cbd5e1', //  9.9:1
    textMuted: '#94a3b8',     //  5.7:1
    textPrimary: '#ffffff',

    border: '#334155',
    borderLight: '#475569',
    divider: '#334155',

    success: '#34d399',
    error: '#f87171',
    warning: '#fbbf24',
    info: '#60a5fa',

    // Deeper than the light-mode gradients so white text still clears AA on them.
    gradientPrimary: ['#4f46e5', '#7c3aed'],
    gradientSecondary: ['#db2777', '#ea580c'],
    gradientAccent: ['#d97706', '#ea580c'],

    shadowColor: '#000000',
};

// Static default for modules that cannot call a hook (StyleSheet definitions
// outside components, utils). Prefer `useTheme()` inside components.
export const COLORS = LIGHT_COLORS;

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

// A continuous 4px ramp. The previous scale jumped 8 -> 16 -> 24 -> 32 -> 48,
// which left 12 and 20 — the two most common gaps in the app — with no token,
// so screens hardcoded them and drifted. Every step below is a value the UI
// actually uses.
//
// NOTE: md/lg/xl were renumbered when 12 and 20 were inserted (md was 16, lg
// was 24, xl was 32). Call sites were remapped in the same commit to keep
// rendered spacing identical.
export const SPACING = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    xxxxl: 40,
    huge: 48,
};

// Typography lives in each screen's `getStyles(theme)` so that colors follow
// the active palette. A module-level TYPOGRAPHY constant used to exist here,
// but it baked in COLORS (= LIGHT_COLORS), so anything adopting it would have
// rendered dark-on-dark text in dark mode. Removed rather than left as a trap.

// One elevation ramp, three steps. `shadowOpacity` and `shadowRadius` grow
// together with `height` so the light source stays consistent across the app.
const elevation = (height, shadowOpacity, shadowRadius, elevation) => ({
    shadowColor: '#000',
    shadowOffset: { width: 0, height },
    shadowOpacity,
    shadowRadius,
    elevation,
});

const SMALL = elevation(1, 0.1, 2, 2);

export const SHADOWS = {
    small: SMALL,
    // Alias of `small`, kept because ~12 call sites already say `light`.
    light: SMALL,
    medium: elevation(2, 0.15, 4, 4),
    large: elevation(4, 0.2, 6, 6),
};

// WCAG 2.5.5, Apple HIG and Material all converge on 44dp as the minimum
// tappable size. Controls that can grow use `minHeight: TOUCH_TARGET`; controls
// that must stay visually small (icon buttons over imagery, inline steppers)
// keep their size and take `hitSlopFor(size)` instead.
export const TOUCH_TARGET = 44;

export const hitSlopFor = (size) => {
    const pad = Math.max(0, Math.ceil((TOUCH_TARGET - size) / 2));
    return { top: pad, bottom: pad, left: pad, right: pad };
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

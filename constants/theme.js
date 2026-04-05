/**
 * 🎨 Constantes de thème pour ShopApp
 * Définit tous les styles visuels de l'application
 * Mode sombre/clair supporté
 */

// ============================================
// COULEURS PRINCIPALES
// ============================================
export const COLORS = {
    // Couleurs primaires (violet/indigo)
    primary: '#6366f1',       // Violet principal
    primaryDark: '#4f46e5',   // Violet foncé
    primaryLight: '#a5b4fc',  // Violet clair

    // Couleurs secondaires (rose)
    secondary: '#ec4899',     // Rose principal
    secondaryDark: '#db2777', // Rose foncé
    secondaryLight: '#f9a8d4', // Rose clair

    // Couleurs d'accent (ambre)
    accent: '#f59e0b',        // Ambre principal
    accentDark: '#d97706',    // Ambre foncé
    accentLight: '#fcd34d',   // Ambre clair
    accentGlow: '#f59e0b44',  // Ambre avec transparence

    // Couleurs neutres (gris/blanc)
    background: '#fafafa',    // Fond principal (clair)
    surface: '#ffffff',       // Surface des cartes
    surfaceVariant: '#f8fafc', // Surface variante
    text: '#1f2937',          // Texte principal
    textSecondary: '#6b7280', // Texte secondaire
    textMuted: '#9ca3af',     // Texte atténué
    textPrimary: '#ffffff',   // Texte blanc
    border: '#e5e7eb',        // Bordures
    borderLight: '#f3f4f6',   // Bordures claires
    divider: '#e5e7eb',       // Séparateurs

    // Fonds sombres
    bgPrimary: '#1a1a1a',     // Fond sombre principal
    bgCard: '#2a2a2a',        // Fond des cartes sombres

    // Couleurs de statut
    success: '#10b981',       // Vert succès
    error: '#ef4444',         // Rouge erreur
    warning: '#f59e0b',       // Jaune avertissement
    info: '#3b82f6',          // Bleu information

    // Dégradés (gradients)
    gradientPrimary: ['#6366f1', '#8b5cf6'],     // Violet → Mauve
    gradientSecondary: ['#ec4899', '#f97316'],   // Rose → Orange
    gradientAccent: ['#f59e0b', '#f97316'],      // Ambre → Orange
};

// ============================================
// POLICES
// ============================================
export const FONTS = {
    regular: 'System',        // Police normale
    medium: 'System',         // Police moyenne
    semibold: 'System',       // Police semi-grasse
    bold: 'System',           // Police grasse
};

// ============================================
// TAILLES
// ============================================
export const SIZES = {
    xs: 12,   // Très petit
    sm: 14,   // Petit
    md: 16,   // Moyen
    lg: 18,   // Large
    xl: 20,   // Extra large
    xxl: 24,  // Très large
    xxxl: 32, // Extra très large
};

// ============================================
// ESPACEMENTS
// ============================================
export const SPACING = {
    xs: 4,   // Très petit espacement
    sm: 8,   // Petit espacement
    md: 16,  // Espacement moyen
    lg: 24,  // Grand espacement
    xl: 32,  // Extra grand
    xxl: 48, // Très grand
};

// ============================================
// TYPOGRAPHIE PRÉDÉFINIE
// ============================================
export const TYPOGRAPHY = {
    h1: { fontSize: 32, fontWeight: 'bold', color: COLORS.text },       // Titre principal
    h2: { fontSize: 24, fontWeight: 'bold', color: COLORS.textPrimary }, // Sous-titre
    h3: { fontSize: 20, fontWeight: '600', color: COLORS.text },       // Titre section
    h4: { fontSize: 18, fontWeight: '600', color: COLORS.text },       // Petit titre
    body: { fontSize: 16, color: COLORS.text },                        // Texte normal
    small: { fontSize: 14, color: COLORS.textSecondary },              // Petit texte
    label: { fontSize: 12, color: COLORS.textMuted },                  // Étiquette
};

// ============================================
// OMBRES
// ============================================
export const SHADOWS = {
    light: {                  // Ombre légère
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,         // Pour Android
    },
    medium: {                 // Ombre moyenne
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    heavy: {                  // Ombre lourde
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 8,
    },
    card: {                   // Ombre pour cartes
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
    },
    glow: {                   // Ombre lumineuse (accent)
        shadowColor: COLORS.accent,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
};

// ============================================
// RAYONS DE BORDURE
// ============================================
export const RADIUS = {
    xs: 4,    // Très petit rayon
    sm: 8,    // Petit rayon
    md: 12,   // Rayon moyen
    lg: 16,   // Grand rayon
    xl: 20,   // Extra grand
    xxl: 24,  // Très grand
    round: 50, // Rond (pour badges/cercle)
};
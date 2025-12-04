/**
 * Theme constants for consistent styling across the app
 * Central place to manage colors, spacing, typography, etc.
 */

export const theme = {
    colors: {
        primary: '#2E7D32', // Green for hiking theme
        primaryDark: '#1B5E20',
        primaryLight: '#4CAF50',
        secondary: '#FF6F00',
        secondaryLight: '#FFA726',

        background: '#F5F5F5',
        surface: '#FFFFFF',
        card: '#FFFFFF',

        text: '#212121',
        textSecondary: '#757575',
        textLight: '#FFFFFF',

        border: '#E0E0E0',
        borderDark: '#BDBDBD',

        error: '#D32F2F',
        success: '#388E3C',
        warning: '#F57C00',
        info: '#1976D2',

        // Difficulty colors
        difficultyEasy: '#4CAF50',
        difficultyModerate: '#FF9800',
        difficultyHard: '#F44336',
    },

    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
    },

    borderRadius: {
        sm: 4,
        md: 8,
        lg: 12,
        xl: 16,
    },

    fontSize: {
        xs: 12,
        sm: 14,
        md: 16,
        lg: 18,
        xl: 20,
        xxl: 24,
        xxxl: 28,
    },

    fontWeight: {
        regular: '400' as const,
        medium: '500' as const,
        semibold: '600' as const,
        bold: '700' as const,
    },

    shadows: {
        sm: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.18,
            shadowRadius: 1.0,
            elevation: 1,
        },
        md: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.23,
            shadowRadius: 2.62,
            elevation: 4,
        },
        lg: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.30,
            shadowRadius: 4.65,
            elevation: 8,
        },
    },
};

/**
 * Helper function to get difficulty color
 */
export const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty) {
        case 'Easy':
            return theme.colors.difficultyEasy;
        case 'Moderate':
            return theme.colors.difficultyModerate;
        case 'Hard':
            return theme.colors.difficultyHard;
        default:
            return theme.colors.text;
    }
};

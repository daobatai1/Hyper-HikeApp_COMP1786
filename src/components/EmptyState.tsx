/**
 * Reusable empty state component
 * Shows a message when lists are empty
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../styles/theme';

interface EmptyStateProps {
    message: string;
    icon?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ message, icon = '📭' }) => {
    return (
        <View style={styles.container}>
            <Text style={styles.icon}>{icon}</Text>
            <Text style={styles.message}>{message}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl,
        backgroundColor: theme.colors.background,
    },
    icon: {
        fontSize: 48,
        marginBottom: theme.spacing.md,
    },
    message: {
        fontSize: theme.fontSize.md,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
});

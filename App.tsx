/**
 * M-Hike React Native App
 * Main entry point for the application
 * 
 * This app demonstrates:
 * - Feature e: Cross-platform hike management with forms and validation
 * - Feature f: Local persistence using SQLite (expo-sqlite)
 * - Feature g: Extra features including photos, GPS, and map view
 * 
 * Architecture:
 * - Navigation: React Navigation with stack navigator
 * - State: React hooks (useState, useEffect, useFocusEffect)
 * - Database: SQLite with expo-sqlite
 * - Extra features: expo-image-picker, expo-location, react-native-maps
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initDb } from './src/db/database';
import { theme } from './src/styles/theme';

export default function App() {
    const [dbInitialized, setDbInitialized] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Initialize database on app startup
    useEffect(() => {
        const initializeDatabase = async () => {
            try {
                console.log('Initializing database...');
                await initDb();
                console.log('Database initialized successfully');
                setDbInitialized(true);
            } catch (err) {
                console.error('Failed to initialize database:', err);
                setError('Failed to initialize database');
            }
        };

        initializeDatabase();
    }, []);

    // Show loading or error state
    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>❌ {error}</Text>
                <Text style={styles.errorSubtext}>Please restart the app</Text>
            </View>
        );
    }

    if (!dbInitialized) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.loadingText}>🥾 M-Hike</Text>
                <Text style={styles.loadingSubtext}>Initializing...</Text>
            </View>
        );
    }

    // Render app
    return (
        <>
            <StatusBar style="light" />
            <RootNavigator />
        </>
    );
}

const styles = StyleSheet.create({
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
        padding: theme.spacing.xl,
    },
    loadingText: {
        fontSize: theme.fontSize.xxxl,
        fontWeight: theme.fontWeight.bold,
        color: theme.colors.primary,
        marginBottom: theme.spacing.sm,
    },
    loadingSubtext: {
        fontSize: theme.fontSize.md,
        color: theme.colors.textSecondary,
    },
    errorText: {
        fontSize: theme.fontSize.xl,
        color: theme.colors.error,
        fontWeight: theme.fontWeight.bold,
        marginBottom: theme.spacing.sm,
        textAlign: 'center',
    },
    errorSubtext: {
        fontSize: theme.fontSize.md,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
});

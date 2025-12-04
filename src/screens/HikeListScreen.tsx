/**
 * HikeListScreen - Main screen showing all hikes
 * 
 * Features:
 * - Displays list of all hikes from SQLite
 * - Each item shows: name, date, location, difficulty with color coding
 * - Pull-to-refresh functionality
 * - Navigation to: Add Hike, Search, Map, and individual Hike Details
 * - Delete all hikes option with confirmation
 * 
 * For demo: This is the home screen where you start. Show adding, viewing, and deleting hikes.
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Hike } from '../types';
import { getAllHikes, deleteAllHikes } from '../db/database';
import { LoadingView } from '../components/LoadingView';
import { EmptyState } from '../components/EmptyState';
import { theme, getDifficultyColor } from '../styles/theme';

type HikeListScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'HikeList'>;

interface Props {
    navigation: HikeListScreenNavigationProp;
}

const HikeListScreen: React.FC<Props> = ({ navigation }) => {
    const [hikes, setHikes] = useState<Hike[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Load hikes from database
    const loadHikes = async () => {
        try {
            const data = await getAllHikes();
            setHikes(data);
        } catch (error) {
            console.error('Error loading hikes:', error);
            Alert.alert('Error', 'Failed to load hikes');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Reload hikes when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            loadHikes();
        }, [])
    );

    // Pull to refresh
    const onRefresh = () => {
        setRefreshing(true);
        loadHikes();
    };

    // Delete all hikes with confirmation
    const handleDeleteAll = () => {
        Alert.alert(
            'Delete All Hikes',
            'Are you sure you want to delete all hikes? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete All',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteAllHikes();
                            loadHikes();
                            Alert.alert('Success', 'All hikes deleted');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete hikes');
                        }
                    },
                },
            ]
        );
    };

    // Render individual hike item
    const renderHikeItem = ({ item }: { item: Hike }) => (
        <TouchableOpacity
            style={styles.hikeCard}
            onPress={() => navigation.navigate('HikeDetail', { hikeId: item.id! })}
        >
            <View style={styles.hikeHeader}>
                <Text style={styles.hikeName}>{item.name}</Text>
                <View
                    style={[
                        styles.difficultyBadge,
                        { backgroundColor: getDifficultyColor(item.difficulty) },
                    ]}
                >
                    <Text style={styles.difficultyText}>{item.difficulty}</Text>
                </View>
            </View>

            <View style={styles.hikeInfo}>
                <Text style={styles.infoText}>📍 {item.location}</Text>
                <Text style={styles.infoText}>📅 {item.date}</Text>
                <Text style={styles.infoText}>📏 {item.length} km</Text>
                {item.photoUri && <Text style={styles.infoText}>📷 Photo attached</Text>}
                {item.latitude && item.longitude && (
                    <Text style={styles.infoText}>🌍 GPS: {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}</Text>
                )}
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return <LoadingView message="Loading hikes..." />;
    }

    return (
        <View style={styles.container}>
            {/* Action buttons */}
            <View style={styles.actionBar}>
                <TouchableOpacity
                    style={[styles.button, styles.primaryButton]}
                    onPress={() => navigation.navigate('HikeForm', {})}
                >
                    <Text style={styles.buttonText}>➕ Add Hike</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.secondaryButton]}
                    onPress={() => navigation.navigate('Search')}
                >
                    <Text style={styles.buttonText}>🔍 Search</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.secondaryButton]}
                    onPress={() => navigation.navigate('Map')}
                >
                    <Text style={styles.buttonText}>🗺️ Map</Text>
                </TouchableOpacity>
            </View>

            {/* Hikes list */}
            {hikes.length === 0 ? (
                <EmptyState
                    message="No hikes yet. Tap 'Add Hike' to create your first hike!"
                    icon="🥾"
                />
            ) : (
                <>
                    <FlatList
                        data={hikes}
                        renderItem={renderHikeItem}
                        keyExtractor={(item) => item.id!.toString()}
                        contentContainerStyle={styles.listContent}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                colors={[theme.colors.primary]}
                            />
                        }
                    />

                    {/* Delete all button */}
                    <TouchableOpacity
                        style={styles.deleteAllButton}
                        onPress={handleDeleteAll}
                    >
                        <Text style={styles.deleteAllText}>🗑️ Delete All Hikes</Text>
                    </TouchableOpacity>
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    actionBar: {
        flexDirection: 'row',
        padding: theme.spacing.md,
        gap: theme.spacing.sm,
        backgroundColor: theme.colors.surface,
        ...theme.shadows.sm,
    },
    button: {
        flex: 1,
        paddingVertical: theme.spacing.sm,
        paddingHorizontal: theme.spacing.xs,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
    },
    primaryButton: {
        backgroundColor: theme.colors.primary,
    },
    secondaryButton: {
        backgroundColor: theme.colors.secondary,
    },
    buttonText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.sm,
        fontWeight: theme.fontWeight.semibold,
    },
    listContent: {
        padding: theme.spacing.md,
    },
    hikeCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.md,
        ...theme.shadows.md,
    },
    hikeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.sm,
    },
    hikeName: {
        fontSize: theme.fontSize.lg,
        fontWeight: theme.fontWeight.bold,
        color: theme.colors.text,
        flex: 1,
    },
    difficultyBadge: {
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.sm,
        marginLeft: theme.spacing.sm,
    },
    difficultyText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.xs,
        fontWeight: theme.fontWeight.bold,
    },
    hikeInfo: {
        gap: theme.spacing.xs,
    },
    infoText: {
        fontSize: theme.fontSize.sm,
        color: theme.colors.textSecondary,
    },
    deleteAllButton: {
        backgroundColor: theme.colors.error,
        padding: theme.spacing.md,
        margin: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
    },
    deleteAllText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.semibold,
    },
});

export default HikeListScreen;

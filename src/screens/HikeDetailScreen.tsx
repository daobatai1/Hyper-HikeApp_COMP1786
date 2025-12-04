/**
 * HikeDetailScreen - View detailed information about a hike
 * 
 * Features:
 * - Displays all hike information including optional fields
 * - Shows attached photo if available
 * - Shows GPS coordinates if available
 * - Edit button → navigate to HikeFormScreen in edit mode
 * - Delete button with confirmation
 * - View Observations button → navigate to ObservationListScreen
 * 
 * For demo: Show all hike details, demonstrate edit and delete, navigate to observations
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Hike } from '../types';
import { getHikeById, deleteHike } from '../db/database';
import { LoadingView } from '../components/LoadingView';
import { theme, getDifficultyColor } from '../styles/theme';

type HikeDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'HikeDetail'>;
type HikeDetailScreenRouteProp = RouteProp<RootStackParamList, 'HikeDetail'>;

interface Props {
    navigation: HikeDetailScreenNavigationProp;
    route: HikeDetailScreenRouteProp;
}

const HikeDetailScreen: React.FC<Props> = ({ navigation, route }) => {
    const { hikeId } = route.params;
    const [hike, setHike] = useState<Hike | null>(null);
    const [loading, setLoading] = useState(true);

    // Load hike details
    const loadHike = async () => {
        try {
            const data = await getHikeById(hikeId);
            setHike(data);
        } catch (error) {
            console.error('Error loading hike:', error);
            Alert.alert('Error', 'Failed to load hike details');
        } finally {
            setLoading(false);
        }
    };

    // Reload when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            loadHike();
        }, [hikeId])
    );

    // Handle delete with confirmation
    const handleDelete = () => {
        Alert.alert(
            'Delete Hike',
            `Are you sure you want to delete "${hike?.name}"? This will also delete all associated observations.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteHike(hikeId);
                            Alert.alert('Success', 'Hike deleted successfully');
                            navigation.goBack();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete hike');
                        }
                    },
                },
            ]
        );
    };

    if (loading) {
        return <LoadingView message="Loading hike details..." />;
    }

    if (!hike) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>Hike not found</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Header with name and difficulty */}
            <View style={styles.header}>
                <Text style={styles.title}>{hike.name}</Text>
                <View
                    style={[
                        styles.difficultyBadge,
                        { backgroundColor: getDifficultyColor(hike.difficulty) },
                    ]}
                >
                    <Text style={styles.difficultyText}>{hike.difficulty}</Text>
                </View>
            </View>

            {/* Photo */}
            {hike.photoUri && (
                <Image source={{ uri: hike.photoUri }} style={styles.photo} />
            )}

            {/* Main details */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Hike Information</Text>

                <DetailRow label="Location" value={hike.location} icon="📍" />
                <DetailRow label="Date" value={hike.date} icon="📅" />
                <DetailRow label="Length" value={`${hike.length} km`} icon="📏" />
                <DetailRow label="Parking" value={hike.parking} icon="🅿️" />

                {hike.description && (
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>📝 Description</Text>
                        <Text style={styles.detailValue}>{hike.description}</Text>
                    </View>
                )}

                {hike.extra1 && (
                    <DetailRow label="Equipment" value={hike.extra1} icon="🎒" />
                )}

                {hike.extra2 && (
                    <DetailRow label="Weather" value={hike.extra2} icon="🌤️" />
                )}
            </View>

            {/* GPS coordinates */}
            {hike.latitude && hike.longitude && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>GPS Location</Text>
                    <DetailRow label="Latitude" value={hike.latitude.toFixed(6)} icon="🌍" />
                    <DetailRow label="Longitude" value={hike.longitude.toFixed(6)} icon="🌍" />
                </View>
            )}

            {/* Action buttons */}
            <View style={styles.actionButtons}>
                <TouchableOpacity
                    style={[styles.button, styles.primaryButton]}
                    onPress={() => navigation.navigate('HikeForm', { hikeId })}
                >
                    <Text style={styles.buttonText}>✏️ Edit Hike</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.secondaryButton]}
                    onPress={() => navigation.navigate('ObservationList', { hikeId })}
                >
                    <Text style={styles.buttonText}>👁️ View Observations</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.deleteButton]}
                    onPress={handleDelete}
                >
                    <Text style={styles.buttonText}>🗑️ Delete Hike</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

// Helper component for detail rows
const DetailRow: React.FC<{ label: string; value: string; icon: string }> = ({
    label,
    value,
    icon,
}) => (
    <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>{icon} {label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        padding: theme.spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    title: {
        flex: 1,
        fontSize: theme.fontSize.xxl,
        fontWeight: theme.fontWeight.bold,
        color: theme.colors.text,
    },
    difficultyBadge: {
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.borderRadius.md,
        marginLeft: theme.spacing.sm,
    },
    difficultyText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.bold,
    },
    photo: {
        width: '100%',
        height: 250,
        borderRadius: theme.borderRadius.lg,
        marginBottom: theme.spacing.md,
    },
    section: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.md,
        ...theme.shadows.sm,
    },
    sectionTitle: {
        fontSize: theme.fontSize.lg,
        fontWeight: theme.fontWeight.bold,
        color: theme.colors.text,
        marginBottom: theme.spacing.md,
    },
    detailRow: {
        marginBottom: theme.spacing.sm,
    },
    detailLabel: {
        fontSize: theme.fontSize.sm,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xs,
    },
    detailValue: {
        fontSize: theme.fontSize.md,
        color: theme.colors.text,
        fontWeight: theme.fontWeight.medium,
    },
    actionButtons: {
        gap: theme.spacing.md,
        marginTop: theme.spacing.md,
    },
    button: {
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        ...theme.shadows.sm,
    },
    primaryButton: {
        backgroundColor: theme.colors.primary,
    },
    secondaryButton: {
        backgroundColor: theme.colors.secondary,
    },
    deleteButton: {
        backgroundColor: theme.colors.error,
    },
    buttonText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.semibold,
    },
    errorText: {
        fontSize: theme.fontSize.lg,
        color: theme.colors.error,
        textAlign: 'center',
        marginTop: theme.spacing.xl,
    },
});

export default HikeDetailScreen;

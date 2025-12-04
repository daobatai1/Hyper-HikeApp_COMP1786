/**
 * ObservationListScreen - View all observations for a specific hike
 * 
 * Features:
 * - Lists all observations for the given hike
 * - Shows observation text and time
 * - Add Observation button
 * - Tap to edit, long press to delete
 * 
 * For demo: Show observations list, add new observation, edit and delete
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Observation } from '../types';
import { getObservationsForHike, deleteObservation } from '../db/database';
import { LoadingView } from '../components/LoadingView';
import { EmptyState } from '../components/EmptyState';
import { theme } from '../styles/theme';

type ObservationListScreenNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    'ObservationList'
>;
type ObservationListScreenRouteProp = RouteProp<RootStackParamList, 'ObservationList'>;

interface Props {
    navigation: ObservationListScreenNavigationProp;
    route: ObservationListScreenRouteProp;
}

const ObservationListScreen: React.FC<Props> = ({ navigation, route }) => {
    const { hikeId } = route.params;
    const [observations, setObservations] = useState<Observation[]>([]);
    const [loading, setLoading] = useState(true);

    // Load observations
    const loadObservations = async () => {
        try {
            const data = await getObservationsForHike(hikeId);
            setObservations(data);
        } catch (error) {
            console.error('Error loading observations:', error);
            Alert.alert('Error', 'Failed to load observations');
        } finally {
            setLoading(false);
        }
    };

    // Reload when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            loadObservations();
        }, [hikeId])
    );

    // Handle delete with confirmation
    const handleDelete = (obs: Observation) => {
        Alert.alert(
            'Delete Observation',
            'Are you sure you want to delete this observation?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteObservation(obs.id!);
                            loadObservations();
                            Alert.alert('Success', 'Observation deleted');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete observation');
                        }
                    },
                },
            ]
        );
    };

    // Format date/time for display
    const formatDateTime = (isoString: string): string => {
        const date = new Date(isoString);
        return date.toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Render observation item
    const renderObservation = ({ item }: { item: Observation }) => (
        <TouchableOpacity
            style={styles.observationCard}
            onPress={() =>
                navigation.navigate('ObservationForm', {
                    hikeId,
                    observationId: item.id,
                })
            }
            onLongPress={() => handleDelete(item)}
        >
            <View style={styles.observationHeader}>
                <Text style={styles.observationText}>{item.observation}</Text>
            </View>
            <Text style={styles.timeText}>🕒 {formatDateTime(item.time)}</Text>
            {item.comment && (
                <Text style={styles.commentText}>💬 {item.comment}</Text>
            )}
            <Text style={styles.hintText}>Tap to edit, long press to delete</Text>
        </TouchableOpacity>
    );

    if (loading) {
        return <LoadingView message="Loading observations..." />;
    }

    return (
        <View style={styles.container}>
            {/* Add button */}
            <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('ObservationForm', { hikeId })}
            >
                <Text style={styles.addButtonText}>➕ Add Observation</Text>
            </TouchableOpacity>

            {/* Observations list */}
            {observations.length === 0 ? (
                <EmptyState
                    message="No observations yet. Tap 'Add Observation' to record your first one!"
                    icon="👁️"
                />
            ) : (
                <FlatList
                    data={observations}
                    renderItem={renderObservation}
                    keyExtractor={(item) => item.id!.toString()}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    addButton: {
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.md,
        margin: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        ...theme.shadows.md,
    },
    addButtonText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.semibold,
    },
    listContent: {
        padding: theme.spacing.md,
    },
    observationCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.md,
        ...theme.shadows.sm,
    },
    observationHeader: {
        marginBottom: theme.spacing.sm,
    },
    observationText: {
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.semibold,
        color: theme.colors.text,
    },
    timeText: {
        fontSize: theme.fontSize.sm,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xs,
    },
    commentText: {
        fontSize: theme.fontSize.sm,
        color: theme.colors.text,
        fontStyle: 'italic',
        marginTop: theme.spacing.xs,
    },
    hintText: {
        fontSize: theme.fontSize.xs,
        color: theme.colors.textSecondary,
        marginTop: theme.spacing.sm,
    },
});

export default ObservationListScreen;

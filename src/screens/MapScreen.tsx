/**
 * MapScreen - Display hikes on a map (Extra feature g)
 * 
 * Features:
 * - Shows a map with markers for hikes that have GPS coordinates
 * - Markers show hike name in callout
 * - Tap marker callout to navigate to hike details
 * - Automatically centers on hikes
 * 
 * For demo: Show hikes on map, tap markers to view details
 */

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Hike } from '../types';
import { getAllHikes } from '../db/database';
import { LoadingView } from '../components/LoadingView';
import { theme } from '../styles/theme';

type MapScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Map'>;

interface Props {
    navigation: MapScreenNavigationProp;
}

const MapScreen: React.FC<Props> = ({ navigation }) => {
    const [hikes, setHikes] = useState<Hike[]>([]);
    const [loading, setLoading] = useState(true);
    const [region, setRegion] = useState<Region>({
        latitude: 51.5074, // Default: London
        longitude: -0.1278,
        latitudeDelta: 10,
        longitudeDelta: 10,
    });

    // Load hikes with GPS coordinates
    const loadHikes = async () => {
        try {
            const allHikes = await getAllHikes();
            // Filter hikes that have GPS coordinates
            const hikesWithLocation = allHikes.filter(
                (hike) => hike.latitude !== undefined && hike.longitude !== undefined
            );
            setHikes(hikesWithLocation);

            // Calculate region to show all markers
            if (hikesWithLocation.length > 0) {
                const lats = hikesWithLocation.map((h) => h.latitude!);
                const lons = hikesWithLocation.map((h) => h.longitude!);

                const minLat = Math.min(...lats);
                const maxLat = Math.max(...lats);
                const minLon = Math.min(...lons);
                const maxLon = Math.max(...lons);

                const centerLat = (minLat + maxLat) / 2;
                const centerLon = (minLon + maxLon) / 2;
                const deltaLat = (maxLat - minLat) * 1.5 || 0.1;
                const deltaLon = (maxLon - minLon) * 1.5 || 0.1;

                setRegion({
                    latitude: centerLat,
                    longitude: centerLon,
                    latitudeDelta: deltaLat,
                    longitudeDelta: deltaLon,
                });
            }
        } catch (error) {
            console.error('Error loading hikes for map:', error);
            Alert.alert('Error', 'Failed to load hikes');
        } finally {
            setLoading(false);
        }
    };

    // Reload when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            loadHikes();
        }, [])
    );

    if (loading) {
        return <LoadingView message="Loading map..." />;
    }

    if (hikes.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>🗺️</Text>
                <Text style={styles.emptyText}>
                    No hikes with GPS coordinates yet.
                </Text>
                <Text style={styles.emptyHint}>
                    Add GPS coordinates to your hikes using the "Use Current Location" button in the hike form.
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapView style={styles.map} region={region} showsUserLocation>
                {hikes.map((hike) => (
                    <Marker
                        key={hike.id}
                        coordinate={{
                            latitude: hike.latitude!,
                            longitude: hike.longitude!,
                        }}
                        title={hike.name}
                        description={`${hike.location} - ${hike.difficulty}`}
                        pinColor={
                            hike.difficulty === 'Easy'
                                ? theme.colors.difficultyEasy
                                : hike.difficulty === 'Moderate'
                                    ? theme.colors.difficultyModerate
                                    : theme.colors.difficultyHard
                        }
                        onCalloutPress={() => navigation.navigate('HikeDetail', { hikeId: hike.id! })}
                    />
                ))}
            </MapView>

            <View style={styles.infoBar}>
                <Text style={styles.infoText}>
                    📍 Showing {hikes.length} hike{hikes.length !== 1 ? 's' : ''} with GPS coordinates
                </Text>
                <Text style={styles.infoHint}>Tap a marker to view details</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    infoBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.md,
        ...theme.shadows.lg,
    },
    infoText: {
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.semibold,
        color: theme.colors.text,
        textAlign: 'center',
    },
    infoHint: {
        fontSize: theme.fontSize.sm,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: theme.spacing.xs,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl,
        backgroundColor: theme.colors.background,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: theme.spacing.md,
    },
    emptyText: {
        fontSize: theme.fontSize.lg,
        color: theme.colors.text,
        fontWeight: theme.fontWeight.semibold,
        textAlign: 'center',
        marginBottom: theme.spacing.md,
    },
    emptyHint: {
        fontSize: theme.fontSize.md,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
});

export default MapScreen;

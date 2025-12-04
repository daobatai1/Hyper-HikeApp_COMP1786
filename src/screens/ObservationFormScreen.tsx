/**
 * ObservationFormScreen - Add or Edit an observation
 * 
 * Features:
 * - Form with required field: observation text
 * - Optional fields: time (defaults to now), comment
 * - Validation for required fields
 * - Pre-populates fields when editing
 * 
 * For demo: Show adding observation with automatic timestamp, edit existing observation
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Observation } from '../types';
import {
    getObservationById,
    insertObservation,
    updateObservation,
} from '../db/database';
import { LoadingView } from '../components/LoadingView';
import { theme } from '../styles/theme';

type ObservationFormScreenNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    'ObservationForm'
>;
type ObservationFormScreenRouteProp = RouteProp<RootStackParamList, 'ObservationForm'>;

interface Props {
    navigation: ObservationFormScreenNavigationProp;
    route: ObservationFormScreenRouteProp;
}

const ObservationFormScreen: React.FC<Props> = ({ navigation, route }) => {
    const { hikeId, observationId } = route.params;
    const isEditMode = !!observationId;

    const [loading, setLoading] = useState(isEditMode);
    const [observation, setObservation] = useState('');
    const [time, setTime] = useState(new Date().toISOString());
    const [comment, setComment] = useState('');
    const [errors, setErrors] = useState<{ observation?: string }>({});

    // Load observation if editing
    useEffect(() => {
        if (isEditMode) {
            loadObservation();
        }
    }, [observationId]);

    const loadObservation = async () => {
        try {
            const data = await getObservationById(observationId!);
            if (data) {
                setObservation(data.observation);
                setTime(data.time);
                setComment(data.comment || '');
            }
        } catch (error) {
            console.error('Error loading observation:', error);
            Alert.alert('Error', 'Failed to load observation');
        } finally {
            setLoading(false);
        }
    };

    // Validate form
    const validate = (): boolean => {
        const newErrors: { observation?: string } = {};

        if (!observation.trim()) {
            newErrors.observation = 'Observation text is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle save
    const handleSave = async () => {
        if (!validate()) {
            Alert.alert('Validation Error', 'Please fill in the observation text');
            return;
        }

        const obsData: Omit<Observation, 'id'> = {
            hike_id: hikeId,
            observation: observation.trim(),
            time,
            comment: comment.trim() || undefined,
        };

        try {
            if (isEditMode) {
                await updateObservation(observationId!, {
                    observation: obsData.observation,
                    time: obsData.time,
                    comment: obsData.comment,
                });
                Alert.alert('Success', 'Observation updated');
            } else {
                await insertObservation(obsData);
                Alert.alert('Success', 'Observation added');
            }
            navigation.goBack();
        } catch (error) {
            console.error('Error saving observation:', error);
            Alert.alert('Error', 'Failed to save observation');
        }
    };

    // Format datetime for display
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

    // Use current time
    const useCurrentTime = () => {
        setTime(new Date().toISOString());
    };

    if (loading) {
        return <LoadingView message="Loading observation..." />;
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Observation text */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Observation *</Text>
                <TextInput
                    style={[styles.input, styles.textArea, errors.observation && styles.inputError]}
                    value={observation}
                    onChangeText={setObservation}
                    placeholder="What did you observe during this hike?"
                    multiline
                    numberOfLines={4}
                />
                {errors.observation && (
                    <Text style={styles.errorText}>{errors.observation}</Text>
                )}
            </View>

            {/* Time */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Time</Text>
                <View style={styles.timeContainer}>
                    <Text style={styles.timeDisplay}>🕒 {formatDateTime(time)}</Text>
                    <TouchableOpacity style={styles.timeButton} onPress={useCurrentTime}>
                        <Text style={styles.timeButtonText}>Use Current Time</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Comment */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Additional Comment (Optional)</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={comment}
                    onChangeText={setComment}
                    placeholder="Any additional notes or comments..."
                    multiline
                    numberOfLines={3}
                />
            </View>

            {/* Save button */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>
                    💾 {isEditMode ? 'Update Observation' : 'Save Observation'}
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        padding: theme.spacing.md,
    },
    fieldContainer: {
        marginBottom: theme.spacing.lg,
    },
    label: {
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.semibold,
        color: theme.colors.text,
        marginBottom: theme.spacing.xs,
    },
    input: {
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.sm,
        fontSize: theme.fontSize.md,
        color: theme.colors.text,
    },
    inputError: {
        borderColor: theme.colors.error,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    errorText: {
        color: theme.colors.error,
        fontSize: theme.fontSize.sm,
        marginTop: theme.spacing.xs,
    },
    timeContainer: {
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
    },
    timeDisplay: {
        fontSize: theme.fontSize.md,
        color: theme.colors.text,
        marginBottom: theme.spacing.sm,
    },
    timeButton: {
        backgroundColor: theme.colors.secondary,
        padding: theme.spacing.sm,
        borderRadius: theme.borderRadius.sm,
        alignItems: 'center',
    },
    timeButtonText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.sm,
        fontWeight: theme.fontWeight.semibold,
    },
    saveButton: {
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        marginTop: theme.spacing.lg,
        ...theme.shadows.md,
    },
    saveButtonText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.lg,
        fontWeight: theme.fontWeight.bold,
    },
});

export default ObservationFormScreen;

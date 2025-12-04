/**
 * HikeFormScreen - Add or Edit a hike
 * 
 * Features:
 * - Form with required fields: name, location, date, parking, length, difficulty
 * - Optional fields: description, extra1, extra2
 * - Field validation with inline error messages
 * - Date picker for date selection
 * - Picker for difficulty and parking
 * - Photo picker (extra feature g) - attach photos to hikes
 * - GPS location capture (extra feature g) - automatically fill lat/long
 * - Pre-populates fields when editing existing hike
 * 
 * For demo: Show validation by trying to save with empty fields. Show photo picker and GPS capture.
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
    Platform,
    Image,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { RootStackParamList, Hike } from '../types';
import { getHikeById, insertHike, updateHike } from '../db/database';
import { LoadingView } from '../components/LoadingView';
import { theme } from '../styles/theme';

type HikeFormScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'HikeForm'>;
type HikeFormScreenRouteProp = RouteProp<RootStackParamList, 'HikeForm'>;

interface Props {
    navigation: HikeFormScreenNavigationProp;
    route: HikeFormScreenRouteProp;
}

interface FormErrors {
    name?: string;
    location?: string;
    date?: string;
    parking?: string;
    length?: string;
    difficulty?: string;
}

const HikeFormScreen: React.FC<Props> = ({ navigation, route }) => {
    const { hikeId } = route.params || {};
    const isEditMode = !!hikeId;

    // Form state
    const [loading, setLoading] = useState(isEditMode);
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
    const [parking, setParking] = useState<string>('Yes');
    const [length, setLength] = useState('');
    const [difficulty, setDifficulty] = useState<'Easy' | 'Moderate' | 'Hard'>('Easy');
    const [description, setDescription] = useState('');
    const [extra1, setExtra1] = useState('');
    const [extra2, setExtra2] = useState('');
    const [photoUri, setPhotoUri] = useState<string | undefined>();
    const [latitude, setLatitude] = useState<number | undefined>();
    const [longitude, setLongitude] = useState<number | undefined>();

    const [errors, setErrors] = useState<FormErrors>({});

    // Load hike data if editing
    useEffect(() => {
        if (isEditMode) {
            loadHike();
        }
    }, [hikeId]);

    const loadHike = async () => {
        try {
            const hike = await getHikeById(hikeId!);
            if (hike) {
                setName(hike.name);
                setLocation(hike.location);
                setDate(hike.date);
                setParking(hike.parking);
                setLength(hike.length.toString());
                setDifficulty(hike.difficulty);
                setDescription(hike.description || '');
                setExtra1(hike.extra1 || '');
                setExtra2(hike.extra2 || '');
                setPhotoUri(hike.photoUri);
                setLatitude(hike.latitude);
                setLongitude(hike.longitude);
            }
        } catch (error) {
            console.error('Error loading hike:', error);
            Alert.alert('Error', 'Failed to load hike details');
        } finally {
            setLoading(false);
        }
    };

    // Validate form fields
    const validate = (): boolean => {
        const newErrors: FormErrors = {};

        if (!name.trim()) {
            newErrors.name = 'Hike name is required';
        }
        if (!location.trim()) {
            newErrors.location = 'Location is required';
        }
        if (!date.trim()) {
            newErrors.date = 'Date is required';
        }
        if (!parking) {
            newErrors.parking = 'Parking availability is required';
        }
        if (!length.trim()) {
            newErrors.length = 'Length is required';
        } else if (isNaN(parseFloat(length)) || parseFloat(length) <= 0) {
            newErrors.length = 'Length must be a positive number';
        }
        if (!difficulty) {
            newErrors.difficulty = 'Difficulty level is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle save
    const handleSave = async () => {
        if (!validate()) {
            Alert.alert('Validation Error', 'Please fill in all required fields correctly');
            return;
        }

        const hikeData: Omit<Hike, 'id'> = {
            name: name.trim(),
            location: location.trim(),
            date: date.trim(),
            parking,
            length: parseFloat(length),
            difficulty,
            description: description.trim() || undefined,
            extra1: extra1.trim() || undefined,
            extra2: extra2.trim() || undefined,
            photoUri,
            latitude,
            longitude,
        };

        try {
            if (isEditMode) {
                await updateHike(hikeId!, hikeData);
                Alert.alert('Success', 'Hike updated successfully');
            } else {
                await insertHike(hikeData);
                Alert.alert('Success', 'Hike created successfully');
            }
            navigation.goBack();
        } catch (error) {
            console.error('Error saving hike:', error);
            Alert.alert('Error', 'Failed to save hike');
        }
    };

    // Extra feature: Pick a photo
    const pickPhoto = async () => {
        try {
            // Request permissions
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Camera roll permission is required to attach photos');
                return;
            }

            // Launch image picker
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                setPhotoUri(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Error picking photo:', error);
            Alert.alert('Error', 'Failed to pick photo');
        }
    };

    // Extra feature: Get current GPS location
    const getCurrentLocation = async () => {
        try {
            // Request permissions
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Location permission is required to capture GPS coordinates');
                return;
            }

            // Get current position
            Alert.alert('Getting Location', 'Fetching your current GPS coordinates...');
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            setLatitude(location.coords.latitude);
            setLongitude(location.coords.longitude);
            Alert.alert(
                'Location Captured',
                `Lat: ${location.coords.latitude.toFixed(6)}\nLon: ${location.coords.longitude.toFixed(6)}`
            );
        } catch (error) {
            console.error('Error getting location:', error);
            Alert.alert('Error', 'Failed to get current location');
        }
    };

    if (loading) {
        return <LoadingView message="Loading hike..." />;
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.sectionTitle}>Required Information</Text>

            {/* Name */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Hike Name *</Text>
                <TextInput
                    style={[styles.input, errors.name && styles.inputError]}
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g., Mount Snowdon Trek"
                />
                {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            {/* Location */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Location *</Text>
                <TextInput
                    style={[styles.input, errors.location && styles.inputError]}
                    value={location}
                    onChangeText={setLocation}
                    placeholder="e.g., Snowdonia, Wales"
                />
                {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
            </View>

            {/* Date */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Date *</Text>
                <TextInput
                    style={[styles.input, errors.date && styles.inputError]}
                    value={date}
                    onChangeText={setDate}
                    placeholder="YYYY-MM-DD"
                />
                {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}
                <Text style={styles.hint}>Format: YYYY-MM-DD (e.g., 2024-12-02)</Text>
            </View>

            {/* Parking */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Parking Available *</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={parking}
                        onValueChange={(value) => setParking(value)}
                        style={styles.picker}
                    >
                        <Picker.Item label="Yes" value="Yes" />
                        <Picker.Item label="No" value="No" />
                    </Picker>
                </View>
                {errors.parking && <Text style={styles.errorText}>{errors.parking}</Text>}
            </View>

            {/* Length */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Length (km) *</Text>
                <TextInput
                    style={[styles.input, errors.length && styles.inputError]}
                    value={length}
                    onChangeText={setLength}
                    placeholder="e.g., 10.5"
                    keyboardType="decimal-pad"
                />
                {errors.length && <Text style={styles.errorText}>{errors.length}</Text>}
            </View>

            {/* Difficulty */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Difficulty *</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={difficulty}
                        onValueChange={(value) => setDifficulty(value as 'Easy' | 'Moderate' | 'Hard')}
                        style={styles.picker}
                    >
                        <Picker.Item label="Easy" value="Easy" />
                        <Picker.Item label="Moderate" value="Moderate" />
                        <Picker.Item label="Hard" value="Hard" />
                    </Picker>
                </View>
                {errors.difficulty && <Text style={styles.errorText}>{errors.difficulty}</Text>}
            </View>

            <Text style={styles.sectionTitle}>Optional Information</Text>

            {/* Description */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Additional details about the hike..."
                    multiline
                    numberOfLines={4}
                />
            </View>

            {/* Extra fields */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Equipment Needed</Text>
                <TextInput
                    style={styles.input}
                    value={extra1}
                    onChangeText={setExtra1}
                    placeholder="e.g., Hiking boots, water, map"
                />
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Weather Conditions</Text>
                <TextInput
                    style={styles.input}
                    value={extra2}
                    onChangeText={setExtra2}
                    placeholder="e.g., Sunny, windy"
                />
            </View>

            <Text style={styles.sectionTitle}>Extra Features</Text>

            {/* Photo attachment */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Photo</Text>
                <TouchableOpacity style={styles.featureButton} onPress={pickPhoto}>
                    <Text style={styles.featureButtonText}>📷 {photoUri ? 'Change Photo' : 'Add Photo'}</Text>
                </TouchableOpacity>
                {photoUri && (
                    <Image source={{ uri: photoUri }} style={styles.photoPreview} />
                )}
            </View>

            {/* GPS location */}
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>GPS Location</Text>
                <TouchableOpacity style={styles.featureButton} onPress={getCurrentLocation}>
                    <Text style={styles.featureButtonText}>🌍 Use Current Location</Text>
                </TouchableOpacity>
                {latitude && longitude && (
                    <View style={styles.locationInfo}>
                        <Text style={styles.locationText}>📍 Latitude: {latitude.toFixed(6)}</Text>
                        <Text style={styles.locationText}>📍 Longitude: {longitude.toFixed(6)}</Text>
                    </View>
                )}
            </View>

            {/* Save button */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>💾 {isEditMode ? 'Update Hike' : 'Save Hike'}</Text>
            </TouchableOpacity>

            <View style={styles.bottomSpacer} />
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
    sectionTitle: {
        fontSize: theme.fontSize.lg,
        fontWeight: theme.fontWeight.bold,
        color: theme.colors.text,
        marginTop: theme.spacing.md,
        marginBottom: theme.spacing.md,
    },
    fieldContainer: {
        marginBottom: theme.spacing.md,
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
    pickerContainer: {
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.md,
        overflow: 'hidden',
    },
    picker: {
        height: 50,
    },
    errorText: {
        color: theme.colors.error,
        fontSize: theme.fontSize.sm,
        marginTop: theme.spacing.xs,
    },
    hint: {
        color: theme.colors.textSecondary,
        fontSize: theme.fontSize.sm,
        marginTop: theme.spacing.xs,
    },
    featureButton: {
        backgroundColor: theme.colors.secondary,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
    },
    featureButtonText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.semibold,
    },
    photoPreview: {
        width: '100%',
        height: 200,
        borderRadius: theme.borderRadius.md,
        marginTop: theme.spacing.sm,
    },
    locationInfo: {
        marginTop: theme.spacing.sm,
        padding: theme.spacing.sm,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.md,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    locationText: {
        fontSize: theme.fontSize.sm,
        color: theme.colors.text,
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
    bottomSpacer: {
        height: theme.spacing.xl,
    },
});

export default HikeFormScreen;

/**
 * SearchScreen - Search and filter hikes
 * 
 * Features:
 * - Search by name (partial match, case-insensitive)
 * - Filter by location (partial match)
 * - Filter by difficulty (Easy/Moderate/Hard)
 * - Clear filters button
 * - Results list with tap to view details
 * 
 * For demo: Show searching by name, applying filters, clearing filters
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Hike } from '../types';
import { searchHikes } from '../db/database';
import { EmptyState } from '../components/EmptyState';
import { theme, getDifficultyColor } from '../styles/theme';

type SearchScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Search'>;

interface Props {
    navigation: SearchScreenNavigationProp;
}

const SearchScreen: React.FC<Props> = ({ navigation }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [locationFilter, setLocationFilter] = useState('');
    const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
    const [results, setResults] = useState<Hike[]>([]);
    const [hasSearched, setHasSearched] = useState(false);

    // Perform search
    const handleSearch = async () => {
        try {
            const data = await searchHikes(searchQuery, {
                location: locationFilter,
                difficulty: difficultyFilter !== 'All' ? difficultyFilter : undefined,
            });
            setResults(data);
            setHasSearched(true);
        } catch (error) {
            console.error('Error searching hikes:', error);
        }
    };

    // Clear all filters
    const handleClearFilters = () => {
        setSearchQuery('');
        setLocationFilter('');
        setDifficultyFilter('All');
        setResults([]);
        setHasSearched(false);
    };

    // Render hike result item
    const renderHikeItem = ({ item }: { item: Hike }) => (
        <TouchableOpacity
            style={styles.resultCard}
            onPress={() => navigation.navigate('HikeDetail', { hikeId: item.id! })}
        >
            <View style={styles.resultHeader}>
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
            <View style={styles.resultInfo}>
                <Text style={styles.infoText}>📍 {item.location}</Text>
                <Text style={styles.infoText}>📅 {item.date}</Text>
                <Text style={styles.infoText}>📏 {item.length} km</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Search filters */}
            <View style={styles.filterSection}>
                <Text style={styles.sectionTitle}>Search Filters</Text>

                {/* Name search */}
                <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Hike Name</Text>
                    <TextInput
                        style={styles.input}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Search by name..."
                    />
                </View>

                {/* Location filter */}
                <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Location</Text>
                    <TextInput
                        style={styles.input}
                        value={locationFilter}
                        onChangeText={setLocationFilter}
                        placeholder="Filter by location..."
                    />
                </View>

                {/* Difficulty filter */}
                <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Difficulty</Text>
                    <View style={styles.pickerContainer}>
                        <Picker
                            selectedValue={difficultyFilter}
                            onValueChange={(value) => setDifficultyFilter(value)}
                            style={styles.picker}
                        >
                            <Picker.Item label="All Difficulties" value="All" />
                            <Picker.Item label="Easy" value="Easy" />
                            <Picker.Item label="Moderate" value="Moderate" />
                            <Picker.Item label="Hard" value="Hard" />
                        </Picker>
                    </View>
                </View>

                {/* Action buttons */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                        <Text style={styles.buttonText}>🔍 Search</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.clearButton} onPress={handleClearFilters}>
                        <Text style={styles.buttonText}>🗑️ Clear</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Results */}
            <View style={styles.resultsSection}>
                <Text style={styles.sectionTitle}>
                    Results {hasSearched && `(${results.length})`}
                </Text>

                {hasSearched ? (
                    results.length === 0 ? (
                        <EmptyState message="No hikes found matching your criteria" icon="🔍" />
                    ) : (
                        <FlatList
                            data={results}
                            renderItem={renderHikeItem}
                            keyExtractor={(item) => item.id!.toString()}
                            contentContainerStyle={styles.listContent}
                        />
                    )
                ) : (
                    <EmptyState message="Enter search criteria and tap Search" icon="👆" />
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    filterSection: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.md,
        ...theme.shadows.sm,
    },
    resultsSection: {
        flex: 1,
        padding: theme.spacing.md,
    },
    sectionTitle: {
        fontSize: theme.fontSize.lg,
        fontWeight: theme.fontWeight.bold,
        color: theme.colors.text,
        marginBottom: theme.spacing.md,
    },
    fieldContainer: {
        marginBottom: theme.spacing.md,
    },
    label: {
        fontSize: theme.fontSize.sm,
        fontWeight: theme.fontWeight.semibold,
        color: theme.colors.text,
        marginBottom: theme.spacing.xs,
    },
    input: {
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.sm,
        fontSize: theme.fontSize.md,
        color: theme.colors.text,
    },
    pickerContainer: {
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.md,
        overflow: 'hidden',
    },
    picker: {
        height: 50,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: theme.spacing.sm,
        marginTop: theme.spacing.sm,
    },
    searchButton: {
        flex: 1,
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
    },
    clearButton: {
        flex: 1,
        backgroundColor: theme.colors.textSecondary,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
    },
    buttonText: {
        color: theme.colors.textLight,
        fontSize: theme.fontSize.md,
        fontWeight: theme.fontWeight.semibold,
    },
    listContent: {
        paddingBottom: theme.spacing.md,
    },
    resultCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.md,
        ...theme.shadows.md,
    },
    resultHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.sm,
    },
    hikeName: {
        flex: 1,
        fontSize: theme.fontSize.lg,
        fontWeight: theme.fontWeight.bold,
        color: theme.colors.text,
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
    resultInfo: {
        gap: theme.spacing.xs,
    },
    infoText: {
        fontSize: theme.fontSize.sm,
        color: theme.colors.textSecondary,
    },
});

export default SearchScreen;

/**
 * Navigation configuration for M-Hike app
 * Sets up the stack navigator with all screens
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { theme } from '../styles/theme';

// Import screens
import HikeListScreen from '../screens/HikeListScreen';
import HikeFormScreen from '../screens/HikeFormScreen';
import HikeDetailScreen from '../screens/HikeDetailScreen';
import ObservationListScreen from '../screens/ObservationListScreen';
import ObservationFormScreen from '../screens/ObservationFormScreen';
import SearchScreen from '../screens/SearchScreen';
import MapScreen from '../screens/MapScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="HikeList"
                screenOptions={{
                    headerStyle: {
                        backgroundColor: theme.colors.primary,
                    },
                    headerTintColor: theme.colors.textLight,
                    headerTitleStyle: {
                        fontWeight: theme.fontWeight.bold,
                    },
                }}
            >
                <Stack.Screen
                    name="HikeList"
                    component={HikeListScreen}
                    options={{ title: 'M-Hike' }}
                />
                <Stack.Screen
                    name="HikeForm"
                    component={HikeFormScreen}
                    options={({ route }) => ({
                        title: route.params?.hikeId ? 'Edit Hike' : 'Add Hike',
                    })}
                />
                <Stack.Screen
                    name="HikeDetail"
                    component={HikeDetailScreen}
                    options={{ title: 'Hike Details' }}
                />
                <Stack.Screen
                    name="ObservationList"
                    component={ObservationListScreen}
                    options={{ title: 'Observations' }}
                />
                <Stack.Screen
                    name="ObservationForm"
                    component={ObservationFormScreen}
                    options={({ route }) => ({
                        title: route.params?.observationId ? 'Edit Observation' : 'Add Observation',
                    })}
                />
                <Stack.Screen
                    name="Search"
                    component={SearchScreen}
                    options={{ title: 'Search Hikes' }}
                />
                <Stack.Screen
                    name="Map"
                    component={MapScreen}
                    options={{ title: 'Hike Map' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

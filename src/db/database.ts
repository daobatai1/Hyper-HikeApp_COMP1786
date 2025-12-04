/**
 * Database module for M-Hike app
 * Handles all SQLite operations for hikes and observations
 * 
 * Key functions:
 * - initDb(): Initialize database and create tables
 * - CRUD operations for hikes (insert, update, delete, query)
 * - CRUD operations for observations
 * - Search functionality with filters
 */

import * as SQLite from 'expo-sqlite';
import { Hike, Observation } from '../types';

// Open the database (creates it if it doesn't exist)
const db = SQLite.openDatabaseSync('mhike.db');

/**
 * Initialize the database and create tables if they don't exist
 * Call this once when the app starts
 */
export const initDb = async (): Promise<void> => {
    try {
        // Create hikes table
        await db.execAsync(`
      CREATE TABLE IF NOT EXISTS hikes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        location TEXT NOT NULL,
        date TEXT NOT NULL,
        parking TEXT NOT NULL,
        length REAL NOT NULL,
        difficulty TEXT NOT NULL,
        description TEXT,
        extra1 TEXT,
        extra2 TEXT,
        photoUri TEXT,
        latitude REAL,
        longitude REAL
      );
    `);

        // Create observations table
        await db.execAsync(`
      CREATE TABLE IF NOT EXISTS observations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hike_id INTEGER NOT NULL,
        observation TEXT NOT NULL,
        time TEXT NOT NULL,
        comment TEXT,
        FOREIGN KEY (hike_id) REFERENCES hikes(id) ON DELETE CASCADE
      );
    `);

        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Error initializing database:', error);
        throw error;
    }
};

// ==================== HIKE CRUD OPERATIONS ====================

/**
 * Get all hikes from the database
 * Returns an array of all hikes ordered by date (newest first)
 */
export const getAllHikes = async (): Promise<Hike[]> => {
    try {
        const result = await db.getAllAsync<Hike>('SELECT * FROM hikes ORDER BY date DESC');
        return result;
    } catch (error) {
        console.error('Error getting all hikes:', error);
        throw error;
    }
};

/**
 * Get a single hike by ID
 */
export const getHikeById = async (id: number): Promise<Hike | null> => {
    try {
        const result = await db.getFirstAsync<Hike>('SELECT * FROM hikes WHERE id = ?', [id]);
        return result || null;
    } catch (error) {
        console.error('Error getting hike by ID:', error);
        throw error;
    }
};

/**
 * Insert a new hike into the database
 * Returns the ID of the newly created hike
 */
export const insertHike = async (hike: Omit<Hike, 'id'>): Promise<number> => {
    try {
        const result = await db.runAsync(
            `INSERT INTO hikes (name, location, date, parking, length, difficulty, description, extra1, extra2, photoUri, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                hike.name,
                hike.location,
                hike.date,
                hike.parking,
                hike.length,
                hike.difficulty,
                hike.description || null,
                hike.extra1 || null,
                hike.extra2 || null,
                hike.photoUri || null,
                hike.latitude || null,
                hike.longitude || null,
            ]
        );
        return result.lastInsertRowId;
    } catch (error) {
        console.error('Error inserting hike:', error);
        throw error;
    }
};

/**
 * Update an existing hike
 */
export const updateHike = async (id: number, hike: Omit<Hike, 'id'>): Promise<void> => {
    try {
        await db.runAsync(
            `UPDATE hikes 
       SET name = ?, location = ?, date = ?, parking = ?, length = ?, difficulty = ?, 
           description = ?, extra1 = ?, extra2 = ?, photoUri = ?, latitude = ?, longitude = ?
       WHERE id = ?`,
            [
                hike.name,
                hike.location,
                hike.date,
                hike.parking,
                hike.length,
                hike.difficulty,
                hike.description || null,
                hike.extra1 || null,
                hike.extra2 || null,
                hike.photoUri || null,
                hike.latitude || null,
                hike.longitude || null,
                id,
            ]
        );
    } catch (error) {
        console.error('Error updating hike:', error);
        throw error;
    }
};

/**
 * Delete a single hike by ID
 * Also deletes all associated observations (CASCADE)
 */
export const deleteHike = async (id: number): Promise<void> => {
    try {
        // First delete associated observations
        await db.runAsync('DELETE FROM observations WHERE hike_id = ?', [id]);
        // Then delete the hike
        await db.runAsync('DELETE FROM hikes WHERE id = ?', [id]);
    } catch (error) {
        console.error('Error deleting hike:', error);
        throw error;
    }
};

/**
 * Delete all hikes and observations (reset database)
 * Useful for testing and demos
 */
export const deleteAllHikes = async (): Promise<void> => {
    try {
        await db.runAsync('DELETE FROM observations');
        await db.runAsync('DELETE FROM hikes');
    } catch (error) {
        console.error('Error deleting all hikes:', error);
        throw error;
    }
};

/**
 * Search hikes by name and optional filters
 * @param query - Search query for name (case-insensitive, partial match)
 * @param filters - Optional filters for location, difficulty
 */
export const searchHikes = async (
    query: string,
    filters?: {
        location?: string;
        difficulty?: string;
        dateFrom?: string;
        dateTo?: string;
    }
): Promise<Hike[]> => {
    try {
        let sql = 'SELECT * FROM hikes WHERE 1=1';
        const params: any[] = [];

        // Name search (case-insensitive, partial match)
        if (query && query.trim()) {
            sql += ' AND LOWER(name) LIKE LOWER(?)';
            params.push(`%${query.trim()}%`);
        }

        // Location filter
        if (filters?.location && filters.location.trim()) {
            sql += ' AND LOWER(location) LIKE LOWER(?)';
            params.push(`%${filters.location.trim()}%`);
        }

        // Difficulty filter
        if (filters?.difficulty && filters.difficulty !== 'All') {
            sql += ' AND difficulty = ?';
            params.push(filters.difficulty);
        }

        // Date range filter
        if (filters?.dateFrom) {
            sql += ' AND date >= ?';
            params.push(filters.dateFrom);
        }
        if (filters?.dateTo) {
            sql += ' AND date <= ?';
            params.push(filters.dateTo);
        }

        sql += ' ORDER BY date DESC';

        const result = await db.getAllAsync<Hike>(sql, params);
        return result;
    } catch (error) {
        console.error('Error searching hikes:', error);
        throw error;
    }
};

// ==================== OBSERVATION CRUD OPERATIONS ====================

/**
 * Get all observations for a specific hike
 * Returns observations ordered by time (newest first)
 */
export const getObservationsForHike = async (hikeId: number): Promise<Observation[]> => {
    try {
        const result = await db.getAllAsync<Observation>(
            'SELECT * FROM observations WHERE hike_id = ? ORDER BY time DESC',
            [hikeId]
        );
        return result;
    } catch (error) {
        console.error('Error getting observations:', error);
        throw error;
    }
};

/**
 * Get a single observation by ID
 */
export const getObservationById = async (id: number): Promise<Observation | null> => {
    try {
        const result = await db.getFirstAsync<Observation>(
            'SELECT * FROM observations WHERE id = ?',
            [id]
        );
        return result || null;
    } catch (error) {
        console.error('Error getting observation by ID:', error);
        throw error;
    }
};

/**
 * Insert a new observation
 * Returns the ID of the newly created observation
 */
export const insertObservation = async (
    observation: Omit<Observation, 'id'>
): Promise<number> => {
    try {
        const result = await db.runAsync(
            `INSERT INTO observations (hike_id, observation, time, comment)
       VALUES (?, ?, ?, ?)`,
            [
                observation.hike_id,
                observation.observation,
                observation.time,
                observation.comment || null,
            ]
        );
        return result.lastInsertRowId;
    } catch (error) {
        console.error('Error inserting observation:', error);
        throw error;
    }
};

/**
 * Update an existing observation
 */
export const updateObservation = async (
    id: number,
    observation: Omit<Observation, 'id' | 'hike_id'>
): Promise<void> => {
    try {
        await db.runAsync(
            `UPDATE observations 
       SET observation = ?, time = ?, comment = ?
       WHERE id = ?`,
            [observation.observation, observation.time, observation.comment || null, id]
        );
    } catch (error) {
        console.error('Error updating observation:', error);
        throw error;
    }
};

/**
 * Delete a single observation
 */
export const deleteObservation = async (id: number): Promise<void> => {
    try {
        await db.runAsync('DELETE FROM observations WHERE id = ?', [id]);
    } catch (error) {
        console.error('Error deleting observation:', error);
        throw error;
    }
};

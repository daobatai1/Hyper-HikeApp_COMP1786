# M-Hike: Hiker Management Application
## Mobile Application Development Coursework

### 1. Project Overview
M-Hike is a cross-platform mobile application developed using React Native and Expo. The application is designed to help hikers manage their hiking adventures, allowing them to record hike details, observations, and utilize location-based features.

The project fulfills all the requirements of the coursework, including:
- **Feature e**: Cross-platform hike management (CRUD operations) with form validation.
- **Feature f**: Local data persistence using SQLite database.
- **Feature g**: Advanced features including photo attachments, GPS location tracking, and interactive map visualization.

### 2. Features & Functionality

#### 2.1 Hike Management (Feature e)
- **Create Hike**: Users can add new hikes with comprehensive details:
  - *Required*: Name, Location, Date, Parking availability, Length, Difficulty level.
  - *Optional*: Description, Equipment needed, Weather conditions.
- **Form Validation**: Robust validation ensures data integrity (e.g., numeric length, required fields).
- **Edit/Delete**: Full capability to update existing hike details or remove them permanently.
- **List View**: Organized list of all hikes with visual difficulty indicators.

#### 2.2 Data Persistence (Feature f)
- **SQLite Database**: The app uses `expo-sqlite` for reliable, offline-first data storage.
- **Relational Data**: Implements a relational schema connecting Hikes and Observations (One-to-Many relationship).
- **Data Integrity**: Uses foreign keys and cascading deletes to maintain database consistency.

#### 2.3 Advanced Features (Feature g)
- **📸 Photo Attachments**: 
  - Integrated `expo-image-picker` to allow users to attach photos to hikes from their gallery.
  - Photos are stored via URI references in the database.
- **🌍 GPS Location**: 
  - Integrated `expo-location` to capture the user's current coordinates (Latitude/Longitude).
  - Automatically populates location data in the hike form.
- **🗺️ Interactive Map**: 
  - Integrated `react-native-maps` to visualize all hikes on a map interface.
  - Custom markers color-coded by difficulty level.
  - Callouts displaying hike details.
- **🔍 Advanced Search**: 
  - Search hikes by name (partial match).
  - Filter results by location and difficulty level.

### 3. Technical Architecture

#### 3.1 Technology Stack
- **Framework**: React Native (Expo SDK 51)
- **Language**: TypeScript (for type safety and code quality)
- **Navigation**: React Navigation (Native Stack)
- **Database**: SQLite (expo-sqlite)
- **UI Components**: Custom styled components using React Native primitives
- **Maps**: react-native-maps

#### 3.2 Project Structure
```
m-hike-rn/
├── src/
│   ├── db/             # Database configuration and CRUD functions
│   ├── navigation/     # Navigation stack setup
│   ├── screens/        # Application screens (Views)
│   ├── components/     # Reusable UI components
│   ├── types/          # TypeScript interfaces
│   └── styles/         # Global theme and styling
├── App.tsx             # Application entry point
└── app.json            # Expo configuration
```

### 4. Database Schema

**Table: Hikes**
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto-incrementing ID |
| name | TEXT | Name of the hike |
| location | TEXT | Location name |
| date | TEXT | Date of hike (ISO format) |
| parking | TEXT | Parking availability (Yes/No) |
| length | REAL | Length in km/miles |
| difficulty | TEXT | Difficulty (Easy/Moderate/Hard) |
| description | TEXT | Optional description |
| photoUri | TEXT | URI for attached photo |
| latitude | REAL | GPS Latitude |
| longitude | REAL | GPS Longitude |

**Table: Observations**
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto-incrementing ID |
| hike_id | INTEGER FK | References Hikes(id) |
| observation | TEXT | Observation details |
| time | TEXT | Time of observation |
| comment | TEXT | Additional comments |

### 5. Installation & Setup

1. **Prerequisites**: Node.js and npm/yarn installed.
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Run Application**:
   ```bash
   npx expo start
   ```
4. **Test on Device**: Scan the QR code using the Expo Go app (Android/iOS).

### 6. Testing Strategy
- **Unit Testing**: Verified database functions (CRUD) individually.
- **Integration Testing**: Tested navigation flows and data passing between screens.
- **Device Testing**: Tested on Android Emulator and physical Android device to ensure native feature compatibility (Camera, GPS, Maps).

### 7. Future Improvements
- Cloud synchronization for data backup.
- Social sharing features for hikes.
- Elevation profiles and route tracking.

---
*Generated for M-Hike Coursework Submission*

# Quick Start Guide for M-Hike React Native

## Installation and Running

### Step 1: Install Dependencies
```bash
cd c:\ReactNative-Hike\m-hike-rn
npm install
```

### Step 2: Start Development Server
```bash
npm start
```

### Step 3: Run on Android
Choose one option:
- **Option A**: Scan QR code with Expo Go app on your Android device
- **Option B**: Press 'a' in the terminal to launch Android emulator
- **Option C**: Run `npm run android`

## Expected Installation Output

When you run `npm install`, you should see packages being installed including:
- react-native
- expo
- @react-navigation packages
- expo-sqlite
- expo-image-picker
- expo-location
- react-native-maps

Total installation time: 2-5 minutes depending on internet speed.

## Troubleshooting Common Issues

### Issue: "Module not found" errors
**Solution**: Make sure you're in the correct directory and run `npm install` again

### Issue: Metro bundler fails to start
**Solution**: Clear cache with `npx expo start -c`

### Issue: Android emulator not found
**Solution**: 
1. Install Android Studio
2. Set up an emulator via AVD Manager
3. Launch the emulator before running `npm start`

### Issue: Database errors on first launch
**Solution**: The database is created automatically. If issues persist, clear app data:
- Settings > Apps > Expo Go > Storage > Clear Data

### Issue: Photo picker not working
**Solution**: Grant camera and photo library permissions when prompted

### Issue: GPS not working
**Solution**: 
1. Grant location permissions when prompted
2. Ensure location services are enabled on your device
3. If using emulator, send mock GPS coordinates via Android Studio

### Issue: Map not displaying
**Solution**: Ensure you have an active internet connection for map tiles

## File Verification

Ensure these key files exist:
- ✅ App.tsx
- ✅ package.json
- ✅ src/db/database.ts
- ✅ src/navigation/RootNavigator.tsx
- ✅ All 7 screen files in src/screens/

## Testing the App

### 1. First Launch
- App shows "M-Hike Initializing..." briefly
- Database is created automatically
- Home screen shows empty state

### 2. Create First Hike
- Tap "➕ Add Hike"
- Fill in required fields
- Try saving with empty fields (should show errors)
- Fill all required fields and save
- Return to list - hike should appear

### 3. Test Extra Features
- Create another hike
- Tap "📷 Add Photo" - test photo picker
- Tap "🌍 Use Current Location" - test GPS
- Save and verify photo/GPS data is stored

### 4. Test Observations
- View hike details
- Tap "👁️ View Observations"
- Add observation with auto-timestamp
- Edit and delete observations

### 5. Test Search
- From home screen, tap "🔍 Search"
- Search by name
- Apply filters
- Verify results

### 6. Test Map
- From home screen, tap "🗺️ Map"
- Verify hikes with GPS show as markers
- Tap marker callout

## Ready for Demo?

Before recording your coursework video, verify:
- [ ] App launches without errors
- [ ] Can create hike with all fields
- [ ] Can edit existing hike
- [ ] Can delete hike
- [ ] Photo picker works
- [ ] GPS capture works
- [ ] Observations can be added/edited/deleted
- [ ] Search returns correct results
- [ ] Map displays markers correctly
- [ ] Validation shows error messages
- [ ] All navigation flows work

## Contact Information

If you encounter issues:
1. Check the README.md for detailed documentation
2. Review the walkthrough.md for implementation details
3. Verify all dependencies are installed
4. Check that you're using compatible Node.js version (14+)

## Next Steps

1. Test all features using the checklist above
2. Prepare demo script from walkthrough.md
3. Record your coursework video (10-15 minutes)
4. Be ready to explain code during Q&A

Good luck with your coursework! 🥾

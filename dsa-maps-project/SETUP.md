# Setup Guide

## Quick Start

### 1. Backend Setup (Already Running ✅)
Your backend is already running on port 5000!

### 2. Frontend Setup (Next Steps)

Open a **new terminal** and run:

```bash
cd "c:\Users\sanke\OneDrive\Desktop\mini maps\dsa-maps-project\frontend"
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

## Testing the Application

### Option 1: Test Backend APIs First

1. Open `backend/tests/api.rest` in VS Code
2. Install "REST Client" extension if you haven't
3. Test each endpoint:
   - Health check
   - Load map
   - Calculate route
   - etc.

### Option 2: Use the Frontend

1. Open browser to `http://localhost:5173`
2. Enter location (e.g., "Manhattan, New York")
3. Click "Load Map"
4. Click on map to select start/end points
5. Choose algorithm and calculate route

## Firebase Setup (Required)

You need to configure Firebase:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore and Realtime Database
4. Download service account credentials JSON
5. Update `backend/.env`:
   ```
   FIREBASE_CREDENTIALS_PATH=path/to/your-credentials.json
   FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
   ```

## Troubleshooting

### Backend Issues
- Check logs in `backend/logs/`
- Ensure all dependencies installed: `pip install -r requirements.txt`
- Verify Firebase credentials

### Frontend Issues
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check console for errors

### Map Not Loading
- Verify OSM location name is correct
- Try smaller radius (e.g., 2000 meters)
- Check internet connection (OSM data is downloaded)

## Development Tips

### Hot Reload
- Backend: Flask auto-reloads on file changes
- Frontend: Vite hot-reloads automatically

### Debugging
- Backend: Check terminal output and log files
- Frontend: Use browser DevTools (F12)
- Network: Monitor API calls in Network tab

### Performance
- Start with small map radius (2000-3000m)
- Limit graph edge rendering (already limited to 500 edges)
- Use production build for better performance: `npm run build`

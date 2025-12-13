# DSA Maps - Real-Time Algorithm Learning Platform

A full-stack web application that visualizes Data Structures and Algorithms in real-time using interactive maps. Learn pathfinding, spatial indexing, and sorting algorithms by seeing them work on actual map data.

## 🎯 Features

### Implemented DSA Algorithms
- **Pathfinding**: Dijkstra's Algorithm & A* (A-Star)
- **Graph**: Adjacency List representation
- **Spatial Indexing**: QuadTree for POI searches
- **Sorting**: Merge Sort & Quick Sort

### Real-Time Capabilities
- Interactive map with OpenStreetMap data
- Click-to-select route endpoints
- Step-by-step algorithm visualization
- Traffic simulation
- WebSocket updates

## 🏗️ Tech Stack

### Backend
- **Framework**: Python Flask + Uvicorn (ASGI)
- **Map Data**: OpenStreetMap via OSMnx
- **Database**: Firebase (Firestore + Realtime Database)
- **Real-time**: Flask-SocketIO
- **Logging**: Custom logger with file/console output

### Frontend
- **Framework**: React 18 + TypeScript
- **UI Library**: Material-UI (MUI)
- **Map**: React Leaflet
- **State**: Zustand
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **WebSocket**: Socket.IO Client

## 📁 Project Structure

```
dsa-maps-project/
├── backend/
│   ├── app/
│   │   ├── algorithms/      # Pure DSA implementations
│   │   │   ├── graph.py
│   │   │   ├── pathfinding.py
│   │   │   ├── spatial.py
│   │   │   └── sorting.py
│   │   ├── api/            # REST & WebSocket endpoints
│   │   ├── core/           # Config & logging
│   │   └── services/       # OSM & Firebase services
│   ├── tests/
│   │   └── api.rest        # API test file
│   ├── requirements.txt
│   └── main.py
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── map/        # MapView
    │   │   └── panels/     # Control & Steps panels
    │   ├── services/       # API & WebSocket
    │   ├── store/          # Zustand state
    │   ├── types/          # TypeScript definitions
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    └── vite.config.ts
```

## 🚀 Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+
- Firebase account (for database)

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   # source venv/bin/activate  # Linux/Mac
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment**
   - Copy `.env.example` to `.env`
   - Add your Firebase credentials path
   - Set Firebase database URL

5. **Run the server**
   ```bash
   python main.py
   ```
   Server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```
   Frontend will start on `http://localhost:5173`

## 🧪 Testing the API

Use the REST client in VS Code with the file `backend/tests/api.rest`:

1. Install "REST Client" extension in VS Code
2. Open `backend/tests/api.rest`
3. Click "Send Request" above any endpoint

## 📖 Usage Guide

1. **Load Map**: Enter a location (e.g., "Times Square, New York") and radius, then click "Load Map"
2. **Select Route**: Click on the map to select start point, then click again for end point
3. **Calculate Route**: Choose algorithm (Dijkstra or A*) and click "Calculate Route"
4. **View Steps**: See algorithm execution steps in the right panel
5. **Simulate Traffic**: Click "Simulate Traffic" to add congestion and recalculate routes

## 🎓 Learning Objectives

This application demonstrates:
- **Graph Theory**: Map as a graph with nodes (intersections) and edges (roads)
- **Shortest Path**: Dijkstra vs A* comparison
- **Spatial Indexing**: QuadTree for efficient location queries
- **Sorting Algorithms**: Merge sort and quick sort for POI ranking
- **Real-time Systems**: WebSocket communication
- **Full-stack Development**: React + Flask integration

## 🔧 Configuration

### Backend (.env)
```env
FLASK_ENV=development
SECRET_KEY=your-secret-key
FIREBASE_CREDENTIALS_PATH=path/to/credentials.json
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
OSM_LOCATION=Times Square, New York
OSM_RADIUS=3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=http://localhost:5000
```

## 📝 API Endpoints

- `GET /api/health` - Health check
- `POST /api/map/load` - Load OSM map data
- `GET /api/map/graph` - Get graph for visualization
- `POST /api/route/calculate` - Calculate shortest path
- `POST /api/poi/search` - Search POIs by location
- `POST /api/poi/sort` - Sort POIs by criteria
- `POST /api/traffic/simulate` - Simulate traffic

## 🛠️ Development

### Build Frontend
```bash
cd frontend
npm run build
```

### Lint Frontend
```bash
npm run lint
```

## 📚 Resources

- [OpenStreetMap](https://www.openstreetmap.org/)
- [OSMnx Documentation](https://osmnx.readthedocs.io/)
- [React Leaflet](https://react-leaflet.js.org/)
- [Material-UI](https://mui.com/)

## 🤝 Contributing

This is an educational project. Feel free to fork and experiment!

## 📄 License

MIT License - Feel free to use for learning purposes.

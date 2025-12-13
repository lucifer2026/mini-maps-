# System Architecture & Design: DSA Maps

## 1. Project Overview
**Goal:** Build a "Real-time DSA Learning Map" where core mapping functionalities (Routing, Searching, Traffic) are implemented from scratch on the backend to demonstrate Data Structures and Algorithms.

## 2. Technology Stack Strategy

### Frontend
- **Framework:** React + TypeScript (Strict typing for robust patterns).
- **UI Library:** **Material UI (MUI)**.
    - *Decision:* Selected for its polished, modern aesthetic and comprehensive component suite suitable for consumer-facing applications.
- **State Management:** Zustand or React Context (for Map State).
- **Map Rendering:** **Leaflet** (via `react-leaflet`).
    - *Why?* It is lightweight and allows us to draw raw geometric primitives (lines/nodes) easily, which is crucial for visualizing the "Graph" and "Pathfinding" steps.

### Backend
- **Core:** Python Flask + Uvicorn (ASGI).
- **Why Flask?** Simple, flexible, with `async` route support.
- **Database:** Firebase (Firestore for NoSQL data, Realtime Database for live "traffic" updates).
- **Graph Data Source:** **OpenStreetMap (OSM) via `osmnx`**.
    - *Implementation:* We will download and process raw OSM graph data (Nodes/Edges) to run our own custom Dijkstra/A* algorithms.

### Environment Management
- `.env` files for all secrets (Firebase Credentials, Map API keys, Secret Keys).

## 3. Algorithm & Feature Mapping
Here is how we map real functionality to DSA lessons:

| Feature | Real-world Use Case | DSA Concept | Implementation |
| :--- | :--- | :--- | :--- |
| **Map Representation** | Storing the city map | **Graph (Adjacency List)** | Store Nodes (Lat/Lon) and Edges (Roads + Weights like distance/traffic). |
| **Routing** | Shortest path from A to B | **Dijkstra / A* Algorithm** | Backend calculates path weights based on distance + traffic factor. |
| **POI Searching** | "Find gas stations near me" | **K-D Tree / Quadtree** | Spatial Indexing for fast nearest-neighbor or range queries (O(log n)). |
| **Traffic Updates** | Updating edge weights | **Heaps / Priority Queues** | dynamic updates or simulating flow. |
| **POI Sorting** | "Sort hotels by rating/price" | **Sorting (Merge/Quick Sort)** | Server-side sorting implementation. |
| **Autocomplete** | Search bar typing | **Trie (Prefix Tree)** | Efficient string search for location names. |

## 4. Efficiency & Optimization Strategy
### Frontend
- **Virtualization:** Use `react-window` for rendering lists of thousands of logs or POIs.
- **Memoization:** Heavy use of `useMemo` for map overlays to prevent re-rendering the whole graph on traffic updates.
- **WebSockets:** Use `Flask-SocketIO` to push "traffic updates" or "algorithm step-by-step visualization" events to the client.

### Backend
- **Graph Caching:** Loading the OSM graph into memory (NetworkX or custom adjacency dict) on startup to avoid traversing the DB for every route request.
- **Geo-Hashing:** optimizing Firebase queries by using Geohashes to query only relevant map sectors.

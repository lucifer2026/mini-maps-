# Implementation Roadmap & File Structure

## 1. Project File Structure
This structure promotes separation of concerns and explicitly isolates "Algorithm" logic from "Controller" logic.

```text
/dsa-maps-project
├── /backend                    # Python Flask Server
│   ├── /app
│   │   ├── /algorithms         # THE CORE: Pure DSA Implementations
│   │   │   ├── __init__.py
│   │   │   ├── graph.py        # Graph Class (Adjacency Lists)
│   │   │   ├── pathfinding.py  # Dijkstra, A*, BFS, DFS
│   │   │   ├── spatial.py      # Quadtree / K-D Tree for POIs
│   │   │   └── sorting.py      # Custom Merge/Quick Sort for lists
│   │   ├── /api                # Routes / Controllers
│   │   │   ├── routes.py       # API Endpoints
│   │   │   └── sockets.py      # WebSocket events
│   │   ├── /core               # Config & Utils
│   │   │   ├── config.py       # Env loader
│   │   │   ├── logger.py       # Custom Logger implementation
│   │   └── /services           # Business Logic
│   │       ├── map_service.py  # Handles OSM data loading
│   │       └── firebase_service.py
│   └── main.py                 # App Factory & Uvicorn Entry
│
├── /frontend                   # React TypeScript
│   ├── /src
│   │   ├── /assets
│   │   ├── /components         # UI Building Blocks
│   │   │   ├── /common         # Generic Inputs/Buttons (MUI Wrappers)
│   │   │   ├── /map            # MapView, GraphOverlay, PathRenderer
│   │   │   └── /panels         # ControlPanel, AlgorithmLogs
│   │   ├── /hooks              # Custom Hooks (usePathfinding, useTraffic)
│   │   ├── /services           # Axios / WebSocket Instances
│   │   ├── /store              # State Management (Zustand)
│   │   ├── /types              # Shared TypeScript Interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env                    # Frontend Config
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md
```

## 2. Implementation Roadmap

### Phase 1: Setup & Data Ingestion (Backend)
1.  **Init Flask:** Setup Application Factory pattern with Uvicorn.
2.  **Map Data:** Use `osmnx` library to download a small city grid (e.g., a 5km radius of a real city) and convert it to a **NetworkX** graph or a standard Python Dictionary graph.
3.  **Persist:** Store this graph structure in Memory (RAM) for speed, with backups in Firebase.

### Phase 2: The Algorithms (Backend)
1.  **Pathfinding:** Implement `def dijkstra(start_node, end_node):` returning a list of Lat/Lon coordinates.
2.  **API:** Expose POST `/api/route` accepting `{start, end, algorithm: "dijkstra"|"astar"}`.
3.  **Logs:** Decorate these functions to emit "steps" (e.g., "Visiting Node X", "Relaxing Edge Y") to the logs for the frontend to display.

### Phase 3: Frontend Visualization
1.  **Map:** Initialize `react-leaflet`. Render the raw "Edges" (Roads) as grey lines.
2.  **Interaction:** Allow users to Click Start and Click End on the map.
3.  **Overlay:** When backend returns the path, animate a polyline drawing the route.
4.  **Real-time Logs:** Display the "Algorithm steps" received from the backend side-by-side with the map.

### Phase 4: Advanced Features (Traffic & Search)
1.  **Traffic Simulation:** A background thread in Python that randomly increases "weight" on certain edges.
2.  **Re-routing:** Frontend polls or receives WebSocket event "Traffic jam at Edge X", triggering a re-calculation.
3.  **Spatial Search:** Implement a QuadTree in Python. User types "Hotel"; Backend searches QuadTree; Return points.

## 3. Optimization Checklist
-   [ ] **Type Safety:** Shared interfaces for Node/Edge types between Backend (Pydantic) and Frontend (TS Interfaces).
-   [ ] **Graph Pruning:** Don't load the entire world. Start with a bounded box (min_lat, min_lon, max_lat, max_lon).
-   [ ] **Binary Formats:** If the graph gets large, use Protocol Buffers or MsgPack instead of JSON for network transfer.

## 4. Recommendations
-   **Why separate "Algorithms" folder?** This is your learning core. Keep it pure. No Flask code inside `algorithms/`. Just pure Python functions. This makes them testable and isolated.
-   **Visualizing the "Internals":** Don't just show the result. For learning, have a "Step-by-Step" mode where the backend returns the *search frontier* frames, so you can visualize the algorithm spreading out on the map.

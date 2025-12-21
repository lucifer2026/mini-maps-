/**
 * Global state management using Zustand
 */
import { create } from 'zustand';
import type { GraphData, Coordinate, POI, AlgorithmStep, RouteResult, Landmark } from '@/types';

interface MapState {
    // Map data
    graphData: GraphData | null;
    mapLoaded: boolean;
    mapBounds: {
        min_lat: number;
        max_lat: number;
        min_lon: number;
        max_lon: number;
    } | null;

    // Routing
    startPoint: Coordinate | null;
    endPoint: Coordinate | null;
    startLandmark: Landmark | null;
    endLandmark: Landmark | null;
    currentPath: Coordinate[] | null;
    currentAlgorithm: 'dijkstra' | 'astar' | null;
    routeDistance: number | null;
    algorithmSteps: AlgorithmStep[];

    // Multi-route support
    routes: RouteResult[];
    fastestRoute: string | null;
    selectedRoute: string | null;

    // Algorithm Performance
    algorithmMetrics: {
        dijkstra: { execution_time_ms: number | null; nodes_visited: number | null };
        astar: { execution_time_ms: number | null; nodes_visited: number | null };
        fastest: string | null;
        slowest: string | null;
        speedup: number | null;
    } | null;

    // POIs
    pois: POI[];
    selectedPOI: POI | null;
    selectedPOICategories: string[];
    poisNearRoute: POI[];

    // UI State
    loading: boolean;
    error: string | null;
    showAlgorithmSteps: boolean;

    // Actions
    setGraphData: (data: GraphData) => void;
    setMapLoaded: (loaded: boolean) => void;
    setMapBounds: (bounds: any) => void;
    setStartPoint: (point: Coordinate | null) => void;
    setEndPoint: (point: Coordinate | null) => void;
    setStartLandmark: (landmark: Landmark | null) => void;
    setEndLandmark: (landmark: Landmark | null) => void;
    setCurrentPath: (path: Coordinate[] | null) => void;
    setCurrentAlgorithm: (algorithm: 'dijkstra' | 'astar' | null) => void;
    setRouteDistance: (distance: number | null) => void;
    setAlgorithmSteps: (steps: AlgorithmStep[]) => void;
    addAlgorithmStep: (step: AlgorithmStep) => void;
    clearAlgorithmSteps: () => void;
    setRoutes: (routes: RouteResult[]) => void;
    setFastestRoute: (route: string | null) => void;
    setSelectedRoute: (route: string | null) => void;
    setAlgorithmMetrics: (metrics: any) => void;
    setPOIs: (pois: POI[]) => void;
    setSelectedPOI: (poi: POI | null) => void;
    setSelectedPOICategories: (categories: string[]) => void;
    togglePOICategory: (category: string) => void;
    setPoisNearRoute: (pois: POI[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setShowAlgorithmSteps: (show: boolean) => void;
    reset: () => void;
}

export const useMapStore = create<MapState>((set) => ({
    // Initial state
    graphData: null,
    mapLoaded: false,
    mapBounds: null,
    startPoint: null,
    endPoint: null,
    startLandmark: null,
    endLandmark: null,
    currentPath: null,
    currentAlgorithm: null,
    routeDistance: null,
    algorithmSteps: [],
    routes: [],
    fastestRoute: null,
    selectedRoute: null,
    algorithmMetrics: null,
    pois: [],
    selectedPOI: null,
    selectedPOICategories: ['hospital', 'restaurant', 'gas_station', 'atm', 'park'],
    poisNearRoute: [],
    loading: false,
    error: null,
    showAlgorithmSteps: false,

    // Actions
    setGraphData: (data) => set({ graphData: data }),
    setMapLoaded: (loaded) => set({ mapLoaded: loaded }),
    setMapBounds: (bounds) => set({ mapBounds: bounds }),
    setStartPoint: (point) => set({ startPoint: point }),
    setEndPoint: (point) => set({ endPoint: point }),
    setStartLandmark: (landmark) => set({ startLandmark: landmark, startPoint: landmark ? { lat: landmark.lat, lon: landmark.lon } : null }),
    setEndLandmark: (landmark) => set({ endLandmark: landmark, endPoint: landmark ? { lat: landmark.lat, lon: landmark.lon } : null }),
    setCurrentPath: (path) => set({ currentPath: path }),
    setCurrentAlgorithm: (algorithm) => set({ currentAlgorithm: algorithm }),
    setRouteDistance: (distance) => set({ routeDistance: distance }),
    setAlgorithmSteps: (steps) => set({ algorithmSteps: steps }),
    addAlgorithmStep: (step) =>
        set((state) => ({ algorithmSteps: [...state.algorithmSteps, step] })),
    clearAlgorithmSteps: () => set({ algorithmSteps: [] }),
    setRoutes: (routes) => set({ routes }),
    setFastestRoute: (route) => set({ fastestRoute: route }),
    setSelectedRoute: (route) => set({ selectedRoute: route }),
    setAlgorithmMetrics: (metrics) => set({ algorithmMetrics: metrics }),
    setPOIs: (pois) => set({ pois }),
    setSelectedPOI: (poi) => set({ selectedPOI: poi }),
    setSelectedPOICategories: (categories) => set({ selectedPOICategories: categories }),
    togglePOICategory: (category) => set((state) => ({
        selectedPOICategories: state.selectedPOICategories.includes(category)
            ? state.selectedPOICategories.filter(c => c !== category)
            : [...state.selectedPOICategories, category]
    })),
    setPoisNearRoute: (pois) => set({ poisNearRoute: pois }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    setShowAlgorithmSteps: (show) => set({ showAlgorithmSteps: show }),
    reset: () =>
        set({
            startPoint: null,
            endPoint: null,
            startLandmark: null,
            endLandmark: null,
            currentPath: null,
            currentAlgorithm: null,
            routeDistance: null,
            algorithmSteps: [],
            routes: [],
            fastestRoute: null,
            selectedRoute: null,
            selectedPOI: null,
            error: null,
        }),
}));

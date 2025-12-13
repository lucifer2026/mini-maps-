/**
 * Global state management using Zustand
 */
import { create } from 'zustand';
import type { GraphData, Coordinate, POI, AlgorithmStep } from '@/types';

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
    currentPath: Coordinate[] | null;
    currentAlgorithm: 'dijkstra' | 'astar' | null;
    routeDistance: number | null;
    algorithmSteps: AlgorithmStep[];

    // POIs
    pois: POI[];
    selectedPOI: POI | null;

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
    setCurrentPath: (path: Coordinate[] | null) => void;
    setCurrentAlgorithm: (algorithm: 'dijkstra' | 'astar' | null) => void;
    setRouteDistance: (distance: number | null) => void;
    setAlgorithmSteps: (steps: AlgorithmStep[]) => void;
    addAlgorithmStep: (step: AlgorithmStep) => void;
    clearAlgorithmSteps: () => void;
    setPOIs: (pois: POI[]) => void;
    setSelectedPOI: (poi: POI | null) => void;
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
    currentPath: null,
    currentAlgorithm: null,
    routeDistance: null,
    algorithmSteps: [],
    pois: [],
    selectedPOI: null,
    loading: false,
    error: null,
    showAlgorithmSteps: false,

    // Actions
    setGraphData: (data) => set({ graphData: data }),
    setMapLoaded: (loaded) => set({ mapLoaded: loaded }),
    setMapBounds: (bounds) => set({ mapBounds: bounds }),
    setStartPoint: (point) => set({ startPoint: point }),
    setEndPoint: (point) => set({ endPoint: point }),
    setCurrentPath: (path) => set({ currentPath: path }),
    setCurrentAlgorithm: (algorithm) => set({ currentAlgorithm: algorithm }),
    setRouteDistance: (distance) => set({ routeDistance: distance }),
    setAlgorithmSteps: (steps) => set({ algorithmSteps: steps }),
    addAlgorithmStep: (step) =>
        set((state) => ({ algorithmSteps: [...state.algorithmSteps, step] })),
    clearAlgorithmSteps: () => set({ algorithmSteps: [] }),
    setPOIs: (pois) => set({ pois }),
    setSelectedPOI: (poi) => set({ selectedPOI: poi }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    setShowAlgorithmSteps: (show) => set({ showAlgorithmSteps: show }),
    reset: () =>
        set({
            startPoint: null,
            endPoint: null,
            currentPath: null,
            currentAlgorithm: null,
            routeDistance: null,
            algorithmSteps: [],
            selectedPOI: null,
            error: null,
        }),
}));

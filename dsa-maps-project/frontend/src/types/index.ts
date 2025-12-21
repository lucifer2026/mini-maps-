/**
 * Core type definitions for the DSA Maps application
 */

export interface Node {
    id: string;
    lat: number;
    lon: number;
    name?: string;
}

export interface Edge {
    source: string;
    target: string;
    weight: number;
    traffic_factor: number;
}

export interface GraphData {
    nodes: Node[];
    edges: Edge[];
}

export interface Coordinate {
    lat: number;
    lon: number;
}

export interface PathfindingRequest {
    start: Coordinate;
    end: Coordinate;
    algorithm: 'dijkstra' | 'astar';
}

export interface AlgorithmStep {
    type: 'visit' | 'relax';
    node_id?: string;
    from?: string;
    to?: string;
    distance?: number;
    g_score?: number;
    f_score?: number;
    message: string;
}

export interface PathfindingResult {
    success: boolean;
    path?: Coordinate[];
    distance?: number;
    nodes_visited?: number;
    steps?: AlgorithmStep[];
    error?: string;
}

export interface POI {
    id: string;
    name: string;
    lat: number;
    lon: number;
    category: string;
    rating?: number;
    price?: number;
    distance?: number;
}

export interface POISearchRequest {
    lat: number;
    lon: number;
    radius: number;
    category?: string;
}

export interface POISortRequest {
    pois: POI[];
    sort_by: 'rating' | 'price' | 'distance';
    ascending: boolean;
}

export interface MapLoadRequest {
    location?: string;
    radius?: number;
}

export interface MapLoadResponse {
    success: boolean;
    nodes?: number;
    edges?: number;
    bounds?: {
        min_lat: number;
        max_lat: number;
        min_lon: number;
        max_lon: number;
    };
    error?: string;
}

export interface TrafficSimulationRequest {
    percentage: number;
    factor: number;
}

export interface TrafficUpdate {
    edge_id: string;
    traffic_factor: number;
}

export interface Landmark {
    id: string;
    name: string;
    lat: number;
    lon: number;
    category: string;
    description: string;
}

export interface RouteResult {
    id: string;
    name: string;
    path: Coordinate[];
    distance: number;
    time_seconds: number;
    time_formatted: string;
    nodes_visited: number;
    characteristic: 'shortest' | 'fastest' | 'alternative';
}

export interface MultiRouteResponse {
    success: boolean;
    routes: RouteResult[];
    fastest_route: string | null;
    count: number;
    algorithm_metrics?: {
        dijkstra: { execution_time_ms: number | null; nodes_visited: number | null };
        astar: { execution_time_ms: number | null; nodes_visited: number | null };
        fastest: string | null;
        slowest: string | null;
        speedup: number | null;
    };
    error?: string;
}

export type AlgorithmType = 'dijkstra' | 'astar';
export type SortCriteria = 'rating' | 'price' | 'distance';
export type ThemeMode = 'light' | 'dark';



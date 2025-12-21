/**
 * API service for backend communication
 */
import axios, { AxiosInstance } from 'axios';
import type {
    MapLoadRequest,
    MapLoadResponse,
    GraphData,
    PathfindingRequest,
    PathfindingResult,
    POISearchRequest,
    POI,
    POISortRequest,
    TrafficSimulationRequest,
} from '@/types';

class ApiService {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }

    /**
     * Health check
     */
    async healthCheck(): Promise<{ status: string; service: string }> {
        const response = await this.client.get('/api/health');
        return response.data;
    }

    /**
     * Load map data from OSM
     */
    async loadMap(request: MapLoadRequest): Promise<MapLoadResponse> {
        const response = await this.client.post('/api/map/load', request);
        return response.data;
    }

    /**
     * Get graph data for visualization
     */
    async getGraphData(): Promise<GraphData> {
        const response = await this.client.get('/api/map/graph');
        return response.data;
    }

    /**
     * Calculate route between two points
     */
    async calculateRoute(request: PathfindingRequest): Promise<PathfindingResult> {
        const response = await this.client.post('/api/route/calculate', request);
        return response.data;
    }

    /**
     * Search for POIs near a location
     */
    async searchPOIs(request: POISearchRequest): Promise<{ success: boolean; pois: POI[]; count: number }> {
        const response = await this.client.post('/api/poi/search', request);
        return response.data;
    }

    /**
     * Sort POIs by criteria
     */
    async sortPOIs(request: POISortRequest): Promise<{ success: boolean; pois: POI[] }> {
        const response = await this.client.post('/api/poi/sort', request);
        return response.data;
    }

    /**
     * Simulate traffic on the map
     */
    async simulateTraffic(request: TrafficSimulationRequest): Promise<{ success: boolean; message: string }> {
        const response = await this.client.post('/api/traffic/simulate', request);
        return response.data;
    }

    /**
     * Calculate multiple routes using both algorithms
     */
    async calculateMultipleRoutes(request: { start: { lat: number; lon: number }; end: { lat: number; lon: number } }): Promise<import('@/types').MultiRouteResponse> {
        const response = await this.client.post('/api/route/calculate-multiple', request);
        return response.data;
    }

    /**
     * Search landmarks
     */
    async searchLandmarks(query: string = '', limit: number = 10): Promise<{ success: boolean; landmarks: import('@/types').Landmark[]; count: number }> {
        const response = await this.client.get('/api/landmarks/search', {
            params: { query, limit }
        });
        return response.data;
    }

    /**
     * Get all landmarks
     */
    async getAllLandmarks(): Promise<{ success: boolean; landmarks: import('@/types').Landmark[]; count: number }> {
        const response = await this.client.get('/api/landmarks/all');
        return response.data;
    }

    /**
     * Get all POIs, optionally filtered by category
     */
    async getAllPOIs(category?: string): Promise<{ success: boolean; pois: POI[]; count: number }> {
        const response = await this.client.get('/api/poi/all', {
            params: category ? { category } : {}
        });
        return response.data;
    }

    /**
     * Get POIs near a route
     */
    async getPOIsNearRoute(request: { path: { lat: number; lon: number }[]; max_distance?: number; category?: string }): Promise<{ success: boolean; pois: POI[]; count: number }> {
        const response = await this.client.post('/api/poi/nearby-route', request);
        return response.data;
    }
}

export const apiService = new ApiService();


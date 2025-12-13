/**
 * WebSocket service for real-time updates
 */
import { io, Socket } from 'socket.io-client';
import type { AlgorithmStep, TrafficUpdate } from '@/types';

class WebSocketService {
    private socket: Socket | null = null;
    private listeners: Map<string, Set<(data: any) => void>> = new Map();

    connect() {
        if (this.socket?.connected) {
            return;
        }

        const url = import.meta.env.VITE_WS_URL || 'http://localhost:5000';
        this.socket = io(url, {
            transports: ['websocket', 'polling'],
        });

        this.socket.on('connect', () => {
            console.log('WebSocket connected');
        });

        this.socket.on('disconnect', () => {
            console.log('WebSocket disconnected');
        });

        this.socket.on('connection_response', (data) => {
            console.log('Connection response:', data);
        });

        // Setup event listeners
        this.socket.on('traffic_update', (data: TrafficUpdate) => {
            this.emit('traffic_update', data);
        });

        this.socket.on('algorithm_step', (data: AlgorithmStep) => {
            this.emit('algorithm_step', data);
        });

        this.socket.on('algorithm_started', (data) => {
            this.emit('algorithm_started', data);
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    /**
     * Subscribe to traffic updates
     */
    subscribeToTraffic() {
        if (this.socket) {
            this.socket.emit('subscribe_traffic');
        }
    }

    /**
     * Request algorithm step-by-step visualization
     */
    requestAlgorithmSteps(algorithm: string, start: string, end: string) {
        if (this.socket) {
            this.socket.emit('request_algorithm_steps', {
                algorithm,
                start,
                end,
            });
        }
    }

    /**
     * Add event listener
     */
    on(event: string, callback: (data: any) => void) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event)!.add(callback);
    }

    /**
     * Remove event listener
     */
    off(event: string, callback: (data: any) => void) {
        const eventListeners = this.listeners.get(event);
        if (eventListeners) {
            eventListeners.delete(callback);
        }
    }

    /**
     * Emit event to all listeners
     */
    private emit(event: string, data: any) {
        const eventListeners = this.listeners.get(event);
        if (eventListeners) {
            eventListeners.forEach((callback) => callback(data));
        }
    }
}

export const wsService = new WebSocketService();

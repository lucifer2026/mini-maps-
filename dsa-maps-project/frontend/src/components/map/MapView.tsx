/**
 * Main Map component using React Leaflet
 */
import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents } from 'react-leaflet';
import { LatLngExpression, Icon } from 'leaflet';
import { useMapStore } from '@/store/mapStore';
import 'leaflet/dist/leaflet.css';

// Custom marker icons with colors
const createCustomIcon = (color: string) => {
    const svgIcon = `
        <svg width="30" height="45" viewBox="0 0 30 45" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <filter id="shadow-${color}" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
                    <feOffset dx="0" dy="2" result="offsetblur"/>
                    <feComponentTransfer>
                        <feFuncA type="linear" slope="0.3"/>
                    </feComponentTransfer>
                    <feMerge>
                        <feMergeNode/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
                <linearGradient id="grad-${color}" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:${color === 'green' ? '#4ade80' : '#ef4444'};stop-opacity:1" />
                    <stop offset="100%" style="stop-color:${color === 'green' ? '#16a34a' : '#dc2626'};stop-opacity:1" />
                </linearGradient>
            </defs>
            <path d="M15 0C8.373 0 3 5.373 3 12c0 9 12 28 12 28s12-19 12-28c0-6.627-5.373-12-12-12z" 
                  fill="url(#grad-${color})" 
                  stroke="white" 
                  stroke-width="2"
                  filter="url(#shadow-${color})"/>
            <circle cx="15" cy="12" r="5" fill="white" opacity="0.9"/>
        </svg>
    `;

    return new Icon({
        iconUrl: `data:image/svg+xml;base64,${btoa(svgIcon)}`,
        iconSize: [30, 45],
        iconAnchor: [15, 45],
        popupAnchor: [0, -45],
    });
};

const StartIcon = createCustomIcon('green');
const EndIcon = createCustomIcon('red');

// Component to handle map clicks
function MapClickHandler() {
    const { startPoint, endPoint, setStartPoint, setEndPoint } = useMapStore();

    useMapEvents({
        click: (e) => {
            const { lat, lng } = e.latlng;

            if (!startPoint) {
                setStartPoint({ lat, lon: lng });
            } else if (!endPoint) {
                setEndPoint({ lat, lon: lng });
            } else {
                // Reset and start over
                setStartPoint({ lat, lon: lng });
                setEndPoint(null);
            }
        },
    });

    return null;
}

export default function MapView() {
    const {
        mapBounds,
        startPoint,
        endPoint,
        currentPath,
        graphData
    } = useMapStore();

    // Default center (will be updated when map loads)
    const defaultCenter: LatLngExpression = [17.3850, 78.4867]; // Hyderabad, Telangana, India
    const defaultZoom = 13;

    // Calculate center from bounds if available
    const center: LatLngExpression = mapBounds
        ? [(mapBounds.min_lat + mapBounds.max_lat) / 2, (mapBounds.min_lon + mapBounds.max_lon) / 2]
        : defaultCenter;

    return (
        <div style={{ height: '100%', width: '100%' }}>
            <MapContainer
                center={center}
                zoom={defaultZoom}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={true}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapClickHandler />

                {/* Start marker */}
                {startPoint && (
                    <Marker
                        position={[startPoint.lat, startPoint.lon]}
                        icon={StartIcon}
                    />
                )}

                {/* End marker */}
                {endPoint && (
                    <Marker
                        position={[endPoint.lat, endPoint.lon]}
                        icon={EndIcon}
                    />
                )}

                {/* Route path */}
                {currentPath && currentPath.length > 0 && (
                    <Polyline
                        positions={currentPath.map(p => [p.lat, p.lon] as LatLngExpression)}
                        color="#3b82f6"
                        weight={5}
                        opacity={0.8}
                        className="route-path"
                    />
                )}

                {/* Graph edges (optional - can be toggled) */}
                {graphData && graphData.edges && (
                    <>
                        {graphData.edges.slice(0, 500).map((edge, idx) => {
                            const sourceNode = graphData.nodes.find(n => n.id === edge.source);
                            const targetNode = graphData.nodes.find(n => n.id === edge.target);

                            if (!sourceNode || !targetNode) return null;

                            return (
                                <Polyline
                                    key={`edge-${idx}`}
                                    positions={[
                                        [sourceNode.lat, sourceNode.lon],
                                        [targetNode.lat, targetNode.lon],
                                    ]}
                                    color={edge.traffic_factor > 1 ? 'red' : 'gray'}
                                    weight={1}
                                    opacity={0.3}
                                />
                            );
                        })}
                    </>
                )}
            </MapContainer>
        </div>
    );
}

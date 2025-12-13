/**
 * Main Map component using React Leaflet
 */
import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents } from 'react-leaflet';
import { LatLngExpression, Icon } from 'leaflet';
import { useMapStore } from '@/store/mapStore';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = new Icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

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
    const defaultCenter: LatLngExpression = [40.7589, -73.9851]; // Times Square
    const defaultZoom = 14;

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
                        icon={DefaultIcon}
                    />
                )}

                {/* End marker */}
                {endPoint && (
                    <Marker
                        position={[endPoint.lat, endPoint.lon]}
                        icon={DefaultIcon}
                    />
                )}

                {/* Route path */}
                {currentPath && currentPath.length > 0 && (
                    <Polyline
                        positions={currentPath.map(p => [p.lat, p.lon] as LatLngExpression)}
                        color="blue"
                        weight={4}
                        opacity={0.7}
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

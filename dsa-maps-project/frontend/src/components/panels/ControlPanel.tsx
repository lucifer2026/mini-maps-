/**
 * Control panel for map operations
 */
import { useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    TextField,
    Stack,
    Divider,
    CircularProgress,
    Alert,
} from '@mui/material';
import { useMapStore } from '@/store/mapStore';
import { apiService } from '@/services/api';
import LocationAutocomplete from '@/components/common/LocationAutocomplete';
import RouteComparisonPanel from '@/components/panels/RouteComparisonPanel';

export default function ControlPanel() {
    const {
        mapLoaded,
        startPoint,
        endPoint,
        startLandmark,
        endLandmark,
        loading,
        error,
        routes,
        setLoading,
        setError,
        setMapLoaded,
        setMapBounds,
        setGraphData,
        setStartLandmark,
        setEndLandmark,
        setRoutes,
        setFastestRoute,
        setAlgorithmMetrics,
        setPOIs,
        setPoisNearRoute,
        reset,
    } = useMapStore();

    const [location, setLocation] = useState("Hyderabad, Telangana, India");
    const [radius, setRadius] = useState(3000);

    const handleLoadMap = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiService.loadMap({ location, radius });

            if (response.success && response.bounds) {
                setMapLoaded(true);
                setMapBounds(response.bounds);

                // Load graph data for visualization
                const graphData = await apiService.getGraphData();
                setGraphData(graphData);

                // Load all POIs
                const poisResponse = await apiService.getAllPOIs();
                if (poisResponse.success && poisResponse.pois) {
                    setPOIs(poisResponse.pois);
                }
            } else {
                setError(response.error || 'Failed to load map');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load map');
        } finally {
            setLoading(false);
        }
    };

    const handleCalculateRoute = async () => {
        if (!startPoint || !endPoint) {
            setError('Please select start and end locations');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await apiService.calculateMultipleRoutes({
                start: startPoint,
                end: endPoint,
            });

            if (response.success && response.routes) {
                setRoutes(response.routes);
                setFastestRoute(response.fastest_route);

                // Store algorithm performance metrics
                if (response.algorithm_metrics) {
                    setAlgorithmMetrics(response.algorithm_metrics);
                }

                // Fetch POIs along the route (using first route's path)
                if (response.routes.length > 0) {
                    const poisNearRouteResponse = await apiService.getPOIsNearRoute({
                        path: response.routes[0].path,
                        max_distance: 500
                    });

                    if (poisNearRouteResponse.success && poisNearRouteResponse.pois) {
                        setPoisNearRoute(poisNearRouteResponse.pois);
                    }
                }
            } else {
                setError(response.error || 'Failed to calculate routes');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to calculate routes');
        } finally {
            setLoading(false);
        }
    };

    const handleSimulateTraffic = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiService.simulateTraffic({ percentage: 0.2, factor: 2.5 });

            // Reload graph to see traffic changes
            const graphData = await apiService.getGraphData();
            setGraphData(graphData);

            // Show success message
            alert('✅ Traffic simulation applied! 20% of roads now have 2.5x traffic. Recalculate routes to see the impact.');
        } catch (err: any) {
            setError(err.message || 'Failed to simulate traffic');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        reset();
    };

    return (
        <Card sx={{
            height: '100%',
            overflow: 'auto',
            background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        }}>
            <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom sx={{
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 3,
                }}>
                    🎮 Control Panel
                </Typography>

                {error && (
                    <Alert
                        severity="error"
                        sx={{
                            mb: 2,
                            borderRadius: 2,
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)',
                        }}
                        onClose={() => setError(null)}
                    >
                        {error}
                    </Alert>
                )}

                <Stack spacing={3}>
                    {/* Map Loading Section */}
                    <Box sx={{
                        p: 2.5,
                        borderRadius: 2,
                        background: 'rgba(59, 130, 246, 0.05)',
                        border: '1px solid rgba(59, 130, 246, 0.2)',
                    }}>
                        <Typography variant="h6" gutterBottom sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            fontSize: '1.1rem',
                        }}>
                            <span>📍</span> 1. Load Map
                        </Typography>
                        <Stack spacing={2}>
                            <TextField
                                label="Location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                fullWidth
                                size="small"
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        background: 'rgba(255, 255, 255, 0.05)',
                                    },
                                }}
                            />
                            <TextField
                                label="Radius (meters)"
                                type="number"
                                value={radius}
                                onChange={(e) => setRadius(Number(e.target.value))}
                                fullWidth
                                size="small"
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        background: 'rgba(255, 255, 255, 0.05)',
                                    },
                                }}
                            />
                            <Button
                                variant="contained"
                                onClick={handleLoadMap}
                                disabled={loading}
                                fullWidth
                                sx={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    py: 1.2,
                                    fontSize: '0.95rem',
                                }}
                            >
                                {loading ? <CircularProgress size={24} /> : '🗺️ Load Map'}
                            </Button>
                        </Stack>
                    </Box>

                    <Divider sx={{ opacity: 0.3 }} />

                    {/* Routing Section */}
                    <Box sx={{
                        p: 2.5,
                        borderRadius: 2,
                        background: 'rgba(139, 92, 246, 0.05)',
                        border: '1px solid rgba(139, 92, 246, 0.2)',
                    }}>
                        <Typography variant="h6" gutterBottom sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            fontSize: '1.1rem',
                        }}>
                            <span>🎯</span> 2. Select Locations
                        </Typography>
                        <Stack spacing={2}>
                            <LocationAutocomplete
                                label="Start Location"
                                value={startLandmark}
                                onChange={setStartLandmark}
                                disabled={loading || !mapLoaded}
                            />

                            <LocationAutocomplete
                                label="End Location"
                                value={endLandmark}
                                onChange={setEndLandmark}
                                disabled={loading || !mapLoaded}
                            />

                            <Typography variant="caption" color="text.secondary" sx={{
                                fontStyle: 'italic',
                                opacity: 0.8,
                                fontSize: '0.75rem',
                            }}>
                                💡 Select landmarks from dropdown or click on map
                            </Typography>

                            <Button
                                variant="contained"
                                onClick={handleCalculateRoute}
                                disabled={loading || !mapLoaded || !startPoint || !endPoint}
                                fullWidth
                                sx={{
                                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                    py: 1.2,
                                    fontSize: '0.95rem',
                                }}
                            >
                                {loading ? <CircularProgress size={24} /> : '🚀 Calculate Routes (Both Algorithms)'}
                            </Button>

                            {routes.length > 0 && <RouteComparisonPanel />}
                        </Stack>
                    </Box>

                    <Divider sx={{ opacity: 0.3 }} />

                    {/* Traffic Simulation */}
                    <Box sx={{
                        p: 2.5,
                        borderRadius: 2,
                        background: 'rgba(239, 68, 68, 0.05)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                    }}>
                        <Typography variant="h6" gutterBottom sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            fontSize: '1.1rem',
                        }}>
                            <span>🚦</span> 3. Simulate Traffic
                        </Typography>
                        <Button
                            variant="outlined"
                            onClick={handleSimulateTraffic}
                            disabled={loading || !mapLoaded}
                            fullWidth
                            sx={{
                                borderColor: 'rgba(239, 68, 68, 0.5)',
                                color: '#ef4444',
                                py: 1.2,
                                fontSize: '0.95rem',
                                '&:hover': {
                                    borderColor: '#ef4444',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                },
                            }}
                        >
                            ⚡ Simulate Traffic
                        </Button>
                    </Box>

                    <Divider sx={{ opacity: 0.3 }} />

                    {/* Reset */}
                    <Button
                        variant="outlined"
                        color="secondary"
                        onClick={handleReset}
                        fullWidth
                        sx={{
                            py: 1.2,
                            fontSize: '0.95rem',
                            borderWidth: 2,
                            '&:hover': {
                                borderWidth: 2,
                            },
                        }}
                    >
                        🔄 Reset All
                    </Button>
                </Stack>
            </CardContent>
        </Card>
    );
}

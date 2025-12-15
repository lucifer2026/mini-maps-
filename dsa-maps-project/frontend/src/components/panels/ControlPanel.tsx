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
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Stack,
    Divider,
    CircularProgress,
    Alert,
} from '@mui/material';
import { useMapStore } from '@/store/mapStore';
import { apiService } from '@/services/api';

export default function ControlPanel() {
    const {
        mapLoaded,
        startPoint,
        endPoint,
        currentAlgorithm,
        routeDistance,
        loading,
        error,
        setLoading,
        setError,
        setMapLoaded,
        setMapBounds,
        setGraphData,
        setCurrentPath,
        setCurrentAlgorithm,
        setRouteDistance,
        setAlgorithmSteps,
        reset,
    } = useMapStore();

    const [location, setLocation] = useState("Hyderabad, Telangana, India");
    const [radius, setRadius] = useState(3000);
    const [algorithm, setAlgorithm] = useState<'dijkstra' | 'astar'>('dijkstra');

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
            setError('Please select start and end points on the map');
            return;
        }

        setLoading(true);
        setError(null);
        setCurrentAlgorithm(algorithm);

        try {
            const response = await apiService.calculateRoute({
                start: startPoint,
                end: endPoint,
                algorithm,
            });

            if (response.success && response.path) {
                setCurrentPath(response.path);
                setRouteDistance(response.distance || null);
                setAlgorithmSteps(response.steps || []);
            } else {
                setError(response.error || 'Failed to calculate route');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to calculate route');
        } finally {
            setLoading(false);
        }
    };

    const handleSimulateTraffic = async () => {
        setLoading(true);
        setError(null);

        try {
            await apiService.simulateTraffic({ percentage: 0.2, factor: 2.5 });

            // Reload graph to see traffic changes
            const graphData = await apiService.getGraphData();
            setGraphData(graphData);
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
                            <span>🎯</span> 2. Calculate Route
                        </Typography>
                        <Stack spacing={2}>
                            <Typography variant="body2" color="text.secondary" sx={{
                                fontStyle: 'italic',
                                opacity: 0.8,
                            }}>
                                Click on the map to select start and end points
                            </Typography>

                            <FormControl fullWidth size="small">
                                <InputLabel>Algorithm</InputLabel>
                                <Select
                                    value={algorithm}
                                    label="Algorithm"
                                    onChange={(e) => setAlgorithm(e.target.value as 'dijkstra' | 'astar')}
                                    sx={{
                                        background: 'rgba(255, 255, 255, 0.05)',
                                    }}
                                >
                                    <MenuItem value="dijkstra">🔵 Dijkstra</MenuItem>
                                    <MenuItem value="astar">⭐ A* (A-Star)</MenuItem>
                                </Select>
                            </FormControl>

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
                                🚀 Calculate Route
                            </Button>

                            {routeDistance && (
                                <Alert
                                    severity="success"
                                    sx={{
                                        borderRadius: 2,
                                        background: 'rgba(16, 185, 129, 0.1)',
                                        border: '1px solid rgba(16, 185, 129, 0.3)',
                                    }}
                                >
                                    <strong>Distance:</strong> {(routeDistance / 1000).toFixed(2)} km
                                    <br />
                                    <strong>Algorithm:</strong> {currentAlgorithm?.toUpperCase()}
                                </Alert>
                            )}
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

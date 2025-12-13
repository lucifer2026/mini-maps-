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

    const [location, setLocation] = useState("");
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
        <Card sx={{ height: '100%', overflow: 'auto' }}>
            <CardContent>
                <Typography variant="h5" gutterBottom>
                    DSA Maps Control Panel
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                        {error}
                    </Alert>
                )}

                <Stack spacing={3}>
                    {/* Map Loading Section */}
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            1. Load Map
                        </Typography>
                        <Stack spacing={2}>
                            <TextField
                                label="Location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                fullWidth
                                size="small"
                            />
                            <TextField
                                label="Radius (meters)"
                                type="number"
                                value={radius}
                                onChange={(e) => setRadius(Number(e.target.value))}
                                fullWidth
                                size="small"
                            />
                            <Button
                                variant="contained"
                                onClick={handleLoadMap}
                                disabled={loading}
                                fullWidth
                            >
                                {loading ? <CircularProgress size={24} /> : 'Load Map'}
                            </Button>
                        </Stack>
                    </Box>

                    <Divider />

                    {/* Routing Section */}
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            2. Calculate Route
                        </Typography>
                        <Stack spacing={2}>
                            <Typography variant="body2" color="text.secondary">
                                Click on the map to select start and end points
                            </Typography>

                            <FormControl fullWidth size="small">
                                <InputLabel>Algorithm</InputLabel>
                                <Select
                                    value={algorithm}
                                    label="Algorithm"
                                    onChange={(e) => setAlgorithm(e.target.value as 'dijkstra' | 'astar')}
                                >
                                    <MenuItem value="dijkstra">Dijkstra</MenuItem>
                                    <MenuItem value="astar">A* (A-Star)</MenuItem>
                                </Select>
                            </FormControl>

                            <Button
                                variant="contained"
                                onClick={handleCalculateRoute}
                                disabled={loading || !mapLoaded || !startPoint || !endPoint}
                                fullWidth
                            >
                                Calculate Route
                            </Button>

                            {routeDistance && (
                                <Alert severity="success">
                                    Distance: {(routeDistance / 1000).toFixed(2)} km
                                    <br />
                                    Algorithm: {currentAlgorithm?.toUpperCase()}
                                </Alert>
                            )}
                        </Stack>
                    </Box>

                    <Divider />

                    {/* Traffic Simulation */}
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            3. Simulate Traffic
                        </Typography>
                        <Button
                            variant="outlined"
                            onClick={handleSimulateTraffic}
                            disabled={loading || !mapLoaded}
                            fullWidth
                        >
                            Simulate Traffic
                        </Button>
                    </Box>

                    <Divider />

                    {/* Reset */}
                    <Button variant="outlined" color="secondary" onClick={handleReset} fullWidth>
                        Reset
                    </Button>
                </Stack>
            </CardContent>
        </Card>
    );
}

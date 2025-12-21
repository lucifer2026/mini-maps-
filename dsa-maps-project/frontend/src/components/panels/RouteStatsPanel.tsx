/**
 * Enhanced Right Panel - Route Statistics and Insights
 */
import {
    Box,
    Card,
    CardContent,
    Typography,
    Stack,
    Chip,
    Divider,
    LinearProgress,
} from '@mui/material';
import { useMapStore } from '@/store/mapStore';

export default function RouteStatsPanel() {
    const { routes, fastestRoute, selectedRoute, startLandmark, endLandmark, algorithmMetrics } = useMapStore();

    const hasRoutes = routes.length > 0;
    const selectedRouteData = routes.find(r => r.id === selectedRoute) || routes.find(r => r.id === fastestRoute);

    return (
        <Card
            sx={{
                height: '100%',
                overflow: 'auto',
                background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            }}
        >
            <CardContent sx={{ p: 3 }}>
                {/* Header */}
                <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                        fontWeight: 700,
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 2,
                    }}
                >
                    📊 Route Statistics
                </Typography>

                {!hasRoutes ? (
                    <Box
                        sx={{
                            textAlign: 'center',
                            py: 8,
                            px: 2,
                        }}
                    >
                        <Typography
                            variant="h1"
                            sx={{
                                fontSize: '4rem',
                                opacity: 0.3,
                                mb: 2,
                            }}
                        >
                            🗺️
                        </Typography>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            No Routes Yet
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.7 }}>
                            Select start and end locations, then click "Calculate Routes" to see multiple path options
                        </Typography>
                    </Box>
                ) : (
                    <Stack spacing={3}>
                        {/* Journey Info */}
                        {startLandmark && endLandmark && (
                            <Box
                                sx={{
                                    p: 2,
                                    borderRadius: 2,
                                    background: 'rgba(59, 130, 246, 0.1)',
                                    border: '1px solid rgba(59, 130, 246, 0.3)',
                                }}
                            >
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                    JOURNEY
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>
                                    🟢 {startLandmark.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ my: 0.5 }}>
                                    ↓
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                                    🔴 {endLandmark.name}
                                </Typography>
                            </Box>
                        )}

                        {/* Algorithm Performance Metrics */}
                        {algorithmMetrics && (
                            <Box
                                sx={{
                                    p: 2.5,
                                    borderRadius: 2,
                                    background: 'rgba(139, 92, 246, 0.1)',
                                    border: '1px solid rgba(139, 92, 246, 0.3)',
                                }}
                            >
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#8b5cf6', fontSize: '0.7rem', display: 'block', mb: 1.5 }}>
                                    ⚡ ALGORITHM PERFORMANCE
                                </Typography>

                                <Stack spacing={1.5}>
                                    {/* Fastest Algorithm */}
                                    {algorithmMetrics.fastest && (
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    🏆 Fastest: <strong style={{ color: '#10b981' }}>{algorithmMetrics.fastest.toUpperCase()}</strong>
                                                </Typography>
                                                <Chip
                                                    label={`${(algorithmMetrics as any)[algorithmMetrics.fastest]?.execution_time_ms?.toFixed(2) || 0}ms`}
                                                    size="small"
                                                    sx={{
                                                        height: 22,
                                                        fontSize: '0.7rem',
                                                        background: '#10b981',
                                                        fontWeight: 600,
                                                    }}
                                                />
                                            </Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                                                Nodes visited: {(algorithmMetrics as any)[algorithmMetrics.fastest]?.nodes_visited || 0}
                                            </Typography>
                                        </Box>
                                    )}

                                    <Divider sx={{ opacity: 0.2 }} />

                                    {/* Slowest Algorithm */}
                                    {algorithmMetrics.slowest && (
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    🐌 Slowest: <strong style={{ color: '#ef4444' }}>{algorithmMetrics.slowest.toUpperCase()}</strong>
                                                </Typography>
                                                <Chip
                                                    label={`${(algorithmMetrics as any)[algorithmMetrics.slowest]?.execution_time_ms?.toFixed(2) || 0}ms`}
                                                    size="small"
                                                    sx={{
                                                        height: 22,
                                                        fontSize: '0.7rem',
                                                        background: '#ef4444',
                                                        fontWeight: 600,
                                                    }}
                                                />
                                            </Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                                                Nodes visited: {(algorithmMetrics as any)[algorithmMetrics.slowest]?.nodes_visited || 0}
                                            </Typography>
                                        </Box>
                                    )}

                                    {/* Speedup */}
                                    {algorithmMetrics.speedup && (
                                        <>
                                            <Divider sx={{ opacity: 0.2 }} />
                                            <Box sx={{ textAlign: 'center', py: 1 }}>
                                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#8b5cf6', mb: 0.5 }}>
                                                    {algorithmMetrics.speedup.toFixed(2)}x
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                                                    📈 SPEEDUP
                                                </Typography>
                                            </Box>
                                        </>
                                    )}
                                </Stack>
                            </Box>
                        )}

                        {/* Selected/Fastest Route Details */}
                        {selectedRouteData && (
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
                                    {selectedRoute ? '👆 SELECTED ROUTE' : '⚡ FASTEST ROUTE'}
                                </Typography>
                                <Box
                                    sx={{
                                        p: 2.5,
                                        borderRadius: 2,
                                        background: `linear-gradient(145deg, ${getRouteColor(selectedRouteData.characteristic)}20 0%, ${getRouteColor(selectedRouteData.characteristic)}10 100%)`,
                                        border: `2px solid ${getRouteColor(selectedRouteData.characteristic)}`,
                                    }}
                                >
                                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                                        {selectedRouteData.name}
                                    </Typography>

                                    <Stack spacing={2}>
                                        {/* Travel Time */}
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                                ⏱️ TRAVEL TIME
                                            </Typography>
                                            <Typography variant="h4" sx={{ fontWeight: 700, color: getRouteColor(selectedRouteData.characteristic) }}>
                                                {selectedRouteData.time_formatted}
                                            </Typography>
                                        </Box>

                                        {/* Distance */}
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                                📏 DISTANCE
                                            </Typography>
                                            <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                                {(selectedRouteData.distance / 1000).toFixed(2)} km
                                            </Typography>
                                        </Box>

                                        <Divider sx={{ opacity: 0.2 }} />

                                        {/* Performance Metrics */}
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', mb: 1, display: 'block' }}>
                                                PERFORMANCE METRICS
                                            </Typography>
                                            <Stack spacing={1}>
                                                <Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                        <Typography variant="body2">Nodes Visited</Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                            {selectedRouteData.nodes_visited}
                                                        </Typography>
                                                    </Box>
                                                    <LinearProgress
                                                        variant="determinate"
                                                        value={Math.min((selectedRouteData.nodes_visited / 500) * 100, 100)}
                                                        sx={{
                                                            height: 6,
                                                            borderRadius: 3,
                                                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                                            '& .MuiLinearProgress-bar': {
                                                                backgroundColor: getRouteColor(selectedRouteData.characteristic),
                                                            },
                                                        }}
                                                    />
                                                </Box>
                                                <Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                        <Typography variant="body2">Path Points</Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                            {selectedRouteData.path.length}
                                                        </Typography>
                                                    </Box>
                                                    <LinearProgress
                                                        variant="determinate"
                                                        value={Math.min((selectedRouteData.path.length / 200) * 100, 100)}
                                                        sx={{
                                                            height: 6,
                                                            borderRadius: 3,
                                                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                                            '& .MuiLinearProgress-bar': {
                                                                backgroundColor: getRouteColor(selectedRouteData.characteristic),
                                                            },
                                                        }}
                                                    />
                                                </Box>
                                            </Stack>
                                        </Box>
                                    </Stack>
                                </Box>
                            </Box>
                        )}

                        {/* All Routes Comparison */}
                        <Box>
                            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
                                🔄 ALL ROUTES ({routes.length})
                            </Typography>
                            <Stack spacing={1.5}>
                                {routes.map((route) => {
                                    const isFastest = route.id === fastestRoute;
                                    const isSelected = route.id === selectedRoute;
                                    const color = getRouteColor(route.characteristic);

                                    return (
                                        <Box
                                            key={route.id}
                                            sx={{
                                                p: 1.5,
                                                borderRadius: 1.5,
                                                background: isSelected ? `${color}20` : 'rgba(255, 255, 255, 0.05)',
                                                border: `1px solid ${isSelected ? color : 'rgba(255, 255, 255, 0.1)'}`,
                                                transition: 'all 0.2s ease',
                                                '&:hover': {
                                                    background: `${color}15`,
                                                    border: `1px solid ${color}`,
                                                },
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Box
                                                        sx={{
                                                            width: 8,
                                                            height: 8,
                                                            borderRadius: '50%',
                                                            background: color,
                                                            boxShadow: `0 0 8px ${color}`,
                                                        }}
                                                    />
                                                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                                                        {route.name}
                                                    </Typography>
                                                </Box>
                                                {isFastest && (
                                                    <Chip
                                                        label="⚡"
                                                        size="small"
                                                        sx={{
                                                            height: 20,
                                                            fontSize: '0.7rem',
                                                            background: color,
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                                    {route.time_formatted}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                                    {(route.distance / 1000).toFixed(2)} km
                                                </Typography>
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </Stack>
                        </Box>

                        {/* Insights */}
                        {routes.length >= 2 && (
                            <Box
                                sx={{
                                    p: 2,
                                    borderRadius: 2,
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    border: '1px solid rgba(16, 185, 129, 0.3)',
                                }}
                            >
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#10b981', fontSize: '0.7rem' }}>
                                    💡 INSIGHT
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 0.5, fontSize: '0.85rem' }}>
                                    {generateInsight(routes)}
                                </Typography>
                            </Box>
                        )}
                    </Stack>
                )}
            </CardContent>
        </Card>
    );
}

function getRouteColor(characteristic: string): string {
    const colors: Record<string, string> = {
        shortest: '#10b981',
        fastest: '#3b82f6',
        alternative: '#8b5cf6',
    };
    return colors[characteristic] || '#6b7280';
}

function generateInsight(routes: any[]): string {
    const fastest = routes.find(r => r.characteristic === 'fastest');
    const shortest = routes.find(r => r.characteristic === 'shortest');

    if (fastest && shortest && fastest.id !== shortest.id) {
        const timeDiff = Math.abs(fastest.time_seconds - shortest.time_seconds);
        const distDiff = Math.abs(fastest.distance - shortest.distance);
        return `The fastest route saves ${Math.round(timeDiff / 60)} minutes but is ${(distDiff / 1000).toFixed(1)}km ${fastest.distance > shortest.distance ? 'longer' : 'shorter'}.`;
    }

    if (routes.length >= 2) {
        const maxDist = Math.max(...routes.map(r => r.distance));
        const minDist = Math.min(...routes.map(r => r.distance));
        const diff = ((maxDist - minDist) / minDist * 100).toFixed(0);
        return `Routes vary by up to ${diff}% in distance. Choose based on your preference for speed vs. distance.`;
    }

    return 'Click on route cards in the left panel to highlight them on the map.';
}

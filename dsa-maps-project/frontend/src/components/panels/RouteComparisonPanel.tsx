/**
 * Route Comparison Panel
 * Displays multiple routes side-by-side with comparison metrics
 */
import {
    Box,
    Card,
    CardContent,
    Typography,
    Stack,
    Chip,
    Divider,
} from '@mui/material';
import { useMapStore } from '@/store/mapStore';
import type { RouteResult } from '@/types';

// Color mapping for route characteristics
const ROUTE_COLORS: Record<string, string> = {
    shortest: '#10b981', // Green
    fastest: '#3b82f6', // Blue
    alternative: '#8b5cf6', // Purple
};

interface RouteCardProps {
    route: RouteResult;
    isFastest: boolean;
    isSelected: boolean;
    onSelect: () => void;
}

function RouteCard({ route, isFastest, isSelected, onSelect }: RouteCardProps) {
    const routeColor = ROUTE_COLORS[route.characteristic] || '#6b7280';

    return (
        <Card
            onClick={onSelect}
            sx={{
                background: isSelected
                    ? `linear-gradient(145deg, ${routeColor}20 0%, ${routeColor}10 100%)`
                    : 'rgba(30, 41, 59, 0.5)',
                border: `2px solid ${isSelected ? routeColor : 'rgba(255, 255, 255, 0.1)'}`,
                borderRadius: 2,
                position: 'relative',
                overflow: 'visible',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 24px ${routeColor}40`,
                    border: `2px solid ${routeColor}`,
                },
            }}
        >
            {isFastest && (
                <Chip
                    label="⚡ Fastest"
                    size="small"
                    sx={{
                        position: 'absolute',
                        top: -10,
                        right: 12,
                        background: `linear-gradient(135deg, ${routeColor} 0%, ${routeColor}dd 100%)`,
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        boxShadow: `0 4px 12px ${routeColor}60`,
                    }}
                />
            )}
            <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Box
                        sx={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            background: routeColor,
                            boxShadow: `0 0 8px ${routeColor}`,
                        }}
                    />
                    <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                        {route.name}
                    </Typography>
                </Box>

                <Stack spacing={1.5}>
                    {/* Travel Time */}
                    <Box>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5 }}
                        >
                            ⏱️ Travel Time
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: routeColor }}>
                            {route.time_formatted}
                        </Typography>
                    </Box>

                    {/* Distance */}
                    <Box>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5 }}
                        >
                            📏 Distance
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {(route.distance / 1000).toFixed(2)} km
                        </Typography>
                    </Box>

                    <Divider sx={{ opacity: 0.2 }} />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Box>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ fontSize: '0.65rem' }}
                            >
                                Nodes Visited
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                                {route.nodes_visited}
                            </Typography>
                        </Box>
                        <Box>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ fontSize: '0.65rem' }}
                            >
                                Path Points
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                                {route.path.length}
                            </Typography>
                        </Box>
                    </Box>

                    <Box
                        sx={{
                            mt: 1,
                            p: 1.5,
                            borderRadius: 1,
                            background: 'rgba(0, 0, 0, 0.2)',
                        }}
                    >
                        <Typography
                            variant="caption"
                            sx={{
                                fontSize: '0.7rem',
                                opacity: 0.9,
                                fontStyle: 'italic',
                            }}
                        >
                            {route.characteristic === 'shortest' && '🎯 Shortest distance path'}
                            {route.characteristic === 'fastest' && '⚡ Fastest route based on speed'}
                            {route.characteristic === 'alternative' && '🔄 Alternative route option'}
                        </Typography>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
}

export default function RouteComparisonPanel() {
    const { routes, fastestRoute, selectedRoute, setSelectedRoute } = useMapStore();

    if (routes.length === 0) {
        return null;
    }

    return (
        <Box sx={{ mt: 3 }}>
            <Typography
                variant="h6"
                gutterBottom
                sx={{
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 2,
                }}
            >
                📊 Route Comparison ({routes.length} routes)
            </Typography>

            <Stack spacing={2}>
                {routes.map((route) => (
                    <RouteCard
                        key={route.id}
                        route={route}
                        isFastest={route.id === fastestRoute}
                        isSelected={route.id === selectedRoute}
                        onSelect={() => setSelectedRoute(route.id)}
                    />
                ))}
            </Stack>

            {routes.length >= 2 && (
                <Box
                    sx={{
                        mt: 2,
                        p: 2,
                        borderRadius: 2,
                        background: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                    }}
                >
                    <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                        <strong>💡 Tip:</strong> Click on a route card to highlight it on the map.
                        The fastest route is determined by estimated travel time at 40 km/h average speed.
                    </Typography>
                </Box>
            )}
        </Box>
    );
}

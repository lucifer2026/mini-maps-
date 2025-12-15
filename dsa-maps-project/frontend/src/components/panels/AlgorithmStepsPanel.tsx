/**
 * Algorithm steps visualization panel
 */
import {
    Box,
    Card,
    CardContent,
    Typography,
    List,
    ListItem,
    ListItemText,
    Chip,
    Divider,
} from '@mui/material';
import { useMapStore } from '@/store/mapStore';

export default function AlgorithmStepsPanel() {
    const { algorithmSteps, currentAlgorithm } = useMapStore();

    if (algorithmSteps.length === 0) {
        return null;
    }

    return (
        <Card sx={{
            height: '100%',
            overflow: 'auto',
            background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        }}>
            <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 1,
                }}>
                    ⚡ Algorithm Steps: {currentAlgorithm?.toUpperCase()}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 2 }}>
                    Total steps: <strong>{algorithmSteps.length}</strong>
                </Typography>

                <Divider sx={{ my: 2, opacity: 0.3 }} />

                <List dense>
                    {algorithmSteps.map((step, index) => (
                        <ListItem
                            key={index}
                            sx={{
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                background: index % 2 === 0 ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
                                borderRadius: 1,
                                mb: 0.5,
                                p: 1.5,
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    background: 'rgba(59, 130, 246, 0.1)',
                                    transform: 'translateX(4px)',
                                },
                            }}
                        >
                            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                                <Chip
                                    label={`Step ${index + 1}`}
                                    size="small"
                                    sx={{
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        color: 'white',
                                        fontWeight: 600,
                                    }}
                                />
                                <Chip
                                    label={step.type}
                                    size="small"
                                    color={step.type === 'visit' ? 'success' : 'info'}
                                    sx={{ fontWeight: 600 }}
                                />
                            </Box>
                            <ListItemText
                                primary={step.message}
                                secondary={
                                    step.distance
                                        ? `Distance: ${step.distance.toFixed(2)}m`
                                        : step.g_score
                                            ? `g: ${step.g_score.toFixed(2)}m, f: ${step.f_score?.toFixed(2)}m`
                                            : null
                                }
                                primaryTypographyProps={{
                                    sx: { fontWeight: 500, fontSize: '0.9rem' }
                                }}
                                secondaryTypographyProps={{
                                    sx: { fontSize: '0.8rem', mt: 0.5 }
                                }}
                            />
                            {index < algorithmSteps.length - 1 && <Divider sx={{ width: '100%', mt: 1, opacity: 0.2 }} />}
                        </ListItem>
                    ))}
                </List>
            </CardContent>
        </Card>
    );
}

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
        <Card sx={{ height: '100%', overflow: 'auto' }}>
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    Algorithm Steps: {currentAlgorithm?.toUpperCase()}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                    Total steps: {algorithmSteps.length}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <List dense>
                    {algorithmSteps.map((step, index) => (
                        <ListItem key={index} sx={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                                <Chip
                                    label={`Step ${index + 1}`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                />
                                <Chip
                                    label={step.type}
                                    size="small"
                                    color={step.type === 'visit' ? 'success' : 'info'}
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
                            />
                            {index < algorithmSteps.length - 1 && <Divider sx={{ width: '100%', mt: 1 }} />}
                        </ListItem>
                    ))}
                </List>
            </CardContent>
        </Card>
    );
}

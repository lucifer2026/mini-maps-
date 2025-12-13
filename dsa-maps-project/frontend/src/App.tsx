/**
 * Main App component
 */
import { useEffect } from 'react';
import { ThemeProvider, createTheme, CssBaseline, Box, Grid } from '@mui/material';
import MapView from '@/components/map/MapView';
import ControlPanel from '@/components/panels/ControlPanel';
import AlgorithmStepsPanel from '@/components/panels/AlgorithmStepsPanel';
import { wsService } from '@/services/websocket';

const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#2196f3',
        },
        secondary: {
            main: '#f50057',
        },
    },
});

function App() {
    useEffect(() => {
        // Connect to WebSocket on mount
        wsService.connect();

        return () => {
            // Disconnect on unmount
            wsService.disconnect();
        };
    }, []);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <Box
                    sx={{
                        bgcolor: 'primary.main',
                        color: 'white',
                        p: 2,
                        textAlign: 'center',
                    }}
                >
                    <h1 style={{ margin: 0 }}>DSA Maps - Learn Algorithms in Real-Time</h1>
                    <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>
                        Interactive visualization of pathfinding, searching, and sorting algorithms
                    </p>
                </Box>

                {/* Main Content */}
                <Box sx={{ flex: 1, overflow: 'hidden' }}>
                    <Grid container sx={{ height: '100%' }}>
                        {/* Left Panel - Controls */}
                        <Grid item xs={12} md={3} sx={{ height: { xs: 'auto', md: '100%' } }}>
                            <ControlPanel />
                        </Grid>

                        {/* Center - Map */}
                        <Grid item xs={12} md={6} sx={{ height: { xs: '400px', md: '100%' } }}>
                            <MapView />
                        </Grid>

                        {/* Right Panel - Algorithm Steps */}
                        <Grid item xs={12} md={3} sx={{ height: { xs: 'auto', md: '100%' } }}>
                            <AlgorithmStepsPanel />
                        </Grid>
                    </Grid>
                </Box>
            </Box>
        </ThemeProvider>
    );
}

export default App;

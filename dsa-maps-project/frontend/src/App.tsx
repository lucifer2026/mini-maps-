/**
 * Main App component
 */
import { useEffect } from 'react';
import { CssBaseline, Box, Grid } from '@mui/material';
import MapView from '@/components/map/MapView';
import ControlPanel from '@/components/panels/ControlPanel';
import AlgorithmStepsPanel from '@/components/panels/AlgorithmStepsPanel';
import ThemeToggle from '@/components/common/ThemeToggle';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { wsService } from '@/services/websocket';

function AppContent() {
    useEffect(() => {
        // Connect to WebSocket on mount
        wsService.connect();

        return () => {
            // Disconnect on unmount
            wsService.disconnect();
        };
    }, []);

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box
                sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    p: 3,
                    textAlign: 'center',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(45deg, rgba(255,255,255,0.1) 0%, transparent 100%)',
                        pointerEvents: 'none',
                    },
                }}
            >
                <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}>
                    <ThemeToggle />
                </Box>
                <h1 style={{
                    margin: 0,
                    fontSize: '2rem',
                    fontWeight: 700,
                    letterSpacing: '-0.5px',
                    textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                }}>
                    🗺️ DSA Maps - Learn Algorithms in Real-Time
                </h1>
                <p style={{
                    margin: '8px 0 0 0',
                    fontSize: '0.95rem',
                    opacity: 0.95,
                    fontWeight: 400,
                }}>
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
    );
}

function App() {
    return (
        <ThemeProvider>
            <CssBaseline />
            <AppContent />
        </ThemeProvider>
    );
}

export default App;


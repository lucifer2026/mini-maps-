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
            main: '#3b82f6',
            light: '#60a5fa',
            dark: '#2563eb',
        },
        secondary: {
            main: '#8b5cf6',
            light: '#a78bfa',
            dark: '#7c3aed',
        },
        background: {
            default: '#0f172a',
            paper: '#1e293b',
        },
        success: {
            main: '#10b981',
        },
        error: {
            main: '#ef4444',
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontWeight: 700,
        },
        h6: {
            fontWeight: 600,
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    textTransform: 'none',
                    fontWeight: 600,
                    transition: 'all 0.3s ease',
                },
                contained: {
                    boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.39)',
                    '&:hover': {
                        boxShadow: '0 6px 20px rgba(59, 130, 246, 0.5)',
                        transform: 'translateY(-2px)',
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    backdropFilter: 'blur(10px)',
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                    },
                },
            },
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
        </ThemeProvider>
    );
}

export default App;

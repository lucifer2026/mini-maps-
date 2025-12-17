/**
 * Theme Context for Dark/Light Mode
 */
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme, Theme } from '@mui/material';
import { ThemeMode } from '@/types';

interface ThemeContextType {
    mode: ThemeMode;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};

const createAppTheme = (mode: ThemeMode): Theme => {
    return createTheme({
        palette: {
            mode,
            primary: {
                main: mode === 'dark' ? '#3b82f6' : '#2563eb',
                light: '#60a5fa',
                dark: '#1e40af',
            },
            secondary: {
                main: mode === 'dark' ? '#8b5cf6' : '#7c3aed',
                light: '#a78bfa',
                dark: '#6d28d9',
            },
            background: {
                default: mode === 'dark' ? '#0f172a' : '#f8fafc',
                paper: mode === 'dark' ? '#1e293b' : '#ffffff',
            },
            success: {
                main: '#10b981',
            },
            error: {
                main: '#ef4444',
            },
            text: {
                primary: mode === 'dark' ? '#f1f5f9' : '#0f172a',
                secondary: mode === 'dark' ? '#cbd5e1' : '#475569',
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
                        boxShadow: mode === 'dark'
                            ? '0 4px 14px 0 rgba(59, 130, 246, 0.39)'
                            : '0 4px 14px 0 rgba(37, 99, 235, 0.39)',
                        '&:hover': {
                            boxShadow: mode === 'dark'
                                ? '0 6px 20px rgba(59, 130, 246, 0.5)'
                                : '0 6px 20px rgba(37, 99, 235, 0.5)',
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
                        background: mode === 'dark'
                            ? 'rgba(30, 41, 59, 0.8)'
                            : 'rgba(255, 255, 255, 0.9)',
                        border: mode === 'dark'
                            ? '1px solid rgba(255, 255, 255, 0.1)'
                            : '1px solid rgba(0, 0, 0, 0.1)',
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
};

interface ThemeProviderProps {
    children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
    const [mode, setMode] = useState<ThemeMode>(() => {
        // Get theme from localStorage or default to dark
        const savedTheme = localStorage.getItem('theme') as ThemeMode;
        return savedTheme || 'dark';
    });

    const toggleTheme = () => {
        setMode((prevMode) => {
            const newMode = prevMode === 'dark' ? 'light' : 'dark';
            localStorage.setItem('theme', newMode);
            return newMode;
        });
    };

    useEffect(() => {
        // Update body class for global styling
        document.body.className = mode;
    }, [mode]);

    const theme = createAppTheme(mode);

    return (
        <ThemeContext.Provider value={{ mode, toggleTheme }}>
            <MuiThemeProvider theme={theme}>
                {children}
            </MuiThemeProvider>
        </ThemeContext.Provider>
    );
}

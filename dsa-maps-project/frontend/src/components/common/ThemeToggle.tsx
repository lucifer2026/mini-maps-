/**
 * Theme Toggle Button
 */
import { IconButton, Tooltip } from '@mui/material';
import { useTheme } from '@/contexts/ThemeContext';

export default function ThemeToggle() {
    const { mode, toggleTheme } = useTheme();

    return (
        <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
            <IconButton
                onClick={toggleTheme}
                sx={{
                    color: 'inherit',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                        transform: 'rotate(180deg)',
                    },
                }}
            >
                {mode === 'dark' ? (
                    <span style={{ fontSize: '1.5rem' }}>☀️</span>
                ) : (
                    <span style={{ fontSize: '1.5rem' }}>🌙</span>
                )}
            </IconButton>
        </Tooltip>
    );
}

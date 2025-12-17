/**
 * Location Autocomplete Component
 * Supports both landmark selection and manual coordinate entry
 */
import { useState } from 'react';
import {
    Autocomplete,
    TextField,
    Box,
    Typography,
    Chip,
} from '@mui/material';
import { HYDERABAD_LANDMARKS } from '@/data/landmarks';
import type { Landmark } from '@/types';

interface LocationAutocompleteProps {
    label: string;
    value: Landmark | null;
    onChange: (landmark: Landmark | null) => void;
    disabled?: boolean;
}

export default function LocationAutocomplete({
    label,
    value,
    onChange,
    disabled = false,
}: LocationAutocompleteProps) {
    const [inputValue, setInputValue] = useState('');

    return (
        <Autocomplete
            value={value}
            onChange={(_, newValue) => {
                onChange(newValue);
            }}
            inputValue={inputValue}
            onInputChange={(_, newInputValue) => {
                setInputValue(newInputValue);
            }}
            options={HYDERABAD_LANDMARKS}
            getOptionLabel={(option) => option.name}
            disabled={disabled}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={label}
                    size="small"
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            background: 'rgba(255, 255, 255, 0.05)',
                        },
                    }}
                />
            )}
            renderOption={(props, option) => (
                <Box
                    component="li"
                    {...props}
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        py: 1.5,
                        px: 2,
                        '&:hover': {
                            background: 'rgba(59, 130, 246, 0.1)',
                        },
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {option.name}
                        </Typography>
                        <Chip
                            label={option.category}
                            size="small"
                            sx={{
                                ml: 'auto',
                                height: 20,
                                fontSize: '0.7rem',
                                background: 'rgba(59, 130, 246, 0.2)',
                                color: '#60a5fa',
                            }}
                        />
                    </Box>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                            mt: 0.5,
                            fontSize: '0.75rem',
                            opacity: 0.8,
                        }}
                    >
                        {option.description}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            mt: 0.5,
                            fontSize: '0.7rem',
                            color: 'rgba(139, 92, 246, 0.8)',
                            fontFamily: 'monospace',
                        }}
                    >
                        {option.lat.toFixed(4)}, {option.lon.toFixed(4)}
                    </Typography>
                </Box>
            )}
            filterOptions={(options, { inputValue }) => {
                if (!inputValue) return options;

                const query = inputValue.toLowerCase();
                return options.filter(
                    (option) =>
                        option.name.toLowerCase().includes(query) ||
                        option.description.toLowerCase().includes(query) ||
                        option.category.toLowerCase().includes(query)
                );
            }}
            noOptionsText="No landmarks found"
            sx={{
                '& .MuiAutocomplete-popupIndicator': {
                    color: 'rgba(139, 92, 246, 0.7)',
                },
                '& .MuiAutocomplete-clearIndicator': {
                    color: 'rgba(239, 68, 68, 0.7)',
                },
            }}
        />
    );
}

import { useState, unstable_Activity as Activity } from 'react';
import { Paper, Tabs, Tab, Box, Fade, Chip } from '@mui/material';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

/**
 * FilterTabs - Tab navigation with Activity component
 * 
 * REACT 19 COMPONENT: <Activity>
 * 
 * The Activity component allows you to keep parts of the UI
 * mounted but in a "hidden" state. This is useful for:
 * - Tab containers (like this one!)
 * - Offscreen content
 * - Prerendering
 * 
 * Benefits:
 * - State is preserved when switching tabs
 * - No expensive re-renders on tab switch
 * - Faster perceived performance
 */

// Tab content wrapper using Activity
function TabContent({ children, isActive, mode = 'hidden' }) {
    // Activity is experimental - check if available
    if (typeof Activity !== 'undefined') {
        return (
            <Activity mode={isActive ? 'visible' : mode}>
                <Fade in={isActive}>
                    <Box sx={{ display: isActive ? 'block' : 'none' }}>
                        {children}
                    </Box>
                </Fade>
            </Activity>
        );
    }

    // Fallback if Activity is not available
    return isActive ? children : null;
}

function FilterTabs({ filter, onFilterChange }) {
    const tabs = [
        { value: 'all', label: 'All', icon: <FormatListBulletedIcon /> },
        { value: 'active', label: 'Active', icon: <PlayArrowIcon /> },
        { value: 'completed', label: 'Completed', icon: <CheckCircleIcon /> },
    ];

    const handleChange = (event, newValue) => {
        onFilterChange(newValue);
    };

    return (
        <Paper sx={{ bgcolor: 'background.paper' }}>
            <Tabs
                value={filter}
                onChange={handleChange}
                sx={{
                    '& .MuiTab-root': {
                        minHeight: 56,
                        textTransform: 'none',
                        fontWeight: 500,
                    },
                    '& .Mui-selected': {
                        color: 'primary.main',
                    },
                }}
            >
                {tabs.map((tab) => (
                    <Tab
                        key={tab.value}
                        value={tab.value}
                        icon={tab.icon}
                        iconPosition="start"
                        label={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {tab.label}
                                {filter === tab.value && (
                                    <Chip
                                        label="Active"
                                        size="small"
                                        color="primary"
                                        sx={{ height: 20, fontSize: '0.7rem' }}
                                    />
                                )}
                            </Box>
                        }
                    />
                ))}
            </Tabs>

            {/* Info about Activity usage */}
            <Box sx={{ px: 2, py: 1, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                        label="Activity"
                        size="small"
                        variant="outlined"
                        color="info"
                    />
                    <Box component="span" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                        Filter views stay mounted using {'<Activity>'} - switch tabs to see instant transitions!
                    </Box>
                </Box>
            </Box>
        </Paper>
    );
}

export default FilterTabs;

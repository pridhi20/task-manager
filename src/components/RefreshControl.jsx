import { useState, useEffect } from 'react';
import { Button, Chip, Box, Tooltip } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CachedIcon from '@mui/icons-material/Cached';
import WarningIcon from '@mui/icons-material/Warning';

// Cache utilities
import { getCacheSignal, getCacheStatus } from '../utils/cache';

/**
 * RefreshControl - Refresh button with cache status
 * 
 * REACT 19 CONCEPT: cacheSignal
 * 
 * cacheSignal is a pattern for coordinating cache invalidation.
 * When data needs to be refreshed:
 * 1. Signal is invalidated (version incremented)
 * 2. All cached data associated with old signal is stale
 * 3. Components refetch fresh data
 * 
 * This component shows:
 * - Current cache status (fresh/stale)
 * - Signal version
 * - Button to invalidate and refresh
 */
function RefreshControl({ onRefresh }) {
    const [cacheStatus, setCacheStatus] = useState(getCacheStatus());
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Poll cache status to show updates
    useEffect(() => {
        const interval = setInterval(() => {
            setCacheStatus(getCacheStatus());
        }, 500);

        return () => clearInterval(interval);
    }, []);

    const handleRefresh = async () => {
        setIsRefreshing(true);

        // Trigger parent's refresh (which invalidates cache)
        onRefresh();

        // Update local status
        setTimeout(() => {
            setCacheStatus(getCacheStatus());
            setIsRefreshing(false);
        }, 100);
    };

    const signal = cacheStatus.signal;
    const isStale = !signal.isValid;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Cache status chip */}
            <Tooltip title={`Cache version: ${signal.version}${signal.invalidatedAt ? ` | Last refresh: ${signal.invalidatedAt}` : ''}`}>
                <Chip
                    icon={isStale ? <WarningIcon /> : <CachedIcon />}
                    label={isStale ? 'Stale' : 'Fresh'}
                    color={isStale ? 'warning' : 'success'}
                    size="small"
                    variant="outlined"
                />
            </Tooltip>

            {/* Refresh button */}
            <Tooltip title="Invalidate cache and refresh tasks">
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={
                        <RefreshIcon
                            sx={{
                                animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
                                '@keyframes spin': {
                                    from: { transform: 'rotate(0deg)' },
                                    to: { transform: 'rotate(360deg)' },
                                },
                            }}
                        />
                    }
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                >
                    Refresh
                </Button>
            </Tooltip>
        </Box>
    );
}

export default RefreshControl;

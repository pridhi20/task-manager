import { useState, Suspense, useCallback, useRef } from 'react';
import { Box, Paper, Typography, Skeleton, Alert, Switch, FormControlLabel, Chip } from '@mui/material';

// Components
import AddTaskForm from './components/AddTaskForm';
import TaskList from './components/TaskList';
import FilterTabs from './components/FilterTabs';
import RefreshControl from './components/RefreshControl';

// API
import { fetchTasks, setErrorRate } from './utils/api';
import { invalidateCache, validateCache } from './utils/cache';

/**
 * TaskManager - Main component
 * 
 * This is the orchestrator that:
 * 1. Manages the tasks promise for use() hook
 * 2. Handles adding new tasks
 * 3. Passes update/delete handlers to children
 * 4. Controls error simulation mode
 */
function TaskManager() {
    // State
    const [tasksPromise, setTasksPromise] = useState(() => fetchTasks());
    const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'completed'
    const [errorMode, setErrorMode] = useState(false);
    const [localTasks, setLocalTasks] = useState([]); // For optimistic updates
    const [isInitialized, setIsInitialized] = useState(false);

    // Key for forcing re-render of Suspense boundary
    const [refreshKey, setRefreshKey] = useState(0);

    // Toggle error simulation
    const handleErrorModeChange = (event) => {
        const enabled = event.target.checked;
        setErrorMode(enabled);
        setErrorRate(enabled ? 0.8 : 0); // 80% failure rate when enabled
    };

    // Refresh tasks from server (cacheSignal demo)
    const handleRefresh = useCallback(() => {
        invalidateCache();
        setTasksPromise(fetchTasks());
        setRefreshKey(k => k + 1);
    }, []);

    // Called when new task is successfully added
    const handleTaskAdded = useCallback((newTask) => {
        setLocalTasks(prev => [...prev, newTask]);
        validateCache();
    }, []);

    // Called when tasks are loaded from server
    const handleTasksLoaded = useCallback((serverTasks) => {
        if (!isInitialized) {
            setLocalTasks(serverTasks);
            setIsInitialized(true);
        }
    }, [isInitialized]);

    // Update local tasks (for optimistic updates)
    const updateLocalTasks = useCallback((updateFn) => {
        setLocalTasks(updateFn);
    }, []);

    return (
        <Box>
            {/* Header Section */}
            <Paper sx={{ p: 3, mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Typography variant="h5" color="primary">
                        📋 My Tasks
                    </Typography>

                    {/* Controls */}
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={errorMode}
                                    onChange={handleErrorModeChange}
                                    color="error"
                                />
                            }
                            label={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <span>Error Mode</span>
                                    {errorMode && <Chip label="ON" color="error" size="small" />}
                                </Box>
                            }
                        />

                        {/* cacheSignal: RefreshControl shows cache status */}
                        <RefreshControl onRefresh={handleRefresh} />
                    </Box>
                </Box>

                {errorMode && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        Error mode enabled - 80% of server requests will fail. Watch the optimistic rollback!
                    </Alert>
                )}
            </Paper>

            {/* Add Task Form - useFormStatus + useActionState */}
            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                    ➕ Add New Task
                </Typography>
                <AddTaskForm onTaskAdded={handleTaskAdded} />
            </Paper>

            {/* Filter Tabs - Activity component */}
            <FilterTabs filter={filter} onFilterChange={setFilter} />

            {/* Task List - use() + useOptimistic */}
            <Paper sx={{ p: 3, mt: 3 }}>
                <Suspense
                    key={refreshKey}
                    fallback={
                        <Box>
                            <Skeleton variant="rounded" height={60} sx={{ mb: 1 }} />
                            <Skeleton variant="rounded" height={60} sx={{ mb: 1 }} />
                            <Skeleton variant="rounded" height={60} />
                        </Box>
                    }
                >
                    <TaskList
                        tasksPromise={tasksPromise}
                        filter={filter}
                        localTasks={localTasks}
                        onTasksLoaded={handleTasksLoaded}
                        updateLocalTasks={updateLocalTasks}
                        isInitialized={isInitialized}
                    />
                </Suspense>
            </Paper>

            {/* Hooks Usage Legend */}
            <Paper sx={{ p: 2, mt: 3, bgcolor: 'background.default' }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    🎯 React 19 Hooks Used:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip size="small" label="useFormStatus → Form submit" variant="outlined" />
                    <Chip size="small" label="useActionState → Add task" variant="outlined" />
                    <Chip size="small" label="useOptimistic → Complete/Delete" variant="outlined" />
                    <Chip size="small" label="use() → Load tasks" variant="outlined" />
                    <Chip size="small" label="Activity → Filter tabs" variant="outlined" />
                    <Chip size="small" label="cacheSignal → Refresh" variant="outlined" />
                    <Chip size="small" label="useEffectEvent → Auto-save" variant="outlined" />
                </Box>
            </Paper>
        </Box>
    );
}

export default TaskManager;

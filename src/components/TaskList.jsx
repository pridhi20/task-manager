import { use, useOptimistic, useTransition } from 'react';
import { Box, Typography, Alert } from '@mui/material';

// Components
import TaskItem from './TaskItem';

// API
import { updateTask, deleteTask } from '../utils/api';

/**
 * TaskList - Main task list component
 * 
 * REACT 19 HOOKS USED:
 * 1. use() - Unwrap the tasks promise from server
 * 2. useOptimistic - Instant UI updates for complete/delete
 * 
 * This component demonstrates practical usage of these hooks
 * in a real task management scenario.
 */
function TaskList({ tasksPromise, filter, localTasks, onTasksLoaded, updateLocalTasks, isInitialized }) {
    /**
     * REACT 19 HOOK: use()
     * 
     * Reads the value from a Promise.
     * - Suspends the component until Promise resolves
     * - Works with Suspense boundary in parent
     * - Can be called conditionally (unlike other hooks!)
     * 
     * Here we use it to fetch initial tasks from "server"
     */
    const serverTasks = use(tasksPromise);

    // Sync server tasks to parent on first load only
    if (!isInitialized && serverTasks.length > 0) {
        // Use setTimeout to avoid state update during render
        setTimeout(() => onTasksLoaded(serverTasks), 0);
    }

    // Use local tasks after initialization (even if empty)
    const currentTasks = isInitialized ? localTasks : serverTasks;

    /**
     * REACT 19 HOOK: useOptimistic
     * 
     * Creates an optimistic version of state that updates
     * immediately, before async operation completes.
     * 
     * Arguments:
     * 1. The actual state
     * 2. Reducer function (currentState, optimisticValue) => newState
     * 
     * If the async operation fails, it reverts to actual state.
     */
    const [optimisticTasks, addOptimisticUpdate] = useOptimistic(
        currentTasks,
        (tasks, update) => {
            if (update.type === 'complete') {
                // Toggle completion status instantly
                return tasks.map(task =>
                    task.id === update.id
                        ? { ...task, completed: !task.completed, syncing: true }
                        : task
                );
            }
            if (update.type === 'delete') {
                // Remove task instantly
                return tasks.filter(task => task.id !== update.id);
            }
            return tasks;
        }
    );

    // For non-blocking updates
    const [isPending, startTransition] = useTransition();

    /**
     * Handle task completion toggle
     * Uses optimistic update for instant feedback
     */
    async function handleToggleComplete(taskId, currentCompleted) {
        startTransition(async () => {
            // Apply optimistic update immediately
            addOptimisticUpdate({ type: 'complete', id: taskId });

            try {
                // Send to server
                await updateTask(taskId, { completed: !currentCompleted });

                // Update local state on success
                updateLocalTasks(tasks =>
                    tasks.map(task =>
                        task.id === taskId
                            ? { ...task, completed: !task.completed, syncing: false }
                            : task
                    )
                );
            } catch (error) {
                // On error, optimistic state reverts automatically!
                console.error('Failed to update:', error.message);
                // The UI will show the original state
            }
        });
    }

    /**
     * Handle task deletion
     * Uses optimistic update for instant removal
     */
    async function handleDelete(taskId) {
        startTransition(async () => {
            // Apply optimistic update - remove immediately
            addOptimisticUpdate({ type: 'delete', id: taskId });

            try {
                // Send to server
                await deleteTask(taskId);

                // Update local state on success
                updateLocalTasks(tasks => tasks.filter(task => task.id !== taskId));
            } catch (error) {
                // On error, the deleted task reappears!
                console.error('Failed to delete:', error.message);
            }
        });
    }

    // Filter tasks based on current filter
    const filteredTasks = optimisticTasks.filter(task => {
        if (filter === 'active') return !task.completed;
        if (filter === 'completed') return task.completed;
        return true; // 'all'
    });

    // Empty state
    if (filteredTasks.length === 0) {
        return (
            <Alert severity="info">
                {filter === 'all'
                    ? 'No tasks yet. Add one above!'
                    : filter === 'active'
                        ? 'No active tasks. Great job!'
                        : 'No completed tasks yet.'}
            </Alert>
        );
    }

    return (
        <Box>
            {/* Task count */}
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Showing {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
                {isPending && ' (syncing...)'}
            </Typography>

            {/* Task items */}
            {filteredTasks.map(task => (
                <TaskItem
                    key={task.id}
                    task={task}
                    onToggleComplete={handleToggleComplete}
                    onDelete={handleDelete}
                />
            ))}
        </Box>
    );
}

export default TaskList;

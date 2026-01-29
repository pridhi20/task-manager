import {
    Card,
    CardContent,
    Box,
    Typography,
    IconButton,
    Checkbox,
    Chip,
    Tooltip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import SyncIcon from '@mui/icons-material/Sync';

/**
 * TaskItem - Individual task component
 * 
 * Displays a single task with:
 * - Checkbox to toggle completion
 * - Title and description
 * - Priority badge
 * - Delete button
 * - Syncing indicator (shown during optimistic updates)
 */
function TaskItem({ task, onToggleComplete, onDelete }) {
    // Priority colors
    const priorityColors = {
        low: 'success',
        medium: 'warning',
        high: 'error',
    };

    const priorityEmoji = {
        low: '🟢',
        medium: '🟡',
        high: '🔴',
    };

    return (
        <Card
            variant="outlined"
            sx={{
                mb: 1.5,
                bgcolor: task.syncing ? 'action.hover' : 'background.default',
                opacity: task.syncing ? 0.8 : 1,
                borderColor: task.syncing ? 'warning.main' : 'divider',
                borderStyle: task.syncing ? 'dashed' : 'solid',
                transition: 'all 0.3s ease',
                '&:hover': {
                    borderColor: 'primary.main',
                },
            }}
        >
            <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {/* Checkbox */}
                    <Checkbox
                        checked={task.completed}
                        onChange={() => onToggleComplete(task.id, task.completed)}
                        color="primary"
                        sx={{
                            '&.Mui-checked': {
                                color: 'success.main',
                            },
                        }}
                    />

                    {/* Task content */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            variant="body1"
                            sx={{
                                textDecoration: task.completed ? 'line-through' : 'none',
                                color: task.completed ? 'text.secondary' : 'text.primary',
                            }}
                        >
                            {task.title}
                        </Typography>

                        {task.description && (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    mt: 0.5,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {task.description}
                            </Typography>
                        )}
                    </Box>

                    {/* Syncing indicator */}
                    {task.syncing && (
                        <Chip
                            icon={<SyncIcon sx={{ animation: 'spin 1s linear infinite', '@keyframes spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } } }} />}
                            label="Syncing..."
                            size="small"
                            color="warning"
                            variant="outlined"
                        />
                    )}

                    {/* Priority badge */}
                    <Tooltip title={`${task.priority} priority`}>
                        <Chip
                            label={`${priorityEmoji[task.priority]} ${task.priority}`}
                            size="small"
                            color={priorityColors[task.priority]}
                            variant="outlined"
                        />
                    </Tooltip>

                    {/* Delete button */}
                    <Tooltip title="Delete task">
                        <IconButton
                            onClick={() => onDelete(task.id)}
                            color="error"
                            size="small"
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </CardContent>
        </Card>
    );
}

export default TaskItem;

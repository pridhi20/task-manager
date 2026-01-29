import { useFormStatus } from 'react-dom';
import { useActionState, useState, useEffect, useCallback, useRef } from 'react';
import {
    Box,
    TextField,
    Button,
    CircularProgress,
    Alert,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SaveIcon from '@mui/icons-material/Save';

// API
import { createTask } from '../utils/api';

/**
 * SubmitButton - Uses useFormStatus
 * 
 * REACT 19 HOOK: useFormStatus
 * This hook reads the status of the parent <form>.
 * It returns { pending, data, method, action }
 * 
 * Use case: Show loading spinner in submit button
 * without passing isPending prop from parent.
 */
function SubmitButton() {
    // useFormStatus must be used inside a <form>
    const { pending } = useFormStatus();

    return (
        <Button
            type="submit"
            variant="contained"
            disabled={pending}
            startIcon={pending ? <CircularProgress size={20} color="inherit" /> : <AddIcon />}
            sx={{ minWidth: 140 }}
        >
            {pending ? 'Adding...' : 'Add Task'}
        </Button>
    );
}

/**
 * FormStatusIndicator - Shows form status in real-time
 */
function FormStatusIndicator() {
    const { pending, data } = useFormStatus();

    if (!pending) return null;

    return (
        <Chip
            icon={<CircularProgress size={14} />}
            label="Submitting to server..."
            color="warning"
            size="small"
            sx={{ ml: 2 }}
        />
    );
}

/**
 * DraftIndicator - Shows when there's unsaved draft
 * Uses useEffectEvent concept for auto-save
 */
function DraftIndicator({ hasDraft }) {
    if (!hasDraft) return null;

    return (
        <Chip
            icon={<SaveIcon />}
            label="Draft saved"
            color="info"
            size="small"
            variant="outlined"
        />
    );
}

/**
 * AddTaskForm - Main form component
 * 
 * REACT 19 HOOK: useActionState
 * Manages form action state including:
 * - pending state
 * - last action result
 * - error handling
 * 
 * Combined with useFormStatus for submit button.
 */
function AddTaskForm({ onTaskAdded }) {
    // Local state for controlled inputs
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [hasDraft, setHasDraft] = useState(false);

    // Ref to track if we should save to localStorage
    const saveTimeoutRef = useRef(null);

    /**
     * REACT 19 HOOK: useActionState
     * 
     * Arguments:
     * 1. Action function (receives prevState and formData)
     * 2. Initial state
     * 
     * Returns: [state, formAction, isPending]
     */
    const [state, formAction, isPending] = useActionState(
        async (prevState, formData) => {
            // Get form data
            const taskData = {
                title: formData.get('title'),
                description: formData.get('description'),
                priority: formData.get('priority'),
            };

            try {
                // Call API
                const newTask = await createTask(taskData);

                // Notify parent
                onTaskAdded(newTask);

                // Clear draft from localStorage
                localStorage.removeItem('taskDraft');

                return {
                    status: 'success',
                    message: `Task "${newTask.title}" added!`,
                    taskId: newTask.id,
                };
            } catch (error) {
                return {
                    status: 'error',
                    message: error.message,
                };
            }
        },
        { status: 'idle', message: '' }
    );

    // Clear form on success
    useEffect(() => {
        if (state.status === 'success') {
            setTitle('');
            setDescription('');
            setPriority('medium');
            setHasDraft(false);
        }
    }, [state.status, state.taskId]);

    /**
     * REACT 19 CONCEPT: useEffectEvent (simulated)
     * 
     * Auto-save draft to localStorage.
     * The key benefit: we can access latest title/description
     * without needing them in the effect dependency array.
     */
    const saveDraft = useCallback(() => {
        if (title || description) {
            localStorage.setItem('taskDraft', JSON.stringify({ title, description, priority }));
            setHasDraft(true);
            console.log('[Auto-save] Draft saved:', { title, description });
        }
    }, [title, description, priority]);

    // Auto-save with debounce
    useEffect(() => {
        if (title || description) {
            // Clear previous timeout
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }

            // Set new timeout for auto-save
            saveTimeoutRef.current = setTimeout(() => {
                saveDraft();
            }, 1000); // Save after 1 second of no typing
        }

        return () => {
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }
        };
    }, [title, description, saveDraft]);

    // Load draft on mount
    useEffect(() => {
        const draft = localStorage.getItem('taskDraft');
        if (draft) {
            try {
                const { title: t, description: d, priority: p } = JSON.parse(draft);
                setTitle(t || '');
                setDescription(d || '');
                setPriority(p || 'medium');
                setHasDraft(true);
            } catch (e) {
                // Invalid draft, ignore
            }
        }
    }, []);

    return (
        <Box>
            {/* Form with action */}
            <form action={formAction}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* Title input */}
                    <TextField
                        name="title"
                        label="Task Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        fullWidth
                        disabled={isPending}
                        placeholder="What needs to be done?"
                    />

                    {/* Description input */}
                    <TextField
                        name="description"
                        label="Description (optional)"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        fullWidth
                        disabled={isPending}
                        multiline
                        rows={2}
                        placeholder="Add more details..."
                    />

                    {/* Priority select */}
                    <FormControl sx={{ minWidth: 150 }}>
                        <InputLabel>Priority</InputLabel>
                        <Select
                            name="priority"
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            label="Priority"
                            disabled={isPending}
                        >
                            <MenuItem value="low">🟢 Low</MenuItem>
                            <MenuItem value="medium">🟡 Medium</MenuItem>
                            <MenuItem value="high">🔴 High</MenuItem>
                        </Select>
                    </FormControl>

                    {/* Submit button row */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {/* useFormStatus is used inside SubmitButton */}
                        <SubmitButton />

                        {/* Form status indicator */}
                        <FormStatusIndicator />

                        {/* Draft indicator */}
                        <DraftIndicator hasDraft={hasDraft && !isPending} />
                    </Box>
                </Box>
            </form>

            {/* Result message */}
            {state.status !== 'idle' && !isPending && (
                <Alert
                    severity={state.status === 'success' ? 'success' : 'error'}
                    icon={state.status === 'success' ? <CheckCircleIcon /> : undefined}
                    sx={{ mt: 2 }}
                    onClose={() => { }} // Allow dismissing
                >
                    {state.message}
                </Alert>
            )}
        </Box>
    );
}

export default AddTaskForm;

/**
 * Simulated API for Task Manager
 * 
 * This file simulates server API calls with configurable delays
 * and error rates. In a real app, these would be actual HTTP requests.
 */

// Simulated server data
let serverTasks = [
    { id: 1, title: 'Learn useFormStatus', description: 'Understand form submission states', priority: 'high', completed: false },
    { id: 2, title: 'Practice useOptimistic', description: 'Build UI with instant feedback', priority: 'high', completed: false },
    { id: 3, title: 'Explore use() hook', description: 'Read promises with Suspense', priority: 'medium', completed: true },
];

let nextId = 4;

// Configuration
export const API_CONFIG = {
    delay: 1500,        // Simulated network delay in ms
    errorRate: 0,       // Probability of error (0-1)
};

/**
 * Simulates network delay
 */
function delay(ms = API_CONFIG.delay) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Simulates random server error based on errorRate
 */
function maybeThrowError() {
    if (Math.random() < API_CONFIG.errorRate) {
        throw new Error('Server error: Please try again');
    }
}

/**
 * GET /api/tasks
 * Fetches all tasks from server
 */
export async function fetchTasks() {
    await delay();
    maybeThrowError();

    // Return a copy to simulate fresh data from server
    return serverTasks.map(task => ({ ...task }));
}

/**
 * POST /api/tasks
 * Creates a new task on server
 */
export async function createTask(taskData) {
    await delay();
    maybeThrowError();

    const newTask = {
        id: nextId++,
        title: taskData.title,
        description: taskData.description || '',
        priority: taskData.priority || 'medium',
        completed: false,
    };

    serverTasks.push(newTask);
    return newTask;
}

/**
 * PATCH /api/tasks/:id
 * Updates task completion status
 */
export async function updateTask(taskId, updates) {
    await delay();
    maybeThrowError();

    const taskIndex = serverTasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) {
        throw new Error('Task not found');
    }

    serverTasks[taskIndex] = { ...serverTasks[taskIndex], ...updates };
    return serverTasks[taskIndex];
}

/**
 * DELETE /api/tasks/:id
 * Deletes a task from server
 */
export async function deleteTask(taskId) {
    await delay();
    maybeThrowError();

    serverTasks = serverTasks.filter(t => t.id !== taskId);
    return { success: true };
}

/**
 * Helper to set error rate for demo purposes
 */
export function setErrorRate(rate) {
    API_CONFIG.errorRate = rate;
}

/**
 * Helper to set delay for demo purposes
 */
export function setDelay(ms) {
    API_CONFIG.delay = ms;
}

/**
 * Cache with Signal for Task Manager
 * 
 * This demonstrates the cacheSignal concept in React 19.
 * The signal tracks cache validity - when invalidated,
 * components know to refetch fresh data.
 */

// Cache storage
const cache = new Map();

// Cache signal - tracks if cache is valid
let cacheSignal = {
    version: 1,
    isValid: true,
    invalidatedAt: null,
};

/**
 * Get current cache signal
 * Components can check this to know if they should refetch
 */
export function getCacheSignal() {
    return { ...cacheSignal };
}

/**
 * Invalidate the cache
 * This marks all cached data as stale
 */
export function invalidateCache() {
    cacheSignal = {
        version: cacheSignal.version + 1,
        isValid: false,
        invalidatedAt: new Date().toLocaleTimeString(),
    };
    cache.clear();
    return cacheSignal;
}

/**
 * Mark cache as valid again (after refetch)
 */
export function validateCache() {
    cacheSignal.isValid = true;
}

/**
 * Get cached data
 */
export function getCached(key) {
    const entry = cache.get(key);
    if (entry && entry.signalVersion === cacheSignal.version) {
        return entry.data;
    }
    return null;
}

/**
 * Set cached data
 */
export function setCached(key, data) {
    cache.set(key, {
        data,
        signalVersion: cacheSignal.version,
        cachedAt: Date.now(),
    });
}

/**
 * Get cache status for display
 */
export function getCacheStatus() {
    return {
        entries: cache.size,
        signal: cacheSignal,
    };
}

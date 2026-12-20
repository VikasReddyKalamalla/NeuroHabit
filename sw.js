// sw.js - Service Worker for NeuroHabit Offline Support

const CACHE_NAME = 'neurohabit-v1.1.1';
const OFFLINE_URL = 'offline.html';

// Resources to cache for offline use
const CACHE_RESOURCES = [
    // Core pages
    '/',
    'index.html',
    'login.html',
    'dashboard.html',
    'neurotribe.html',
    'quest-mode.html',
    'analytics.html',
    'settings.html',
    'aicoach.html',
    
    // Core CSS
    'css/main.css',
    'css/home.css',
    'css/layout.css',
    'css/navigation-transitions.css',
    'components/header-nav/header-nav.css',
    'components/stat-card/stat-card.css',
    'components/empty-state/empty-state.css',
    
    // NeuroTribe specific resources
    'css/neurotribe.css',
    'css/tribe-themes.css',
    'css/community-feed.css',
    'css/mission-display.css',
    'css/leaderboard-system.css',
    
    // Core JavaScript
    'js/user-session.js',
    'js/session-sync-manager.js',
    'js/navigation-manager.js',
    'js/theme-init.js',
    
    // NeuroTribe JavaScript
    'js/neurotribe-data-models.js',
    'js/tribe-management.js',
    'js/community-feed.js',
    'js/neurotribe-performance.js',
    'js/neurotribe-init.js',
    
    // Assets
    'assets/default-avatar.png',
    'assets/placeholder.png',
    
    // Fonts and icons (if any)
    // Add any web fonts or icon files here
];

// Community-specific resources that should be cached
const COMMUNITY_CACHE_RESOURCES = [
    // Community feed data (will be cached dynamically)
    // Mission data (will be cached dynamically)
    // Tribe member data (will be cached dynamically)
];

// Install event - cache resources
self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Caching core resources...');
                return Promise.allSettled(
                    CACHE_RESOURCES.map((url) => cache.add(url).catch((err) => {
                        console.warn('Skipped caching resource:', url, err);
                    }))
                );
            })
            .then(() => {
                console.log('Core resources cached successfully');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Failed to cache resources:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker activated');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve cached resources when offline
self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip external requests
    if (url.origin !== location.origin) {
        return;
    }
    
    // Handle different types of requests
    if (isPageRequest(request)) {
        event.respondWith(handlePageRequest(request));
    } else if (isAPIRequest(request)) {
        event.respondWith(handleAPIRequest(request));
    } else if (isAssetRequest(request)) {
        event.respondWith(handleAssetRequest(request));
    } else {
        event.respondWith(handleGenericRequest(request));
    }
});

// Check if request is for a page
function isPageRequest(request) {
    return request.destination === 'document' || 
           request.url.endsWith('.html') ||
           request.url.endsWith('/');
}

// Check if request is for API/data
function isAPIRequest(request) {
    return request.url.includes('/api/') || 
           request.url.includes('neurotribe-data') ||
           request.url.includes('community-feed');
}

// Check if request is for assets
function isAssetRequest(request) {
    return request.destination === 'image' ||
           request.destination === 'style' ||
           request.destination === 'script' ||
           request.url.includes('/assets/') ||
           request.url.includes('/css/') ||
           request.url.includes('/js/');
}

// Handle page requests
async function handlePageRequest(request) {
    try {
        // Try network first for pages
        const networkResponse = await fetch(request);
        
        // Cache successful responses
        if (networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.log('Network failed for page, trying cache:', request.url);
        
        // Try cache
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline page if available
        const offlineResponse = await caches.match(OFFLINE_URL);
        if (offlineResponse) {
            return offlineResponse;
        }
        
        // Fallback response
        return new Response(
            createOfflineHTML(),
            {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'text/html' }
            }
        );
    }
}

// Handle API requests
async function handleAPIRequest(request) {
    try {
        // Try network first
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            // Cache successful API responses
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
            return networkResponse;
        }
        
        throw new Error('Network response not ok');
    } catch (error) {
        console.log('Network failed for API, trying cache:', request.url);
        
        // Try cache
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline data
        return createOfflineAPIResponse(request);
    }
}

// Handle asset requests
async function handleAssetRequest(request) {
    // Cache first strategy for assets
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }
    
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.log('Failed to fetch asset:', request.url);
        
        // Return placeholder for images
        if (request.destination === 'image') {
            return createPlaceholderImage();
        }
        
        throw error;
    }
}

// Handle generic requests
async function handleGenericRequest(request) {
    try {
        const networkResponse = await fetch(request);
        return networkResponse;
    } catch (error) {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        throw error;
    }
}

// Create offline HTML page
function createOfflineHTML() {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>NeuroHabit - Offline</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    margin: 0;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    text-align: center;
                }
                .offline-container {
                    max-width: 400px;
                    padding: 2rem;
                }
                .offline-icon {
                    font-size: 4rem;
                    margin-bottom: 1rem;
                }
                .offline-title {
                    font-size: 1.5rem;
                    margin-bottom: 1rem;
                    font-weight: 600;
                }
                .offline-message {
                    margin-bottom: 2rem;
                    opacity: 0.9;
                    line-height: 1.5;
                }
                .offline-button {
                    background: rgba(255, 255, 255, 0.2);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    color: white;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1rem;
                    transition: background 0.3s ease;
                }
                .offline-button:hover {
                    background: rgba(255, 255, 255, 0.3);
                }
            </style>
        </head>
        <body>
            <div class="offline-container">
                <div class="offline-icon">🧠</div>
                <h1 class="offline-title">You're Offline</h1>
                <p class="offline-message">
                    Don't worry! Your habits and progress are saved locally. 
                    You can continue using NeuroHabit with limited functionality.
                </p>
                <button class="offline-button" onclick="window.location.reload()">
                    Try Again
                </button>
            </div>
        </body>
        </html>
    `;
}

// Create offline API response
function createOfflineAPIResponse(request) {
    const url = new URL(request.url);
    
    // Return cached community data if available
    if (url.pathname.includes('community-feed')) {
        return new Response(
            JSON.stringify({
                items: [],
                cached: true,
                offline: true,
                message: 'Showing cached community content'
            }),
            {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
    
    // Return empty response for other API calls
    return new Response(
        JSON.stringify({
            error: 'Offline',
            message: 'This feature requires an internet connection'
        }),
        {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'application/json' }
        }
    );
}

// Create placeholder image
function createPlaceholderImage() {
    // Return a simple SVG placeholder
    const svg = `
        <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
            <rect width="100" height="100" fill="#e9ecef"/>
            <text x="50" y="50" text-anchor="middle" dy=".3em" fill="#6c757d" font-family="Arial, sans-serif" font-size="12">
                Image
            </text>
        </svg>
    `;
    
    return new Response(svg, {
        status: 200,
        statusText: 'OK',
        headers: { 'Content-Type': 'image/svg+xml' }
    });
}

// Message handling for cache updates
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    } else if (event.data && event.data.type === 'CACHE_COMMUNITY_DATA') {
        cacheCommunityData(event.data.data);
    } else if (event.data && event.data.type === 'CLEAR_CACHE') {
        clearCache();
    } else if (event.data && event.data.type === 'GET_CACHE_STATUS') {
        getCacheStatus().then(status => {
            event.ports[0].postMessage(status);
        });
    }
});

// Cache community data
async function cacheCommunityData(data) {
    try {
        const cache = await caches.open(CACHE_NAME);
        
        // Cache feed items
        if (data.feedItems) {
            const feedResponse = new Response(JSON.stringify(data.feedItems));
            await cache.put('/api/community-feed', feedResponse);
        }
        
        // Cache mission data
        if (data.missions) {
            const missionResponse = new Response(JSON.stringify(data.missions));
            await cache.put('/api/missions', missionResponse);
        }
        
        console.log('Community data cached successfully');
    } catch (error) {
        console.error('Failed to cache community data:', error);
    }
}

// Clear cache
async function clearCache() {
    try {
        const cacheNames = await caches.keys();
        await Promise.all(
            cacheNames.map(cacheName => caches.delete(cacheName))
        );
        console.log('All caches cleared');
    } catch (error) {
        console.error('Failed to clear cache:', error);
    }
}

// Get cache status
async function getCacheStatus() {
    try {
        const cache = await caches.open(CACHE_NAME);
        const keys = await cache.keys();
        
        return {
            cacheSize: keys.length,
            cacheName: CACHE_NAME,
            cachedResources: keys.map(request => request.url)
        };
    } catch (error) {
        console.error('Failed to get cache status:', error);
        return { error: 'Failed to get cache status' };
    }
}
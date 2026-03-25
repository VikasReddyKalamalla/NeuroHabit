// js/sw-registration.js - Service Worker Registration

/**
 * Service Worker Registration and Management
 * Handles offline support and caching for NeuroHabit
 */

class ServiceWorkerManager {
    constructor() {
        this.swRegistration = null;
        this.isOnline = navigator.onLine;
        this.init();
    }

    async init() {
        if ('serviceWorker' in navigator) {
            try {
                await this.registerServiceWorker();
                this.setupOnlineOfflineHandlers();
                this.setupCacheManagement();
                console.log('Service Worker Manager initialized');
            } catch (error) {
                console.error('Service Worker initialization failed:', error);
            }
        } else {
            console.log('Service Worker not supported');
        }
    }

    // Register service worker
    async registerServiceWorker() {
        try {
            this.swRegistration = await navigator.serviceWorker.register('/sw.js', {
                scope: '/'
            });

            console.log('Service Worker registered successfully');

            // Handle updates
            this.swRegistration.addEventListener('updatefound', () => {
                this.handleServiceWorkerUpdate();
            });

            // Check for existing service worker
            if (this.swRegistration.active) {
                console.log('Service Worker is active');
            }

        } catch (error) {
            console.error('Service Worker registration failed:', error);
            throw error;
        }
    }

    // Handle service worker updates
    handleServiceWorkerUpdate() {
        const newWorker = this.swRegistration.installing;
        
        if (newWorker) {
            newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    // New service worker is available
                    this.showUpdateNotification();
                }
            });
        }
    }

    // Show update notification to user
    showUpdateNotification() {
        // Create update notification
        const notification = document.createElement('div');
        notification.className = 'sw-update-notification';
        notification.innerHTML = `
            <div class="sw-update-notification__content">
                <div class="sw-update-notification__icon">🔄</div>
                <div class="sw-update-notification__text">
                    <div class="sw-update-notification__title">Update Available</div>
                    <div class="sw-update-notification__message">A new version of NeuroHabit is ready</div>
                </div>
                <div class="sw-update-notification__actions">
                    <button class="sw-update-notification__btn sw-update-notification__btn--primary" id="swUpdateBtn">
                        Update Now
                    </button>
                    <button class="sw-update-notification__btn sw-update-notification__btn--secondary" id="swDismissBtn">
                        Later
                    </button>
                </div>
            </div>
        `;

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .sw-update-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
                border: 1px solid #e9ecef;
                z-index: 10000;
                max-width: 400px;
                animation: slideInRight 0.3s ease-out;
            }
            
            .sw-update-notification__content {
                display: flex;
                align-items: center;
                padding: 16px;
                gap: 12px;
            }
            
            .sw-update-notification__icon {
                font-size: 24px;
                flex-shrink: 0;
            }
            
            .sw-update-notification__text {
                flex: 1;
            }
            
            .sw-update-notification__title {
                font-weight: 600;
                color: #1a1a1a;
                margin-bottom: 4px;
            }
            
            .sw-update-notification__message {
                font-size: 14px;
                color: #666;
            }
            
            .sw-update-notification__actions {
                display: flex;
                gap: 8px;
                flex-direction: column;
            }
            
            .sw-update-notification__btn {
                padding: 8px 16px;
                border-radius: 6px;
                border: none;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .sw-update-notification__btn--primary {
                background: #007bff;
                color: white;
            }
            
            .sw-update-notification__btn--primary:hover {
                background: #0056b3;
            }
            
            .sw-update-notification__btn--secondary {
                background: #f8f9fa;
                color: #666;
            }
            
            .sw-update-notification__btn--secondary:hover {
                background: #e9ecef;
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            [data-theme="dark"] .sw-update-notification {
                background: #2d3748;
                border-color: #4a5568;
            }
            
            [data-theme="dark"] .sw-update-notification__title {
                color: #f7fafc;
            }
            
            [data-theme="dark"] .sw-update-notification__message {
                color: #a0aec0;
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(notification);

        // Handle update button
        document.getElementById('swUpdateBtn').addEventListener('click', () => {
            this.updateServiceWorker();
            notification.remove();
        });

        // Handle dismiss button
        document.getElementById('swDismissBtn').addEventListener('click', () => {
            notification.remove();
        });

        // Auto-dismiss after 10 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 10000);
    }

    // Update service worker
    updateServiceWorker() {
        if (this.swRegistration && this.swRegistration.waiting) {
            this.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
            
            // Reload page after update
            navigator.serviceWorker.addEventListener('controllerchange', () => {
                window.location.reload();
            });
        }
    }

    // Setup online/offline handlers
    setupOnlineOfflineHandlers() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.handleOnlineStatus(true);
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.handleOnlineStatus(false);
        });

        // Initial status
        this.handleOnlineStatus(this.isOnline);
    }

    // Handle online/offline status
    handleOnlineStatus(isOnline) {
        document.body.classList.toggle('app-offline', !isOnline);
        document.body.classList.toggle('app-online', isOnline);

        // Show status notification
        this.showConnectionStatus(isOnline);

        // Sync data when coming back online
        if (isOnline && window.sessionSyncManager) {
            setTimeout(() => {
                window.sessionSyncManager.forceSync();
            }, 1000);
        }
    }

    // Show connection status
    showConnectionStatus(isOnline) {
        let statusElement = document.getElementById('connection-status');
        
        if (!statusElement) {
            statusElement = document.createElement('div');
            statusElement.id = 'connection-status';
            statusElement.className = 'connection-status';
            document.body.appendChild(statusElement);
        }

        const message = isOnline ? 'Back online' : 'You\'re offline';
        const statusClass = isOnline ? 'online' : 'offline';

        statusElement.textContent = message;
        statusElement.className = `connection-status connection-status--${statusClass} connection-status--visible`;

        // Hide after 3 seconds
        setTimeout(() => {
            statusElement.classList.remove('connection-status--visible');
        }, 3000);
    }

    // Setup cache management
    setupCacheManagement() {
        // Cache community data when it's updated
        document.addEventListener('communityDataUpdated', (event) => {
            this.cacheCommunityData(event.detail);
        });

        // Provide cache management methods
        window.swManager = {
            clearCache: () => this.clearCache(),
            getCacheStatus: () => this.getCacheStatus(),
            cacheCommunityData: (data) => this.cacheCommunityData(data)
        };
    }

    // Cache community data
    async cacheCommunityData(data) {
        if (this.swRegistration && this.swRegistration.active) {
            this.swRegistration.active.postMessage({
                type: 'CACHE_COMMUNITY_DATA',
                data: data
            });
        }
    }

    // Clear cache
    async clearCache() {
        if (this.swRegistration && this.swRegistration.active) {
            this.swRegistration.active.postMessage({
                type: 'CLEAR_CACHE'
            });
            
            console.log('Cache clear requested');
        }
    }

    // Get cache status
    async getCacheStatus() {
        return new Promise((resolve) => {
            if (this.swRegistration && this.swRegistration.active) {
                const messageChannel = new MessageChannel();
                
                messageChannel.port1.onmessage = (event) => {
                    resolve(event.data);
                };
                
                this.swRegistration.active.postMessage({
                    type: 'GET_CACHE_STATUS'
                }, [messageChannel.port2]);
            } else {
                resolve({ error: 'Service Worker not available' });
            }
        });
    }

    // Check if app is running in offline mode
    isOffline() {
        return !this.isOnline;
    }

    // Get service worker registration
    getRegistration() {
        return this.swRegistration;
    }
}

// Initialize service worker manager
document.addEventListener('DOMContentLoaded', () => {
    window.serviceWorkerManager = new ServiceWorkerManager();
});

// Export for use in other modules
window.ServiceWorkerManager = ServiceWorkerManager;
// js/page-init.js - Page Initialization and Synchronization

/**
 * Page Initialization Manager
 * Ensures all components are properly synchronized when switching between pages
 */

class PageInitManager {
    constructor() {
        this.initializationComplete = false;
        this.componentsReady = new Set();
        this.requiredComponents = ['userSession', 'habitManager'];
        this.init();
    }

    init() {
        console.log('PageInitManager: Starting initialization...');
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.startInitialization();
            });
        } else {
            this.startInitialization();
        }
    }

    startInitialization() {
        // Check if we're on a page that requires user session
        const currentPage = this.getCurrentPage();
        
        if (this.isProtectedPage(currentPage)) {
            this.initializeProtectedPage();
        } else {
            this.initializePublicPage();
        }
    }

    getCurrentPage() {
        const path = window.location.pathname;
        const filename = path.split('/').pop();
        
        if (filename === '' || filename === 'index.html') return 'home';
        if (filename === 'login.html') return 'login';
        if (filename === 'dashboard.html') return 'dashboard';
        if (filename === 'aicoach.html') return 'aicoach';
        if (filename === 'quest-mode.html') return 'quest-mode';
        if (filename === 'analytics.html') return 'analytics';
        if (filename === 'neurotribe.html') return 'neurotribe';
        if (filename === 'settings.html') return 'settings';
        
        return 'unknown';
    }

    isProtectedPage(page) {
        return page !== 'home' && page !== 'login' && page !== 'unknown';
    }

    initializeProtectedPage() {
        console.log('PageInitManager: Initializing protected page...');
        
        // Wait for user session to be ready
        this.waitForUserSession().then(() => {
            console.log('PageInitManager: User session ready');
            this.componentsReady.add('userSession');
            
            // Wait for habit manager to be ready
            this.waitForHabitManager().then(() => {
                console.log('PageInitManager: Habit manager ready');
                this.componentsReady.add('habitManager');
                
                // Force refresh all habit-related components
                this.refreshHabitComponents();
                
                // Mark initialization as complete
                this.initializationComplete = true;
                
                // Dispatch ready event
                document.dispatchEvent(new CustomEvent('pageInitComplete', {
                    detail: { page: this.getCurrentPage() }
                }));
                
                console.log('PageInitManager: Initialization complete');
            });
        });
    }

    initializePublicPage() {
        console.log('PageInitManager: Initializing public page...');
        this.initializationComplete = true;
        
        document.dispatchEvent(new CustomEvent('pageInitComplete', {
            detail: { page: this.getCurrentPage() }
        }));
    }

    async waitForUserSession() {
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds max wait
        
        while (!window.userSession && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        if (!window.userSession) {
            console.warn('PageInitManager: User session not ready after 5 seconds');
            return false;
        }
        
        // Wait for user to be logged in (if on protected page)
        attempts = 0;
        while (!window.userSession.currentUser && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        return window.userSession.currentUser !== null;
    }

    async waitForHabitManager() {
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds max wait
        
        while (!window.habitManager && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        return window.habitManager !== null;
    }

    refreshHabitComponents() {
        console.log('PageInitManager: Refreshing habit components...');
        
        // Force habit manager to reload and refresh all components
        if (window.habitManager) {
            setTimeout(() => {
                window.habitManager.reloadHabits();
                window.habitManager.refreshAllComponents();
            }, 100);
        }
        
        // Refresh individual components if they exist
        setTimeout(() => {
            // Refresh habit list
            if (window.habitList) {
                console.log('PageInitManager: Refreshing habit list');
                window.habitList.habits = window.habitManager ? window.habitManager.getHabits() : [];
                window.habitList.renderHabits();
            }
            
            // Refresh neuro mirror
            if (window.neuroMirror) {
                console.log('PageInitManager: Refreshing neuro mirror');
                window.neuroMirror.refresh();
            }
            
            // Refresh analytics
            if (window.analyticsManager) {
                console.log('PageInitManager: Refreshing analytics');
                window.analyticsManager.habits = window.habitManager ? window.habitManager.getHabits() : [];
                window.analyticsManager.updateStats();
            }
        }, 200);
    }

    // Public method to force refresh
    forceRefresh() {
        if (this.isProtectedPage(this.getCurrentPage())) {
            this.refreshHabitComponents();
        }
    }

    // Check if initialization is complete
    isReady() {
        return this.initializationComplete;
    }
}

// Create global instance
window.pageInitManager = new PageInitManager();

// Also provide a global refresh function
window.refreshAllComponents = function() {
    if (window.pageInitManager) {
        window.pageInitManager.forceRefresh();
    }
};

console.log('PageInitManager loaded');
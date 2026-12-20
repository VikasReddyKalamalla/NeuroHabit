// js/navigation-manager.js - Navigation Integration Manager

/**
 * Navigation Manager for seamless page transitions and session management
 * Ensures consistent user experience across all NeuroHabit pages
 */

class NavigationManager {
    constructor() {
        this.currentPage = this.getCurrentPageFromURL();
        this.transitionInProgress = false;
        this.loadingStates = new Map();
        this.init();
    }

    init() {
        this.setupNavigationListeners();
        this.setupLoadingStates();
        this.setupSessionManagement();
        this.updateActiveNavigation();
        this.preloadCriticalPages();
    }

    // Get current page from URL
    getCurrentPageFromURL() {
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

    // Setup navigation event listeners
    setupNavigationListeners() {
        // Handle all navigation links
        document.addEventListener('click', (event) => {
            const navLink = event.target.closest('.header-nav__link');
            if (navLink && !navLink.classList.contains('header-nav__link--active')) {
                event.preventDefault();
                this.handleNavigation(navLink);
            }
        });

        // Handle browser back/forward
        window.addEventListener('popstate', (event) => {
            this.handleBrowserNavigation(event);
        });

        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });

        // Handle before unload for data persistence
        window.addEventListener('beforeunload', () => {
            this.handleBeforeUnload();
        });
    }

    // Setup loading states for smooth transitions
    setupLoadingStates() {
        // Create loading overlay if it doesn't exist
        if (!document.getElementById('navigation-loading')) {
            const loadingOverlay = document.createElement('div');
            loadingOverlay.id = 'navigation-loading';
            loadingOverlay.className = 'navigation-loading';
            loadingOverlay.innerHTML = `
                <div class="navigation-loading__content">
                    <div class="navigation-loading__spinner"></div>
                    <div class="navigation-loading__text">Loading...</div>
                </div>
            `;
            document.body.appendChild(loadingOverlay);
        }
    }

    // Setup session management integration
    setupSessionManagement() {
        // Listen for session changes
        document.addEventListener('userSessionChanged', (event) => {
            this.handleSessionChange(event.detail.user);
        });

        document.addEventListener('userLoggedOut', () => {
            this.handleLogout();
        });

        // Validate session on page load
        this.validateSession();
    }

    // Handle navigation link clicks
    async handleNavigation(navLink) {
        if (this.transitionInProgress) return;

        const targetPage = navLink.getAttribute('data-page');
        const targetURL = navLink.getAttribute('href');

        if (!targetPage || !targetURL) return;

        // Check if user is logged in for protected pages
        if (!this.isPublicPage(targetPage) && !this.isUserLoggedIn()) {
            this.redirectToLogin();
            return;
        }

        this.transitionInProgress = true;
        
        try {
            // Show loading state
            this.showLoadingState(targetPage);
            
            // Prepare current page for transition
            await this.preparePageTransition(this.currentPage, targetPage);
            
            // Navigate to new page
            await this.navigateToPage(targetURL, targetPage);
            
        } catch (error) {
            console.error('Navigation error:', error);
            this.hideLoadingState();
            this.transitionInProgress = false;
        }
    }

    // Handle browser navigation (back/forward)
    handleBrowserNavigation(event) {
        const newPage = this.getCurrentPageFromURL();
        if (newPage !== this.currentPage) {
            this.currentPage = newPage;
            this.updateActiveNavigation();
            this.validatePageAccess();
        }
    }

    // Show loading state with smooth transition
    showLoadingState(targetPage) {
        const loadingOverlay = document.getElementById('navigation-loading');
        if (loadingOverlay) {
            const loadingText = loadingOverlay.querySelector('.navigation-loading__text');
            if (loadingText) {
                loadingText.textContent = this.getLoadingMessage(targetPage);
            }
            
            loadingOverlay.classList.add('navigation-loading--visible');
            
            // Add loading class to body for additional styling
            document.body.classList.add('navigation-loading-active');
        }
    }

    // Hide loading state
    hideLoadingState() {
        const loadingOverlay = document.getElementById('navigation-loading');
        if (loadingOverlay) {
            loadingOverlay.classList.remove('navigation-loading--visible');
            document.body.classList.remove('navigation-loading-active');
        }
    }

    // Get appropriate loading message for each page
    getLoadingMessage(targetPage) {
        const messages = {
            'dashboard': 'Loading your habits...',
            'aicoach': 'Preparing AI Coach...',
            'quest-mode': 'Loading quest world...',
            'analytics': 'Analyzing your progress...',
            'neurotribe': 'Connecting to your tribe...',
            'settings': 'Loading preferences...'
        };
        
        return messages[targetPage] || 'Loading...';
    }

    // Prepare current page for transition
    async preparePageTransition(fromPage, toPage) {
        // Save current page state
        await this.savePageState(fromPage);
        
        // Cleanup current page resources if needed
        this.cleanupPageResources(fromPage);
        
        // Pre-warm target page data if possible
        await this.prewarmPageData(toPage);
    }

    // Save current page state
    async savePageState(page) {
        try {
            switch (page) {
                case 'dashboard':
                    if (window.habitList) {
                        // Habits are automatically saved via user session
                        console.log('Dashboard state preserved');
                    }
                    break;
                    
                case 'neurotribe':
                    if (window.neuroTribeInit?.tribeProfile) {
                        // Tribe data is automatically saved via storage manager
                        console.log('NeuroTribe state preserved');
                    }
                    break;
                    
                case 'quest-mode':
                    if (window.questEngine) {
                        // Quest data is automatically saved
                        console.log('Quest Mode state preserved');
                    }
                    break;
                    
                case 'analytics':
                    if (window.analyticsManager) {
                        // Analytics data is automatically saved
                        console.log('Analytics state preserved');
                    }
                    break;
            }
        } catch (error) {
            console.error('Error saving page state:', error);
        }
    }

    // Cleanup page resources
    cleanupPageResources(page) {
        // Clear any intervals or timeouts that might be running
        switch (page) {
            case 'neurotribe':
                // Clear any community feed refresh intervals
                if (window.communityFeedManager?.refreshInterval) {
                    clearInterval(window.communityFeedManager.refreshInterval);
                }
                break;
                
            case 'quest-mode':
                // Clear any quest animation intervals
                if (window.questAnimations?.intervals) {
                    window.questAnimations.intervals.forEach(clearInterval);
                }
                break;
        }
    }

    // Pre-warm target page data
    async prewarmPageData(page) {
        if (!this.isUserLoggedIn()) return;
        
        try {
            switch (page) {
                case 'neurotribe':
                    // Pre-load tribe data
                    if (window.userSession && window.neuroTribeStorageManager) {
                        const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
                        if (tribeProfile) {
                            console.log('NeuroTribe data pre-warmed');
                        }
                    }
                    break;
                    
                case 'analytics':
                    // Pre-load analytics data
                    if (window.userSession) {
                        const habits = window.userSession.getUserData('neurohabit_habits') || [];
                        const profile = window.userSession.getUserData('neurohabit_profile') || {};
                        console.log('Analytics data pre-warmed');
                    }
                    break;
                    
                case 'quest-mode':
                    // Pre-load quest data
                    if (window.userSession) {
                        const questProfile = window.userSession.getUserData('neurohabit_quest_profile');
                        if (questProfile) {
                            console.log('Quest Mode data pre-warmed');
                        }
                    }
                    break;
            }
        } catch (error) {
            console.error('Error pre-warming page data:', error);
        }
    }

    // Navigate to new page
    async navigateToPage(url, targetPage) {
        // Add a small delay for smooth transition
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Navigate to the new page
        window.location.href = url;
    }

    // Update active navigation state
    updateActiveNavigation() {
        const navLinks = document.querySelectorAll('.header-nav__link');
        
        navLinks.forEach(link => {
            const linkPage = link.getAttribute('data-page');
            if (linkPage === this.currentPage) {
                link.classList.add('header-nav__link--active');
            } else {
                link.classList.remove('header-nav__link--active');
            }
        });
    }

    // Validate user session
    validateSession() {
        if (!this.isPublicPage(this.currentPage) && !this.isUserLoggedIn()) {
            this.redirectToLogin();
        }
    }

    // Validate page access
    validatePageAccess() {
        if (!this.isPublicPage(this.currentPage) && !this.isUserLoggedIn()) {
            this.redirectToLogin();
        }
    }

    // Check if page is public (doesn't require login)
    isPublicPage(page) {
        return page === 'home' || page === 'login' || page === 'unknown';
    }

    // Check if user is logged in
    isUserLoggedIn() {
        return window.userSession?.currentUser !== null;
    }

    // Redirect to login page
    redirectToLogin() {
        if (this.currentPage !== 'login' && this.currentPage !== 'home') {
            window.location.href = 'login.html';
        }
    }

    // Handle session changes
    handleSessionChange(user) {
        if (user) {
            // User logged in - ensure they're on a valid page
            if (this.currentPage === 'login') {
                window.location.href = 'dashboard.html';
            }
        } else {
            // User logged out - redirect to login
            this.redirectToLogin();
        }
    }

    // Handle logout
    handleLogout() {
        // Clear any cached data
        this.loadingStates.clear();
        
        // Redirect to login
        this.redirectToLogin();
    }

    // Handle page visibility changes
    handleVisibilityChange() {
        if (document.hidden) {
            // Page is hidden - save state
            this.savePageState(this.currentPage);
        } else {
            // Page is visible - refresh if needed
            this.refreshPageIfNeeded();
        }
    }

    // Refresh page if needed after visibility change
    refreshPageIfNeeded() {
        // Only refresh if user has been away for more than 5 minutes
        const lastActivity = localStorage.getItem('neurohabit_last_activity');
        if (lastActivity) {
            const timeDiff = Date.now() - parseInt(lastActivity);
            if (timeDiff > 5 * 60 * 1000) { // 5 minutes
                this.refreshCurrentPage();
            }
        }
    }

    // Refresh current page data
    refreshCurrentPage() {
        switch (this.currentPage) {
            case 'neurotribe':
                if (window.neuroTribeInit) {
                    window.neuroTribeInit.loadInitialData();
                }
                break;
                
            case 'analytics':
                if (window.analyticsManager) {
                    window.analyticsManager.updateStats();
                }
                break;
                
            case 'dashboard':
                if (window.habitList) {
                    window.habitList.renderHabits();
                }
                break;
        }
    }

    // Handle before unload
    handleBeforeUnload() {
        // Save current activity timestamp
        localStorage.setItem('neurohabit_last_activity', Date.now().toString());
        
        // Save current page state
        this.savePageState(this.currentPage);
    }

    // Preload critical pages for faster navigation
    preloadCriticalPages() {
        if (!this.isUserLoggedIn()) return;
        
        // Preload critical CSS and JS files
        const criticalPages = ['dashboard.html', 'neurotribe.html'];
        
        criticalPages.forEach(page => {
            const link = document.createElement('link');
            link.rel = 'prefetch';
            link.href = page;
            document.head.appendChild(link);
        });
    }

    // Get current page
    getCurrentPage() {
        return this.currentPage;
    }

    // Check if transition is in progress
    isTransitionInProgress() {
        return this.transitionInProgress;
    }
}

// Initialize navigation manager
document.addEventListener('DOMContentLoaded', () => {
    window.navigationManager = new NavigationManager();
    console.log('Navigation Manager initialized');
});

// Export for use in other modules
window.NavigationManager = NavigationManager;
// js/quest-mobile.js - Mobile Responsiveness and Touch Optimization

class QuestMobileOptimizer {
    constructor() {
        this.isMobile = false;
        this.isTablet = false;
        this.touchSupported = false;
        this.orientation = 'portrait';
        this.viewportWidth = window.innerWidth;
        this.viewportHeight = window.innerHeight;
        
        this.init();
    }

    init() {
        this.detectDeviceType();
        this.setupTouchOptimizations();
        this.setupResponsiveLayout();
        this.setupOrientationHandling();
        this.setupViewportOptimizations();
        this.optimizeScrolling();
        this.setupTouchGestures();
        
        console.log('Quest Mobile Optimizer initialized', {
            isMobile: this.isMobile,
            isTablet: this.isTablet,
            touchSupported: this.touchSupported
        });
    }

    // Detect device type and capabilities
    detectDeviceType() {
        // Check viewport size
        this.isMobile = window.innerWidth <= 768;
        this.isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;
        
        // Check touch support
        this.touchSupported = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        
        // Check user agent for mobile devices
        const userAgent = navigator.userAgent.toLowerCase();
        const mobileKeywords = ['mobile', 'android', 'iphone', 'ipad', 'ipod', 'blackberry', 'windows phone'];
        const isMobileUA = mobileKeywords.some(keyword => userAgent.includes(keyword));
        
        // Combine checks
        this.isMobile = this.isMobile || (isMobileUA && this.touchSupported);
        
        // Apply device classes
        document.body.classList.toggle('quest-mobile', this.isMobile);
        document.body.classList.toggle('quest-tablet', this.isTablet);
        document.body.classList.toggle('quest-touch', this.touchSupported);
        
        // Set CSS custom properties
        document.documentElement.style.setProperty('--is-mobile', this.isMobile ? '1' : '0');
        document.documentElement.style.setProperty('--is-touch', this.touchSupported ? '1' : '0');
    }

    // Setup touch-specific optimizations
    setupTouchOptimizations() {
        if (!this.touchSupported) return;
        
        // Increase touch target sizes
        this.optimizeTouchTargets();
        
        // Add touch feedback
        this.addTouchFeedback();
        
        // Optimize touch scrolling
        this.optimizeTouchScrolling();
        
        // Handle touch events for quest cards
        this.setupQuestCardTouchHandling();
    }

    // Optimize touch target sizes
    optimizeTouchTargets() {
        const style = document.createElement('style');
        style.textContent = `
            .quest-touch .quest-card__action-btn {
                min-height: 44px;
                min-width: 44px;
                padding: 12px 16px;
            }
            
            .quest-touch .quest-zone {
                min-height: 48px;
                padding: 12px;
            }
            
            .quest-touch .quest-card {
                padding: 20px;
                margin-bottom: 16px;
            }
            
            .quest-touch .quest-modal__close {
                min-height: 44px;
                min-width: 44px;
                font-size: 24px;
            }
        `;
        document.head.appendChild(style);
    }

    // Add touch feedback
    addTouchFeedback() {
        document.addEventListener('touchstart', (e) => {
            const target = e.target.closest('.quest-card, .quest-zone, .quest-card__action-btn');
            if (target) {
                target.classList.add('quest-touch-active');
            }
        }, { passive: true });
        
        document.addEventListener('touchend', (e) => {
            const target = e.target.closest('.quest-card, .quest-zone, .quest-card__action-btn');
            if (target) {
                setTimeout(() => {
                    target.classList.remove('quest-touch-active');
                }, 150);
            }
        }, { passive: true });
        
        // Add CSS for touch feedback
        const touchFeedbackCSS = `
            .quest-touch-active {
                background-color: rgba(102, 126, 234, 0.1) !important;
                transform: scale(0.98) !important;
                transition: all 0.1s ease !important;
            }
        `;
        
        const style = document.createElement('style');
        style.textContent = touchFeedbackCSS;
        document.head.appendChild(style);
    }

    // Optimize touch scrolling
    optimizeTouchScrolling() {
        // Enable momentum scrolling on iOS
        const scrollableElements = document.querySelectorAll('.quest-dashboard, .quest-zones');
        scrollableElements.forEach(element => {
            element.style.webkitOverflowScrolling = 'touch';
            element.style.overflowScrolling = 'touch';
        });
        
        // Prevent overscroll bounce on body
        document.body.style.overscrollBehavior = 'contain';
    }

    // Setup quest card touch handling
    setupQuestCardTouchHandling() {
        let touchStartTime = 0;
        let touchStartX = 0;
        let touchStartY = 0;
        
        document.addEventListener('touchstart', (e) => {
            const questCard = e.target.closest('.quest-card');
            if (questCard) {
                touchStartTime = Date.now();
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            }
        }, { passive: true });
        
        document.addEventListener('touchend', (e) => {
            const questCard = e.target.closest('.quest-card');
            if (questCard) {
                const touchEndTime = Date.now();
                const touchEndX = e.changedTouches[0].clientX;
                const touchEndY = e.changedTouches[0].clientY;
                
                const touchDuration = touchEndTime - touchStartTime;
                const touchDistanceX = Math.abs(touchEndX - touchStartX);
                const touchDistanceY = Math.abs(touchEndY - touchStartY);
                
                // Detect tap (short duration, minimal movement)
                if (touchDuration < 300 && touchDistanceX < 10 && touchDistanceY < 10) {
                    this.handleQuestCardTap(questCard, e);
                }
                
                // Detect swipe gestures
                if (touchDuration < 500 && (touchDistanceX > 50 || touchDistanceY > 50)) {
                    this.handleQuestCardSwipe(questCard, {
                        deltaX: touchEndX - touchStartX,
                        deltaY: touchEndY - touchStartY
                    });
                }
            }
        }, { passive: true });
    }

    // Handle quest card tap
    handleQuestCardTap(questCard, e) {
        // Prevent default click behavior
        e.preventDefault();
        
        // Show quest details
        const viewButton = questCard.querySelector('[data-action="view-details"]');
        if (viewButton) {
            viewButton.click();
        }
    }

    // Handle quest card swipe
    handleQuestCardSwipe(questCard, swipe) {
        const { deltaX, deltaY } = swipe;
        
        // Swipe right: mark progress
        if (deltaX > 50 && Math.abs(deltaY) < 30) {
            const progressButton = questCard.querySelector('[data-action="mark-progress"]');
            if (progressButton) {
                progressButton.click();
            }
        }
        
        // Swipe left: show actions menu
        if (deltaX < -50 && Math.abs(deltaY) < 30) {
            this.showQuestCardActions(questCard);
        }
    }

    // Show quest card actions menu
    showQuestCardActions(questCard) {
        // Remove existing action menus
        document.querySelectorAll('.quest-card-actions-menu').forEach(menu => menu.remove());
        
        const actionsMenu = document.createElement('div');
        actionsMenu.className = 'quest-card-actions-menu';
        actionsMenu.innerHTML = `
            <button class="quest-action-menu-btn" data-action="view-details">
                <span class="quest-action-menu-icon">👁️</span>
                View Details
            </button>
            <button class="quest-action-menu-btn" data-action="mark-progress">
                <span class="quest-action-menu-icon">✅</span>
                Update Progress
            </button>
            <button class="quest-action-menu-btn quest-action-menu-btn--close" data-action="close-menu">
                <span class="quest-action-menu-icon">✖️</span>
                Close
            </button>
        `;
        
        questCard.appendChild(actionsMenu);
        
        // Handle menu actions
        actionsMenu.addEventListener('click', (e) => {
            const action = e.target.closest('[data-action]')?.getAttribute('data-action');
            
            if (action === 'close-menu') {
                actionsMenu.remove();
            } else if (action) {
                const targetButton = questCard.querySelector(`[data-action="${action}"]`);
                if (targetButton && targetButton !== e.target.closest('[data-action]')) {
                    targetButton.click();
                }
                actionsMenu.remove();
            }
        });
        
        // Auto-close after 5 seconds
        setTimeout(() => {
            if (actionsMenu.parentNode) {
                actionsMenu.remove();
            }
        }, 5000);
    }

    // Setup responsive layout
    setupResponsiveLayout() {
        this.updateLayout();
        
        // Listen for resize events
        window.addEventListener('resize', this.debounce(() => {
            this.viewportWidth = window.innerWidth;
            this.viewportHeight = window.innerHeight;
            this.detectDeviceType();
            this.updateLayout();
        }, 250));
    }

    // Update layout based on screen size
    updateLayout() {
        const questLayout = document.querySelector('.quest-layout');
        if (!questLayout) return;
        
        if (this.isMobile) {
            // Stack layout on mobile
            questLayout.style.gridTemplateColumns = '1fr';
            questLayout.style.gap = 'var(--spacing-md)';
            
            // Make zones collapsible on mobile
            this.makeZonesCollapsible();
            
            // Adjust quest cards grid
            const questGrid = document.querySelector('.quest-cards-grid');
            if (questGrid) {
                questGrid.style.gridTemplateColumns = '1fr';
            }
        } else if (this.isTablet) {
            // Tablet layout
            questLayout.style.gridTemplateColumns = '240px 1fr';
            
            const questGrid = document.querySelector('.quest-cards-grid');
            if (questGrid) {
                questGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(280px, 1fr))';
            }
        } else {
            // Desktop layout
            questLayout.style.gridTemplateColumns = '280px 1fr';
            
            const questGrid = document.querySelector('.quest-cards-grid');
            if (questGrid) {
                questGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(320px, 1fr))';
            }
        }
    }

    // Make quest zones collapsible on mobile
    makeZonesCollapsible() {
        if (!this.isMobile) return;
        
        const questZones = document.querySelector('.quest-zones');
        if (!questZones) return;
        
        // Add collapse toggle if not exists
        let collapseToggle = questZones.querySelector('.quest-zones__toggle');
        if (!collapseToggle) {
            collapseToggle = document.createElement('button');
            collapseToggle.className = 'quest-zones__toggle';
            collapseToggle.innerHTML = `
                <span class="quest-zones__toggle-text">Quest Zones</span>
                <span class="quest-zones__toggle-icon">▼</span>
            `;
            
            const title = questZones.querySelector('.quest-zones__title');
            if (title) {
                title.style.display = 'none';
                questZones.insertBefore(collapseToggle, title.nextSibling);
            }
        }
        
        // Handle toggle
        collapseToggle.addEventListener('click', () => {
            const zonesList = questZones.querySelector('.quest-zones__list');
            const toggleIcon = collapseToggle.querySelector('.quest-zones__toggle-icon');
            
            if (zonesList.style.display === 'none') {
                zonesList.style.display = 'flex';
                toggleIcon.textContent = '▼';
            } else {
                zonesList.style.display = 'none';
                toggleIcon.textContent = '▶';
            }
        });
        
        // Start collapsed on mobile
        const zonesList = questZones.querySelector('.quest-zones__list');
        if (zonesList) {
            zonesList.style.display = 'none';
            collapseToggle.querySelector('.quest-zones__toggle-icon').textContent = '▶';
        }
    }

    // Setup orientation handling
    setupOrientationHandling() {
        this.orientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
        
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.handleOrientationChange();
            }, 100);
        });
        
        window.addEventListener('resize', this.debounce(() => {
            const newOrientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
            if (newOrientation !== this.orientation) {
                this.orientation = newOrientation;
                this.handleOrientationChange();
            }
        }, 250));
    }

    // Handle orientation change
    handleOrientationChange() {
        document.body.classList.toggle('quest-portrait', this.orientation === 'portrait');
        document.body.classList.toggle('quest-landscape', this.orientation === 'landscape');
        
        // Adjust layout for orientation
        if (this.isMobile) {
            const questHeader = document.querySelector('.quest-header');
            if (questHeader) {
                if (this.orientation === 'landscape') {
                    questHeader.style.padding = 'var(--spacing-md)';
                    questHeader.style.flexDirection = 'row';
                } else {
                    questHeader.style.padding = 'var(--spacing-lg)';
                    questHeader.style.flexDirection = 'column';
                }
            }
        }
        
        // Recalculate viewport units
        this.updateViewportUnits();
    }

    // Setup viewport optimizations
    setupViewportOptimizations() {
        // Fix viewport height on mobile browsers
        this.updateViewportUnits();
        
        // Handle viewport changes
        window.addEventListener('resize', this.debounce(() => {
            this.updateViewportUnits();
        }, 100));
    }

    // Update viewport units for mobile browsers
    updateViewportUnits() {
        const vh = window.innerHeight * 0.01;
        const vw = window.innerWidth * 0.01;
        
        document.documentElement.style.setProperty('--vh', `${vh}px`);
        document.documentElement.style.setProperty('--vw', `${vw}px`);
    }

    // Optimize scrolling performance
    optimizeScrolling() {
        // Use passive event listeners for better scroll performance
        let scrollTimeout;
        
        window.addEventListener('scroll', () => {
            document.body.classList.add('scrolling');
            
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                document.body.classList.remove('scrolling');
            }, 150);
        }, { passive: true });
        
        // Optimize scroll performance on mobile
        if (this.isMobile) {
            const style = document.createElement('style');
            style.textContent = `
                .scrolling .quest-card:not(.quest-card--visible) {
                    transform: translateZ(0);
                    will-change: transform;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Setup touch gestures
    setupTouchGestures() {
        if (!this.touchSupported) return;
        
        // Pull to refresh gesture
        this.setupPullToRefresh();
        
        // Pinch to zoom prevention
        this.preventPinchZoom();
    }

    // Setup pull to refresh
    setupPullToRefresh() {
        let startY = 0;
        let currentY = 0;
        let isPulling = false;
        
        const questDashboard = document.querySelector('.quest-dashboard');
        if (!questDashboard) return;
        
        questDashboard.addEventListener('touchstart', (e) => {
            if (questDashboard.scrollTop === 0) {
                startY = e.touches[0].clientY;
                isPulling = true;
            }
        }, { passive: true });
        
        questDashboard.addEventListener('touchmove', (e) => {
            if (!isPulling) return;
            
            currentY = e.touches[0].clientY;
            const pullDistance = currentY - startY;
            
            if (pullDistance > 0 && pullDistance < 100) {
                questDashboard.style.transform = `translateY(${pullDistance * 0.5}px)`;
                questDashboard.style.opacity = 1 - (pullDistance * 0.01);
            }
        }, { passive: true });
        
        questDashboard.addEventListener('touchend', () => {
            if (!isPulling) return;
            
            const pullDistance = currentY - startY;
            
            if (pullDistance > 60) {
                // Trigger refresh
                this.refreshQuestData();
            }
            
            // Reset transform
            questDashboard.style.transform = '';
            questDashboard.style.opacity = '';
            isPulling = false;
        }, { passive: true });
    }

    // Prevent pinch to zoom
    preventPinchZoom() {
        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });
        
        // Prevent double-tap zoom
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, { passive: false });
    }

    // Refresh quest data
    refreshQuestData() {
        console.log('Refreshing quest data...');
        
        // Show loading indicator
        const questDashboard = document.querySelector('.quest-dashboard');
        if (questDashboard) {
            questDashboard.classList.add('quest-refreshing');
        }
        
        // Simulate refresh (replace with actual refresh logic)
        setTimeout(() => {
            if (window.questEngine) {
                // Reload quests
                window.questEngine.loadQuests();
                
                // Update UI
                if (window.questCardsManager) {
                    window.questCardsManager.refresh();
                }
            }
            
            questDashboard?.classList.remove('quest-refreshing');
        }, 1000);
    }

    // Utility: Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Public API methods
    getDeviceInfo() {
        return {
            isMobile: this.isMobile,
            isTablet: this.isTablet,
            touchSupported: this.touchSupported,
            orientation: this.orientation,
            viewportWidth: this.viewportWidth,
            viewportHeight: this.viewportHeight
        };
    }

    optimizeForDevice(deviceType) {
        if (deviceType === 'mobile') {
            this.isMobile = true;
            this.isTablet = false;
        } else if (deviceType === 'tablet') {
            this.isMobile = false;
            this.isTablet = true;
        } else {
            this.isMobile = false;
            this.isTablet = false;
        }
        
        this.detectDeviceType();
        this.updateLayout();
    }
}

// Initialize mobile optimizer
const questMobileOptimizer = new QuestMobileOptimizer();

// Export for global access
window.questMobileOptimizer = questMobileOptimizer;

// Add mobile-specific CSS
const mobileCSS = `
    /* Mobile-specific styles */
    .quest-mobile .quest-layout {
        grid-template-columns: 1fr !important;
        gap: var(--spacing-md);
    }
    
    .quest-mobile .quest-zones {
        position: static;
        margin-bottom: var(--spacing-md);
    }
    
    .quest-mobile .quest-zones__toggle {
        width: 100%;
        background: var(--color-card-background);
        border: 1px solid var(--color-border);
        border-radius: var(--border-radius);
        padding: var(--spacing-sm);
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
        font-weight: 600;
    }
    
    .quest-mobile .quest-card-actions-menu {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border: 1px solid var(--color-border);
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-lg);
        z-index: 1000;
        margin-top: 8px;
    }
    
    .quest-mobile .quest-action-menu-btn {
        width: 100%;
        padding: 12px 16px;
        border: none;
        background: none;
        text-align: left;
        display: flex;
        align-items: center;
        gap: 12px;
        cursor: pointer;
        border-bottom: 1px solid var(--color-border);
    }
    
    .quest-mobile .quest-action-menu-btn:last-child {
        border-bottom: none;
    }
    
    .quest-mobile .quest-action-menu-btn:hover {
        background: var(--color-background-light);
    }
    
    .quest-mobile .quest-action-menu-btn--close {
        color: var(--color-danger);
    }
    
    /* Touch feedback */
    .quest-touch-active {
        background-color: rgba(102, 126, 234, 0.1) !important;
        transform: scale(0.98) !important;
        transition: all 0.1s ease !important;
    }
    
    /* Landscape orientation adjustments */
    .quest-landscape.quest-mobile .quest-header {
        flex-direction: row !important;
        padding: var(--spacing-md) !important;
    }
    
    .quest-landscape.quest-mobile .quest-header__stats {
        gap: var(--spacing-md) !important;
    }
    
    /* Refresh indicator */
    .quest-refreshing::before {
        content: '';
        position: absolute;
        top: -20px;
        left: 50%;
        transform: translateX(-50%);
        width: 20px;
        height: 20px;
        border: 2px solid var(--quest-primary);
        border-top: 2px solid transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        0% { transform: translateX(-50%) rotate(0deg); }
        100% { transform: translateX(-50%) rotate(360deg); }
    }
    
    /* Scrolling optimizations */
    .scrolling .quest-card {
        pointer-events: none;
    }
    
    .scrolling .quest-card__glow {
        opacity: 0 !important;
    }
`;

// Inject mobile CSS
const mobileStyle = document.createElement('style');
mobileStyle.textContent = mobileCSS;
document.head.appendChild(mobileStyle);

console.log('Quest Mobile Optimizer loaded');
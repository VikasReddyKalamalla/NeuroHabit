// js/neurotribe-mobile.js - Mobile-specific functionality for NeuroTribe

class NeuroTribeMobile {
    constructor() {
        this.isMobile = window.innerWidth <= 768;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchEndX = 0;
        this.touchEndY = 0;
        this.isScrolling = false;
        this.pullToRefreshThreshold = 60;
        this.isPulling = false;
        
        this.init();
    }
    
    init() {
        if (!this.isMobile) return;
        
        this.setupMobileNavigation();
        this.setupSwipeGestures();
        this.setupPullToRefresh();
        this.setupTouchFeedback();
        this.setupMobileModals();
        this.setupResponsiveLayout();
        
        // Listen for orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.handleOrientationChange(), 100);
        });
        
        // Listen for resize events
        window.addEventListener('resize', () => this.handleResize());
    }
    
    setupMobileNavigation() {
        // Create mobile navigation if it doesn't exist
        if (!document.querySelector('.neurotribe-mobile-nav')) {
            this.createMobileNavigation();
        }
        
        // Setup mobile menu toggle
        this.setupMobileMenuToggle();
    }
    
    createMobileNavigation() {
        const mobileNav = document.createElement('nav');
        mobileNav.className = 'neurotribe-mobile-nav';
        mobileNav.innerHTML = `
            <a href="#feed" class="mobile-nav-item mobile-nav-item--active" data-section="feed">
                <span class="mobile-nav-icon">📢</span>
                <span>Feed</span>
            </a>
            <a href="#missions" class="mobile-nav-item" data-section="missions">
                <span class="mobile-nav-icon">🎯</span>
                <span>Missions</span>
            </a>
            <a href="#leaderboard" class="mobile-nav-item" data-section="leaderboard">
                <span class="mobile-nav-icon">🏆</span>
                <span>Rankings</span>
            </a>
            <a href="#profile" class="mobile-nav-item" data-section="profile">
                <span class="mobile-nav-icon">👤</span>
                <span>Profile</span>
            </a>
        `;
        
        document.body.appendChild(mobileNav);
        
        // Add click handlers for mobile navigation
        mobileNav.addEventListener('click', (e) => {
            const navItem = e.target.closest('.mobile-nav-item');
            if (navItem) {
                e.preventDefault();
                this.handleMobileNavigation(navItem);
            }
        });
    }
    
    setupMobileMenuToggle() {
        const headerNav = document.querySelector('.header-nav__content');
        if (!headerNav) return;
        
        // Create mobile menu toggle button
        const mobileToggle = document.createElement('button');
        mobileToggle.className = 'header-nav__mobile-toggle';
        mobileToggle.innerHTML = '☰';
        mobileToggle.setAttribute('aria-label', 'Toggle mobile menu');
        
        // Insert before user info
        const userInfo = headerNav.querySelector('.header-nav__user-info');
        headerNav.insertBefore(mobileToggle, userInfo);
        
        // Add click handler
        mobileToggle.addEventListener('click', () => {
            const navLinks = document.querySelector('.header-nav__links');
            navLinks.classList.toggle('header-nav__links--open');
            mobileToggle.innerHTML = navLinks.classList.contains('header-nav__links--open') ? '✕' : '☰';
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            const navLinks = document.querySelector('.header-nav__links');
            if (!e.target.closest('.header-nav') && navLinks.classList.contains('header-nav__links--open')) {
                navLinks.classList.remove('header-nav__links--open');
                mobileToggle.innerHTML = '☰';
            }
        });
    }
    
    handleMobileNavigation(navItem) {
        // Remove active state from all items
        document.querySelectorAll('.mobile-nav-item').forEach(item => {
            item.classList.remove('mobile-nav-item--active');
        });
        
        // Add active state to clicked item
        navItem.classList.add('mobile-nav-item--active');
        
        // Scroll to section
        const section = navItem.dataset.section;
        this.scrollToSection(section);
    }
    
    scrollToSection(section) {
        let targetElement;
        
        switch (section) {
            case 'feed':
                targetElement = document.querySelector('.community-feed');
                break;
            case 'missions':
                targetElement = document.querySelector('.mission-center');
                break;
            case 'leaderboard':
                targetElement = document.querySelector('.leaderboard');
                break;
            case 'profile':
                targetElement = document.querySelector('.quick-stats');
                break;
        }
        
        if (targetElement) {
            targetElement.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }
    }
    
    setupSwipeGestures() {
        const feedContainer = document.querySelector('.feed-container');
        if (!feedContainer) return;
        
        feedContainer.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: true });
        feedContainer.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        feedContainer.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: true });
    }
    
    handleTouchStart(e) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.isScrolling = false;
    }
    
    handleTouchMove(e) {
        if (!this.touchStartX || !this.touchStartY) return;
        
        const touchX = e.touches[0].clientX;
        const touchY = e.touches[0].clientY;
        
        const diffX = this.touchStartX - touchX;
        const diffY = this.touchStartY - touchY;
        
        // Determine if this is a horizontal or vertical swipe
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // Horizontal swipe
            if (Math.abs(diffX) > 50) {
                this.handleHorizontalSwipe(diffX > 0 ? 'left' : 'right', e.target.closest('.feed-item'));
            }
        } else {
            // Vertical swipe - check for pull to refresh
            if (diffY < -this.pullToRefreshThreshold && window.scrollY === 0) {
                this.handlePullToRefresh(Math.abs(diffY));
            }
        }
    }
    
    handleTouchEnd(e) {
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchEndX = e.changedTouches[0].clientX;
        this.touchEndY = e.changedTouches[0].clientY;
        
        // Reset pull to refresh if active
        if (this.isPulling) {
            this.resetPullToRefresh();
        }
    }
    
    handleHorizontalSwipe(direction, feedItem) {
        if (!feedItem) return;
        
        // Add swipe animation
        feedItem.style.transform = direction === 'left' ? 'translateX(-100px)' : 'translateX(100px)';
        feedItem.style.transition = 'transform 0.3s ease';
        
        // Show swipe actions
        if (direction === 'left') {
            this.showSwipeActions(feedItem, 'encourage');
        }
        
        // Reset after animation
        setTimeout(() => {
            feedItem.style.transform = '';
            feedItem.style.transition = '';
        }, 300);
    }
    
    showSwipeActions(feedItem, action) {
        const existingActions = feedItem.querySelector('.swipe-actions');
        if (existingActions) return;
        
        const swipeActions = document.createElement('div');
        swipeActions.className = 'swipe-actions';
        
        if (action === 'encourage') {
            swipeActions.innerHTML = '<span>💪</span>';
            swipeActions.addEventListener('click', () => {
                this.handleEncourageAction(feedItem);
            });
        }
        
        feedItem.style.position = 'relative';
        feedItem.appendChild(swipeActions);
        
        // Remove after delay
        setTimeout(() => {
            if (swipeActions.parentNode) {
                swipeActions.parentNode.removeChild(swipeActions);
            }
        }, 2000);
    }
    
    handleEncourageAction(feedItem) {
        const encourageBtn = feedItem.querySelector('.feed-item__encourage');
        if (encourageBtn) {
            encourageBtn.click();
        }
    }
    
    setupPullToRefresh() {
        const feedContainer = document.querySelector('.feed-container');
        if (!feedContainer) return;
        
        // Create pull to refresh indicator
        const pullIndicator = document.createElement('div');
        pullIndicator.className = 'pull-to-refresh';
        pullIndicator.innerHTML = '↓';
        pullIndicator.setAttribute('aria-hidden', 'true');
        
        feedContainer.parentNode.insertBefore(pullIndicator, feedContainer);
        this.pullIndicator = pullIndicator;
    }
    
    handlePullToRefresh(pullDistance) {
        if (!this.pullIndicator) return;
        
        this.isPulling = true;
        
        if (pullDistance > this.pullToRefreshThreshold) {
            this.pullIndicator.classList.add('pull-to-refresh--active');
            this.pullIndicator.innerHTML = '↻';
            
            // Trigger refresh
            this.refreshFeed();
        } else {
            this.pullIndicator.style.top = `${-60 + (pullDistance / 2)}px`;
        }
    }
    
    resetPullToRefresh() {
        if (!this.pullIndicator) return;
        
        this.isPulling = false;
        this.pullIndicator.classList.remove('pull-to-refresh--active');
        this.pullIndicator.innerHTML = '↓';
        this.pullIndicator.style.top = '';
    }
    
    refreshFeed() {
        // Trigger feed refresh
        const refreshBtn = document.querySelector('#refreshFeedBtn');
        if (refreshBtn) {
            refreshBtn.click();
        }
        
        // Reset pull indicator after delay
        setTimeout(() => {
            this.resetPullToRefresh();
        }, 1000);
    }
    
    setupTouchFeedback() {
        // Add haptic feedback for supported devices
        document.addEventListener('touchstart', (e) => {
            const target = e.target.closest('.feed-item__action, .mission-action-btn, .btn-primary, .btn-secondary');
            if (target && 'vibrate' in navigator) {
                navigator.vibrate(10); // Short vibration for touch feedback
            }
        });
        
        // Add visual feedback for touch interactions
        document.addEventListener('touchstart', (e) => {
            const target = e.target.closest('.feed-item__action, .mission-action-btn');
            if (target) {
                target.classList.add('touch-active');
            }
        });
        
        document.addEventListener('touchend', (e) => {
            const target = e.target.closest('.feed-item__action, .mission-action-btn');
            if (target) {
                setTimeout(() => {
                    target.classList.remove('touch-active');
                }, 150);
            }
        });
    }
    
    setupMobileModals() {
        // Enhance modals for mobile
        const modals = document.querySelectorAll('.reflection-modal, .mission-modal-overlay');
        
        modals.forEach(modal => {
            // Prevent background scrolling when modal is open
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.attributeName === 'class') {
                        const isOpen = modal.classList.contains('reflection-modal--open') || 
                                      modal.style.display === 'flex';
                        
                        if (isOpen) {
                            document.body.style.overflow = 'hidden';
                            document.body.style.position = 'fixed';
                            document.body.style.width = '100%';
                        } else {
                            document.body.style.overflow = '';
                            document.body.style.position = '';
                            document.body.style.width = '';
                        }
                    }
                });
            });
            
            observer.observe(modal, { attributes: true });
        });
    }
    
    setupResponsiveLayout() {
        // Adjust layout based on screen size and orientation
        this.adjustLayoutForOrientation();
        
        // Setup intersection observer for mobile navigation
        this.setupSectionObserver();
    }
    
    adjustLayoutForOrientation() {
        const isLandscape = window.innerWidth > window.innerHeight;
        const body = document.body;
        
        if (isLandscape && this.isMobile) {
            body.classList.add('mobile-landscape');
        } else {
            body.classList.remove('mobile-landscape');
        }
    }
    
    setupSectionObserver() {
        const sections = document.querySelectorAll('.community-feed, .mission-center, .leaderboard, .quick-stats');
        const navItems = document.querySelectorAll('.mobile-nav-item');
        
        if (sections.length === 0 || navItems.length === 0) return;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const sectionClass = entry.target.className.split(' ')[0];
                    let section = '';
                    
                    switch (sectionClass) {
                        case 'community-feed':
                            section = 'feed';
                            break;
                        case 'mission-center':
                            section = 'missions';
                            break;
                        case 'leaderboard':
                            section = 'leaderboard';
                            break;
                        case 'quick-stats':
                            section = 'profile';
                            break;
                    }
                    
                    // Update active navigation item
                    navItems.forEach(item => {
                        item.classList.remove('mobile-nav-item--active');
                        if (item.dataset.section === section) {
                            item.classList.add('mobile-nav-item--active');
                        }
                    });
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '-100px 0px -100px 0px'
        });
        
        sections.forEach(section => observer.observe(section));
    }
    
    handleOrientationChange() {
        this.adjustLayoutForOrientation();
        
        // Recalculate dimensions
        this.isMobile = window.innerWidth <= 768;
        
        // Refresh layout
        setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 500);
    }
    
    handleResize() {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth <= 768;
        
        // If switching between mobile and desktop
        if (wasMobile !== this.isMobile) {
            if (this.isMobile) {
                this.init();
            } else {
                this.cleanup();
            }
        }
    }
    
    cleanup() {
        // Remove mobile-specific elements
        const mobileNav = document.querySelector('.neurotribe-mobile-nav');
        if (mobileNav) {
            mobileNav.remove();
        }
        
        const mobileToggle = document.querySelector('.header-nav__mobile-toggle');
        if (mobileToggle) {
            mobileToggle.remove();
        }
        
        const pullIndicator = document.querySelector('.pull-to-refresh');
        if (pullIndicator) {
            pullIndicator.remove();
        }
        
        // Reset body styles
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
        document.body.classList.remove('mobile-landscape');
    }
    
    // Utility methods
    showMobileNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `mobile-notification mobile-notification--${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.classList.add('mobile-notification--show');
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.classList.remove('mobile-notification--show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    createLoadingSkeleton(container, type = 'feed') {
        const skeleton = document.createElement('div');
        skeleton.className = 'mobile-loading-skeleton-container';
        
        if (type === 'feed') {
            skeleton.innerHTML = `
                <div class="mobile-loading-skeleton mobile-loading-skeleton--avatar"></div>
                <div class="mobile-loading-skeleton mobile-loading-skeleton--text" style="width: 60%;"></div>
                <div class="mobile-loading-skeleton mobile-loading-skeleton--text" style="width: 80%;"></div>
                <div class="mobile-loading-skeleton mobile-loading-skeleton--text" style="width: 40%;"></div>
            `;
        } else if (type === 'mission') {
            skeleton.innerHTML = `
                <div class="mobile-loading-skeleton mobile-loading-skeleton--text" style="width: 70%;"></div>
                <div class="mobile-loading-skeleton mobile-loading-skeleton--text" style="width: 90%;"></div>
                <div class="mobile-loading-skeleton mobile-loading-skeleton--button"></div>
            `;
        }
        
        container.appendChild(skeleton);
        return skeleton;
    }
}

// CSS for mobile-specific styles
const mobileStyles = `
.touch-active {
    background: var(--hover-bg) !important;
    transform: scale(0.98) !important;
}

.mobile-notification {
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%) translateY(-100px);
    background: var(--card-bg);
    color: var(--text-primary);
    padding: 1rem 1.5rem;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    z-index: 1001;
    transition: transform 0.3s ease;
    max-width: 90%;
    text-align: center;
    border: 1px solid var(--border-color);
}

.mobile-notification--show {
    transform: translateX(-50%) translateY(0);
}

.mobile-notification--success {
    border-left: 4px solid #22c55e;
}

.mobile-notification--error {
    border-left: 4px solid #ef4444;
}

.mobile-notification--warning {
    border-left: 4px solid #f59e0b;
}

.mobile-notification--info {
    border-left: 4px solid #3b82f6;
}

.mobile-loading-skeleton-container {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.mobile-landscape .neurotribe-layout {
    grid-template-columns: 2fr 1fr;
}

.mobile-landscape .neurotribe-sidebar {
    order: 0;
}

.mobile-landscape .tribe-header__content {
    flex-direction: row;
    text-align: left;
}

.mobile-landscape .tribe-header__info {
    flex-direction: row;
}

.mobile-landscape .tribe-badge {
    flex-direction: row;
    text-align: left;
}
`;

// Inject mobile styles
const styleSheet = document.createElement('style');
styleSheet.textContent = mobileStyles;
document.head.appendChild(styleSheet);

// Initialize mobile functionality when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.neuroTribeMobile = new NeuroTribeMobile();
    });
} else {
    window.neuroTribeMobile = new NeuroTribeMobile();
}
// js/neurotribe-accessibility.js - Accessibility enhancements for NeuroTribe

class NeuroTribeAccessibility {
    constructor() {
        this.focusableElements = [
            'button',
            'input',
            'select',
            'textarea',
            'a[href]',
            '[tabindex]:not([tabindex="-1"])',
            '[contenteditable="true"]'
        ].join(', ');
        
        this.init();
    }
    
    init() {
        this.enhanceSemanticStructure();
        this.addAriaLabels();
        this.setupKeyboardNavigation();
        this.enhanceScreenReaderSupport();
        this.setupFocusManagement();
        this.addSkipLinks();
        this.enhanceFormAccessibility();
        this.setupLiveRegions();
        this.addAlternativeText();
        this.setupReducedMotion();
        this.enhanceColorContrast();
        
        // Listen for dynamic content changes
        this.setupMutationObserver();
    }
    
    enhanceSemanticStructure() {
        // Ensure proper heading hierarchy
        const sections = document.querySelectorAll('.card-section');
        sections.forEach((section, index) => {
            const title = section.querySelector('.section-title');
            if (title && !title.tagName.match(/^H[1-6]$/)) {
                const heading = document.createElement('h2');
                heading.innerHTML = title.innerHTML;
                heading.className = title.className;
                heading.id = title.id || `section-${index}`;
                title.parentNode.replaceChild(heading, title);
            }
        });
        
        // Add proper landmarks
        this.addLandmarks();
        
        // Enhance list structures
        this.enhanceListStructures();
    }
    
    addLandmarks() {
        // Main content area
        const mainContent = document.querySelector('.neurotribe-main');
        if (mainContent && !mainContent.getAttribute('role')) {
            mainContent.setAttribute('role', 'main');
            mainContent.setAttribute('aria-label', 'NeuroTribe community content');
        }
        
        // Sidebar as complementary content
        const sidebar = document.querySelector('.neurotribe-sidebar');
        if (sidebar && !sidebar.getAttribute('role')) {
            sidebar.setAttribute('role', 'complementary');
            sidebar.setAttribute('aria-label', 'Community statistics and leaderboard');
        }
        
        // Navigation landmarks
        const mobileNav = document.querySelector('.neurotribe-mobile-nav');
        if (mobileNav && !mobileNav.getAttribute('role')) {
            mobileNav.setAttribute('role', 'navigation');
            mobileNav.setAttribute('aria-label', 'NeuroTribe section navigation');
        }
        
        // Feed as a region
        const feed = document.querySelector('.community-feed');
        if (feed && !feed.getAttribute('role')) {
            feed.setAttribute('role', 'region');
            feed.setAttribute('aria-label', 'Community activity feed');
        }
    }
    
    enhanceListStructures() {
        // Ensure feed items are in a proper list
        const feedContainer = document.querySelector('.feed-container');
        if (feedContainer && !feedContainer.querySelector('ul, ol')) {
            const feedItems = feedContainer.querySelectorAll('.feed-item');
            if (feedItems.length > 0) {
                const list = document.createElement('ul');
                list.setAttribute('role', 'feed');
                list.setAttribute('aria-label', 'Community activity feed');
                
                feedItems.forEach(item => {
                    const listItem = document.createElement('li');
                    listItem.setAttribute('role', 'article');
                    listItem.appendChild(item.cloneNode(true));
                    list.appendChild(listItem);
                    item.remove();
                });
                
                feedContainer.appendChild(list);
            }
        }
        
        // Enhance leaderboard as a list
        const leaderboard = document.querySelector('.leaderboard-container');
        if (leaderboard && !leaderboard.querySelector('ol')) {
            const leaderboardItems = leaderboard.querySelectorAll('.leaderboard-item');
            if (leaderboardItems.length > 0) {
                const orderedList = document.createElement('ol');
                orderedList.setAttribute('aria-label', 'Tribe member rankings');
                
                leaderboardItems.forEach(item => {
                    const listItem = document.createElement('li');
                    listItem.appendChild(item.cloneNode(true));
                    orderedList.appendChild(listItem);
                    item.remove();
                });
                
                leaderboard.appendChild(orderedList);
            }
        }
    }
    
    addAriaLabels() {
        // Feed actions
        document.querySelectorAll('.feed-item__action').forEach(action => {
            const icon = action.querySelector('.feed-item__action-icon');
            const text = action.textContent.trim();
            
            if (!action.getAttribute('aria-label')) {
                if (action.classList.contains('feed-item__encourage')) {
                    action.setAttribute('aria-label', `Encourage this post. Currently ${text} encouragements`);
                } else if (action.classList.contains('feed-item__share')) {
                    action.setAttribute('aria-label', 'Share this post');
                } else if (action.classList.contains('feed-item__comment')) {
                    action.setAttribute('aria-label', `Comment on this post. Currently ${text} comments`);
                }
            }
        });
        
        // Mission actions
        document.querySelectorAll('.mission-action-btn').forEach(btn => {
            if (!btn.getAttribute('aria-label')) {
                const text = btn.textContent.trim();
                if (btn.classList.contains('mission-action-btn--primary')) {
                    btn.setAttribute('aria-label', `Join mission: ${text}`);
                } else if (btn.classList.contains('mission-action-btn--secondary')) {
                    btn.setAttribute('aria-label', `View mission details: ${text}`);
                }
            }
        });
        
        // Tribe stats
        document.querySelectorAll('.tribe-stat').forEach(stat => {
            const value = stat.querySelector('.tribe-stat__value');
            const label = stat.querySelector('.tribe-stat__label');
            
            if (value && label && !stat.getAttribute('aria-label')) {
                stat.setAttribute('aria-label', `${label.textContent}: ${value.textContent}`);
            }
        });
        
        // Progress bars
        document.querySelectorAll('.mission-progress-bar').forEach(progressBar => {
            const fill = progressBar.querySelector('.mission-progress-fill');
            const percentage = progressBar.parentNode.querySelector('.mission-progress-percentage');
            
            if (!progressBar.getAttribute('role')) {
                progressBar.setAttribute('role', 'progressbar');
                progressBar.setAttribute('aria-label', 'Mission progress');
                
                if (percentage) {
                    const value = parseInt(percentage.textContent);
                    progressBar.setAttribute('aria-valuenow', value);
                    progressBar.setAttribute('aria-valuemin', '0');
                    progressBar.setAttribute('aria-valuemax', '100');
                    progressBar.setAttribute('aria-valuetext', `${value}% complete`);
                }
            }
        });
        
        // Avatar images
        document.querySelectorAll('.feed-item__avatar, .mission-participant-avatar').forEach(avatar => {
            if (!avatar.getAttribute('aria-label')) {
                const authorName = avatar.closest('.feed-item')?.querySelector('.feed-item__author-name')?.textContent ||
                                 avatar.getAttribute('data-user-name') || 'User';
                avatar.setAttribute('aria-label', `${authorName}'s profile picture`);
            }
        });
    }
    
    setupKeyboardNavigation() {
        // Add keyboard support for custom interactive elements
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardNavigation(e);
        });
        
        // Ensure all interactive elements are focusable
        document.querySelectorAll('.feed-item__action, .mission-action-btn, .tribe-stat').forEach(element => {
            if (!element.hasAttribute('tabindex') && !element.matches('button, a, input, select, textarea')) {
                element.setAttribute('tabindex', '0');
            }
        });
        
        // Add keyboard handlers for custom elements
        this.addKeyboardHandlers();
    }
    
    handleKeyboardNavigation(e) {
        const activeElement = document.activeElement;
        
        // Handle Enter and Space for custom interactive elements
        if (e.key === 'Enter' || e.key === ' ') {
            if (activeElement.classList.contains('feed-item__action') ||
                activeElement.classList.contains('mission-action-btn') ||
                activeElement.classList.contains('mobile-nav-item')) {
                e.preventDefault();
                activeElement.click();
            }
        }
        
        // Handle Escape key for modals
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.reflection-modal--open, .mission-modal-overlay[style*="flex"]');
            if (openModal) {
                const closeBtn = openModal.querySelector('.reflection-modal__close, .mission-modal-close');
                if (closeBtn) {
                    closeBtn.click();
                }
            }
        }
        
        // Handle arrow keys for navigation
        if (e.key.startsWith('Arrow')) {
            this.handleArrowKeyNavigation(e);
        }
    }
    
    handleArrowKeyNavigation(e) {
        const activeElement = document.activeElement;
        
        // Navigate through feed items
        if (activeElement.closest('.feed-item')) {
            const feedItems = Array.from(document.querySelectorAll('.feed-item'));
            const currentIndex = feedItems.findIndex(item => item.contains(activeElement));
            
            if (e.key === 'ArrowDown' && currentIndex < feedItems.length - 1) {
                e.preventDefault();
                const nextItem = feedItems[currentIndex + 1];
                const focusableElement = nextItem.querySelector(this.focusableElements);
                if (focusableElement) focusableElement.focus();
            } else if (e.key === 'ArrowUp' && currentIndex > 0) {
                e.preventDefault();
                const prevItem = feedItems[currentIndex - 1];
                const focusableElement = prevItem.querySelector(this.focusableElements);
                if (focusableElement) focusableElement.focus();
            }
        }
        
        // Navigate through mobile navigation
        if (activeElement.classList.contains('mobile-nav-item')) {
            const navItems = Array.from(document.querySelectorAll('.mobile-nav-item'));
            const currentIndex = navItems.indexOf(activeElement);
            
            if (e.key === 'ArrowLeft' && currentIndex > 0) {
                e.preventDefault();
                navItems[currentIndex - 1].focus();
            } else if (e.key === 'ArrowRight' && currentIndex < navItems.length - 1) {
                e.preventDefault();
                navItems[currentIndex + 1].focus();
            }
        }
    }
    
    addKeyboardHandlers() {
        // Add focus indicators
        document.addEventListener('focusin', (e) => {
            e.target.classList.add('keyboard-focused');
        });
        
        document.addEventListener('focusout', (e) => {
            e.target.classList.remove('keyboard-focused');
        });
        
        // Remove focus indicators on mouse interaction
        document.addEventListener('mousedown', (e) => {
            e.target.classList.remove('keyboard-focused');
        });
    }
    
    enhanceScreenReaderSupport() {
        // Add screen reader only content for context
        document.querySelectorAll('.feed-item').forEach((item, index) => {
            const srText = document.createElement('span');
            srText.className = 'sr-only';
            srText.textContent = `Feed item ${index + 1}. `;
            item.insertBefore(srText, item.firstChild);
        });
        
        // Add context for interactive elements
        document.querySelectorAll('.feed-item__encourage').forEach(btn => {
            const srText = document.createElement('span');
            srText.className = 'sr-only';
            srText.textContent = 'Press to encourage this community member. ';
            btn.insertBefore(srText, btn.firstChild);
        });
        
        // Enhance mission cards
        document.querySelectorAll('.mission-card').forEach((card, index) => {
            const title = card.querySelector('.mission-title');
            const description = card.querySelector('.mission-description');
            
            if (title && !card.getAttribute('aria-labelledby')) {
                title.id = title.id || `mission-title-${index}`;
                card.setAttribute('aria-labelledby', title.id);
                
                if (description) {
                    description.id = description.id || `mission-desc-${index}`;
                    card.setAttribute('aria-describedby', description.id);
                }
            }
        });
    }
    
    setupFocusManagement() {
        // Focus management for modals
        this.setupModalFocusManagement();
        
        // Focus management for dynamic content
        this.setupDynamicFocusManagement();
    }
    
    setupModalFocusManagement() {
        // Store focus before opening modal
        let lastFocusedElement = null;
        
        // Reflection modal
        const reflectionModal = document.querySelector('.reflection-modal');
        if (reflectionModal) {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.attributeName === 'class') {
                        const isOpen = reflectionModal.classList.contains('reflection-modal--open');
                        
                        if (isOpen) {
                            lastFocusedElement = document.activeElement;
                            this.trapFocus(reflectionModal);
                            
                            // Focus first focusable element
                            const firstFocusable = reflectionModal.querySelector(this.focusableElements);
                            if (firstFocusable) {
                                setTimeout(() => firstFocusable.focus(), 100);
                            }
                        } else if (lastFocusedElement) {
                            lastFocusedElement.focus();
                            lastFocusedElement = null;
                        }
                    }
                });
            });
            
            observer.observe(reflectionModal, { attributes: true });
        }
    }
    
    trapFocus(container) {
        const focusableElements = container.querySelectorAll(this.focusableElements);
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];
        
        const handleTabKey = (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstFocusable) {
                        e.preventDefault();
                        lastFocusable.focus();
                    }
                } else {
                    if (document.activeElement === lastFocusable) {
                        e.preventDefault();
                        firstFocusable.focus();
                    }
                }
            }
        };
        
        container.addEventListener('keydown', handleTabKey);
        
        // Store handler for cleanup
        container._focusTrapHandler = handleTabKey;
    }
    
    setupDynamicFocusManagement() {
        // Announce dynamic content changes
        const feedContainer = document.querySelector('.feed-container');
        if (feedContainer) {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                        const addedItems = Array.from(mutation.addedNodes).filter(node => 
                            node.nodeType === Node.ELEMENT_NODE && node.classList.contains('feed-item')
                        );
                        
                        if (addedItems.length > 0) {
                            this.announceNewContent(`${addedItems.length} new feed items added`);
                        }
                    }
                });
            });
            
            observer.observe(feedContainer, { childList: true });
        }
    }
    
    addSkipLinks() {
        // Create skip links container
        const skipLinks = document.createElement('div');
        skipLinks.className = 'skip-links';
        skipLinks.innerHTML = `
            <a href="#main-content" class="skip-link">Skip to main content</a>
            <a href="#community-feed" class="skip-link">Skip to community feed</a>
            <a href="#missions" class="skip-link">Skip to missions</a>
            <a href="#leaderboard" class="skip-link">Skip to leaderboard</a>
        `;
        
        document.body.insertBefore(skipLinks, document.body.firstChild);
        
        // Add IDs to target elements
        const mainContent = document.querySelector('.neurotribe-main');
        if (mainContent) mainContent.id = 'main-content';
        
        const feed = document.querySelector('.community-feed');
        if (feed) feed.id = 'community-feed';
        
        const missions = document.querySelector('.mission-center');
        if (missions) missions.id = 'missions';
        
        const leaderboard = document.querySelector('.leaderboard');
        if (leaderboard) leaderboard.id = 'leaderboard';
    }
    
    enhanceFormAccessibility() {
        // Enhance reflection composer
        const textarea = document.querySelector('.reflection-textarea');
        if (textarea) {
            // Add proper labeling
            if (!textarea.getAttribute('aria-label') && !textarea.getAttribute('aria-labelledby')) {
                textarea.setAttribute('aria-label', 'Write your reflection or motivational message');
            }
            
            // Add character count announcement
            const charCount = document.querySelector('.reflection-char-count');
            if (charCount) {
                textarea.setAttribute('aria-describedby', 'char-count-info');
                charCount.id = 'char-count-info';
                charCount.setAttribute('aria-live', 'polite');
            }
            
            // Add input validation feedback
            textarea.addEventListener('input', () => {
                const length = textarea.value.length;
                const maxLength = 280;
                
                if (length > maxLength * 0.9) {
                    textarea.setAttribute('aria-invalid', 'false');
                    this.announceToScreenReader(`${maxLength - length} characters remaining`);
                }
            });
        }
        
        // Enhance voice recording controls
        document.querySelectorAll('.voice-record-btn, .voice-play-btn, .voice-delete-btn').forEach(btn => {
            if (!btn.getAttribute('aria-label')) {
                const text = btn.textContent.trim();
                btn.setAttribute('aria-label', text);
            }
        });
    }
    
    setupLiveRegions() {
        // Create live region for announcements
        const liveRegion = document.createElement('div');
        liveRegion.id = 'live-region';
        liveRegion.className = 'sr-only';
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        document.body.appendChild(liveRegion);
        
        this.liveRegion = liveRegion;
        
        // Create assertive live region for urgent announcements
        const assertiveLiveRegion = document.createElement('div');
        assertiveLiveRegion.id = 'assertive-live-region';
        assertiveLiveRegion.className = 'sr-only';
        assertiveLiveRegion.setAttribute('aria-live', 'assertive');
        assertiveLiveRegion.setAttribute('aria-atomic', 'true');
        document.body.appendChild(assertiveLiveRegion);
        
        this.assertiveLiveRegion = assertiveLiveRegion;
    }
    
    addAlternativeText() {
        // Add alt text for decorative icons
        document.querySelectorAll('.section-icon, .feed-item__type-indicator').forEach(icon => {
            if (!icon.getAttribute('aria-hidden')) {
                icon.setAttribute('aria-hidden', 'true');
            }
        });
        
        // Add meaningful descriptions for tribe badges
        document.querySelectorAll('.tribe-badge__icon').forEach(icon => {
            const tribeName = icon.closest('.tribe-badge')?.querySelector('.tribe-badge__name')?.textContent;
            if (tribeName && !icon.getAttribute('aria-label')) {
                icon.setAttribute('aria-label', `${tribeName} tribe badge`);
            }
        });
        
        // Add descriptions for progress indicators
        document.querySelectorAll('.achievement-icon, .milestone-icon').forEach(icon => {
            if (!icon.getAttribute('aria-label')) {
                const context = icon.closest('.achievement-banner, .milestone-celebration');
                const title = context?.querySelector('.achievement-title, .milestone-title')?.textContent;
                if (title) {
                    icon.setAttribute('aria-label', `Achievement: ${title}`);
                }
            }
        });
    }
    
    setupReducedMotion() {
        // Respect user's motion preferences
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        const handleMotionPreference = (mediaQuery) => {
            if (mediaQuery.matches) {
                document.body.classList.add('reduce-motion');
                this.announceToScreenReader('Animations have been reduced based on your system preferences');
            } else {
                document.body.classList.remove('reduce-motion');
            }
        };
        
        handleMotionPreference(prefersReducedMotion);
        prefersReducedMotion.addEventListener('change', handleMotionPreference);
    }
    
    enhanceColorContrast() {
        // Add high contrast mode support
        const prefersHighContrast = window.matchMedia('(prefers-contrast: high)');
        
        const handleContrastPreference = (mediaQuery) => {
            if (mediaQuery.matches) {
                document.body.classList.add('high-contrast');
            } else {
                document.body.classList.remove('high-contrast');
            }
        };
        
        handleContrastPreference(prefersHighContrast);
        prefersHighContrast.addEventListener('change', handleContrastPreference);
    }
    
    setupMutationObserver() {
        // Watch for dynamic content changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            this.enhanceNewContent(node);
                        }
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    
    enhanceNewContent(element) {
        // Apply accessibility enhancements to dynamically added content
        const feedItems = element.querySelectorAll('.feed-item');
        feedItems.forEach((item, index) => {
            // Add screen reader context
            const srText = document.createElement('span');
            srText.className = 'sr-only';
            srText.textContent = `New feed item. `;
            item.insertBefore(srText, item.firstChild);
            
            // Enhance actions
            const actions = item.querySelectorAll('.feed-item__action');
            actions.forEach(action => {
                if (!action.hasAttribute('tabindex')) {
                    action.setAttribute('tabindex', '0');
                }
            });
        });
        
        // Enhance mission cards
        const missionCards = element.querySelectorAll('.mission-card');
        missionCards.forEach((card, index) => {
            const title = card.querySelector('.mission-title');
            if (title && !card.getAttribute('aria-labelledby')) {
                title.id = title.id || `dynamic-mission-title-${Date.now()}-${index}`;
                card.setAttribute('aria-labelledby', title.id);
            }
        });
    }
    
    // Utility methods
    announceToScreenReader(message, assertive = false) {
        const region = assertive ? this.assertiveLiveRegion : this.liveRegion;
        if (region) {
            region.textContent = message;
            
            // Clear after announcement
            setTimeout(() => {
                region.textContent = '';
            }, 1000);
        }
    }
    
    announceNewContent(message) {
        this.announceToScreenReader(message);
    }
    
    // Public methods for integration
    focusElement(selector) {
        const element = document.querySelector(selector);
        if (element) {
            element.focus();
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
    
    announceAction(action, target) {
        const messages = {
            encourage: `Encouraged ${target}`,
            share: `Shared ${target}`,
            join_mission: `Joined mission: ${target}`,
            complete_mission: `Completed mission: ${target}`
        };
        
        const message = messages[action] || `Action completed: ${action}`;
        this.announceToScreenReader(message);
    }
}

// CSS for accessibility enhancements
const accessibilityStyles = `
/* Screen reader only content */
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}

/* Skip links */
.skip-links {
    position: absolute;
    top: -40px;
    left: 0;
    z-index: 1000;
}

.skip-link {
    position: absolute;
    top: -40px;
    left: 6px;
    background: var(--card-bg);
    color: var(--text-primary);
    padding: 8px 16px;
    text-decoration: none;
    border: 2px solid var(--accent-color);
    border-radius: 4px;
    font-weight: 600;
    transition: top 0.3s ease;
}

.skip-link:focus {
    top: 6px;
}

/* Focus indicators */
.keyboard-focused {
    outline: 2px solid var(--accent-color) !important;
    outline-offset: 2px !important;
}

/* High contrast mode */
.high-contrast {
    --border-color: #000000;
    --text-primary: #000000;
    --text-secondary: #333333;
    --card-bg: #ffffff;
    --hover-bg: #f0f0f0;
}

.high-contrast .feed-item,
.high-contrast .mission-card,
.high-contrast .stat-item {
    border: 2px solid #000000 !important;
}

.high-contrast .btn-primary,
.high-contrast .mission-action-btn--primary {
    background: #000000 !important;
    color: #ffffff !important;
    border: 2px solid #000000 !important;
}

.high-contrast .btn-secondary,
.high-contrast .mission-action-btn--secondary {
    background: #ffffff !important;
    color: #000000 !important;
    border: 2px solid #000000 !important;
}

/* Reduced motion */
.reduce-motion *,
.reduce-motion *::before,
.reduce-motion *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
}

/* Touch target improvements */
@media (hover: none) and (pointer: coarse) {
    .feed-item__action,
    .mission-action-btn,
    .mobile-nav-item {
        min-height: 44px;
        min-width: 44px;
    }
}

/* Focus management for modals */
.reflection-modal--open,
.mission-modal-overlay[style*="flex"] {
    isolation: isolate;
}

/* Improved color contrast for text */
.feed-item__timestamp,
.mission-description,
.stat-item__label {
    color: var(--text-secondary);
    font-weight: 500;
}

/* Better visual hierarchy */
.section-title {
    font-weight: 600;
    color: var(--text-primary);
}

/* Ensure interactive elements are clearly identifiable */
.feed-item__action,
.mission-action-btn,
.mobile-nav-item {
    border: 1px solid transparent;
    transition: all 0.2s ease;
}

.feed-item__action:hover,
.feed-item__action:focus,
.mission-action-btn:hover,
.mission-action-btn:focus,
.mobile-nav-item:hover,
.mobile-nav-item:focus {
    border-color: var(--accent-color);
}

/* Improved form accessibility */
.reflection-textarea:focus {
    box-shadow: 0 0 0 3px rgba(var(--accent-color-rgb), 0.3);
}

/* Better error states */
.reflection-textarea[aria-invalid="true"] {
    border-color: #ef4444;
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.3);
}

/* Loading state accessibility */
.loading-spinner {
    border-color: var(--border-color);
    border-top-color: var(--accent-color);
}

.loading-spinner::after {
    content: '';
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
}

/* Ensure sufficient color contrast for all states */
.feed-item__encourage--active {
    background: #f59e0b;
    color: #ffffff;
    border-color: #f59e0b;
}

.mission-type-badge {
    font-weight: 600;
    border: 1px solid rgba(255, 255, 255, 0.3);
}

/* Progress bar accessibility */
.mission-progress-bar {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
}

.mission-progress-fill {
    background: var(--accent-color);
}

/* Notification accessibility */
.mobile-notification {
    border: 2px solid var(--border-color);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
`;

// Inject accessibility styles
const accessibilityStyleSheet = document.createElement('style');
accessibilityStyleSheet.textContent = accessibilityStyles;
document.head.appendChild(accessibilityStyleSheet);

// Initialize accessibility enhancements when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.neuroTribeAccessibility = new NeuroTribeAccessibility();
    });
} else {
    window.neuroTribeAccessibility = new NeuroTribeAccessibility();
}
// js/quest-accessibility.js - Accessibility Features for Quest System

class QuestAccessibility {
    constructor() {
        this.isScreenReaderActive = false;
        this.highContrastMode = false;
        this.reducedMotionMode = false;
        this.keyboardNavigationEnabled = true;
        this.announcements = [];
        
        this.init();
    }

    init() {
        this.detectAccessibilityPreferences();
        this.setupKeyboardNavigation();
        this.setupScreenReaderSupport();
        this.setupHighContrastMode();
        this.setupReducedMotionMode();
        this.setupFocusManagement();
        this.setupAriaLiveRegions();
        
        console.log('Quest Accessibility features initialized');
    }

    // Detect user accessibility preferences
    detectAccessibilityPreferences() {
        // Check for reduced motion preference
        this.reducedMotionMode = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // Check for high contrast preference
        this.highContrastMode = window.matchMedia('(prefers-contrast: high)').matches;
        
        // Detect screen reader (heuristic approach)
        this.detectScreenReader();
        
        // Listen for preference changes
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            this.reducedMotionMode = e.matches;
            this.applyReducedMotionMode();
        });
        
        window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
            this.highContrastMode = e.matches;
            this.applyHighContrastMode();
        });
    }

    // Detect screen reader usage
    detectScreenReader() {
        // Check for common screen reader indicators
        const indicators = [
            navigator.userAgent.includes('NVDA'),
            navigator.userAgent.includes('JAWS'),
            navigator.userAgent.includes('VoiceOver'),
            window.speechSynthesis && window.speechSynthesis.getVoices().length > 0,
            document.querySelector('[aria-live]') !== null
        ];
        
        this.isScreenReaderActive = indicators.some(indicator => indicator);
        
        // Additional heuristic: check if user navigates with keyboard only
        let keyboardOnlyNavigation = true;
        let mouseUsed = false;
        
        document.addEventListener('mousedown', () => {
            mouseUsed = true;
            keyboardOnlyNavigation = false;
        }, { once: true });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' && !mouseUsed) {
                this.isScreenReaderActive = true;
            }
        });
    }

    // Setup keyboard navigation for quest cards
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (!this.keyboardNavigationEnabled) return;
            
            const focusedElement = document.activeElement;
            const questCards = Array.from(document.querySelectorAll('.quest-card'));
            const currentIndex = questCards.indexOf(focusedElement);
            
            switch (e.key) {
                case 'ArrowRight':
                case 'ArrowDown':
                    e.preventDefault();
                    this.focusNextQuestCard(questCards, currentIndex);
                    break;
                    
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    this.focusPreviousQuestCard(questCards, currentIndex);
                    break;
                    
                case 'Enter':
                case ' ':
                    if (focusedElement.classList.contains('quest-card')) {
                        e.preventDefault();
                        this.activateQuestCard(focusedElement);
                    }
                    break;
                    
                case 'Escape':
                    this.closeModalsAndMenus();
                    break;
            }
        });
        
        // Add tabindex to quest cards for keyboard navigation
        this.makeQuestCardsKeyboardAccessible();
    }

    // Focus next quest card
    focusNextQuestCard(questCards, currentIndex) {
        const nextIndex = currentIndex < questCards.length - 1 ? currentIndex + 1 : 0;
        questCards[nextIndex].focus();
        this.announceQuestCard(questCards[nextIndex]);
    }

    // Focus previous quest card
    focusPreviousQuestCard(questCards, currentIndex) {
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : questCards.length - 1;
        questCards[prevIndex].focus();
        this.announceQuestCard(questCards[prevIndex]);
    }

    // Make quest cards keyboard accessible
    makeQuestCardsKeyboardAccessible() {
        const questCards = document.querySelectorAll('.quest-card');
        
        questCards.forEach((card, index) => {
            // Add tabindex for keyboard navigation
            card.setAttribute('tabindex', index === 0 ? '0' : '-1');
            card.setAttribute('role', 'button');
            
            // Add ARIA labels
            const title = card.querySelector('.quest-card__title')?.textContent || 'Quest';
            const progress = card.querySelector('.quest-card__progress-text')?.textContent || '';
            const difficulty = card.getAttribute('data-difficulty') || 'normal';
            
            card.setAttribute('aria-label', `${title}, ${difficulty} difficulty, ${progress}`);
            
            // Add focus event listeners
            card.addEventListener('focus', () => {
                this.announceQuestCard(card);
            });
        });
    }

    // Activate quest card (keyboard equivalent of click)
    activateQuestCard(card) {
        const viewButton = card.querySelector('[data-action="view-details"]');
        if (viewButton) {
            viewButton.click();
        }
    }

    // Setup screen reader support
    setupScreenReaderSupport() {
        // Create live region for announcements
        this.createLiveRegion();
        
        // Add ARIA labels to quest zones
        this.addAriaLabelsToZones();
        
        // Add ARIA labels to quest statistics
        this.addAriaLabelsToStats();
        
        // Setup quest completion announcements
        this.setupQuestCompletionAnnouncements();
    }

    // Create ARIA live region for announcements
    createLiveRegion() {
        const liveRegion = document.createElement('div');
        liveRegion.id = 'quest-announcements';
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.style.cssText = `
            position: absolute;
            left: -10000px;
            width: 1px;
            height: 1px;
            overflow: hidden;
        `;
        document.body.appendChild(liveRegion);
    }

    // Add ARIA labels to quest zones
    addAriaLabelsToZones() {
        const questZones = document.querySelectorAll('.quest-zone');
        
        questZones.forEach(zone => {
            const name = zone.querySelector('.quest-zone__name')?.textContent || '';
            const count = zone.querySelector('.quest-zone__count')?.textContent || '';
            const isLocked = zone.classList.contains('quest-zone--locked');
            
            const label = isLocked ? 
                `${name}, ${count}` : 
                `${name}, ${count}, click to filter quests`;
            
            zone.setAttribute('aria-label', label);
            zone.setAttribute('role', 'button');
            zone.setAttribute('tabindex', '0');
            
            if (isLocked) {
                zone.setAttribute('aria-disabled', 'true');
            }
        });
    }

    // Add ARIA labels to quest statistics
    addAriaLabelsToStats() {
        const questStats = document.querySelectorAll('.quest-stat');
        
        questStats.forEach(stat => {
            const value = stat.querySelector('.quest-stat__value')?.textContent || '';
            const label = stat.querySelector('.quest-stat__label')?.textContent || '';
            
            stat.setAttribute('aria-label', `${label}: ${value}`);
        });
    }

    // Setup quest completion announcements
    setupQuestCompletionAnnouncements() {
        document.addEventListener('questCompleted', (e) => {
            const quest = e.detail.quest;
            const announcement = `Quest completed: ${quest.title}. You earned ${quest.rewards.xp} experience points!`;
            this.announce(announcement);
        });
        
        document.addEventListener('rewardAwarded', (e) => {
            const rewards = e.detail.rewards;
            if (rewards.achievements && rewards.achievements.length > 0) {
                const achievement = rewards.achievements[0];
                this.announce(`Achievement unlocked: ${achievement.name}!`);
            }
        });
    }

    // Setup high contrast mode
    setupHighContrastMode() {
        if (this.highContrastMode) {
            this.applyHighContrastMode();
        }
    }

    // Apply high contrast mode styles
    applyHighContrastMode() {
        document.body.classList.toggle('quest-high-contrast', this.highContrastMode);
        
        if (this.highContrastMode) {
            // Add high contrast CSS custom properties
            document.documentElement.style.setProperty('--quest-focus-outline', '3px solid #ffff00');
            document.documentElement.style.setProperty('--quest-text-contrast', '#000000');
            document.documentElement.style.setProperty('--quest-bg-contrast', '#ffffff');
        }
    }

    // Setup reduced motion mode
    setupReducedMotionMode() {
        if (this.reducedMotionMode) {
            this.applyReducedMotionMode();
        }
    }

    // Apply reduced motion mode
    applyReducedMotionMode() {
        document.body.classList.toggle('quest-reduced-motion', this.reducedMotionMode);
        
        if (this.reducedMotionMode) {
            // Disable animations and transitions
            const style = document.createElement('style');
            style.textContent = `
                .quest-reduced-motion *,
                .quest-reduced-motion *::before,
                .quest-reduced-motion *::after {
                    animation-duration: 0.01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: 0.01ms !important;
                    scroll-behavior: auto !important;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Setup focus management
    setupFocusManagement() {
        // Trap focus in modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                const modal = document.querySelector('.quest-modal--visible');
                if (modal) {
                    this.trapFocusInModal(e, modal);
                }
            }
        });
        
        // Restore focus when modals close
        this.setupModalFocusRestore();
    }

    // Trap focus within modal
    trapFocusInModal(e, modal) {
        const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];
        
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

    // Setup modal focus restore
    setupModalFocusRestore() {
        let lastFocusedElement = null;
        
        // Store focus when modal opens
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="view-details"]')) {
                lastFocusedElement = e.target;
            }
        });
        
        // Restore focus when modal closes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    const modal = mutation.target;
                    if (modal.classList.contains('quest-modal') && 
                        !modal.classList.contains('quest-modal--visible') &&
                        lastFocusedElement) {
                        lastFocusedElement.focus();
                        lastFocusedElement = null;
                    }
                }
            });
        });
        
        observer.observe(document.body, {
            attributes: true,
            subtree: true,
            attributeFilter: ['class']
        });
    }

    // Setup ARIA live regions
    setupAriaLiveRegions() {
        // Update quest statistics live region
        const updateStatsAnnouncement = () => {
            const stats = document.querySelectorAll('.quest-stat');
            const announcements = Array.from(stats).map(stat => {
                const value = stat.querySelector('.quest-stat__value')?.textContent || '';
                const label = stat.querySelector('.quest-stat__label')?.textContent || '';
                return `${label}: ${value}`;
            });
            
            if (announcements.length > 0) {
                this.announce(`Quest statistics updated. ${announcements.join(', ')}`);
            }
        };
        
        // Observe changes to quest statistics
        const statsObserver = new MutationObserver(updateStatsAnnouncement);
        const questHeader = document.querySelector('.quest-header__stats');
        if (questHeader) {
            statsObserver.observe(questHeader, {
                childList: true,
                subtree: true,
                characterData: true
            });
        }
    }

    // Announce message to screen readers
    announce(message, priority = 'polite') {
        const liveRegion = document.getElementById('quest-announcements');
        if (liveRegion) {
            liveRegion.setAttribute('aria-live', priority);
            liveRegion.textContent = message;
            
            // Clear after announcement
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        }
        
        // Also log for debugging
        console.log(`Accessibility announcement: ${message}`);
    }

    // Announce quest card details
    announceQuestCard(card) {
        if (!this.isScreenReaderActive) return;
        
        const title = card.querySelector('.quest-card__title')?.textContent || 'Quest';
        const storyline = card.querySelector('.quest-card__storyline')?.textContent || '';
        const progress = card.querySelector('.quest-card__progress-text')?.textContent || '';
        const difficulty = card.getAttribute('data-difficulty') || 'normal';
        const zone = card.querySelector('.quest-card__zone-name')?.textContent || '';
        
        const announcement = `${title}. ${difficulty} difficulty quest in ${zone}. ${progress}. ${storyline.substring(0, 100)}...`;
        this.announce(announcement);
    }

    // Close modals and menus (Escape key handler)
    closeModalsAndMenus() {
        const modal = document.querySelector('.quest-modal--visible');
        if (modal) {
            const closeButton = modal.querySelector('[data-action="close"]');
            if (closeButton) {
                closeButton.click();
            }
        }
    }

    // Add skip links for better navigation
    addSkipLinks() {
        const skipLinks = document.createElement('div');
        skipLinks.className = 'skip-links';
        skipLinks.innerHTML = `
            <a href="#quest-dashboard" class="skip-link">Skip to quest dashboard</a>
            <a href="#quest-zones" class="skip-link">Skip to quest zones</a>
        `;
        
        document.body.insertBefore(skipLinks, document.body.firstChild);
        
        // Add corresponding IDs
        const dashboard = document.querySelector('.quest-dashboard');
        const zones = document.querySelector('.quest-zones');
        
        if (dashboard) dashboard.id = 'quest-dashboard';
        if (zones) zones.id = 'quest-zones';
    }

    // Public API methods
    enableKeyboardNavigation() {
        this.keyboardNavigationEnabled = true;
    }

    disableKeyboardNavigation() {
        this.keyboardNavigationEnabled = false;
    }

    toggleHighContrast() {
        this.highContrastMode = !this.highContrastMode;
        this.applyHighContrastMode();
    }

    getAccessibilityStatus() {
        return {
            screenReaderActive: this.isScreenReaderActive,
            highContrastMode: this.highContrastMode,
            reducedMotionMode: this.reducedMotionMode,
            keyboardNavigationEnabled: this.keyboardNavigationEnabled
        };
    }
}

// Initialize accessibility features
const questAccessibility = new QuestAccessibility();

// Export for global access
window.questAccessibility = questAccessibility;

// Add CSS for accessibility features
const accessibilityCSS = `
    /* Skip links */
    .skip-links {
        position: absolute;
        top: -40px;
        left: 6px;
        z-index: 10000;
    }
    
    .skip-link {
        position: absolute;
        left: -10000px;
        top: auto;
        width: 1px;
        height: 1px;
        overflow: hidden;
        background: #000;
        color: #fff;
        padding: 8px 16px;
        text-decoration: none;
        border-radius: 4px;
    }
    
    .skip-link:focus {
        position: static;
        width: auto;
        height: auto;
        left: auto;
    }
    
    /* High contrast mode */
    .quest-high-contrast .quest-card {
        border: 2px solid #000 !important;
        background: #fff !important;
        color: #000 !important;
    }
    
    .quest-high-contrast .quest-card:focus {
        outline: 3px solid #ffff00 !important;
        outline-offset: 2px;
    }
    
    /* Focus indicators */
    .quest-card:focus,
    .quest-zone:focus,
    .quest-card__action-btn:focus {
        outline: 2px solid #667eea;
        outline-offset: 2px;
    }
    
    /* Reduced motion mode */
    .quest-reduced-motion .quest-card:hover {
        transform: none !important;
    }
    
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
`;

// Inject accessibility CSS
const style = document.createElement('style');
style.textContent = accessibilityCSS;
document.head.appendChild(style);

console.log('Quest Accessibility features loaded');
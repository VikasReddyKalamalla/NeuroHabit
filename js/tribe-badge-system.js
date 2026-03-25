// js/tribe-badge-system.js - Tribe badge components with animated visual effects

class TribeBadgeSystem {
    constructor() {
        this.currentTribe = null;
        this.animationQueue = [];
        this.isAnimating = false;
        
        this.init();
    }

    init() {
        // Listen for tribe changes
        document.addEventListener('tribeChanged', (event) => {
            this.handleTribeChange(event.detail);
        });

        // Listen for user session changes
        document.addEventListener('userSessionChanged', (event) => {
            this.updateTribeDisplay();
        });

        // Initialize tribe display
        this.updateTribeDisplay();
    }

    // Update tribe display based on current user
    updateTribeDisplay() {
        const tribeProfile = window.tribeManager?.getCurrentTribeProfile();
        if (!tribeProfile) return;

        const tribe = window.tribeManager?.getTribeById(tribeProfile.currentTribe.tribeId);
        if (!tribe) return;

        this.currentTribe = tribe;
        this.applyTribeTheme(tribe);
        this.updateTribeBadges(tribe, tribeProfile);
    }

    // Apply tribe theme to the page
    applyTribeTheme(tribe) {
        const body = document.body;
        
        // Remove existing tribe theme classes
        body.classList.remove(
            'tribe-theme-focus',
            'tribe-theme-discipline', 
            'tribe-theme-mindset',
            'tribe-theme-energy',
            'tribe-theme-growth',
            'tribe-theme-balance'
        );
        
        // Add new tribe theme class
        body.classList.add(`tribe-theme-${tribe.id}`);
        
        // Update CSS custom properties for immediate effect
        document.documentElement.style.setProperty('--current-tribe-primary', tribe.color);
        document.documentElement.style.setProperty('--current-tribe-gradient', tribe.gradient);
        
        // Update tribe header if it exists
        this.updateTribeHeader(tribe);
    }

    // Update tribe header with current tribe info
    updateTribeHeader(tribe) {
        const tribeHeader = document.querySelector('.tribe-header');
        if (!tribeHeader) return;

        // Update header background
        tribeHeader.style.background = tribe.gradient;
        
        // Update tribe badge
        const tribeBadge = tribeHeader.querySelector('.tribe-badge');
        if (tribeBadge) {
            this.renderTribeBadge(tribeBadge, tribe);
        }
    }

    // Render tribe badge component
    renderTribeBadge(container, tribe, options = {}) {
        const {
            showStats = true,
            animated = true,
            size = 'large'
        } = options;

        const tribeProfile = window.tribeManager?.getCurrentTribeProfile();
        const memberSince = tribeProfile ? new Date(tribeProfile.currentTribe.joinDate) : new Date();
        const daysSinceMember = Math.floor((new Date() - memberSince) / (1000 * 60 * 60 * 24));

        container.innerHTML = `
            <div class="tribe-badge ${animated ? 'tribe-badge--animated' : ''}" data-tribe="${tribe.id}">
                <div class="tribe-badge__icon tribe-badge__icon--${size}">
                    ${tribe.icon}
                    <div class="tribe-badge__glow"></div>
                </div>
                <div class="tribe-badge__info">
                    <div class="tribe-badge__name">${tribe.name}</div>
                    <div class="tribe-badge__description">${tribe.description}</div>
                    <div class="tribe-badge__membership">
                        <span class="membership-badge membership-badge--member">Member</span>
                        <span class="membership-duration">${daysSinceMember === 0 ? 'New Member' : `${daysSinceMember} days`}</span>
                    </div>
                    ${showStats ? `
                        <div class="tribe-badge__stats">
                            <span class="tribe-badge__stat">
                                <span class="tribe-badge__stat-value">${daysSinceMember}</span>
                                <span class="tribe-badge__stat-label">days</span>
                            </span>
                            <span class="tribe-badge__stat">
                                <span class="tribe-badge__stat-value">${tribeProfile?.currentTribe.tribeXP || 0}</span>
                                <span class="tribe-badge__stat-label">XP</span>
                            </span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        // Add tribe-themed class to container
        container.classList.add('tribe-themed');
        
        // Trigger entrance animation if animated
        if (animated) {
            this.animateBadgeEntrance(container.querySelector('.tribe-badge'));
        }
    }

    // Update tribe badges
    updateTribeBadges(tribe, tribeProfile) {
        const tribeBadgeContainers = document.querySelectorAll('[data-tribe-badge]');
        tribeBadgeContainers.forEach(container => {
            this.renderTribeBadge(container, tribe, {
                animated: true,
                showStats: container.dataset.tribeBadge === 'header'
            });
        });
    }

    // Animate badge entrance
    animateBadgeEntrance(badgeElement) {
        if (!badgeElement) return;

        badgeElement.style.opacity = '0';
        badgeElement.style.transform = 'scale(0.8) translateY(20px)';
        
        // Trigger animation
        requestAnimationFrame(() => {
            badgeElement.style.transition = 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
            badgeElement.style.opacity = '1';
            badgeElement.style.transform = 'scale(1) translateY(0)';
        });
    }

    // Handle tribe change
    handleTribeChange(tribeData) {
        const newTribe = window.tribeManager?.getTribeById(tribeData.tribeId);
        if (!newTribe) return;

        this.currentTribe = newTribe;
        this.applyTribeTheme(newTribe);
        
        // Update all tribe badges on the page
        const tribeBadgeContainers = document.querySelectorAll('[data-tribe-badge]');
        tribeBadgeContainers.forEach(container => {
            this.renderTribeBadge(container, newTribe, {
                animated: true,
                showStats: container.dataset.tribeBadge === 'header'
            });
        });

        // Dispatch theme change event
        document.dispatchEvent(new CustomEvent('tribeThemeChanged', {
            detail: { tribe: newTribe }
        }));
    }

    // Get current tribe theme
    getCurrentTribeTheme() {
        return this.currentTribe ? {
            id: this.currentTribe.id,
            name: this.currentTribe.name,
            color: this.currentTribe.color,
            gradient: this.currentTribe.gradient
        } : null;
    }
}

// Initialize the tribe badge system
document.addEventListener('DOMContentLoaded', function() {
    window.tribeBadgeSystem = new TribeBadgeSystem();
    console.log('Tribe badge system initialized');
});
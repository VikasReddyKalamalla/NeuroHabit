/**
 * Badge Display and Animation System
 * Handles visual representation of badges, achievements, and collection interface
 */

class BadgeDisplay {
    constructor(badgeSystem) {
        this.badgeSystem = badgeSystem;
        this.animationQueue = [];
        this.isAnimating = false;
        
        // Register for achievement notifications
        this.badgeSystem.onAchievement(this.handleAchievement.bind(this));
        
        this.initializeDisplay();
    }

    /**
     * Initialize badge display elements
     */
    initializeDisplay() {
        this.createBadgeElements();
        this.setupEventListeners();
    }

    /**
     * Create badge display elements in the DOM
     */
    createBadgeElements() {
        // Create badge showcase container
        if (!document.getElementById('badge-showcase')) {
            const showcase = document.createElement('div');
            showcase.id = 'badge-showcase';
            showcase.className = 'badge-showcase';
            showcase.innerHTML = `
                <div class="badge-showcase-header">
                    <h3>Recent Achievements</h3>
                    <button class="view-all-badges">View All</button>
                </div>
                <div class="recent-badges-container">
                    <!-- Recent badges will be populated here -->
                </div>
            `;
            
            // Add to sidebar or create floating display
            const sidebar = document.querySelector('.tribe-sidebar');
            if (sidebar) {
                sidebar.appendChild(showcase);
            } else {
                document.body.appendChild(showcase);
            }
        }

        // Create achievement notification overlay - DISABLED to prevent popups
        // if (!document.getElementById('achievement-notification')) {
        //     const notification = document.createElement('div');
        //     notification.id = 'achievement-notification';
        //     notification.className = 'achievement-notification';
        //     document.body.appendChild(notification);
        // }

        this.updateRecentBadges();
    }

    /**
     * Update recent badges display
     */
    updateRecentBadges() {
        const container = document.querySelector('.recent-badges-container');
        if (!container) return;
        
        const recentBadges = this.badgeSystem.getEarnedBadges()
            .sort((a, b) => b.earnedDate - a.earnedDate)
            .slice(0, 6);
        
        if (recentBadges.length === 0) {
            container.innerHTML = `
                <div class="no-badges-message">
                    <div class="no-badges-icon">🏆</div>
                    <p>Start completing habits and participating in your tribe to earn your first badges!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = recentBadges.map(badge => `
            <div class="badge-item ${badge.rarity}" data-badge-id="${badge.id}">
                <div class="badge-icon">${badge.icon}</div>
                <div class="badge-info">
                    <div class="badge-name">${badge.name}</div>
                    <div class="badge-description">${badge.description}</div>
                    <div class="badge-earned-date">${this.formatEarnedDate(badge.earnedDate)}</div>
                </div>
                <div class="badge-rarity-indicator ${badge.rarity}"></div>
            </div>
        `).join('');
    }

    /**
     * Handle achievement notifications
     */
    handleAchievement(achievement) {
        if (achievement.type === 'badgeEarned') {
            this.animateBadgeEarned(achievement.badge);
            this.updateRecentBadges();
        }
    }

    /**
     * Animate badge earned notification
     */
    animateBadgeEarned(badge) {
        // Disabled to prevent unwanted badge popups
        return;
        
        const notification = document.getElementById('achievement-notification');
        if (!notification) return;
        
        notification.innerHTML = `
            <div class="badge-earned-animation">
                <div class="badge-earned-header">
                    <div class="achievement-title">Achievement Unlocked!</div>
                    <div class="badge-earned-sparkles">✨</div>
                </div>
                <div class="badge-earned-content">
                    <div class="badge-earned-icon ${badge.rarity}">${badge.icon}</div>
                    <div class="badge-earned-info">
                        <div class="badge-earned-name">${badge.name}</div>
                        <div class="badge-earned-description">${badge.description}</div>
                        <div class="badge-earned-rarity ${badge.rarity}">${badge.rarity.toUpperCase()}</div>
                    </div>
                </div>
                <div class="badge-earned-effects">
                    <div class="badge-glow"></div>
                    <div class="badge-particles"></div>
                </div>
            </div>
        `;
        
        notification.classList.add('active');
        
        // Create particle effects
        this.createBadgeParticles();
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            notification.classList.remove('active');
            setTimeout(() => {
                notification.innerHTML = '';
            }, 500);
        }, 5000);
        
        // Play achievement sound
        this.playAchievementSound(badge.rarity);
    }

    /**
     * Create particle effects for badge achievement
     */
    createBadgeParticles() {
        const particleContainer = document.querySelector('.badge-particles');
        if (!particleContainer) return;
        
        const colors = ['#ffd700', '#ffed4e', '#fbbf24', '#f59e0b', '#d97706'];
        
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'badge-particle';
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 2 + 's';
            particle.style.animationDuration = (Math.random() * 2 + 1) + 's';
            
            particleContainer.appendChild(particle);
        }
    }

    /**
     * Play achievement sound based on rarity
     */
    playAchievementSound(rarity) {
        if (typeof AudioContext === 'undefined' && typeof webkitAudioContext === 'undefined') {
            return;
        }
        
        try {
            const audioContext = new (AudioContext || webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Different sounds for different rarities
            const soundPatterns = {
                common: [523.25, 659.25], // C5, E5
                uncommon: [523.25, 659.25, 783.99], // C5, E5, G5
                rare: [523.25, 659.25, 783.99, 1046.50], // C5, E5, G5, C6
                epic: [523.25, 659.25, 783.99, 1046.50, 1318.51], // C5, E5, G5, C6, E6
                legendary: [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98] // Full ascending scale
            };
            
            const notes = soundPatterns[rarity] || soundPatterns.common;
            let noteIndex = 0;
            
            const playNote = () => {
                if (noteIndex < notes.length) {
                    oscillator.frequency.setValueAtTime(notes[noteIndex], audioContext.currentTime);
                    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                    
                    noteIndex++;
                    setTimeout(playNote, 150);
                } else {
                    oscillator.stop();
                }
            };
            
            oscillator.start();
            playNote();
            
        } catch (error) {
            console.log('Audio not available for achievement sound');
        }
    }

    /**
     * Show badge collection modal
     */
    showBadgeCollection() {
        const stats = this.badgeSystem.getAchievementStats();
        const allBadges = this.badgeSystem.getAllBadges();
        
        // Group badges by category
        const badgesByCategory = {};
        allBadges.forEach(badge => {
            if (!badgesByCategory[badge.category]) {
                badgesByCategory[badge.category] = [];
            }
            badgesByCategory[badge.category].push(badge);
        });
        
        const modal = document.createElement('div');
        modal.className = 'badge-collection-modal';
        modal.innerHTML = `
            <div class="badge-collection-content">
                <div class="badge-collection-header">
                    <h2>Badge Collection</h2>
                    <div class="collection-stats">
                        <span class="earned-count">${stats.earnedBadges}</span> / 
                        <span class="total-count">${stats.totalBadges}</span> badges earned
                        <div class="completion-bar">
                            <div class="completion-fill" style="width: ${stats.completionPercentage}%"></div>
                        </div>
                    </div>
                    <button class="close-modal">&times;</button>
                </div>
                
                <div class="badge-categories">
                    ${Object.keys(badgesByCategory).map(category => `
                        <div class="badge-category">
                            <h3 class="category-title">
                                ${this.getCategoryDisplayName(category)}
                                <span class="category-progress">
                                    ${stats.statsByCategory[category].earned}/${stats.statsByCategory[category].total}
                                </span>
                            </h3>
                            <div class="category-badges">
                                ${badgesByCategory[category].map(badge => `
                                    <div class="collection-badge-item ${badge.earned ? 'earned' : 'locked'} ${badge.rarity}" 
                                         data-badge-id="${badge.id}">
                                        <div class="collection-badge-icon">${badge.earned ? badge.icon : '🔒'}</div>
                                        <div class="collection-badge-name">${badge.name}</div>
                                        <div class="collection-badge-description">${badge.description}</div>
                                        ${badge.earned ? 
                                            `<div class="collection-badge-earned">${this.formatEarnedDate(badge.earnedDate)}</div>` :
                                            `<div class="collection-badge-progress">${this.getBadgeProgressText(badge)}</div>`
                                        }
                                        <div class="collection-badge-rarity ${badge.rarity}">${badge.rarity}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Close modal functionality
        const closeBtn = modal.querySelector('.close-modal');
        const closeModal = () => {
            modal.classList.add('closing');
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }, 300);
        };
        
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        
        // Show modal with animation
        setTimeout(() => modal.classList.add('active'), 100);
    }

    /**
     * Get category display name
     */
    getCategoryDisplayName(category) {
        const names = {
            achievement: '🏆 Achievements',
            community: '👥 Community',
            mission: '🚀 Missions',
            tribe: '🛡️ Tribe',
            special: '⭐ Special'
        };
        return names[category] || category;
    }

    /**
     * Get badge progress text
     */
    getBadgeProgressText(badge) {
        const progress = this.badgeSystem.getBadgeProgress(badge.id);
        if (progress === null || progress === 0) {
            return 'Not started';
        }
        return `${Math.round(progress * 100)}% complete`;
    }

    /**
     * Format earned date
     */
    formatEarnedDate(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        
        return date.toLocaleDateString();
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // View all badges button
        const viewAllBtn = document.querySelector('.view-all-badges');
        if (viewAllBtn) {
            viewAllBtn.addEventListener('click', () => {
                this.showBadgeCollection();
            });
        }
        
        // Badge item hover effects
        document.addEventListener('mouseenter', (e) => {
            if (e.target.closest('.badge-item')) {
                this.showBadgeTooltip(e.target.closest('.badge-item'));
            }
        }, true);
        
        document.addEventListener('mouseleave', (e) => {
            if (e.target.closest('.badge-item')) {
                this.hideBadgeTooltip();
            }
        }, true);
    }

    /**
     * Show badge tooltip
     */
    showBadgeTooltip(badgeElement) {
        const badgeId = badgeElement.dataset.badgeId;
        const badge = this.badgeSystem.findBadgeById(badgeId);
        if (!badge) return;
        
        const tooltip = document.createElement('div');
        tooltip.className = 'badge-tooltip';
        tooltip.innerHTML = `
            <div class="tooltip-header">
                <span class="tooltip-icon">${badge.icon}</span>
                <span class="tooltip-name">${badge.name}</span>
                <span class="tooltip-rarity ${badge.rarity}">${badge.rarity}</span>
            </div>
            <div class="tooltip-description">${badge.description}</div>
        `;
        
        document.body.appendChild(tooltip);
        
        // Position tooltip
        const rect = badgeElement.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2}px`;
        tooltip.style.top = `${rect.top - 10}px`;
        tooltip.style.transform = 'translate(-50%, -100%)';
        
        setTimeout(() => tooltip.classList.add('active'), 100);
    }

    /**
     * Hide badge tooltip
     */
    hideBadgeTooltip() {
        const tooltip = document.querySelector('.badge-tooltip');
        if (tooltip) {
            tooltip.classList.remove('active');
            setTimeout(() => {
                if (tooltip.parentNode) {
                    tooltip.parentNode.removeChild(tooltip);
                }
            }, 200);
        }
    }

    /**
     * Refresh badge display
     */
    refresh() {
        this.updateRecentBadges();
    }

    /**
     * Simulate badge earning (for testing)
     */
    simulateBadgeEarning(badgeId) {
        const badge = this.badgeSystem.findBadgeById(badgeId);
        if (badge && !this.badgeSystem.isBadgeEarned(badgeId)) {
            // Force award the badge
            this.badgeSystem.badgeData.earnedBadges.push({
                badgeId,
                earnedDate: Date.now(),
                userData: {}
            });
            this.badgeSystem.saveBadgeData();
            
            // Trigger animation
            this.animateBadgeEarned(badge);
            this.updateRecentBadges();
        }
    }
}

// Export for use in other modules
window.BadgeDisplay = BadgeDisplay;
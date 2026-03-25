/**
 * XP Display and Animation System
 * Handles visual representation of XP gains, level progress, and celebrations
 */

class XPDisplay {
    constructor(xpSystem) {
        this.xpSystem = xpSystem;
        this.animationQueue = [];
        this.isAnimating = false;
        
        // Register for XP celebrations
        this.xpSystem.onCelebration(this.handleCelebration.bind(this));
        
        this.initializeDisplay();
    }

    /**
     * Initialize XP display elements
     */
    initializeDisplay() {
        this.createXPElements();
        this.updateDisplay();
        this.setupEventListeners();
    }

    /**
     * Create XP display elements in the DOM
     */
    createXPElements() {
        // Create XP container if it doesn't exist
        if (!document.getElementById('xp-display-container')) {
            const container = document.createElement('div');
            container.id = 'xp-display-container';
            container.className = 'xp-display-container';
            container.innerHTML = `
                <div class="xp-level-badge">
                    <span class="level-number">1</span>
                    <span class="level-label">Level</span>
                </div>
                <div class="xp-progress-section">
                    <div class="xp-progress-bar">
                        <div class="xp-progress-fill"></div>
                        <div class="xp-progress-text">
                            <span class="current-xp">0</span> / <span class="next-level-xp">100</span> XP
                        </div>
                    </div>
                    <div class="xp-total">
                        Total: <span class="total-xp-value">0</span> XP
                    </div>
                </div>
            `;
            
            // Add to tribe header or create floating display
            const tribeHeader = document.querySelector('.tribe-header');
            if (tribeHeader) {
                tribeHeader.appendChild(container);
            } else {
                document.body.appendChild(container);
            }
        }

        // Create celebration overlay
        if (!document.getElementById('xp-celebration-overlay')) {
            const overlay = document.createElement('div');
            overlay.id = 'xp-celebration-overlay';
            overlay.className = 'xp-celebration-overlay';
            document.body.appendChild(overlay);
        }
    }

    /**
     * Update XP display with current values
     */
    updateDisplay() {
        const progress = this.xpSystem.getLevelProgress();
        
        // Update level badge
        const levelNumber = document.querySelector('.level-number');
        if (levelNumber) {
            levelNumber.textContent = progress.currentLevel;
        }

        // Update progress bar
        const progressFill = document.querySelector('.xp-progress-fill');
        if (progressFill) {
            progressFill.style.width = `${progress.progressPercent}%`;
        }

        // Update progress text
        const currentXP = document.querySelector('.current-xp');
        const nextLevelXP = document.querySelector('.next-level-xp');
        if (currentXP && nextLevelXP) {
            currentXP.textContent = progress.progressXP;
            nextLevelXP.textContent = progress.requiredXP;
        }

        // Update total XP
        const totalXP = document.querySelector('.total-xp-value');
        if (totalXP) {
            totalXP.textContent = progress.totalXP.toLocaleString();
        }
    }

    /**
     * Handle XP celebration events
     */
    handleCelebration(celebration) {
        switch (celebration.type) {
            case 'xpGain':
                this.animateXPGain(celebration.data);
                break;
            case 'levelUp':
                this.animateLevelUp(celebration.data);
                break;
        }
    }

    /**
     * Animate XP gain
     */
    animateXPGain(data) {
        const { amount, action } = data;
        
        // Create floating XP text
        const xpFloat = document.createElement('div');
        xpFloat.className = 'xp-float-animation';
        xpFloat.innerHTML = `
            <div class="xp-gain-text">+${amount} XP</div>
            <div class="xp-action-text">${this.getActionDisplayName(action)}</div>
        `;
        
        // Position near XP display
        const xpContainer = document.getElementById('xp-display-container');
        if (xpContainer) {
            const rect = xpContainer.getBoundingClientRect();
            xpFloat.style.left = `${rect.right + 10}px`;
            xpFloat.style.top = `${rect.top}px`;
        }
        
        document.body.appendChild(xpFloat);
        
        // Animate and remove
        setTimeout(() => {
            xpFloat.classList.add('animate-up');
        }, 100);
        
        setTimeout(() => {
            if (xpFloat.parentNode) {
                xpFloat.parentNode.removeChild(xpFloat);
            }
            this.updateDisplay();
        }, 2000);
        
        // Add pulse effect to XP display
        this.pulseXPDisplay();
    }

    /**
     * Animate level up celebration
     */
    animateLevelUp(data) {
        const { previousLevel, newLevel, xpGained } = data;
        
        const overlay = document.getElementById('xp-celebration-overlay');
        if (!overlay) return;
        
        overlay.innerHTML = `
            <div class="level-up-celebration">
                <div class="level-up-title">LEVEL UP!</div>
                <div class="level-up-levels">
                    <span class="old-level">${previousLevel}</span>
                    <span class="level-arrow">→</span>
                    <span class="new-level">${newLevel}</span>
                </div>
                <div class="level-up-xp">+${xpGained} XP</div>
                <div class="level-up-confetti"></div>
            </div>
        `;
        
        overlay.classList.add('active');
        
        // Create confetti effect
        this.createConfetti();
        
        // Auto-hide after 4 seconds
        setTimeout(() => {
            overlay.classList.remove('active');
            setTimeout(() => {
                overlay.innerHTML = '';
            }, 500);
            this.updateDisplay();
        }, 4000);
        
        // Play level up sound if available
        this.playLevelUpSound();
    }

    /**
     * Create confetti animation
     */
    createConfetti() {
        const confettiContainer = document.querySelector('.level-up-confetti');
        if (!confettiContainer) return;
        
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dda0dd'];
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
            
            confettiContainer.appendChild(confetti);
        }
    }

    /**
     * Add pulse effect to XP display
     */
    pulseXPDisplay() {
        const container = document.getElementById('xp-display-container');
        if (container) {
            container.classList.add('xp-pulse');
            setTimeout(() => {
                container.classList.remove('xp-pulse');
            }, 600);
        }
    }

    /**
     * Get display-friendly action name
     */
    getActionDisplayName(action) {
        const actionNames = {
            habitCompletion: 'Habit Completed',
            streakMilestone: 'Streak Milestone',
            encourageOther: 'Encouraged Member',
            shareReflection: 'Shared Reflection',
            missionParticipation: 'Joined Mission',
            missionCompletion: 'Mission Complete',
            helpInactiveMember: 'Helped Member',
            mentorNewcomer: 'Mentored Newcomer',
            createHelpfulContent: 'Helpful Content'
        };
        
        return actionNames[action] || action;
    }

    /**
     * Play level up sound
     */
    playLevelUpSound() {
        // Create audio context if available
        if (typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined') {
            try {
                const audioContext = new (AudioContext || webkitAudioContext)();
                
                // Create a simple celebratory sound
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                // Play ascending notes
                const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
                let noteIndex = 0;
                
                const playNote = () => {
                    if (noteIndex < notes.length) {
                        oscillator.frequency.setValueAtTime(notes[noteIndex], audioContext.currentTime);
                        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                        
                        noteIndex++;
                        setTimeout(playNote, 200);
                    } else {
                        oscillator.stop();
                    }
                };
                
                oscillator.start();
                playNote();
                
            } catch (error) {
                console.log('Audio not available for level up sound');
            }
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Click to show detailed XP stats
        const xpContainer = document.getElementById('xp-display-container');
        if (xpContainer) {
            xpContainer.addEventListener('click', () => {
                this.showXPDetails();
            });
        }
    }

    /**
     * Show detailed XP statistics modal
     */
    showXPDetails() {
        const stats = this.xpSystem.getXPStats();
        const history = this.xpSystem.getXPHistory({ limit: 10 });
        
        const modal = document.createElement('div');
        modal.className = 'xp-details-modal';
        modal.innerHTML = `
            <div class="xp-details-content">
                <div class="xp-details-header">
                    <h3>XP Statistics</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="xp-stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${stats.totalXP.toLocaleString()}</div>
                        <div class="stat-label">Total XP</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.currentLevel}</div>
                        <div class="stat-label">Current Level</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.xpLast7Days}</div>
                        <div class="stat-label">XP This Week</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.averageXPPerAction}</div>
                        <div class="stat-label">Avg XP/Action</div>
                    </div>
                </div>
                <div class="xp-history">
                    <h4>Recent Activity</h4>
                    <div class="history-list">
                        ${history.map(entry => `
                            <div class="history-item">
                                <span class="history-action">${this.getActionDisplayName(entry.action)}</span>
                                <span class="history-xp">+${entry.amount} XP</span>
                                <span class="history-time">${this.formatTimeAgo(entry.timestamp)}</span>
                            </div>
                        `).join('')}
                    </div>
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
     * Format timestamp as time ago
     */
    formatTimeAgo(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (days > 0) return `${days}d ago`;
        if (hours > 0) return `${hours}h ago`;
        if (minutes > 0) return `${minutes}m ago`;
        return 'Just now';
    }

    /**
     * Update display when XP changes
     */
    refresh() {
        this.updateDisplay();
    }
}

// Export for use in other modules
window.XPDisplay = XPDisplay;
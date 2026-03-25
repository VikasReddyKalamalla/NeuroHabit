/**
 * Gamification Integration
 * Connects XP and Badge systems with existing NeuroTribe components
 */

class GamificationIntegration {
    constructor() {
        this.xpSystem = null;
        this.badgeSystem = null;
        this.xpDisplay = null;
        this.badgeDisplay = null;
        this.initialized = false;
        
        this.init();
    }

    /**
     * Initialize gamification systems
     */
    async init() {
        try {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.init());
                return;
            }

            // Initialize systems
            this.xpSystem = new XPSystem();
            this.badgeSystem = new BadgeSystem(this.xpSystem);
            this.xpDisplay = new XPDisplay(this.xpSystem);
            this.badgeDisplay = new BadgeDisplay(this.badgeSystem);

            // Integrate with existing systems
            this.integrateWithCommunityFeed();
            this.integrateWithMissionSystem();
            this.integrateWithReflectionComposer();
            this.integrateWithTribeManagement();

            // Add CSS
            this.loadGamificationStyles();

            // Set up periodic checks
            this.setupPeriodicChecks();

            this.initialized = true;
            console.log('Gamification systems initialized successfully');

        } catch (error) {
            console.error('Error initializing gamification systems:', error);
        }
    }

    /**
     * Load gamification CSS files
     */
    loadGamificationStyles() {
        const cssFiles = [
            'css/xp-system.css',
            'css/badge-system.css'
        ];

        cssFiles.forEach(file => {
            if (!document.querySelector(`link[href="${file}"]`)) {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = file;
                document.head.appendChild(link);
            }
        });
    }

    /**
     * Integrate with community feed system
     */
    integrateWithCommunityFeed() {
        // Listen for community feed events
        document.addEventListener('communityAction', (event) => {
            const { action, details } = event.detail;
            
            switch (action) {
                case 'encouragePost':
                    this.handleEncourageAction(details);
                    break;
                case 'shareReflection':
                    this.handleReflectionShare(details);
                    break;
                case 'helpMember':
                    this.handleMemberHelp(details);
                    break;
            }
        });

        // Override existing encourage functionality
        this.enhanceEncourageButtons();
    }

    /**
     * Integrate with mission system
     */
    integrateWithMissionSystem() {
        // Listen for mission events
        document.addEventListener('missionEvent', (event) => {
            const { type, details } = event.detail;
            
            switch (type) {
                case 'missionJoined':
                    this.handleMissionJoin(details);
                    break;
                case 'missionCompleted':
                    this.handleMissionCompletion(details);
                    break;
                case 'missionLed':
                    this.handleMissionLeadership(details);
                    break;
            }
        });
    }

    /**
     * Integrate with reflection composer
     */
    integrateWithReflectionComposer() {
        // Find reflection composer and enhance it
        const composer = document.querySelector('.reflection-composer');
        if (composer) {
            const submitBtn = composer.querySelector('.submit-reflection');
            if (submitBtn) {
                submitBtn.addEventListener('click', () => {
                    // Award XP for sharing reflection
                    setTimeout(() => {
                        this.xpSystem.awardCommunityXP('shareReflection', {
                            tribeId: this.getCurrentTribeId()
                        });
                        
                        // Update badge progress
                        this.badgeSystem.updateUserData({
                            reflectionsShared: (this.getUserData().reflectionsShared || 0) + 1
                        });
                    }, 500);
                });
            }
        }
    }

    /**
     * Integrate with tribe management
     */
    integrateWithTribeManagement() {
        // Listen for tribe events
        document.addEventListener('tribeEvent', (event) => {
            const { type, details } = event.detail;
            
            switch (type) {
                case 'tribeJoined':
                    this.handleTribeJoin(details);
                    break;
                case 'tribeSwitched':
                    this.handleTribeSwitch(details);
                    break;
            }
        });
    }

    /**
     * Handle encourage action
     */
    handleEncourageAction(details) {
        // Award XP to encourager
        this.xpSystem.awardCommunityXP('encourageOther', {
            tribeId: details.tribeId,
            targetUserId: details.targetUserId
        });

        // Update badge progress
        const userData = this.getUserData();
        this.badgeSystem.updateUserData({
            encouragementsGiven: (userData.encouragementsGiven || 0) + 1
        });

        // Show XP gain animation
        this.showXPGainFeedback(3, 'Encouraged member');
    }

    /**
     * Handle reflection share
     */
    handleReflectionShare(details) {
        this.xpSystem.awardCommunityXP('shareReflection', {
            tribeId: details.tribeId
        });

        this.showXPGainFeedback(10, 'Shared reflection');
    }

    /**
     * Handle member help
     */
    handleMemberHelp(details) {
        this.xpSystem.awardLeadershipXP('helpInactiveMember', {
            tribeId: details.tribeId,
            helpedUserId: details.helpedUserId
        });

        const userData = this.getUserData();
        this.badgeSystem.updateUserData({
            membersHelped: (userData.membersHelped || 0) + 1
        });

        this.showXPGainFeedback(15, 'Helped member');
    }

    /**
     * Handle mission join
     */
    handleMissionJoin(details) {
        this.xpSystem.awardCommunityXP('missionParticipation', {
            tribeId: details.tribeId,
            missionId: details.missionId
        });

        this.showXPGainFeedback(25, 'Joined mission');
    }

    /**
     * Handle mission completion
     */
    handleMissionCompletion(details) {
        this.xpSystem.awardCommunityXP('missionCompletion', {
            tribeId: details.tribeId,
            missionId: details.missionId,
            missionType: details.missionType
        });

        // Update badge progress
        const userData = this.getUserData();
        const updates = {
            missionsCompleted: (userData.missionsCompleted || 0) + 1
        };

        if (details.missionType === 'marathon') {
            updates.marathonMissionsCompleted = (userData.marathonMissionsCompleted || 0) + 1;
        }

        if (details.crossTribe) {
            updates.crossTribeMissions = (userData.crossTribeMissions || 0) + 1;
        }

        this.badgeSystem.updateUserData(updates);

        const xpAmount = this.xpSystem.actionPoints.missionCompletion[details.missionType] || 50;
        this.showXPGainFeedback(xpAmount, 'Mission completed');
    }

    /**
     * Handle mission leadership
     */
    handleMissionLeadership(details) {
        this.xpSystem.awardLeadershipXP('mentorNewcomer', {
            tribeId: details.tribeId,
            missionId: details.missionId
        });

        const userData = this.getUserData();
        this.badgeSystem.updateUserData({
            missionsLed: (userData.missionsLed || 0) + 1
        });

        this.showXPGainFeedback(30, 'Led mission');
    }

    /**
     * Handle tribe join
     */
    handleTribeJoin(details) {
        const userData = this.getUserData();
        // Disable automatic badge checking for tribe join to prevent popup
        // this.badgeSystem.updateUserData({
        //     tribesJoined: (userData.tribesJoined || 0) + 1,
        //     joinDate: userData.joinDate || Date.now()
        // });
    }

    /**
     * Handle tribe switch
     */
    handleTribeSwitch(details) {
        // Reset tribe-specific progress tracking
        const userData = this.getUserData();
        userData.currentTribeMembershipStart = Date.now();
        this.badgeSystem.updateUserData(userData);
    }

    /**
     * Enhance encourage buttons with XP feedback
     */
    enhanceEncourageButtons() {
        document.addEventListener('click', (event) => {
            if (event.target.matches('.encourage-btn, .encourage-action')) {
                event.preventDefault();
                
                // Get post details
                const postElement = event.target.closest('.feed-item, .post-item');
                const tribeId = postElement?.dataset.tribeId || this.getCurrentTribeId();
                const targetUserId = postElement?.dataset.authorId;
                
                // Trigger encourage action
                this.handleEncourageAction({ tribeId, targetUserId });
                
                // Update button state
                event.target.classList.add('encouraged');
                event.target.textContent = 'Encouraged!';
                event.target.disabled = true;
                
                // Dispatch event for other systems
                document.dispatchEvent(new CustomEvent('communityAction', {
                    detail: {
                        action: 'encouragePost',
                        details: { tribeId, targetUserId }
                    }
                }));
            }
        });
    }

    /**
     * Show XP gain feedback
     */
    showXPGainFeedback(amount, action) {
        // Create temporary XP notification
        const notification = document.createElement('div');
        notification.className = 'xp-gain-notification';
        notification.innerHTML = `
            <div class="xp-gain-amount">+${amount} XP</div>
            <div class="xp-gain-reason">${action}</div>
        `;
        
        // Position near XP display
        const xpDisplay = document.getElementById('xp-display-container');
        if (xpDisplay) {
            const rect = xpDisplay.getBoundingClientRect();
            notification.style.position = 'fixed';
            notification.style.left = `${rect.right + 10}px`;
            notification.style.top = `${rect.top}px`;
            notification.style.zIndex = '1000';
        }
        
        document.body.appendChild(notification);
        
        // Animate and remove
        setTimeout(() => {
            notification.style.transform = 'translateY(-50px)';
            notification.style.opacity = '0';
        }, 100);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 2000);
    }

    /**
     * Setup periodic checks for achievements
     */
    setupPeriodicChecks() {
        // Check for achievements every 30 seconds - DISABLED to prevent unwanted popups
        // setInterval(() => {
        //     if (this.badgeSystem) {
        //         this.badgeSystem.checkForNewAchievements();
        //     }
        // }, 30000);

        // Update user data periodically
        setInterval(() => {
            this.updateUserDataFromHabits();
        }, 60000);
    }

    /**
     * Update user data from habit system
     */
    updateUserDataFromHabits() {
        // This would integrate with the existing habit tracking system
        // For now, we'll simulate some updates
        
        const habitData = this.getHabitData();
        if (habitData) {
            this.badgeSystem.updateUserData({
                habitsCompleted: habitData.totalCompleted || 0,
                longestStreak: habitData.longestStreak || 0,
                perfectDays: habitData.perfectDays || 0,
                weekendConsistency: habitData.weekendConsistency || 0
            });
        }
    }

    /**
     * Get habit data from existing system
     */
    getHabitData() {
        // This would integrate with the existing habit tracking
        // For now, return mock data
        const stored = localStorage.getItem('habit_data');
        return stored ? JSON.parse(stored) : null;
    }

    /**
     * Get current user data
     */
    getUserData() {
        return JSON.parse(localStorage.getItem('neurotribe_user_data') || '{}');
    }

    /**
     * Get current tribe ID
     */
    getCurrentTribeId() {
        const tribeData = JSON.parse(localStorage.getItem('currentTribe') || '{}');
        return tribeData.tribeId || 'default';
    }

    /**
     * Award XP for habit completion (called from habit system)
     */
    awardHabitXP(habitData) {
        if (!this.xpSystem) return;
        
        this.xpSystem.awardPersonalXP('habitCompletion', {
            streakDays: habitData.streakDays || 0,
            tribeId: this.getCurrentTribeId()
        });

        // Check for streak milestones
        const streakDays = habitData.streakDays || 0;
        const milestones = [7, 14, 30, 60, 100];
        
        if (milestones.includes(streakDays)) {
            this.xpSystem.awardPersonalXP('streakMilestone', {
                streakDays,
                tribeId: this.getCurrentTribeId()
            });
        }

        // Update badge progress
        const userData = this.getUserData();
        this.badgeSystem.updateUserData({
            habitsCompleted: (userData.habitsCompleted || 0) + 1,
            longestStreak: Math.max(userData.longestStreak || 0, streakDays)
        });
    }

    /**
     * Get gamification stats for display
     */
    getGamificationStats() {
        if (!this.initialized) return null;
        
        return {
            xp: this.xpSystem.getXPStats(),
            badges: this.badgeSystem.getAchievementStats(),
            level: this.xpSystem.getCurrentLevel(),
            progress: this.xpSystem.getLevelProgress()
        };
    }

    /**
     * Simulate achievement for testing
     */
    simulateAchievement(badgeId) {
        if (this.badgeDisplay) {
            this.badgeDisplay.simulateBadgeEarning(badgeId);
        }
    }

    /**
     * Reset all gamification data (for testing)
     */
    resetGamificationData() {
        if (this.xpSystem) {
            this.xpSystem.resetXPData();
        }
        
        localStorage.removeItem('neurotribe_badge_data');
        localStorage.removeItem('neurotribe_user_data');
        
        if (this.badgeSystem) {
            this.badgeSystem.badgeData = this.badgeSystem.loadBadgeData();
        }
        
        // Refresh displays
        if (this.xpDisplay) {
            this.xpDisplay.refresh();
        }
        if (this.badgeDisplay) {
            this.badgeDisplay.refresh();
        }
    }
}

// Initialize gamification when script loads
document.addEventListener('DOMContentLoaded', () => {
    window.gamificationIntegration = new GamificationIntegration();
});

// Export for use in other modules
window.GamificationIntegration = GamificationIntegration;
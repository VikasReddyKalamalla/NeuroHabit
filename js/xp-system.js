/**
 * NeuroTribe XP System
 * Manages experience points, level progression, and point calculations
 */

class XPSystem {
    constructor() {
        this.xpData = this.loadXPData();
        this.levelThresholds = this.calculateLevelThresholds();
        this.actionPoints = {
            // Personal Actions
            habitCompletion: { base: 5, streak: 2 }, // 5 + 2 per streak day
            streakMilestone: { 
                7: 20, 14: 35, 30: 50, 60: 75, 100: 100 
            },
            
            // Community Actions
            encourageOther: 3,
            shareReflection: 10,
            missionParticipation: 25,
            missionCompletion: { sprint: 50, marathon: 100, seasonal: 150, battle: 75 },
            
            // Leadership Actions
            helpInactiveMember: 15,
            mentorNewcomer: 30,
            createHelpfulContent: 20
        };
        
        this.celebrationQueue = [];
        this.animationCallbacks = new Set();
    }

    /**
     * Load XP data from localStorage
     */
    loadXPData() {
        const stored = localStorage.getItem('neurotribe_xp_data');
        if (stored) {
            return JSON.parse(stored);
        }
        
        return {
            totalXP: 0,
            currentLevel: 1,
            tribeXP: {},
            xpHistory: [],
            achievements: [],
            lastCalculated: Date.now()
        };
    }

    /**
     * Save XP data to localStorage
     */
    saveXPData() {
        this.xpData.lastCalculated = Date.now();
        localStorage.setItem('neurotribe_xp_data', JSON.stringify(this.xpData));
    }

    /**
     * Calculate level thresholds using exponential growth
     */
    calculateLevelThresholds() {
        const thresholds = [0]; // Level 1 starts at 0 XP
        
        for (let level = 2; level <= 100; level++) {
            // Exponential growth: each level requires more XP
            const xpRequired = Math.floor(100 * Math.pow(1.15, level - 2));
            thresholds.push(thresholds[level - 2] + xpRequired);
        }
        
        return thresholds;
    }

    /**
     * Award XP for personal actions (habit completion, streaks)
     */
    awardPersonalXP(action, details = {}) {
        let xpAwarded = 0;
        
        switch (action) {
            case 'habitCompletion':
                const streakBonus = (details.streakDays || 0) * this.actionPoints.habitCompletion.streak;
                xpAwarded = this.actionPoints.habitCompletion.base + streakBonus;
                break;
                
            case 'streakMilestone':
                const milestone = details.streakDays;
                xpAwarded = this.actionPoints.streakMilestone[milestone] || 0;
                break;
                
            default:
                console.warn(`Unknown personal action: ${action}`);
                return 0;
        }
        
        return this.addXP(xpAwarded, action, details);
    }

    /**
     * Award XP for community actions
     */
    awardCommunityXP(action, details = {}) {
        let xpAwarded = 0;
        
        switch (action) {
            case 'encourageOther':
                xpAwarded = this.actionPoints.encourageOther;
                break;
                
            case 'shareReflection':
                xpAwarded = this.actionPoints.shareReflection;
                break;
                
            case 'missionParticipation':
                xpAwarded = this.actionPoints.missionParticipation;
                break;
                
            case 'missionCompletion':
                const missionType = details.missionType || 'sprint';
                xpAwarded = this.actionPoints.missionCompletion[missionType] || 50;
                break;
                
            default:
                console.warn(`Unknown community action: ${action}`);
                return 0;
        }
        
        return this.addXP(xpAwarded, action, details);
    }

    /**
     * Award XP for leadership actions
     */
    awardLeadershipXP(action, details = {}) {
        let xpAwarded = 0;
        
        switch (action) {
            case 'helpInactiveMember':
                xpAwarded = this.actionPoints.helpInactiveMember;
                break;
                
            case 'mentorNewcomer':
                xpAwarded = this.actionPoints.mentorNewcomer;
                break;
                
            case 'createHelpfulContent':
                xpAwarded = this.actionPoints.createHelpfulContent;
                break;
                
            default:
                console.warn(`Unknown leadership action: ${action}`);
                return 0;
        }
        
        return this.addXP(xpAwarded, action, details);
    }

    /**
     * Add XP to user's total and handle level progression
     */
    addXP(amount, action, details = {}) {
        if (amount <= 0) return { xpAwarded: 0, levelUp: false };
        
        const previousLevel = this.getCurrentLevel();
        const previousXP = this.xpData.totalXP;
        
        // Add to total XP
        this.xpData.totalXP += amount;
        
        // Add to tribe-specific XP if applicable
        if (details.tribeId) {
            if (!this.xpData.tribeXP[details.tribeId]) {
                this.xpData.tribeXP[details.tribeId] = 0;
            }
            this.xpData.tribeXP[details.tribeId] += amount;
        }
        
        // Record in history
        this.xpData.xpHistory.push({
            timestamp: Date.now(),
            action,
            amount,
            details,
            totalXP: this.xpData.totalXP
        });
        
        // Check for level up
        const newLevel = this.getCurrentLevel();
        const levelUp = newLevel > previousLevel;
        
        if (levelUp) {
            this.xpData.currentLevel = newLevel;
            this.queueCelebration('levelUp', { 
                previousLevel, 
                newLevel, 
                xpGained: amount 
            });
        } else {
            this.queueCelebration('xpGain', { 
                amount, 
                action, 
                totalXP: this.xpData.totalXP 
            });
        }
        
        this.saveXPData();
        
        return {
            xpAwarded: amount,
            levelUp,
            previousLevel,
            newLevel,
            totalXP: this.xpData.totalXP
        };
    }

    /**
     * Get current level based on total XP
     */
    getCurrentLevel() {
        for (let level = this.levelThresholds.length - 1; level >= 0; level--) {
            if (this.xpData.totalXP >= this.levelThresholds[level]) {
                return level + 1;
            }
        }
        return 1;
    }

    /**
     * Get XP progress for current level
     */
    getLevelProgress() {
        const currentLevel = this.getCurrentLevel();
        const currentLevelXP = this.levelThresholds[currentLevel - 1] || 0;
        const nextLevelXP = this.levelThresholds[currentLevel] || this.levelThresholds[this.levelThresholds.length - 1];
        
        const progressXP = this.xpData.totalXP - currentLevelXP;
        const requiredXP = nextLevelXP - currentLevelXP;
        const progressPercent = Math.min((progressXP / requiredXP) * 100, 100);
        
        return {
            currentLevel,
            progressXP,
            requiredXP,
            progressPercent,
            totalXP: this.xpData.totalXP,
            nextLevelXP
        };
    }

    /**
     * Get tribe-specific XP
     */
    getTribeXP(tribeId) {
        return this.xpData.tribeXP[tribeId] || 0;
    }

    /**
     * Get XP history with optional filtering
     */
    getXPHistory(filters = {}) {
        let history = [...this.xpData.xpHistory];
        
        if (filters.action) {
            history = history.filter(entry => entry.action === filters.action);
        }
        
        if (filters.tribeId) {
            history = history.filter(entry => entry.details.tribeId === filters.tribeId);
        }
        
        if (filters.limit) {
            history = history.slice(-filters.limit);
        }
        
        return history.reverse(); // Most recent first
    }

    /**
     * Queue celebration animation
     */
    queueCelebration(type, data) {
        this.celebrationQueue.push({
            type,
            data,
            timestamp: Date.now()
        });
        
        // Trigger celebration display
        this.processCelebrationQueue();
    }

    /**
     * Process and display celebration animations
     */
    processCelebrationQueue() {
        if (this.celebrationQueue.length === 0) return;
        
        const celebration = this.celebrationQueue.shift();
        
        // Notify all registered animation callbacks
        this.animationCallbacks.forEach(callback => {
            try {
                callback(celebration);
            } catch (error) {
                console.error('Error in XP animation callback:', error);
            }
        });
        
        // Process next celebration after delay
        if (this.celebrationQueue.length > 0) {
            setTimeout(() => this.processCelebrationQueue(), 2000);
        }
    }

    /**
     * Register callback for XP animations
     */
    onCelebration(callback) {
        this.animationCallbacks.add(callback);
        
        // Return unsubscribe function
        return () => {
            this.animationCallbacks.delete(callback);
        };
    }

    /**
     * Get user's XP rank within tribe
     */
    getTribeRank(tribeId, tribeMembers = []) {
        const userTribeXP = this.getTribeXP(tribeId);
        
        // Sort members by tribe XP (descending)
        const sortedMembers = tribeMembers
            .map(member => ({
                ...member,
                tribeXP: member.tribeXP || 0
            }))
            .sort((a, b) => b.tribeXP - a.tribeXP);
        
        // Find user's rank
        const userRank = sortedMembers.findIndex(member => 
            member.userId === this.getCurrentUserId()
        ) + 1;
        
        return {
            rank: userRank || tribeMembers.length + 1,
            totalMembers: tribeMembers.length,
            userXP: userTribeXP,
            topXP: sortedMembers[0]?.tribeXP || 0
        };
    }

    /**
     * Get current user ID (helper method)
     */
    getCurrentUserId() {
        // This would typically come from user session
        return localStorage.getItem('currentUserId') || 'anonymous';
    }

    /**
     * Reset XP data (for testing or user request)
     */
    resetXPData() {
        this.xpData = {
            totalXP: 0,
            currentLevel: 1,
            tribeXP: {},
            xpHistory: [],
            achievements: [],
            lastCalculated: Date.now()
        };
        this.saveXPData();
    }

    /**
     * Get XP statistics
     */
    getXPStats() {
        const history = this.xpData.xpHistory;
        const last7Days = history.filter(entry => 
            Date.now() - entry.timestamp < 7 * 24 * 60 * 60 * 1000
        );
        
        return {
            totalXP: this.xpData.totalXP,
            currentLevel: this.getCurrentLevel(),
            totalActions: history.length,
            xpLast7Days: last7Days.reduce((sum, entry) => sum + entry.amount, 0),
            actionsLast7Days: last7Days.length,
            averageXPPerAction: history.length > 0 ? 
                Math.round(this.xpData.totalXP / history.length) : 0,
            topAction: this.getTopAction(history),
            levelProgress: this.getLevelProgress()
        };
    }

    /**
     * Get most frequent XP-earning action
     */
    getTopAction(history) {
        const actionCounts = {};
        history.forEach(entry => {
            actionCounts[entry.action] = (actionCounts[entry.action] || 0) + 1;
        });
        
        const topAction = Object.entries(actionCounts)
            .sort(([,a], [,b]) => b - a)[0];
        
        return topAction ? { action: topAction[0], count: topAction[1] } : null;
    }
}

// Export for use in other modules
window.XPSystem = XPSystem;
// js/reward-system.js - Quest Reward System

class RewardSystem {
    constructor() {
        this.achievements = [];
        this.titles = [];
        this.streakBoosters = [];
        this.xpMultipliers = [];
        this.init();
    }

    init() {
        this.initializeAchievements();
        this.initializeTitles();
        this.initializeStreakBoosters();
        this.initializeXPMultipliers();
    }

    // Initialize achievement definitions
    initializeAchievements() {
        this.achievements = [
            // Completion-based achievements
            {
                id: 'first_quest',
                name: 'Quest Initiate',
                description: 'Complete your first quest',
                icon: '🎯',
                category: 'milestone',
                requirement: { type: 'quests_completed', value: 1 },
                rewards: { xp: 10, title: 'Initiate' }
            },
            {
                id: 'quest_veteran',
                name: 'Quest Veteran',
                description: 'Complete 10 quests',
                icon: '⚔️',
                category: 'milestone',
                requirement: { type: 'quests_completed', value: 10 },
                rewards: { xp: 50, title: 'Veteran', streakBooster: 1 }
            },
            {
                id: 'quest_master',
                name: 'Quest Master',
                description: 'Complete 50 quests',
                icon: '👑',
                category: 'milestone',
                requirement: { type: 'quests_completed', value: 50 },
                rewards: { xp: 200, title: 'Master', streakBooster: 2 }
            },
            {
                id: 'quest_legend',
                name: 'Quest Legend',
                description: 'Complete 100 quests',
                icon: '🏆',
                category: 'milestone',
                requirement: { type: 'quests_completed', value: 100 },
                rewards: { xp: 500, title: 'Legend', streakBooster: 3 }
            },

            // Streak-based achievements
            {
                id: 'streak_starter',
                name: 'Streak Starter',
                description: 'Maintain a 3-day quest completion streak',
                icon: '🔥',
                category: 'streak',
                requirement: { type: 'streak', value: 3 },
                rewards: { xp: 25, streakBooster: 1 }
            },
            {
                id: 'streak_warrior',
                name: 'Streak Warrior',
                description: 'Maintain a 7-day quest completion streak',
                icon: '⚡',
                category: 'streak',
                requirement: { type: 'streak', value: 7 },
                rewards: { xp: 75, title: 'Streak Warrior', streakBooster: 2 }
            },
            {
                id: 'streak_champion',
                name: 'Streak Champion',
                description: 'Maintain a 30-day quest completion streak',
                icon: '💫',
                category: 'streak',
                requirement: { type: 'streak', value: 30 },
                rewards: { xp: 300, title: 'Streak Champion', streakBooster: 3 }
            },

            // Zone-specific achievements
            {
                id: 'focus_master',
                name: 'Focus Master',
                description: 'Complete 20 quests in Focus Valley',
                icon: '🧠',
                category: 'zone',
                requirement: { type: 'zone_quests', zone: 'Focus Valley', value: 20 },
                rewards: { xp: 100, title: 'Focus Master' }
            },
            {
                id: 'discipline_warrior',
                name: 'Discipline Warrior',
                description: 'Complete 20 quests in Discipline Realm',
                icon: '💪',
                category: 'zone',
                requirement: { type: 'zone_quests', zone: 'Discipline Realm', value: 20 },
                rewards: { xp: 100, title: 'Discipline Warrior' }
            },
            {
                id: 'mindset_sage',
                name: 'Mindset Sage',
                description: 'Complete 20 quests in Mindset Gardens',
                icon: '🌱',
                category: 'zone',
                requirement: { type: 'zone_quests', zone: 'Mindset Gardens', value: 20 },
                rewards: { xp: 100, title: 'Mindset Sage' }
            },
            {
                id: 'wellbeing_guardian',
                name: 'Wellbeing Guardian',
                description: 'Complete 20 quests in Wellbeing Sanctuary',
                icon: '🌸',
                category: 'zone',
                requirement: { type: 'zone_quests', zone: 'Wellbeing Sanctuary', value: 20 },
                rewards: { xp: 100, title: 'Wellbeing Guardian' }
            },

            // Difficulty-based achievements
            {
                id: 'boss_slayer',
                name: 'Boss Slayer',
                description: 'Complete your first Boss Quest',
                icon: '🐉',
                category: 'difficulty',
                requirement: { type: 'boss_quests_completed', value: 1 },
                rewards: { xp: 150, title: 'Boss Slayer', streakBooster: 2 }
            },
            {
                id: 'dragon_conqueror',
                name: 'Dragon Conqueror',
                description: 'Complete 5 Boss Quests',
                icon: '🗡️',
                category: 'difficulty',
                requirement: { type: 'boss_quests_completed', value: 5 },
                rewards: { xp: 500, title: 'Dragon Conqueror', streakBooster: 3 }
            },

            // XP-based achievements
            {
                id: 'xp_collector',
                name: 'XP Collector',
                description: 'Earn 1,000 total XP',
                icon: '💎',
                category: 'xp',
                requirement: { type: 'total_xp', value: 1000 },
                rewards: { xp: 100, streakBooster: 1 }
            },
            {
                id: 'xp_hoarder',
                name: 'XP Hoarder',
                description: 'Earn 5,000 total XP',
                icon: '💰',
                category: 'xp',
                requirement: { type: 'total_xp', value: 5000 },
                rewards: { xp: 250, title: 'XP Hoarder', streakBooster: 2 }
            }
        ];
    }

    // Initialize title progression system
    initializeTitles() {
        this.titles = [
            { id: 'novice', name: 'Novice', minXP: 0, color: '#8B9DC3' },
            { id: 'initiate', name: 'Initiate', minXP: 50, color: '#7FB069' },
            { id: 'apprentice', name: 'Apprentice', minXP: 150, color: '#F7931E' },
            { id: 'adept', name: 'Adept', minXP: 300, color: '#C06C84' },
            { id: 'expert', name: 'Expert', minXP: 600, color: '#6C5CE7' },
            { id: 'veteran', name: 'Veteran', minXP: 1000, color: '#A29BFE' },
            { id: 'master', name: 'Master', minXP: 1500, color: '#FD79A8' },
            { id: 'grandmaster', name: 'Grandmaster', minXP: 2500, color: '#FDCB6E' },
            { id: 'legend', name: 'Legend', minXP: 5000, color: '#E17055' },
            { id: 'mythic', name: 'Mythic', minXP: 10000, color: '#00B894' }
        ];
    }

    // Initialize streak booster system
    initializeStreakBoosters() {
        this.streakBoosters = [
            { id: 'bronze_boost', name: 'Bronze Boost', multiplier: 1.25, duration: 7, icon: '🥉' },
            { id: 'silver_boost', name: 'Silver Boost', multiplier: 1.5, duration: 7, icon: '🥈' },
            { id: 'gold_boost', name: 'Gold Boost', multiplier: 2.0, duration: 7, icon: '🥇' },
            { id: 'platinum_boost', name: 'Platinum Boost', multiplier: 2.5, duration: 7, icon: '💎' },
            { id: 'legendary_boost', name: 'Legendary Boost', multiplier: 3.0, duration: 7, icon: '⭐' }
        ];
    }

    // Initialize XP multiplier system
    initializeXPMultipliers() {
        this.xpMultipliers = [
            { condition: 'perfect_week', multiplier: 1.5, description: 'Complete all quests for 7 days' },
            { condition: 'zone_master', multiplier: 1.3, description: 'Complete 5 quests in same zone' },
            { condition: 'difficulty_climber', multiplier: 1.4, description: 'Complete quests of increasing difficulty' },
            { condition: 'consistency_bonus', multiplier: 1.2, description: 'Complete quests at same time daily' }
        ];
    }

    // Calculate XP for quest completion
    calculateQuestXP(quest, userStats = {}) {
        try {
            // Base XP calculation
            const baseXP = this.getBaseXP(quest.difficulty);
            
            // Streak bonus calculation
            const streakBonus = this.calculateStreakBonus(userStats.currentStreak || 0);
            
            // Difficulty multiplier
            const difficultyMultiplier = this.getDifficultyMultiplier(quest.difficulty);
            
            // Zone completion bonus
            const zoneBonus = this.calculateZoneBonus(quest.zone, userStats);
            
            // Active streak booster multiplier
            const boosterMultiplier = this.getActiveBoosterMultiplier(userStats);
            
            // Calculate total XP
            const totalXP = Math.round(
                (baseXP + streakBonus + zoneBonus) * difficultyMultiplier * boosterMultiplier
            );

            return {
                baseXP,
                streakBonus,
                zoneBonus,
                difficultyMultiplier,
                boosterMultiplier,
                totalXP,
                breakdown: {
                    base: baseXP,
                    streak: streakBonus,
                    zone: zoneBonus,
                    difficulty: `x${difficultyMultiplier}`,
                    booster: `x${boosterMultiplier}`
                }
            };
        } catch (error) {
            console.error('Error calculating quest XP:', error);
            return { totalXP: 25, baseXP: 25, breakdown: {} };
        }
    }

    // Get base XP for difficulty level
    getBaseXP(difficulty) {
        const baseXPMap = {
            'easy': 15,
            'normal': 25,
            'hard': 50,
            'boss': 100
        };
        return baseXPMap[difficulty] || 25;
    }

    // Calculate streak bonus XP
    calculateStreakBonus(currentStreak) {
        if (currentStreak <= 1) return 0;
        
        // Exponential streak bonus with cap
        const bonus = Math.min(currentStreak * 2, 50);
        return bonus;
    }

    // Get difficulty multiplier
    getDifficultyMultiplier(difficulty) {
        const multiplierMap = {
            'easy': 1.0,
            'normal': 1.2,
            'hard': 1.5,
            'boss': 2.0
        };
        return multiplierMap[difficulty] || 1.2;
    }

    // Calculate zone completion bonus
    calculateZoneBonus(zone, userStats) {
        if (!userStats.zoneCompletions) return 0;
        
        const zoneCompletions = userStats.zoneCompletions[zone] || 0;
        
        // Bonus for zone mastery (every 10 completions)
        const masteryLevel = Math.floor(zoneCompletions / 10);
        return masteryLevel * 5;
    }

    // Get active streak booster multiplier
    getActiveBoosterMultiplier(userStats) {
        if (!userStats.activeBooster) return 1.0;
        
        const booster = this.streakBoosters.find(b => b.id === userStats.activeBooster.id);
        if (!booster) return 1.0;
        
        // Check if booster is still active
        const activatedAt = new Date(userStats.activeBooster.activatedAt);
        const expiresAt = new Date(activatedAt.getTime() + (booster.duration * 24 * 60 * 60 * 1000));
        
        if (new Date() <= expiresAt) {
            return booster.multiplier;
        }
        
        return 1.0;
    }

    // Check and award achievements
    checkAchievements(userStats, questData) {
        const newAchievements = [];
        
        try {
            this.achievements.forEach(achievement => {
                // Skip if already earned
                if (userStats.achievements && userStats.achievements.some(a => a.id === achievement.id)) {
                    return;
                }
                
                // Check achievement requirement
                if (this.checkAchievementRequirement(achievement.requirement, userStats, questData)) {
                    newAchievements.push(achievement);
                }
            });
            
            return newAchievements;
        } catch (error) {
            console.error('Error checking achievements:', error);
            return [];
        }
    }

    // Check individual achievement requirement
    checkAchievementRequirement(requirement, userStats, questData) {
        try {
            switch (requirement.type) {
                case 'quests_completed':
                    return (userStats.questsCompleted || 0) >= requirement.value;
                
                case 'streak':
                    return (userStats.longestStreak || 0) >= requirement.value;
                
                case 'zone_quests':
                    const zoneCompletions = userStats.zoneCompletions?.[requirement.zone] || 0;
                    return zoneCompletions >= requirement.value;
                
                case 'boss_quests_completed':
                    return (userStats.bossQuestsCompleted || 0) >= requirement.value;
                
                case 'total_xp':
                    return (userStats.totalXP || 0) >= requirement.value;
                
                case 'perfect_week':
                    return this.checkPerfectWeek(userStats);
                
                case 'difficulty_progression':
                    return this.checkDifficultyProgression(userStats);
                
                default:
                    return false;
            }
        } catch (error) {
            console.error('Error checking achievement requirement:', error);
            return false;
        }
    }

    // Check for perfect week achievement
    checkPerfectWeek(userStats) {
        if (!userStats.completionHistory) return false;
        
        const now = new Date();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - 6);
        weekStart.setHours(0, 0, 0, 0);
        
        const weekCompletions = userStats.completionHistory.filter(completion => {
            return new Date(completion.date) >= weekStart;
        });
        
        // Check if completed at least one quest each day for 7 days
        const uniqueDays = new Set(weekCompletions.map(c => 
            new Date(c.date).toDateString()
        ));
        
        return uniqueDays.size >= 7;
    }

    // Check difficulty progression achievement
    checkDifficultyProgression(userStats) {
        if (!userStats.recentQuests || userStats.recentQuests.length < 3) return false;
        
        const recent = userStats.recentQuests.slice(-3);
        const difficulties = ['easy', 'normal', 'hard'];
        
        for (let i = 0; i < recent.length - 1; i++) {
            const currentIndex = difficulties.indexOf(recent[i].difficulty);
            const nextIndex = difficulties.indexOf(recent[i + 1].difficulty);
            
            if (nextIndex <= currentIndex) return false;
        }
        
        return true;
    }

    // Award achievement rewards
    awardAchievementRewards(achievement, userProfile) {
        try {
            const rewards = achievement.rewards;
            let totalXPAwarded = 0;
            
            // Award XP
            if (rewards.xp) {
                userProfile.totalXP = (userProfile.totalXP || 0) + rewards.xp;
                totalXPAwarded += rewards.xp;
            }
            
            // Award title
            if (rewards.title) {
                userProfile.availableTitles = userProfile.availableTitles || [];
                if (!userProfile.availableTitles.includes(rewards.title)) {
                    userProfile.availableTitles.push(rewards.title);
                }
            }
            
            // Award streak booster
            if (rewards.streakBooster) {
                userProfile.streakBoosters = (userProfile.streakBoosters || 0) + rewards.streakBooster;
            }
            
            // Add achievement to profile
            userProfile.achievements = userProfile.achievements || [];
            userProfile.achievements.push({
                ...achievement,
                earnedAt: new Date().toISOString(),
                xpAwarded: totalXPAwarded
            });
            
            return {
                success: true,
                xpAwarded: totalXPAwarded,
                rewards: rewards
            };
        } catch (error) {
            console.error('Error awarding achievement rewards:', error);
            return { success: false, error: error.message };
        }
    }

    // Get current title based on XP
    getCurrentTitle(totalXP) {
        for (let i = this.titles.length - 1; i >= 0; i--) {
            if (totalXP >= this.titles[i].minXP) {
                return this.titles[i];
            }
        }
        return this.titles[0]; // Default to Novice
    }

    // Get next title and XP needed
    getNextTitle(totalXP) {
        const currentTitle = this.getCurrentTitle(totalXP);
        const currentIndex = this.titles.findIndex(t => t.id === currentTitle.id);
        
        if (currentIndex < this.titles.length - 1) {
            const nextTitle = this.titles[currentIndex + 1];
            return {
                title: nextTitle,
                xpNeeded: nextTitle.minXP - totalXP
            };
        }
        
        return null; // Already at max title
    }

    // Activate streak booster
    activateStreakBooster(boosterId, userProfile) {
        try {
            const booster = this.streakBoosters.find(b => b.id === boosterId);
            if (!booster) {
                throw new Error('Invalid booster ID');
            }
            
            // Check if user has available boosters
            if ((userProfile.streakBoosters || 0) <= 0) {
                throw new Error('No streak boosters available');
            }
            
            // Activate booster
            userProfile.activeBooster = {
                id: boosterId,
                activatedAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + (booster.duration * 24 * 60 * 60 * 1000)).toISOString()
            };
            
            // Consume booster
            userProfile.streakBoosters--;
            
            return {
                success: true,
                booster: booster,
                expiresAt: userProfile.activeBooster.expiresAt
            };
        } catch (error) {
            console.error('Error activating streak booster:', error);
            return { success: false, error: error.message };
        }
    }

    // Get available streak boosters for user
    getAvailableStreakBoosters(userProfile) {
        const availableCount = userProfile.streakBoosters || 0;
        return this.streakBoosters.map(booster => ({
            ...booster,
            available: availableCount > 0,
            count: availableCount
        }));
    }

    // Calculate rank progression
    calculateRankProgression(userProfile) {
        const currentTitle = this.getCurrentTitle(userProfile.totalXP || 0);
        const nextTitle = this.getNextTitle(userProfile.totalXP || 0);
        
        let progressPercentage = 100;
        if (nextTitle) {
            const currentTitleXP = currentTitle.minXP;
            const nextTitleXP = nextTitle.title.minXP;
            const userXP = userProfile.totalXP || 0;
            
            progressPercentage = Math.round(
                ((userXP - currentTitleXP) / (nextTitleXP - currentTitleXP)) * 100
            );
        }
        
        return {
            currentTitle,
            nextTitle,
            progressPercentage,
            totalXP: userProfile.totalXP || 0
        };
    }

    // Get achievement statistics
    getAchievementStats(userProfile) {
        const totalAchievements = this.achievements.length;
        const earnedAchievements = (userProfile.achievements || []).length;
        const completionRate = Math.round((earnedAchievements / totalAchievements) * 100);
        
        // Group achievements by category
        const categoryStats = {};
        this.achievements.forEach(achievement => {
            if (!categoryStats[achievement.category]) {
                categoryStats[achievement.category] = { total: 0, earned: 0 };
            }
            categoryStats[achievement.category].total++;
            
            if (userProfile.achievements?.some(a => a.id === achievement.id)) {
                categoryStats[achievement.category].earned++;
            }
        });
        
        return {
            totalAchievements,
            earnedAchievements,
            completionRate,
            categoryStats,
            recentAchievements: (userProfile.achievements || [])
                .sort((a, b) => new Date(b.earnedAt) - new Date(a.earnedAt))
                .slice(0, 5)
        };
    }
}

// Create global instance
window.rewardSystem = new RewardSystem();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RewardSystem;
}

// Reward Distribution and Tracking System
class RewardDistributor {
    constructor(rewardSystem) {
        this.rewardSystem = rewardSystem;
        this.rewardHistory = [];
        this.pendingRewards = [];
        this.init();
    }

    init() {
        this.loadRewardHistory();
        this.setupEventListeners();
    }

    // Load reward history from storage
    loadRewardHistory() {
        try {
            const key = this.getUserKey('neurohabit_reward_history');
            const data = localStorage.getItem(key);
            this.rewardHistory = data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading reward history:', error);
            this.rewardHistory = [];
        }
    }

    // Save reward history to storage
    saveRewardHistory() {
        try {
            const key = this.getUserKey('neurohabit_reward_history');
            localStorage.setItem(key, JSON.stringify(this.rewardHistory));
        } catch (error) {
            console.error('Error saving reward history:', error);
        }
    }

    // Get user-specific storage key
    getUserKey(baseKey) {
        if (window.userSession?.currentUser?.email) {
            return `${baseKey}_${window.userSession.currentUser.email}`;
        }
        return baseKey;
    }

    // Setup event listeners for quest completion
    setupEventListeners() {
        document.addEventListener('questCompleted', (event) => {
            this.handleQuestCompletion(event.detail);
        });

        document.addEventListener('achievementEarned', (event) => {
            this.handleAchievementEarned(event.detail);
        });
    }

    // Handle quest completion and award rewards
    async handleQuestCompletion(questData) {
        try {
            const userProfile = this.getUserProfile();
            const userStats = this.getUserStats();
            
            // Calculate XP rewards
            const xpReward = this.rewardSystem.calculateQuestXP(questData.quest, userStats);
            
            // Check for new achievements
            const newAchievements = this.rewardSystem.checkAchievements(userStats, questData);
            
            // Create reward package
            const rewardPackage = {
                id: this.generateRewardId(),
                type: 'quest_completion',
                questId: questData.quest.id,
                questTitle: questData.quest.title,
                timestamp: new Date().toISOString(),
                rewards: {
                    xp: xpReward.totalXP,
                    xpBreakdown: xpReward.breakdown,
                    coins: questData.quest.rewards.coins || 0,
                    achievements: newAchievements,
                    streakBonus: xpReward.streakBonus > 0
                },
                userLevel: {
                    before: this.rewardSystem.getCurrentTitle(userProfile.totalXP || 0),
                    after: this.rewardSystem.getCurrentTitle((userProfile.totalXP || 0) + xpReward.totalXP)
                }
            };

            // Distribute rewards
            await this.distributeRewards(rewardPackage, userProfile);
            
            // Check for level up
            this.checkLevelUp(rewardPackage);
            
            // Add to reward history
            this.addToRewardHistory(rewardPackage);
            
            // Trigger reward display
            this.displayRewardNotification(rewardPackage);
            
            return rewardPackage;
        } catch (error) {
            console.error('Error handling quest completion:', error);
            throw error;
        }
    }

    // Handle achievement earned
    async handleAchievementEarned(achievementData) {
        try {
            const userProfile = this.getUserProfile();
            
            // Award achievement rewards
            const rewardResult = this.rewardSystem.awardAchievementRewards(
                achievementData.achievement, 
                userProfile
            );
            
            if (rewardResult.success) {
                // Create achievement reward package
                const rewardPackage = {
                    id: this.generateRewardId(),
                    type: 'achievement_earned',
                    achievementId: achievementData.achievement.id,
                    achievementName: achievementData.achievement.name,
                    timestamp: new Date().toISOString(),
                    rewards: rewardResult.rewards,
                    xpAwarded: rewardResult.xpAwarded
                };
                
                // Update user profile
                this.saveUserProfile(userProfile);
                
                // Add to reward history
                this.addToRewardHistory(rewardPackage);
                
                // Display achievement notification
                this.displayAchievementNotification(rewardPackage);
                
                return rewardPackage;
            }
        } catch (error) {
            console.error('Error handling achievement earned:', error);
            throw error;
        }
    }

    // Distribute rewards to user profile
    async distributeRewards(rewardPackage, userProfile) {
        try {
            // Award XP
            if (rewardPackage.rewards.xp) {
                userProfile.totalXP = (userProfile.totalXP || 0) + rewardPackage.rewards.xp;
                userProfile.statistics = userProfile.statistics || {};
                userProfile.statistics.totalXPEarned = (userProfile.statistics.totalXPEarned || 0) + rewardPackage.rewards.xp;
            }
            
            // Award coins
            if (rewardPackage.rewards.coins) {
                userProfile.coins = (userProfile.coins || 0) + rewardPackage.rewards.coins;
            }
            
            // Process achievements
            if (rewardPackage.rewards.achievements && rewardPackage.rewards.achievements.length > 0) {
                for (const achievement of rewardPackage.rewards.achievements) {
                    await this.processAchievementReward(achievement, userProfile);
                }
            }
            
            // Update quest completion stats
            userProfile.statistics = userProfile.statistics || {};
            userProfile.statistics.questsCompleted = (userProfile.statistics.questsCompleted || 0) + 1;
            
            // Update zone statistics
            if (rewardPackage.questZone) {
                userProfile.statistics.zoneCompletions = userProfile.statistics.zoneCompletions || {};
                userProfile.statistics.zoneCompletions[rewardPackage.questZone] = 
                    (userProfile.statistics.zoneCompletions[rewardPackage.questZone] || 0) + 1;
            }
            
            // Save updated profile
            this.saveUserProfile(userProfile);
            
            // Sync with main user profile for backward compatibility
            this.syncWithMainProfile(userProfile);
            
            return true;
        } catch (error) {
            console.error('Error distributing rewards:', error);
            throw error;
        }
    }

    // Process individual achievement reward
    async processAchievementReward(achievement, userProfile) {
        try {
            const rewardResult = this.rewardSystem.awardAchievementRewards(achievement, userProfile);
            
            if (rewardResult.success) {
                // Trigger achievement earned event
                document.dispatchEvent(new CustomEvent('achievementEarned', {
                    detail: { 
                        achievement: achievement,
                        rewards: rewardResult.rewards,
                        xpAwarded: rewardResult.xpAwarded
                    }
                }));
            }
            
            return rewardResult;
        } catch (error) {
            console.error('Error processing achievement reward:', error);
            return { success: false, error: error.message };
        }
    }

    // Check for level up and trigger celebration
    checkLevelUp(rewardPackage) {
        try {
            const beforeLevel = rewardPackage.userLevel.before;
            const afterLevel = rewardPackage.userLevel.after;
            
            if (beforeLevel.id !== afterLevel.id) {
                // Level up occurred!
                const levelUpData = {
                    previousLevel: beforeLevel,
                    newLevel: afterLevel,
                    xpGained: rewardPackage.rewards.xp,
                    timestamp: new Date().toISOString()
                };
                
                // Trigger level up event
                document.dispatchEvent(new CustomEvent('levelUp', {
                    detail: levelUpData
                }));
                
                // Add level up to reward history
                this.addToRewardHistory({
                    id: this.generateRewardId(),
                    type: 'level_up',
                    timestamp: new Date().toISOString(),
                    levelUpData: levelUpData
                });
            }
        } catch (error) {
            console.error('Error checking level up:', error);
        }
    }

    // Add reward to history
    addToRewardHistory(rewardPackage) {
        try {
            this.rewardHistory.unshift(rewardPackage);
            
            // Keep only last 100 rewards
            if (this.rewardHistory.length > 100) {
                this.rewardHistory = this.rewardHistory.slice(0, 100);
            }
            
            this.saveRewardHistory();
        } catch (error) {
            console.error('Error adding to reward history:', error);
        }
    }

    // Display reward notification
    displayRewardNotification(rewardPackage) {
        try {
            // Create reward notification element
            const notification = this.createRewardNotification(rewardPackage);
            
            // Add to DOM
            document.body.appendChild(notification);
            
            // Animate in
            setTimeout(() => {
                notification.classList.add('reward-notification--show');
            }, 100);
            
            // Auto-remove after delay
            setTimeout(() => {
                this.removeRewardNotification(notification);
            }, 5000);
            
        } catch (error) {
            console.error('Error displaying reward notification:', error);
        }
    }

    // Create reward notification element
    createRewardNotification(rewardPackage) {
        const notification = document.createElement('div');
        notification.className = 'reward-notification';
        
        let achievementBadges = '';
        if (rewardPackage.rewards.achievements && rewardPackage.rewards.achievements.length > 0) {
            achievementBadges = rewardPackage.rewards.achievements.map(achievement => 
                `<div class="reward-notification__achievement">
                    <span class="achievement-icon">${achievement.icon}</span>
                    <span class="achievement-name">${achievement.name}</span>
                </div>`
            ).join('');
        }
        
        notification.innerHTML = `
            <div class="reward-notification__content">
                <div class="reward-notification__header">
                    <h3>Quest Completed! 🎉</h3>
                    <p>${rewardPackage.questTitle}</p>
                </div>
                <div class="reward-notification__rewards">
                    <div class="reward-item">
                        <span class="reward-icon">⭐</span>
                        <span class="reward-value">+${rewardPackage.rewards.xp} XP</span>
                    </div>
                    ${rewardPackage.rewards.coins > 0 ? `
                        <div class="reward-item">
                            <span class="reward-icon">💰</span>
                            <span class="reward-value">+${rewardPackage.rewards.coins} Coins</span>
                        </div>
                    ` : ''}
                    ${rewardPackage.rewards.streakBonus ? `
                        <div class="reward-item">
                            <span class="reward-icon">🔥</span>
                            <span class="reward-value">Streak Bonus!</span>
                        </div>
                    ` : ''}
                </div>
                ${achievementBadges ? `
                    <div class="reward-notification__achievements">
                        <h4>New Achievements!</h4>
                        ${achievementBadges}
                    </div>
                ` : ''}
            </div>
        `;
        
        return notification;
    }

    // Display achievement notification
    displayAchievementNotification(rewardPackage) {
        try {
            const notification = document.createElement('div');
            notification.className = 'achievement-notification';
            
            notification.innerHTML = `
                <div class="achievement-notification__content">
                    <div class="achievement-notification__header">
                        <h3>Achievement Unlocked! 🏆</h3>
                    </div>
                    <div class="achievement-notification__achievement">
                        <span class="achievement-icon">${rewardPackage.achievement?.icon || '🏆'}</span>
                        <div class="achievement-details">
                            <h4>${rewardPackage.achievementName}</h4>
                            <p>+${rewardPackage.xpAwarded} XP</p>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.classList.add('achievement-notification--show');
            }, 100);
            
            setTimeout(() => {
                this.removeRewardNotification(notification);
            }, 6000);
            
        } catch (error) {
            console.error('Error displaying achievement notification:', error);
        }
    }

    // Remove reward notification
    removeRewardNotification(notification) {
        try {
            notification.classList.add('reward-notification--hide');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        } catch (error) {
            console.error('Error removing reward notification:', error);
        }
    }

    // Get reward history
    getRewardHistory(limit = 50) {
        return this.rewardHistory.slice(0, limit);
    }

    // Get reward history by type
    getRewardHistoryByType(type, limit = 20) {
        return this.rewardHistory
            .filter(reward => reward.type === type)
            .slice(0, limit);
    }

    // Get reward statistics
    getRewardStatistics() {
        try {
            const stats = {
                totalRewards: this.rewardHistory.length,
                totalXPEarned: 0,
                totalCoinsEarned: 0,
                totalAchievements: 0,
                questCompletions: 0,
                levelUps: 0,
                rewardsByType: {},
                recentActivity: this.rewardHistory.slice(0, 10)
            };
            
            this.rewardHistory.forEach(reward => {
                // Count by type
                stats.rewardsByType[reward.type] = (stats.rewardsByType[reward.type] || 0) + 1;
                
                // Sum totals
                if (reward.rewards?.xp) {
                    stats.totalXPEarned += reward.rewards.xp;
                }
                if (reward.rewards?.coins) {
                    stats.totalCoinsEarned += reward.rewards.coins;
                }
                if (reward.rewards?.achievements) {
                    stats.totalAchievements += reward.rewards.achievements.length;
                }
                
                // Count specific types
                if (reward.type === 'quest_completion') {
                    stats.questCompletions++;
                } else if (reward.type === 'level_up') {
                    stats.levelUps++;
                }
            });
            
            return stats;
        } catch (error) {
            console.error('Error getting reward statistics:', error);
            return {};
        }
    }

    // Create reward preview for quest objectives
    createRewardPreview(quest, userStats) {
        try {
            const xpReward = this.rewardSystem.calculateQuestXP(quest, userStats);
            const potentialAchievements = this.getPotentialAchievements(userStats, quest);
            
            return {
                xp: xpReward.totalXP,
                xpBreakdown: xpReward.breakdown,
                coins: quest.rewards.coins || 0,
                potentialAchievements: potentialAchievements,
                streakBonus: xpReward.streakBonus > 0,
                levelUpPossible: this.checkPotentialLevelUp(userStats.totalXP || 0, xpReward.totalXP)
            };
        } catch (error) {
            console.error('Error creating reward preview:', error);
            return { xp: 25, coins: 0, potentialAchievements: [] };
        }
    }

    // Get potential achievements that could be earned
    getPotentialAchievements(userStats, quest) {
        try {
            // Simulate completing this quest
            const simulatedStats = {
                ...userStats,
                questsCompleted: (userStats.questsCompleted || 0) + 1,
                zoneCompletions: {
                    ...userStats.zoneCompletions,
                    [quest.zone]: (userStats.zoneCompletions?.[quest.zone] || 0) + 1
                }
            };
            
            if (quest.difficulty === 'boss') {
                simulatedStats.bossQuestsCompleted = (userStats.bossQuestsCompleted || 0) + 1;
            }
            
            return this.rewardSystem.checkAchievements(simulatedStats, { quest });
        } catch (error) {
            console.error('Error getting potential achievements:', error);
            return [];
        }
    }

    // Check if completing quest could result in level up
    checkPotentialLevelUp(currentXP, xpToGain) {
        const currentTitle = this.rewardSystem.getCurrentTitle(currentXP);
        const futureTitle = this.rewardSystem.getCurrentTitle(currentXP + xpToGain);
        
        return currentTitle.id !== futureTitle.id;
    }

    // Sync with main user profile system
    syncWithMainProfile(questProfile) {
        try {
            let mainProfile = window.userSession ? 
                window.userSession.getUserData('neurohabit_profile') : 
                JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');

            if (!mainProfile) mainProfile = {};

            // Sync XP and level
            mainProfile.xp = questProfile.totalXP || 0;
            mainProfile.level = this.rewardSystem.getCurrentTitle(mainProfile.xp).name;
            mainProfile.coins = questProfile.coins || 0;
            mainProfile.questsCompleted = questProfile.statistics?.questsCompleted || 0;

            // Save updated main profile
            if (window.userSession) {
                window.userSession.setUserData('neurohabit_profile', mainProfile);
            } else {
                localStorage.setItem('neurohabit_profile', JSON.stringify(mainProfile));
            }

            // Update UI if available
            if (window.userSession) {
                window.userSession.updateUI();
            }
        } catch (error) {
            console.error('Error syncing with main profile:', error);
        }
    }

    // Get user profile
    getUserProfile() {
        if (window.questEngine?.questProfile) {
            return window.questEngine.questProfile;
        }
        
        // Fallback to storage
        const key = this.getUserKey('neurohabit_quest_profile');
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : {};
    }

    // Save user profile
    saveUserProfile(profile) {
        if (window.questEngine?.questProfile) {
            window.questEngine.questProfile = profile;
            window.questEngine.saveQuestProfile();
        } else {
            // Fallback to storage
            const key = this.getUserKey('neurohabit_quest_profile');
            localStorage.setItem(key, JSON.stringify(profile));
        }
    }

    // Get user statistics
    getUserStats() {
        const profile = this.getUserProfile();
        const activeQuests = window.questEngine?.getActiveQuests() || [];
        const completedQuests = window.questEngine?.getCompletedQuests() || [];
        
        return {
            totalXP: profile.totalXP || 0,
            questsCompleted: profile.statistics?.questsCompleted || 0,
            currentStreak: this.calculateCurrentStreak(completedQuests),
            longestStreak: profile.statistics?.longestStreak || 0,
            zoneCompletions: profile.statistics?.zoneCompletions || {},
            bossQuestsCompleted: profile.statistics?.bossQuestsCompleted || 0,
            activeBooster: profile.activeBooster,
            achievements: profile.achievements || [],
            recentQuests: completedQuests.slice(0, 10),
            completionHistory: this.getCompletionHistory(completedQuests)
        };
    }

    // Calculate current streak
    calculateCurrentStreak(completedQuests) {
        if (!completedQuests || completedQuests.length === 0) return 0;
        
        const sortedQuests = completedQuests
            .filter(q => q.completedAt)
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
        
        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);
        
        for (const quest of sortedQuests) {
            const questDate = new Date(quest.completedAt);
            questDate.setHours(0, 0, 0, 0);
            
            const daysDiff = Math.floor((currentDate - questDate) / (1000 * 60 * 60 * 24));
            
            if (daysDiff === streak) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (daysDiff > streak) {
                break;
            }
        }
        
        return streak;
    }

    // Get completion history for achievements
    getCompletionHistory(completedQuests) {
        return completedQuests.map(quest => ({
            date: quest.completedAt,
            questId: quest.id,
            zone: quest.zone,
            difficulty: quest.difficulty
        }));
    }

    // Generate unique reward ID
    generateRewardId() {
        return `reward_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Clear reward history
    clearRewardHistory() {
        try {
            this.rewardHistory = [];
            this.saveRewardHistory();
            return true;
        } catch (error) {
            console.error('Error clearing reward history:', error);
            return false;
        }
    }

    // Export reward data
    exportRewardData() {
        try {
            return {
                rewardHistory: this.rewardHistory,
                statistics: this.getRewardStatistics(),
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error exporting reward data:', error);
            return null;
        }
    }
}

// Create global reward distributor instance
window.rewardDistributor = new RewardDistributor(window.rewardSystem);

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RewardSystem, RewardDistributor };
}
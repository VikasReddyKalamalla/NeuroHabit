// js/quest-data-models.js - Quest Data Models and Storage

// Quest Data Model
class Quest {
    constructor(data = {}) {
        this.id = data.id || null;
        this.habitId = data.habitId || null;
        this.title = data.title || '';
        this.storyline = data.storyline || '';
        this.category = data.category || '';
        this.zone = data.zone || '';
        this.objective = {
            type: data.objective?.type || 'completion',
            target: data.objective?.target || 1,
            current: data.objective?.current || 0,
            timeframe: data.objective?.timeframe || 'daily'
        };
        this.difficulty = data.difficulty || 'normal';
        this.rewards = {
            xp: data.rewards?.xp || 25,
            coins: data.rewards?.coins || 10,
            badges: data.rewards?.badges || [],
            unlocks: data.rewards?.unlocks || []
        };
        this.status = data.status || 'active';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.completedAt = data.completedAt || null;
        this.resetCount = data.resetCount || 0;
        this.progress = {
            percentage: data.progress?.percentage || 0,
            lastUpdate: data.progress?.lastUpdate || new Date().toISOString()
        };
        this.metadata = {
            version: data.metadata?.version || '1.0',
            tags: data.metadata?.tags || [],
            notes: data.metadata?.notes || ''
        };
    }

    // Validate quest data
    validate() {
        const errors = [];

        if (!this.id) errors.push('Quest ID is required');
        if (!this.habitId) errors.push('Habit ID is required');
        if (!this.title) errors.push('Quest title is required');
        if (!this.category) errors.push('Quest category is required');
        if (!this.zone) errors.push('Quest zone is required');

        // Validate objective
        if (!this.objective.type) errors.push('Objective type is required');
        if (this.objective.target <= 0) errors.push('Objective target must be positive');
        if (this.objective.current < 0) errors.push('Objective current cannot be negative');

        // Validate difficulty
        const validDifficulties = ['easy', 'normal', 'hard', 'boss'];
        if (!validDifficulties.includes(this.difficulty)) {
            errors.push(`Invalid difficulty: ${this.difficulty}`);
        }

        // Validate status
        const validStatuses = ['active', 'completed', 'failed', 'paused'];
        if (!validStatuses.includes(this.status)) {
            errors.push(`Invalid status: ${this.status}`);
        }

        // Validate rewards
        if (this.rewards.xp < 0) errors.push('XP reward cannot be negative');
        if (this.rewards.coins < 0) errors.push('Coins reward cannot be negative');

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Get completion percentage
    getCompletionPercentage() {
        return Math.round((this.objective.current / this.objective.target) * 100);
    }

    // Check if quest is completed
    isCompleted() {
        return this.objective.current >= this.objective.target;
    }

    // Update progress
    updateProgress(current) {
        this.objective.current = Math.min(current, this.objective.target);
        this.progress.percentage = this.getCompletionPercentage();
        this.progress.lastUpdate = new Date().toISOString();
        
        if (this.isCompleted() && this.status === 'active') {
            this.status = 'completed';
            this.completedAt = new Date().toISOString();
        }
    }

    // Convert to plain object for storage
    toJSON() {
        return {
            id: this.id,
            habitId: this.habitId,
            title: this.title,
            storyline: this.storyline,
            category: this.category,
            zone: this.zone,
            objective: { ...this.objective },
            difficulty: this.difficulty,
            rewards: { ...this.rewards },
            status: this.status,
            createdAt: this.createdAt,
            completedAt: this.completedAt,
            resetCount: this.resetCount,
            progress: { ...this.progress },
            metadata: { ...this.metadata }
        };
    }

    // Create from plain object
    static fromJSON(data) {
        return new Quest(data);
    }
}

// User Quest Profile Data Model
class UserQuestProfile {
    constructor(data = {}) {
        this.userId = data.userId || null;
        this.totalXP = data.totalXP || 0;
        this.questLevel = data.questLevel || 1;
        this.currentTitle = data.currentTitle || 'Novice';
        this.activeQuests = data.activeQuests || [];
        this.completedQuests = data.completedQuests || [];
        this.unlockedZones = data.unlockedZones || ['Focus Valley'];
        this.achievements = data.achievements || [];
        this.streakBoosters = data.streakBoosters || 0;
        this.coins = data.coins || 0;
        this.statistics = {
            questsCompleted: data.statistics?.questsCompleted || 0,
            totalXPEarned: data.statistics?.totalXPEarned || 0,
            longestStreak: data.statistics?.longestStreak || 0,
            favoriteZone: data.statistics?.favoriteZone || '',
            averageCompletionTime: data.statistics?.averageCompletionTime || 0,
            ...data.statistics
        };
        this.preferences = {
            difficulty: data.preferences?.difficulty || 'normal',
            questTypes: data.preferences?.questTypes || [],
            notifications: data.preferences?.notifications !== false,
            soundEffects: data.preferences?.soundEffects !== false,
            animations: data.preferences?.animations !== false,
            ...data.preferences
        };
        this.createdAt = data.createdAt || new Date().toISOString();
        this.lastActive = data.lastActive || new Date().toISOString();
    }

    // Add completed quest to history
    addCompletedQuest(questId) {
        if (!this.completedQuests.includes(questId)) {
            this.completedQuests.push(questId);
            this.statistics.questsCompleted++;
        }
    }

    // Add active quest
    addActiveQuest(questId) {
        if (!this.activeQuests.includes(questId)) {
            this.activeQuests.push(questId);
        }
    }

    // Remove active quest
    removeActiveQuest(questId) {
        this.activeQuests = this.activeQuests.filter(id => id !== questId);
    }

    // Add XP and update level
    addXP(amount) {
        this.totalXP += amount;
        this.statistics.totalXPEarned += amount;
        this.updateLevel();
    }

    // Update level based on XP
    updateLevel() {
        const levels = [
            { level: 1, title: 'Novice', minXP: 0 },
            { level: 2, title: 'Apprentice', minXP: 100 },
            { level: 3, title: 'Adept', minXP: 250 },
            { level: 4, title: 'Expert', minXP: 500 },
            { level: 5, title: 'Master', minXP: 1000 },
            { level: 6, title: 'Grandmaster', minXP: 2000 },
            { level: 7, title: 'Legend', minXP: 5000 }
        ];

        for (let i = levels.length - 1; i >= 0; i--) {
            if (this.totalXP >= levels[i].minXP) {
                this.questLevel = levels[i].level;
                this.currentTitle = levels[i].title;
                break;
            }
        }
    }

    // Unlock new zone
    unlockZone(zoneName) {
        if (!this.unlockedZones.includes(zoneName)) {
            this.unlockedZones.push(zoneName);
        }
    }

    // Add achievement
    addAchievement(achievement) {
        const exists = this.achievements.find(a => a.id === achievement.id);
        if (!exists) {
            this.achievements.push({
                id: achievement.id,
                name: achievement.name,
                description: achievement.description,
                icon: achievement.icon,
                earnedAt: new Date().toISOString()
            });
        }
    }

    // Update last active timestamp
    updateLastActive() {
        this.lastActive = new Date().toISOString();
    }

    // Convert to plain object for storage
    toJSON() {
        return {
            userId: this.userId,
            totalXP: this.totalXP,
            questLevel: this.questLevel,
            currentTitle: this.currentTitle,
            activeQuests: [...this.activeQuests],
            completedQuests: [...this.completedQuests],
            unlockedZones: [...this.unlockedZones],
            achievements: [...this.achievements],
            streakBoosters: this.streakBoosters,
            coins: this.coins,
            statistics: { ...this.statistics },
            preferences: { ...this.preferences },
            createdAt: this.createdAt,
            lastActive: this.lastActive
        };
    }

    // Create from plain object
    static fromJSON(data) {
        return new UserQuestProfile(data);
    }
}

// Quest Storage Manager
class QuestStorageManager {
    constructor() {
        this.storageKeys = {
            quests: 'neurohabit_quests',
            questProfile: 'neurohabit_quest_profile',
            questHistory: 'neurohabit_quest_history',
            questSettings: 'neurohabit_quest_settings'
        };
    }

    // Get user-specific storage key
    getUserKey(baseKey) {
        if (window.userSession && window.userSession.currentUser) {
            return `${baseKey}_${window.userSession.currentUser.email}`;
        }
        return baseKey;
    }

    // Save quests
    saveQuests(quests) {
        try {
            const questData = quests.map(quest => 
                quest instanceof Quest ? quest.toJSON() : quest
            );
            
            const key = this.getUserKey(this.storageKeys.quests);
            localStorage.setItem(key, JSON.stringify(questData));
            
            return true;
        } catch (error) {
            console.error('Error saving quests:', error);
            return false;
        }
    }

    // Load quests
    loadQuests() {
        try {
            const key = this.getUserKey(this.storageKeys.quests);
            const data = localStorage.getItem(key);
            
            if (!data) return [];
            
            const questData = JSON.parse(data);
            return questData.map(data => Quest.fromJSON(data));
        } catch (error) {
            console.error('Error loading quests:', error);
            return [];
        }
    }

    // Save user quest profile
    saveQuestProfile(profile) {
        try {
            const profileData = profile instanceof UserQuestProfile ? 
                profile.toJSON() : profile;
            
            const key = this.getUserKey(this.storageKeys.questProfile);
            localStorage.setItem(key, JSON.stringify(profileData));
            
            return true;
        } catch (error) {
            console.error('Error saving quest profile:', error);
            return false;
        }
    }

    // Load user quest profile
    loadQuestProfile() {
        try {
            const key = this.getUserKey(this.storageKeys.questProfile);
            const data = localStorage.getItem(key);
            
            if (!data) {
                // Create default profile
                const defaultProfile = new UserQuestProfile({
                    userId: window.userSession?.currentUser?.email || 'anonymous'
                });
                this.saveQuestProfile(defaultProfile);
                return defaultProfile;
            }
            
            return UserQuestProfile.fromJSON(JSON.parse(data));
        } catch (error) {
            console.error('Error loading quest profile:', error);
            return new UserQuestProfile();
        }
    }

    // Save quest to history
    saveQuestToHistory(quest) {
        try {
            const history = this.loadQuestHistory();
            const questData = quest instanceof Quest ? quest.toJSON() : quest;
            
            // Add timestamp if not present
            if (!questData.archivedAt) {
                questData.archivedAt = new Date().toISOString();
            }
            
            history.push(questData);
            
            // Keep only last 100 completed quests
            if (history.length > 100) {
                history.splice(0, history.length - 100);
            }
            
            const key = this.getUserKey(this.storageKeys.questHistory);
            localStorage.setItem(key, JSON.stringify(history));
            
            return true;
        } catch (error) {
            console.error('Error saving quest to history:', error);
            return false;
        }
    }

    // Load quest history
    loadQuestHistory() {
        try {
            const key = this.getUserKey(this.storageKeys.questHistory);
            const data = localStorage.getItem(key);
            
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading quest history:', error);
            return [];
        }
    }

    // Clear quest history
    clearQuestHistory() {
        try {
            const key = this.getUserKey(this.storageKeys.questHistory);
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error clearing quest history:', error);
            return false;
        }
    }

    // Save quest settings
    saveQuestSettings(settings) {
        try {
            const key = this.getUserKey(this.storageKeys.questSettings);
            localStorage.setItem(key, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error saving quest settings:', error);
            return false;
        }
    }

    // Load quest settings
    loadQuestSettings() {
        try {
            const key = this.getUserKey(this.storageKeys.questSettings);
            const data = localStorage.getItem(key);
            
            return data ? JSON.parse(data) : {
                autoGenerateQuests: true,
                difficultyPreference: 'normal',
                notificationsEnabled: true,
                soundEnabled: true,
                animationsEnabled: true
            };
        } catch (error) {
            console.error('Error loading quest settings:', error);
            return {};
        }
    }

    // Backup quest data
    backupQuestData() {
        try {
            const backup = {
                quests: this.loadQuests().map(q => q.toJSON()),
                profile: this.loadQuestProfile().toJSON(),
                history: this.loadQuestHistory(),
                settings: this.loadQuestSettings(),
                timestamp: new Date().toISOString()
            };
            
            return JSON.stringify(backup);
        } catch (error) {
            console.error('Error creating quest data backup:', error);
            return null;
        }
    }

    // Restore quest data from backup
    restoreQuestData(backupData) {
        try {
            const data = typeof backupData === 'string' ? 
                JSON.parse(backupData) : backupData;
            
            if (data.quests) {
                this.saveQuests(data.quests.map(q => Quest.fromJSON(q)));
            }
            
            if (data.profile) {
                this.saveQuestProfile(UserQuestProfile.fromJSON(data.profile));
            }
            
            if (data.history) {
                const key = this.getUserKey(this.storageKeys.questHistory);
                localStorage.setItem(key, JSON.stringify(data.history));
            }
            
            if (data.settings) {
                this.saveQuestSettings(data.settings);
            }
            
            return true;
        } catch (error) {
            console.error('Error restoring quest data:', error);
            return false;
        }
    }

    // Get storage usage statistics
    getStorageStats() {
        try {
            const stats = {};
            
            Object.entries(this.storageKeys).forEach(([name, key]) => {
                const userKey = this.getUserKey(key);
                const data = localStorage.getItem(userKey);
                stats[name] = {
                    size: data ? data.length : 0,
                    exists: !!data
                };
            });
            
            return stats;
        } catch (error) {
            console.error('Error getting storage stats:', error);
            return {};
        }
    }

    // Clear all quest data
    clearAllQuestData() {
        try {
            Object.values(this.storageKeys).forEach(key => {
                const userKey = this.getUserKey(key);
                localStorage.removeItem(userKey);
            });
            return true;
        } catch (error) {
            console.error('Error clearing quest data:', error);
            return false;
        }
    }
}

// Create global instances
window.Quest = Quest;
window.UserQuestProfile = UserQuestProfile;
window.questStorageManager = new QuestStorageManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Quest,
        UserQuestProfile,
        QuestStorageManager
    };
}
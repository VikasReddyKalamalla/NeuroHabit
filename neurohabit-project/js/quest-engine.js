// js/quest-engine.js - Core Quest Management System

class QuestEngine {
    constructor() {
        this.quests = [];
        this.questProfile = null;
        this.questIdCounter = 1;
        this.storageManager = null;
        this.init();
    }

    init() {
        // Wait for storage manager to be available
        if (window.questStorageManager) {
            this.storageManager = window.questStorageManager;
            this.loadQuests();
            this.loadQuestProfile();
        } else {
            // Retry after a short delay
            setTimeout(() => this.init(), 100);
        }
    }

    // Load existing quests from storage (user-specific)
    loadQuests() {
        if (this.storageManager) {
            this.quests = this.storageManager.loadQuests();
        } else {
            // Use user-specific storage key
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const userQuestKey = `neurohabit_quests_${userId}`;
            const data = localStorage.getItem(userQuestKey);
            this.quests = data ? JSON.parse(data).map(q => new Quest(q)) : [];
        }
        
        // Update counter to avoid ID conflicts
        if (this.quests.length > 0) {
            this.questIdCounter = Math.max(...this.quests.map(q => q.id)) + 1;
        }
    }

    // Load quest profile (user-specific)
    loadQuestProfile() {
        if (this.storageManager) {
            this.questProfile = this.storageManager.loadQuestProfile();
        } else {
            // Use user-specific storage key
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const userProfileKey = `neurohabit_quest_profile_${userId}`;
            const data = localStorage.getItem(userProfileKey);
            
            if (data) {
                this.questProfile = new UserQuestProfile(JSON.parse(data));
            } else {
                this.questProfile = new UserQuestProfile({
                    userId: userId
                });
            }
        }
    }

    // Save quests to storage (user-specific)
    saveQuests() {
        if (this.storageManager) {
            this.storageManager.saveQuests(this.quests);
        } else {
            // Use user-specific storage key
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const userQuestKey = `neurohabit_quests_${userId}`;
            const questData = this.quests.map(q => q instanceof Quest ? q.toJSON() : q);
            localStorage.setItem(userQuestKey, JSON.stringify(questData));
        }
    }

    // Save quest profile (user-specific)
    saveQuestProfile() {
        if (this.storageManager && this.questProfile) {
            this.storageManager.saveQuestProfile(this.questProfile);
        } else if (this.questProfile) {
            // Use user-specific storage key
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const userProfileKey = `neurohabit_quest_profile_${userId}`;
            localStorage.setItem(userProfileKey, JSON.stringify(this.questProfile.toJSON()));
        }
    }

    // Convert habits to quests
    generateQuestsFromHabits(habits) {
        if (!habits || habits.length === 0) return [];

        const newQuests = [];
        
        habits.forEach(habit => {
            // Check if quest already exists for this habit
            const existingQuest = this.quests.find(q => q.habitId === habit.id && q.status === 'active');
            
            if (!existingQuest) {
                const quest = this.createQuestFromHabit(habit);
                newQuests.push(quest);
                this.quests.push(quest);
            }
        });

        if (newQuests.length > 0) {
            this.saveQuests();
        }

        return newQuests;
    }

    // Create individual quest from habit
    createQuestFromHabit(habit) {
        const questId = this.questIdCounter++;
        const zone = this.determineQuestZone(habit.category);
        const difficulty = this.calculateQuestDifficulty(habit);
        
        const questData = {
            id: questId,
            habitId: habit.id,
            title: this.generateQuestTitle(habit),
            storyline: this.generateStoryline(habit),
            category: habit.category,
            zone: zone,
            objective: this.createAdaptiveObjective(habit),
            difficulty: difficulty,
            rewards: this.calculateRewards(difficulty),
            status: 'active',
            createdAt: new Date().toISOString(),
            completedAt: null,
            resetCount: 0,
            progress: {
                percentage: 0,
                lastUpdate: new Date().toISOString()
            }
        };

        const quest = new Quest(questData);
        
        // Validate quest before returning
        const validation = quest.validate();
        if (!validation.isValid) {
            console.error('Quest validation failed:', validation.errors);
            throw new Error(`Quest validation failed: ${validation.errors.join(', ')}`);
        }

        return quest;
    }

    // Determine quest zone based on habit category
    determineQuestZone(category) {
        const zoneMapping = {
            'learning': 'Focus Valley',
            'productivity': 'Focus Valley',
            'health': 'Discipline Realm',
            'fitness': 'Discipline Realm',
            'mindfulness': 'Mindset Gardens',
            'personal-growth': 'Mindset Gardens',
            'social': 'Wellbeing Sanctuary',
            'self-care': 'Wellbeing Sanctuary',
            'creativity': 'Mindset Gardens'
        };
        
        return zoneMapping[category] || 'Focus Valley';
    }

    // Calculate quest difficulty based on habit properties and user performance
    calculateQuestDifficulty(habit) {
        let difficultyScore = 0;
        
        // Base difficulty from habit
        if (habit.difficulty === 'easy') difficultyScore += 1;
        else if (habit.difficulty === 'medium') difficultyScore += 2;
        else if (habit.difficulty === 'hard') difficultyScore += 3;
        
        // Frequency impact
        const frequency = habit.frequencyCount || 1;
        if (frequency >= 7) difficultyScore += 2;
        else if (frequency >= 3) difficultyScore += 1;
        
        // Period impact
        if (habit.frequencyPeriod === 'daily') difficultyScore += 1;
        
        // Determine base difficulty
        let baseDifficulty;
        if (difficultyScore <= 2) baseDifficulty = 'easy';
        else if (difficultyScore <= 4) baseDifficulty = 'normal';
        else baseDifficulty = 'hard';
        
        // Apply adaptive difficulty if AI Storyteller is available
        if (window.aiStoryTeller) {
            try {
                const recommendedDifficulty = this.getRecommendedDifficulty();
                
                // Adjust based on user performance, but don't make it too easy or too hard
                if (recommendedDifficulty === 'easy' && baseDifficulty !== 'hard') {
                    return 'easy';
                } else if (recommendedDifficulty === 'hard' && baseDifficulty !== 'easy') {
                    return 'hard';
                } else if (recommendedDifficulty === 'boss' && baseDifficulty === 'hard') {
                    return 'boss';
                }
            } catch (error) {
                console.error('Error applying adaptive difficulty:', error);
            }
        }
        
        return baseDifficulty;
    }

    // Generate quest title with AI Storyteller integration
    generateQuestTitle(habit) {
        // Use AI Storyteller if available
        if (window.aiStoryTeller) {
            try {
                const userId = window.userSession?.currentUser?.email || 'anonymous';
                const userPerformance = window.aiStoryTeller.getUserPerformance(userId);
                return window.aiStoryTeller.generateQuestTitle(habit, userPerformance);
            } catch (error) {
                console.error('Error using AI Storyteller for title generation:', error);
            }
        }
        
        // Fallback to original title generation
        const titleTemplates = {
            'health': [
                `The ${habit.title} Challenge`,
                `Warrior's Path: ${habit.title}`,
                `Forge of Vitality: ${habit.title}`
            ],
            'mindfulness': [
                `Mind Fortress: ${habit.title}`,
                `Zen Master's Trial: ${habit.title}`,
                `Inner Peace Quest: ${habit.title}`
            ],
            'productivity': [
                `Focus Mastery: ${habit.title}`,
                `Efficiency Quest: ${habit.title}`,
                `Productivity Conquest: ${habit.title}`
            ],
            'learning': [
                `Knowledge Seeker: ${habit.title}`,
                `Wisdom Quest: ${habit.title}`,
                `Scholar's Journey: ${habit.title}`
            ],
            'social': [
                `Connection Quest: ${habit.title}`,
                `Social Harmony: ${habit.title}`,
                `Community Builder: ${habit.title}`
            ],
            'creativity': [
                `Creative Spark: ${habit.title}`,
                `Artistic Journey: ${habit.title}`,
                `Innovation Quest: ${habit.title}`
            ]
        };
        
        const templates = titleTemplates[habit.category] || titleTemplates['productivity'];
        return templates[Math.floor(Math.random() * templates.length)];
    }

    // Generate storyline for quest with AI Storyteller integration
    generateStoryline(habit) {
        // Use AI Storyteller if available
        if (window.aiStoryTeller) {
            try {
                const userId = window.userSession?.currentUser?.email || 'anonymous';
                const userPerformance = window.aiStoryTeller.getUserPerformance(userId);
                return window.aiStoryTeller.generateStoryline(habit, userPerformance);
            } catch (error) {
                console.error('Error using AI Storyteller for storyline generation:', error);
            }
        }
        
        // Fallback to original storyline generation
        const storyTemplates = {
            'health': [
                `The ancient warriors knew that true strength comes from within. Complete ${habit.title} to unlock the power of discipline and forge your body into an unstoppable force.`,
                `In the Realm of Vitality, champions are forged through consistent action. Your mission: master ${habit.title} and claim your place among the legendary.`,
                `The path to greatness demands sacrifice. Embrace the challenge of ${habit.title} and transform yourself into the hero of your own story.`
            ],
            'mindfulness': [
                `Deep within the Mind Fortress lies untapped potential. Through ${habit.title}, you will unlock the secrets of inner peace and mental clarity.`,
                `The Zen Masters speak of a hidden garden where thoughts become still. Your journey through ${habit.title} will reveal this sacred space.`,
                `Ancient wisdom teaches that the mind is both weapon and sanctuary. Master ${habit.title} to become the guardian of your own consciousness.`
            ],
            'productivity': [
                `In the Tower of Focus, only the most disciplined can reach the summit. Your quest: conquer ${habit.title} and claim the crown of efficiency.`,
                `The Productivity Realm rewards those who dare to optimize their existence. Through ${habit.title}, you will unlock new levels of achievement.`,
                `Legends speak of warriors who could bend time itself. Begin your transformation with ${habit.title} and discover your true potential.`
            ],
            'learning': [
                `The Great Library holds infinite knowledge, but only the persistent may enter. Your key: mastering ${habit.title} with unwavering dedication.`,
                `In the Scholar's Academy, wisdom is earned through consistent practice. Embark on ${habit.title} and join the ranks of the enlightened.`,
                `Ancient texts reveal that knowledge without action is powerless. Transform theory into mastery through ${habit.title}.`
            ],
            'social': [
                `The bonds that connect us are forged through intentional action. Your mission: strengthen relationships through ${habit.title}.`,
                `In the Community Gardens, every connection matters. Nurture your social world through the practice of ${habit.title}.`,
                `True leaders understand that influence comes from service. Build your legacy through consistent ${habit.title}.`
            ],
            'creativity': [
                `The Muse awaits those brave enough to create consistently. Channel your artistic spirit through ${habit.title}.`,
                `In the Studio of Infinite Possibilities, masterpieces are born from daily practice. Your canvas: ${habit.title}.`,
                `The Creative Spark ignites only for those who show up every day. Fan the flames through ${habit.title}.`
            ]
        };
        
        const templates = storyTemplates[habit.category] || storyTemplates['productivity'];
        return templates[Math.floor(Math.random() * templates.length)];
    }

    // Determine objective type based on habit
    determineObjectiveType(habit) {
        if (habit.frequencyPeriod === 'daily') return 'completion';
        if (habit.frequencyCount > 1) return 'frequency';
        return 'completion';
    }

    // Create adaptive objective based on user performance
    createAdaptiveObjective(habit) {
        const baseObjective = {
            type: this.determineObjectiveType(habit),
            target: habit.frequencyCount || 1,
            current: 0,
            timeframe: habit.frequencyPeriod || 'daily'
        };

        // Apply adaptive adjustment if AI Storyteller is available
        if (window.aiStoryTeller) {
            try {
                const userId = window.userSession?.currentUser?.email || 'anonymous';
                const userPerformance = window.aiStoryTeller.getUserPerformance(userId);
                
                if (userPerformance) {
                    return window.aiStoryTeller.adjustQuestObjectiveForPerformance(baseObjective, userPerformance);
                }
            } catch (error) {
                console.error('Error creating adaptive objective:', error);
            }
        }

        return baseObjective;
    }

    // Calculate rewards based on difficulty
    calculateRewards(difficulty) {
        const baseRewards = {
            'easy': { xp: 15, coins: 5 },
            'normal': { xp: 25, coins: 10 },
            'hard': { xp: 50, coins: 20 },
            'boss': { xp: 100, coins: 50 }
        };
        
        const rewards = baseRewards[difficulty] || baseRewards['normal'];
        
        return {
            xp: rewards.xp,
            coins: rewards.coins,
            badges: [],
            unlocks: []
        };
    }

    // Update quest progress
    updateQuestProgress(questId, progressData) {
        try {
            const quest = this.quests.find(q => q.id === questId);
            if (!quest) {
                throw new Error(`Quest with ID ${questId} not found`);
            }

            if (quest.status !== 'active') {
                throw new Error(`Cannot update progress for quest with status: ${quest.status}`);
            }

            // Update progress using Quest model method
            quest.updateProgress(progressData.current || 0);

            // Check for completion and update profile
            if (quest.isCompleted()) {
                this.completeQuest(questId);
            }

            this.saveQuests();
            return quest;
        } catch (error) {
            console.error('Error updating quest progress:', error);
            throw error;
        }
    }

    // Check if quest is completed
    checkQuestCompletion(questId) {
        try {
            const quest = this.quests.find(q => q.id === questId);
            if (!quest) {
                throw new Error(`Quest with ID ${questId} not found`);
            }

            return quest.objective.current >= quest.objective.target;
        } catch (error) {
            console.error('Error checking quest completion:', error);
            return false;
        }
    }

    // Complete a quest
    completeQuest(questId) {
        try {
            const quest = this.quests.find(q => q.id === questId);
            if (!quest) {
                throw new Error(`Quest with ID ${questId} not found`);
            }

            // Mark quest as completed
            if (quest.status !== 'completed') {
                quest.status = 'completed';
                quest.completedAt = new Date().toISOString();
                quest.progress.percentage = 100;

                // Update quest profile
                if (this.questProfile) {
                    this.questProfile.addCompletedQuest(questId);
                    this.questProfile.removeActiveQuest(questId);
                    this.questProfile.updateLastActive();
                }

                // Archive quest to history
                if (this.storageManager) {
                    this.storageManager.saveQuestToHistory(quest);
                }

                // Update user performance for adaptive difficulty
                this.updateUserPerformance();

                // Trigger quest completion event for reward system
                document.dispatchEvent(new CustomEvent('questCompleted', {
                    detail: { 
                        quest: quest,
                        questId: questId,
                        completedAt: quest.completedAt
                    }
                }));
            }

            this.saveQuests();
            this.saveQuestProfile();
            return quest;
        } catch (error) {
            console.error('Error completing quest:', error);
            throw error;
        }
    }

    // Award rewards for quest completion (deprecated - now handled by reward system)
    awardRewards(quest) {
        try {
            // This method is now deprecated in favor of the reward system
            // The reward distribution is handled by the RewardDistributor
            // which listens to the 'questCompleted' event
            
            console.warn('awardRewards method is deprecated. Rewards are now handled by the RewardDistributor.');
            
            // For backward compatibility, still update basic profile data
            let profile = window.userSession ? 
                window.userSession.getUserData('neurohabit_profile') : 
                JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');

            if (!profile) profile = {};

            // Basic profile updates (detailed rewards handled by reward system)
            profile.questsCompleted = (profile.questsCompleted || 0) + 1;

            // Save updated profile
            if (window.userSession) {
                window.userSession.setUserData('neurohabit_profile', profile);
            } else {
                localStorage.setItem('neurohabit_profile', JSON.stringify(profile));
            }

            return profile;
        } catch (error) {
            console.error('Error in legacy awardRewards method:', error);
            throw error;
        }
    }

    // Calculate user level based on XP
    calculateLevel(xp) {
        const levels = [
            { level: 'Novice', minXP: 0 },
            { level: 'Apprentice', minXP: 100 },
            { level: 'Adept', minXP: 250 },
            { level: 'Expert', minXP: 500 },
            { level: 'Master', minXP: 1000 },
            { level: 'Grandmaster', minXP: 2000 },
            { level: 'Legend', minXP: 5000 }
        ];

        for (let i = levels.length - 1; i >= 0; i--) {
            if (xp >= levels[i].minXP) {
                return levels[i].level;
            }
        }

        return 'Novice';
    }

    // Reset or evolve quest for next cycle
    resetOrEvolveQuest(questId) {
        try {
            const quest = this.quests.find(q => q.id === questId);
            if (!quest) {
                throw new Error(`Quest with ID ${questId} not found`);
            }

            // Create new quest data for next cycle
            const newQuestData = {
                ...quest.toJSON(),
                id: this.questIdCounter++,
                status: 'active',
                objective: {
                    ...quest.objective,
                    current: 0
                },
                progress: {
                    percentage: 0,
                    lastUpdate: new Date().toISOString()
                },
                createdAt: new Date().toISOString(),
                completedAt: null,
                resetCount: quest.resetCount + 1
            };

            // Potentially evolve difficulty
            if (quest.resetCount >= 2 && quest.difficulty !== 'boss') {
                newQuestData.difficulty = this.evolveDifficulty(quest.difficulty);
                newQuestData.rewards = this.calculateRewards(newQuestData.difficulty);
            }

            const newQuest = new Quest(newQuestData);
            
            // Validate new quest
            const validation = newQuest.validate();
            if (!validation.isValid) {
                throw new Error(`New quest validation failed: ${validation.errors.join(', ')}`);
            }

            this.quests.push(newQuest);
            
            // Update quest profile
            if (this.questProfile) {
                this.questProfile.addActiveQuest(newQuest.id);
            }

            this.saveQuests();
            this.saveQuestProfile();

            return newQuest;
        } catch (error) {
            console.error('Error resetting/evolving quest:', error);
            throw error;
        }
    }

    // Evolve quest difficulty
    evolveDifficulty(currentDifficulty) {
        const evolution = {
            'easy': 'normal',
            'normal': 'hard',
            'hard': 'boss'
        };
        
        return evolution[currentDifficulty] || currentDifficulty;
    }

    // Get active quests
    getActiveQuests() {
        return this.quests.filter(q => q.status === 'active');
    }

    // Get completed quests
    getCompletedQuests() {
        return this.quests.filter(q => q.status === 'completed');
    }

    // Get quest by ID
    getQuestById(questId) {
        return this.quests.find(q => q.id === questId);
    }

    // Get quests by zone
    getQuestsByZone(zone) {
        return this.quests.filter(q => q.zone === zone && q.status === 'active');
    }

    // Validate quest data (now uses Quest model validation)
    validateQuest(quest) {
        if (quest instanceof Quest) {
            return quest.validate();
        } else {
            // Create temporary Quest instance for validation
            const tempQuest = new Quest(quest);
            return tempQuest.validate();
        }
    }

    // Get quest profile
    getQuestProfile() {
        return this.questProfile;
    }

    // Update quest profile preferences
    updateQuestPreferences(preferences) {
        if (this.questProfile) {
            this.questProfile.preferences = {
                ...this.questProfile.preferences,
                ...preferences
            };
            this.saveQuestProfile();
        }
    }

    // Get quest statistics
    getQuestStatistics() {
        if (!this.questProfile) return {};

        const activeQuests = this.getActiveQuests();
        const completedQuests = this.getCompletedQuests();

        return {
            ...this.questProfile.statistics,
            activeQuestsCount: activeQuests.length,
            completedQuestsCount: completedQuests.length,
            totalQuests: this.quests.length,
            completionRate: this.quests.length > 0 ? 
                Math.round((completedQuests.length / this.quests.length) * 100) : 0
        };
    }

    // Get quests by difficulty
    getQuestsByDifficulty(difficulty) {
        return this.quests.filter(q => q.difficulty === difficulty);
    }

    // Get quests by status
    getQuestsByStatus(status) {
        return this.quests.filter(q => q.status === status);
    }

    // Search quests by title or storyline
    searchQuests(searchTerm) {
        const term = searchTerm.toLowerCase();
        return this.quests.filter(q => 
            q.title.toLowerCase().includes(term) || 
            q.storyline.toLowerCase().includes(term)
        );
    }

    // Update user performance and adapt difficulty
    updateUserPerformance() {
        if (!window.aiStoryTeller) return;
        
        try {
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const questHistory = this.quests.filter(q => q.status === 'completed' || q.status === 'failed');
            
            const performance = window.aiStoryTeller.updateUserPerformance(userId, questHistory);
            
            // Check if user is ready for boss quests
            if (window.aiStoryTeller.isReadyForBossQuest(userId)) {
                this.checkForBossQuestUnlock(userId);
            }
            
            return performance;
        } catch (error) {
            console.error('Error updating user performance:', error);
            return null;
        }
    }

    // Check and unlock boss quests for high performers
    checkForBossQuestUnlock(userId) {
        if (!window.aiStoryTeller) return;
        
        try {
            const activeQuests = this.getActiveQuests();
            const hasBossQuest = activeQuests.some(q => q.difficulty === 'boss');
            
            if (!hasBossQuest && window.aiStoryTeller.isReadyForBossQuest(userId)) {
                // Find a suitable habit for boss quest
                const completedQuests = this.getCompletedQuests();
                const recentlyCompleted = completedQuests
                    .filter(q => q.difficulty === 'hard')
                    .slice(-3);
                
                if (recentlyCompleted.length > 0) {
                    const habitForBoss = this.findHabitById(recentlyCompleted[0].habitId);
                    if (habitForBoss) {
                        const userPerformance = window.aiStoryTeller.getUserPerformance(userId);
                        const bossQuest = window.aiStoryTeller.generateBossQuest(habitForBoss, userPerformance);
                        
                        if (bossQuest) {
                            const quest = new Quest(bossQuest);
                            this.quests.push(quest);
                            this.saveQuests();
                            
                            // Trigger boss quest unlock event
                            document.dispatchEvent(new CustomEvent('bossQuestUnlocked', {
                                detail: { quest: quest }
                            }));
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error checking for boss quest unlock:', error);
        }
    }

    // Generate adaptive difficulty quest
    generateAdaptiveDifficultyQuest(originalQuest) {
        if (!window.aiStoryTeller) return originalQuest;
        
        try {
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const userPerformance = window.aiStoryTeller.getUserPerformance(userId);
            
            if (!userPerformance) return originalQuest;
            
            const recommendedDifficulty = window.aiStoryTeller.getRecommendedDifficulty(userId);
            
            if (recommendedDifficulty !== originalQuest.difficulty) {
                return window.aiStoryTeller.generateDifficultyVariant(
                    originalQuest, 
                    recommendedDifficulty, 
                    userPerformance
                );
            }
            
            return originalQuest;
        } catch (error) {
            console.error('Error generating adaptive difficulty quest:', error);
            return originalQuest;
        }
    }

    // Find habit by ID (helper method)
    findHabitById(habitId) {
        // This would typically interface with the habit system
        // For now, we'll try to reconstruct from quest data
        const quest = this.quests.find(q => q.habitId === habitId);
        if (quest) {
            return {
                id: habitId,
                title: quest.title.split(':')[1]?.trim() || quest.title,
                category: quest.category,
                frequencyCount: quest.objective.target,
                frequencyPeriod: quest.objective.timeframe
            };
        }
        return null;
    }

    // Analyze quest performance for burnout prevention
    analyzeBurnoutRisk() {
        if (!window.aiStoryTeller) return false;
        
        try {
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const performance = window.aiStoryTeller.getUserPerformance(userId);
            
            return performance?.burnoutRisk || false;
        } catch (error) {
            console.error('Error analyzing burnout risk:', error);
            return false;
        }
    }

    // Get recommended quest difficulty for new quests
    getRecommendedDifficulty() {
        if (!window.aiStoryTeller) return 'normal';
        
        try {
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            return window.aiStoryTeller.getRecommendedDifficulty(userId);
        } catch (error) {
            console.error('Error getting recommended difficulty:', error);
            return 'normal';
        }
    }

    // Check if user should take a break from quests
    shouldSuggestQuestBreak() {
        if (!window.aiStoryTeller) return { suggested: false };
        
        try {
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            return window.aiStoryTeller.suggestQuestBreak(userId);
        } catch (error) {
            console.error('Error checking quest break suggestion:', error);
            return { suggested: false };
        }
    }

    // Generate recovery quest for burnout prevention
    generateRecoveryQuest(habit) {
        if (!window.aiStoryTeller) return null;
        
        try {
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const userPerformance = window.aiStoryTeller.getUserPerformance(userId);
            
            if (userPerformance?.burnoutRisk) {
                return window.aiStoryTeller.generateRecoveryQuest(habit, userPerformance);
            }
            
            return null;
        } catch (error) {
            console.error('Error generating recovery quest:', error);
            return null;
        }
    }

    // Get optimal quest pacing for user
    getOptimalQuestPacing() {
        if (!window.aiStoryTeller) return { recommended: 'normal', maxActive: 3 };
        
        try {
            const userId = window.userSession?.currentUser?.email || 'anonymous';
            const activeQuests = this.getActiveQuests();
            return window.aiStoryTeller.calculateOptimalQuestPacing(userId, activeQuests);
        } catch (error) {
            console.error('Error getting optimal quest pacing:', error);
            return { recommended: 'normal', maxActive: 3 };
        }
    }

    // Enhanced quest generation with burnout prevention
    generateQuestsFromHabitsWithPacing(habits) {
        if (!habits || habits.length === 0) return [];

        // Check quest pacing recommendations
        const pacing = this.getOptimalQuestPacing();
        const activeQuests = this.getActiveQuests();

        // Don't generate new quests if user should take a break
        const breakSuggestion = this.shouldSuggestQuestBreak();
        if (breakSuggestion.suggested) {
            console.log('Quest break suggested:', breakSuggestion.reason);
            return [];
        }

        // Limit new quest generation based on pacing
        if (activeQuests.length >= pacing.maxActive) {
            console.log('Maximum active quests reached for current pacing level');
            return [];
        }

        const newQuests = [];
        const maxNewQuests = pacing.maxActive - activeQuests.length;
        
        habits.slice(0, maxNewQuests).forEach(habit => {
            // Check if quest already exists for this habit
            const existingQuest = this.quests.find(q => q.habitId === habit.id && q.status === 'active');
            
            if (!existingQuest) {
                // Check if user needs recovery quest
                const recoveryQuest = this.generateRecoveryQuest(habit);
                
                if (recoveryQuest) {
                    const quest = new Quest(recoveryQuest);
                    newQuests.push(quest);
                    this.quests.push(quest);
                } else {
                    // Generate normal quest
                    const quest = this.createQuestFromHabit(habit);
                    newQuests.push(quest);
                    this.quests.push(quest);
                }
            }
        });

        if (newQuests.length > 0) {
            this.saveQuests();
        }

        return newQuests;
    }

    // Sync with habit system
    syncWithHabits(habits) {
        try {
            // Generate quests for new habits
            this.generateQuestsFromHabits(habits);

            // Update existing quest progress based on habit completion
            habits.forEach(habit => {
                const activeQuest = this.quests.find(q => 
                    q.habitId === habit.id && q.status === 'active'
                );

                if (activeQuest) {
                    // Calculate current progress based on habit completion
                    const progress = this.calculateHabitProgress(habit, activeQuest);
                    
                    if (progress.current !== activeQuest.objective.current) {
                        this.updateQuestProgress(activeQuest.id, progress);
                    }
                }
            });

            return this.getActiveQuests();
        } catch (error) {
            console.error('Error syncing with habits:', error);
            throw error;
        }
    }

    // Calculate habit progress for quest
    calculateHabitProgress(habit, quest) {
        if (!habit.completionHistory) {
            return { current: 0 };
        }

        const now = new Date();
        let current = 0;

        if (quest.objective.timeframe === 'daily') {
            // Check if completed today
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const completedToday = habit.completionHistory.some(completion => {
                const completionDate = new Date(completion);
                completionDate.setHours(0, 0, 0, 0);
                return completionDate.getTime() === today.getTime();
            });
            
            current = completedToday ? 1 : 0;
        } else if (quest.objective.timeframe === 'weekly') {
            // Count completions in current week
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay());
            weekStart.setHours(0, 0, 0, 0);
            
            current = habit.completionHistory.filter(completion => {
                return new Date(completion) >= weekStart;
            }).length;
        } else if (quest.objective.timeframe === 'monthly') {
            // Count completions in current month
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            
            current = habit.completionHistory.filter(completion => {
                return new Date(completion) >= monthStart;
            }).length;
        }

        return { current: Math.min(current, quest.objective.target) };
    }
}

// Initialize quest engine when dependencies are ready
function initializeQuestEngine() {
    if (window.Quest && window.UserQuestProfile && window.questStorageManager) {
        window.questEngine = new QuestEngine();
        
        // Trigger initialization event
        document.dispatchEvent(new CustomEvent('questEngineReady', {
            detail: { questEngine: window.questEngine }
        }));
    } else {
        // Retry after a short delay
        setTimeout(initializeQuestEngine, 100);
    }
}

// Start initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeQuestEngine);

// Also try immediate initialization in case DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeQuestEngine);
} else {
    initializeQuestEngine();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = QuestEngine;
}
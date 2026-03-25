// js/proactive-suggestions.js - Proactive Mission and Tribe Suggestions System

class ProactiveSuggestions {
    constructor() {
        this.suggestionInterval = null;
        this.checkInterval = 6 * 60 * 60 * 1000; // 6 hours in milliseconds
        this.lastSuggestionTime = new Map();
        this.suggestionCooldown = 24 * 60 * 60 * 1000; // 24 hours cooldown
        
        this.missionTemplates = {
            focus: [
                {
                    title: "Deep Work Challenge",
                    description: "Complete 25-minute focused work sessions for 7 days",
                    type: "sprint",
                    duration: 7,
                    requirements: { habitTypes: ['focus', 'productivity'], minimumParticipants: 5 },
                    rewards: { xpReward: 75, badges: ['focus_master'] }
                },
                {
                    title: "Mindful Moments Marathon",
                    description: "Practice mindfulness for 10 minutes daily for 2 weeks",
                    type: "marathon",
                    duration: 14,
                    requirements: { habitTypes: ['mindfulness', 'meditation'], minimumParticipants: 8 },
                    rewards: { xpReward: 100, badges: ['mindful_warrior'] }
                }
            ],
            discipline: [
                {
                    title: "Consistency Champions",
                    description: "Complete your daily routine without missing a day for 10 days",
                    type: "sprint",
                    duration: 10,
                    requirements: { habitTypes: ['routine', 'discipline'], minimumParticipants: 6 },
                    rewards: { xpReward: 80, badges: ['consistency_king'] }
                },
                {
                    title: "Early Bird Brigade",
                    description: "Wake up at your target time every day for 2 weeks",
                    type: "marathon",
                    duration: 14,
                    requirements: { habitTypes: ['morning', 'routine'], minimumParticipants: 10 },
                    rewards: { xpReward: 90, badges: ['early_riser'] }
                }
            ],
            mindset: [
                {
                    title: "Gratitude Gathering",
                    description: "Share one thing you're grateful for each day for a week",
                    type: "sprint",
                    duration: 7,
                    requirements: { habitTypes: ['gratitude', 'positivity'], minimumParticipants: 4 },
                    rewards: { xpReward: 60, badges: ['gratitude_guru'] }
                },
                {
                    title: "Positive Mindset Marathon",
                    description: "Practice positive affirmations and mindset work for 21 days",
                    type: "marathon",
                    duration: 21,
                    requirements: { habitTypes: ['mindset', 'affirmations'], minimumParticipants: 12 },
                    rewards: { xpReward: 120, badges: ['mindset_master'] }
                }
            ],
            energy: [
                {
                    title: "Movement Momentum",
                    description: "Get 30 minutes of physical activity daily for 7 days",
                    type: "sprint",
                    duration: 7,
                    requirements: { habitTypes: ['exercise', 'fitness'], minimumParticipants: 8 },
                    rewards: { xpReward: 85, badges: ['movement_master'] }
                },
                {
                    title: "Vitality Victory",
                    description: "Focus on nutrition, exercise, and sleep for 3 weeks",
                    type: "marathon",
                    duration: 21,
                    requirements: { habitTypes: ['health', 'nutrition', 'sleep'], minimumParticipants: 15 },
                    rewards: { xpReward: 150, badges: ['vitality_champion'] }
                }
            ],
            growth: [
                {
                    title: "Learning Lightning",
                    description: "Spend 30 minutes learning something new each day for 5 days",
                    type: "sprint",
                    duration: 5,
                    requirements: { habitTypes: ['learning', 'skills'], minimumParticipants: 6 },
                    rewards: { xpReward: 70, badges: ['knowledge_seeker'] }
                },
                {
                    title: "Skill Building Saga",
                    description: "Dedicate time to developing a specific skill for 4 weeks",
                    type: "marathon",
                    duration: 28,
                    requirements: { habitTypes: ['skills', 'development'], minimumParticipants: 10 },
                    rewards: { xpReward: 180, badges: ['skill_builder'] }
                }
            ],
            balance: [
                {
                    title: "Harmony Week",
                    description: "Focus on work-life balance and stress management for 7 days",
                    type: "sprint",
                    duration: 7,
                    requirements: { habitTypes: ['balance', 'stress'], minimumParticipants: 5 },
                    rewards: { xpReward: 65, badges: ['balance_keeper'] }
                },
                {
                    title: "Peaceful Living",
                    description: "Practice stress reduction and mindful living for 3 weeks",
                    type: "marathon",
                    duration: 21,
                    requirements: { habitTypes: ['balance', 'mindfulness'], minimumParticipants: 8 },
                    rewards: { xpReward: 110, badges: ['peace_maker'] }
                }
            ]
        };
        
        this.seasonalMissions = {
            spring: [
                {
                    title: "Spring Renewal Challenge",
                    description: "Start fresh habits and declutter your life this spring",
                    type: "seasonal",
                    duration: 30,
                    requirements: { minimumParticipants: 20 },
                    rewards: { xpReward: 200, badges: ['spring_renewal'] }
                }
            ],
            summer: [
                {
                    title: "Summer Vitality Boost",
                    description: "Focus on outdoor activities and energy-boosting habits",
                    type: "seasonal",
                    duration: 30,
                    requirements: { minimumParticipants: 25 },
                    rewards: { xpReward: 220, badges: ['summer_energy'] }
                }
            ],
            fall: [
                {
                    title: "Autumn Achievement Drive",
                    description: "Harvest the results of your consistent habits",
                    type: "seasonal",
                    duration: 30,
                    requirements: { minimumParticipants: 18 },
                    rewards: { xpReward: 190, badges: ['autumn_achiever'] }
                }
            ],
            winter: [
                {
                    title: "Winter Wisdom Quest",
                    description: "Focus on learning, reflection, and inner growth",
                    type: "seasonal",
                    duration: 30,
                    requirements: { minimumParticipants: 15 },
                    rewards: { xpReward: 180, badges: ['winter_wisdom'] }
                }
            ]
        };
        
        this.init();
    }

    init() {
        this.loadSuggestionData();
        this.startProactiveSuggestions();
        this.setupEventListeners();
        
        console.log('Proactive Suggestions system initialized');
    }

    // Load suggestion data from storage
    loadSuggestionData() {
        try {
            const data = localStorage.getItem('neurohabit_suggestion_data');
            if (data) {
                const parsed = JSON.parse(data);
                this.lastSuggestionTime = new Map(parsed.lastSuggestionTime || []);
            }
        } catch (error) {
            console.error('Error loading suggestion data:', error);
        }
    }

    // Save suggestion data to storage
    saveSuggestionData() {
        try {
            const data = {
                lastSuggestionTime: Array.from(this.lastSuggestionTime.entries()),
                lastUpdated: new Date().toISOString()
            };
            
            localStorage.setItem('neurohabit_suggestion_data', JSON.stringify(data));
        } catch (error) {
            console.error('Error saving suggestion data:', error);
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Listen for tribe engagement changes
        document.addEventListener('tribeEngagementChanged', (event) => {
            this.handleTribeEngagementChange(event.detail);
        });

        // Listen for user goal changes
        document.addEventListener('userGoalsChanged', (event) => {
            this.handleUserGoalsChange(event.detail);
        });

        // Listen for mission completion
        document.addEventListener('missionCompleted', (event) => {
            this.handleMissionCompletion(event.detail);
        });
    }

    // Start proactive suggestions monitoring
    startProactiveSuggestions() {
        // Run initial check
        this.checkForSuggestionOpportunities();
        
        // Set up periodic monitoring
        this.suggestionInterval = setInterval(() => {
            this.checkForSuggestionOpportunities();
            this.saveSuggestionData();
        }, this.checkInterval);
    }

    // Stop proactive suggestions
    stopProactiveSuggestions() {
        if (this.suggestionInterval) {
            clearInterval(this.suggestionInterval);
            this.suggestionInterval = null;
        }
    }

    // Check for suggestion opportunities
    checkForSuggestionOpportunities() {
        const userId = this.getCurrentUserId();
        if (!userId) return;

        // Check for mission suggestions
        this.checkForMissionSuggestions(userId);
        
        // Check for tribe switch suggestions
        this.checkForTribeSwitchSuggestions(userId);
        
        // Check for reactivation suggestions
        this.checkForReactivationSuggestions(userId);
    }

    // Check for mission suggestions
    checkForMissionSuggestions(userId) {
        if (!this.canSuggest(userId, 'mission')) return;

        const tribeProfile = this.getTribeProfile();
        if (!tribeProfile) return;

        const tribeId = tribeProfile.currentTribe?.tribeId;
        if (!tribeId) return;

        // Get tribe engagement level
        const engagementLevel = this.getTribeEngagementLevel(tribeId);
        
        // Suggest missions based on engagement level
        if (engagementLevel === 'low') {
            this.suggestEngagementBoostingMission(userId, tribeId);
        } else if (engagementLevel === 'high') {
            this.suggestChallengingMission(userId, tribeId);
        } else {
            this.suggestRegularMission(userId, tribeId);
        }
    }

    // Suggest engagement boosting mission
    suggestEngagementBoostingMission(userId, tribeId) {
        const templates = this.missionTemplates[tribeId] || this.missionTemplates.focus;
        const easyMissions = templates.filter(t => t.duration <= 7 && t.type === 'sprint');
        
        if (easyMissions.length === 0) return;
        
        const selectedMission = easyMissions[Math.floor(Math.random() * easyMissions.length)];
        
        const suggestion = {
            type: 'mission_boost',
            title: 'Boost Your Tribe\'s Energy! 🚀',
            message: `Your tribe could use some motivation. How about starting "${selectedMission.title}"?`,
            mission: this.createMissionFromTemplate(selectedMission, tribeId),
            urgency: 'medium',
            reason: 'low_tribe_engagement'
        };
        
        this.triggerSuggestion(userId, suggestion);
    }

    // Suggest challenging mission
    suggestChallengingMission(userId, tribeId) {
        const templates = this.missionTemplates[tribeId] || this.missionTemplates.focus;
        const challengingMissions = templates.filter(t => t.duration >= 14 && t.type === 'marathon');
        
        if (challengingMissions.length === 0) return;
        
        const selectedMission = challengingMissions[Math.floor(Math.random() * challengingMissions.length)];
        
        const suggestion = {
            type: 'mission_challenge',
            title: 'Ready for a Challenge? 💪',
            message: `Your tribe is doing great! Time to level up with "${selectedMission.title}".`,
            mission: this.createMissionFromTemplate(selectedMission, tribeId),
            urgency: 'low',
            reason: 'high_tribe_engagement'
        };
        
        this.triggerSuggestion(userId, suggestion);
    }

    // Suggest regular mission
    suggestRegularMission(userId, tribeId) {
        const templates = this.missionTemplates[tribeId] || this.missionTemplates.focus;
        const regularMissions = templates.filter(t => t.duration >= 7 && t.duration <= 14);
        
        if (regularMissions.length === 0) return;
        
        const selectedMission = regularMissions[Math.floor(Math.random() * regularMissions.length)];
        
        // Check if it's a good time for seasonal mission
        const currentSeason = this.getCurrentSeason();
        const seasonalMissions = this.seasonalMissions[currentSeason];
        
        if (seasonalMissions && Math.random() < 0.3) { // 30% chance for seasonal
            const seasonalMission = seasonalMissions[Math.floor(Math.random() * seasonalMissions.length)];
            
            const suggestion = {
                type: 'mission_seasonal',
                title: `${currentSeason.charAt(0).toUpperCase() + currentSeason.slice(1)} Special! 🌟`,
                message: `Perfect timing for "${seasonalMission.title}" this ${currentSeason}.`,
                mission: this.createMissionFromTemplate(seasonalMission, tribeId),
                urgency: 'medium',
                reason: 'seasonal_opportunity'
            };
            
            this.triggerSuggestion(userId, suggestion);
        } else {
            const suggestion = {
                type: 'mission_regular',
                title: 'New Mission Available! 🎯',
                message: `Join "${selectedMission.title}" and grow with your tribe.`,
                mission: this.createMissionFromTemplate(selectedMission, tribeId),
                urgency: 'low',
                reason: 'regular_suggestion'
            };
            
            this.triggerSuggestion(userId, suggestion);
        }
    }

    // Check for tribe switch suggestions
    checkForTribeSwitchSuggestions(userId) {
        if (!this.canSuggest(userId, 'tribe_switch')) return;

        const tribeProfile = this.getTribeProfile();
        if (!tribeProfile || !tribeProfile.canSwitchTribe()) return;

        // Analyze user's recent habits and goals
        const userHabits = this.getUserHabits();
        const userGoals = this.getUserGoals();
        
        // Get tribe recommendations
        const recommendations = this.getTribeRecommendations(userHabits, userGoals);
        const currentTribeId = tribeProfile.currentTribe?.tribeId;
        
        // Find better tribe matches
        const betterMatches = recommendations.filter(rec => 
            rec.id !== currentTribeId && rec.score > (recommendations.find(r => r.id === currentTribeId)?.score || 0) + 2
        );
        
        if (betterMatches.length > 0) {
            const bestMatch = betterMatches[0];
            
            const suggestion = {
                type: 'tribe_switch',
                title: 'Consider a Tribe Change? 🔄',
                message: `Based on your recent habits and goals, the ${bestMatch.name} might be a better fit for you.`,
                recommendedTribe: bestMatch,
                currentTribe: this.getTribeById(currentTribeId),
                reasons: bestMatch.matchReasons || [],
                urgency: 'low',
                reason: 'better_tribe_match'
            };
            
            this.triggerSuggestion(userId, suggestion);
        }
    }

    // Check for reactivation suggestions
    checkForReactivationSuggestions(userId) {
        if (!this.canSuggest(userId, 'reactivation')) return;

        const tribeProfile = this.getTribeProfile();
        if (!tribeProfile) return;

        const tribeId = tribeProfile.currentTribe?.tribeId;
        const engagementLevel = this.getTribeEngagementLevel(tribeId);
        
        // If tribe engagement is very low, suggest reactivation strategies
        if (engagementLevel === 'low') {
            const reactivationStrategies = this.generateReactivationStrategies(tribeId);
            
            const suggestion = {
                type: 'tribe_reactivation',
                title: 'Let\'s Revitalize Your Tribe! ⚡',
                message: 'Your tribe needs some energy. Here are some ways to get everyone motivated again.',
                strategies: reactivationStrategies,
                urgency: 'medium',
                reason: 'tribe_needs_reactivation'
            };
            
            this.triggerSuggestion(userId, suggestion);
        }
    }

    // Generate reactivation strategies
    generateReactivationStrategies(tribeId) {
        const baseStrategies = [
            {
                type: 'start_mission',
                title: 'Start a Quick Mission',
                description: 'Launch a 3-day sprint mission to get everyone engaged',
                action: 'create_sprint_mission',
                xpReward: 30
            },
            {
                type: 'share_motivation',
                title: 'Share Motivational Content',
                description: 'Post an inspiring reflection to motivate your tribe',
                action: 'share_reflection',
                xpReward: 15
            },
            {
                type: 'encourage_others',
                title: 'Encourage Tribe Members',
                description: 'Give encouragements to recent posts to boost morale',
                action: 'encourage_members',
                xpReward: 20
            }
        ];
        
        // Add tribe-specific strategies
        const tribeSpecificStrategies = {
            focus: [
                {
                    type: 'focus_session',
                    title: 'Host a Focus Session',
                    description: 'Organize a virtual co-working session for the tribe',
                    action: 'host_focus_session',
                    xpReward: 40
                }
            ],
            discipline: [
                {
                    type: 'accountability_check',
                    title: 'Accountability Check-in',
                    description: 'Start a thread for everyone to share their progress',
                    action: 'accountability_checkin',
                    xpReward: 35
                }
            ],
            mindset: [
                {
                    type: 'gratitude_circle',
                    title: 'Start a Gratitude Circle',
                    description: 'Encourage everyone to share what they\'re grateful for',
                    action: 'gratitude_circle',
                    xpReward: 25
                }
            ]
        };
        
        const specificStrategies = tribeSpecificStrategies[tribeId] || [];
        return [...baseStrategies, ...specificStrategies];
    }

    // Create mission from template
    createMissionFromTemplate(template, tribeId) {
        const tribeName = this.getTribeById(tribeId)?.name || 'Your Tribe';
        
        return {
            ...template,
            id: `mission_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            tribeId,
            tribeName,
            duration: {
                startDate: new Date().toISOString(),
                endDate: new Date(Date.now() + template.duration * 24 * 60 * 60 * 1000).toISOString(),
                totalDays: template.duration
            },
            status: 'suggested',
            metadata: {
                createdBy: 'proactive_suggestions',
                createdAt: new Date().toISOString(),
                category: 'suggested',
                tags: ['proactive', tribeId],
                featured: false,
                seasonal: template.type === 'seasonal'
            }
        };
    }

    // Trigger suggestion
    triggerSuggestion(userId, suggestion) {
        // Record suggestion
        this.lastSuggestionTime.set(`${userId}_${suggestion.type}`, Date.now());
        
        // Add suggestion metadata
        suggestion.id = `suggestion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        suggestion.userId = userId;
        suggestion.timestamp = new Date().toISOString();
        suggestion.expiresAt = new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)).toISOString(); // 7 days
        
        // Store suggestion
        this.storeSuggestion(suggestion);
        
        // Trigger suggestion event
        document.dispatchEvent(new CustomEvent('proactiveSuggestion', {
            detail: suggestion
        }));
        
        console.log(`Proactive suggestion triggered: ${suggestion.type} for user ${userId}`);
    }

    // Store suggestion for later display
    storeSuggestion(suggestion) {
        try {
            const suggestions = this.getStoredSuggestions();
            suggestions.push(suggestion);
            
            // Keep only last 20 suggestions
            if (suggestions.length > 20) {
                suggestions.splice(0, suggestions.length - 20);
            }
            
            localStorage.setItem('neurohabit_proactive_suggestions', JSON.stringify(suggestions));
        } catch (error) {
            console.error('Error storing suggestion:', error);
        }
    }

    // Get stored suggestions
    getStoredSuggestions() {
        try {
            const data = localStorage.getItem('neurohabit_proactive_suggestions');
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting stored suggestions:', error);
            return [];
        }
    }

    // Check if we can suggest to user
    canSuggest(userId, suggestionType) {
        const lastSuggestion = this.lastSuggestionTime.get(`${userId}_${suggestionType}`);
        if (!lastSuggestion) return true;
        
        return (Date.now() - lastSuggestion) >= this.suggestionCooldown;
    }

    // Get current season
    getCurrentSeason() {
        const month = new Date().getMonth();
        if (month >= 2 && month <= 4) return 'spring';
        if (month >= 5 && month <= 7) return 'summer';
        if (month >= 8 && month <= 10) return 'fall';
        return 'winter';
    }

    // Get tribe engagement level
    getTribeEngagementLevel(tribeId) {
        if (window.tribeManager) {
            return window.tribeManager.getTribeEngagementLevel(tribeId);
        }
        
        // Fallback: simulate engagement level
        const random = Math.random();
        if (random < 0.3) return 'low';
        if (random < 0.7) return 'medium';
        return 'high';
    }

    // Get tribe recommendations
    getTribeRecommendations(userHabits, userGoals) {
        if (window.tribeManager) {
            return window.tribeManager.getTribeRecommendations(this.getCurrentUserId());
        }
        
        // Fallback: return default tribes
        return [
            { id: 'focus', name: 'Focus Tribe', score: 5, matchReasons: [] },
            { id: 'discipline', name: 'Discipline Tribe', score: 4, matchReasons: [] },
            { id: 'mindset', name: 'Mindset Tribe', score: 3, matchReasons: [] }
        ];
    }

    // Get tribe by ID
    getTribeById(tribeId) {
        if (window.tribeManager) {
            return window.tribeManager.getTribeById(tribeId);
        }
        
        // Fallback
        const tribes = {
            focus: { id: 'focus', name: 'Focus Tribe' },
            discipline: { id: 'discipline', name: 'Discipline Tribe' },
            mindset: { id: 'mindset', name: 'Mindset Tribe' }
        };
        
        return tribes[tribeId] || tribes.focus;
    }

    // Helper methods
    getCurrentUserId() {
        if (window.userSession?.currentUser?.email) {
            return window.userSession.currentUser.email;
        }
        
        if (window.neuroTribeStorageManager) {
            const profile = window.neuroTribeStorageManager.loadTribeProfile();
            return profile?.userId || null;
        }
        
        return null;
    }

    getTribeProfile() {
        if (window.neuroTribeStorageManager) {
            return window.neuroTribeStorageManager.loadTribeProfile();
        }
        return null;
    }

    getUserHabits() {
        return window.getUserHabits ? window.getUserHabits() : [];
    }

    getUserGoals() {
        const profile = window.getUserProfile ? window.getUserProfile() : {};
        return profile.goals || [];
    }

    // Event handlers
    handleTribeEngagementChange(data) {
        const userId = this.getCurrentUserId();
        if (!userId) return;

        // If engagement dropped significantly, suggest reactivation
        if (data.previousLevel === 'high' && data.currentLevel === 'low') {
            setTimeout(() => {
                this.checkForReactivationSuggestions(userId);
            }, 2000); // Delay to avoid immediate suggestion
        }
    }

    handleUserGoalsChange(data) {
        const userId = this.getCurrentUserId();
        if (!userId) return;

        // Check if user should switch tribes based on new goals
        setTimeout(() => {
            this.checkForTribeSwitchSuggestions(userId);
        }, 5000); // Delay to allow goals to be processed
    }

    handleMissionCompletion(data) {
        const userId = this.getCurrentUserId();
        if (!userId) return;

        // Suggest a follow-up mission after completion
        setTimeout(() => {
            this.checkForMissionSuggestions(userId);
        }, 10000); // 10 second delay after mission completion
    }

    // Public methods for manual triggering
    forceMissionSuggestion(userId = null) {
        const targetUserId = userId || this.getCurrentUserId();
        if (targetUserId) {
            this.checkForMissionSuggestions(targetUserId);
        }
    }

    forceTribeSwitchSuggestion(userId = null) {
        const targetUserId = userId || this.getCurrentUserId();
        if (targetUserId) {
            this.checkForTribeSwitchSuggestions(targetUserId);
        }
    }

    forceReactivationSuggestion(userId = null) {
        const targetUserId = userId || this.getCurrentUserId();
        if (targetUserId) {
            this.checkForReactivationSuggestions(targetUserId);
        }
    }

    // Get suggestion statistics
    getSuggestionStats() {
        const suggestions = this.getStoredSuggestions();
        const userId = this.getCurrentUserId();
        
        const userSuggestions = suggestions.filter(s => s.userId === userId);
        const typeCount = {};
        
        userSuggestions.forEach(s => {
            typeCount[s.type] = (typeCount[s.type] || 0) + 1;
        });
        
        return {
            totalSuggestions: userSuggestions.length,
            typeBreakdown: typeCount,
            lastSuggestion: userSuggestions[userSuggestions.length - 1]?.timestamp || null,
            activeSuggestions: userSuggestions.filter(s => new Date(s.expiresAt) > new Date()).length
        };
    }

    // Clear suggestion data
    clearSuggestionData() {
        this.lastSuggestionTime.clear();
        localStorage.removeItem('neurohabit_suggestion_data');
        localStorage.removeItem('neurohabit_proactive_suggestions');
        console.log('Suggestion data cleared');
    }
}

// Create global instance
window.proactiveSuggestions = new ProactiveSuggestions();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProactiveSuggestions;
}
// js/tribe-management.js - Tribe Management System

class TribeManager {
    constructor() {
        this.availableTribes = [
            {
                id: 'focus',
                name: 'Focus Tribe',
                color: '#2563eb',
                gradient: 'linear-gradient(135deg, #2563eb, #0891b2)',
                description: 'Concentration, deep work, and mindfulness habits',
                keywords: ['focus', 'concentration', 'meditation', 'mindfulness', 'deep work', 'attention'],
                habitCategories: ['mindfulness', 'productivity', 'learning'],
                icon: '🎯'
            },
            {
                id: 'discipline',
                name: 'Discipline Tribe',
                color: '#7c3aed',
                gradient: 'linear-gradient(135deg, #7c3aed, #c026d3)',
                description: 'Consistency, routine building, and self-control',
                keywords: ['discipline', 'consistency', 'routine', 'self-control', 'willpower', 'structure'],
                habitCategories: ['routine', 'self-improvement', 'productivity'],
                icon: '⚡'
            },
            {
                id: 'mindset',
                name: 'Mindset Tribe',
                color: '#ea580c',
                gradient: 'linear-gradient(135deg, #ea580c, #eab308)',
                description: 'Positive thinking, gratitude, and mental wellness',
                keywords: ['mindset', 'positive', 'gratitude', 'mental health', 'wellness', 'optimism'],
                habitCategories: ['mental-health', 'gratitude', 'self-care'],
                icon: '🧠'
            },
            {
                id: 'energy',
                name: 'Energy Tribe',
                color: '#16a34a',
                gradient: 'linear-gradient(135deg, #16a34a, #65a30d)',
                description: 'Exercise, nutrition, and vitality',
                keywords: ['energy', 'exercise', 'fitness', 'nutrition', 'health', 'vitality', 'workout'],
                habitCategories: ['fitness', 'health', 'nutrition'],
                icon: '💪'
            },
            {
                id: 'growth',
                name: 'Growth Tribe',
                color: '#4338ca',
                gradient: 'linear-gradient(135deg, #4338ca, #7c2d12)',
                description: 'Learning, skill development, and personal development',
                keywords: ['growth', 'learning', 'skills', 'development', 'education', 'improvement'],
                habitCategories: ['learning', 'skills', 'career'],
                icon: '📚'
            },
            {
                id: 'balance',
                name: 'Balance Tribe',
                color: '#ec4899',
                gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)',
                description: 'Work-life balance, stress management, and relationships',
                keywords: ['balance', 'work-life', 'stress', 'relationships', 'harmony', 'peace'],
                habitCategories: ['work-life-balance', 'relationships', 'stress-management'],
                icon: '⚖️'
            }
        ];
        
        this.init();
    }

    init() {
        // Initialize tribe data storage
        this.initializeTribeData();
        
        // Listen for user session changes
        document.addEventListener('userSessionChanged', (event) => {
            this.handleUserSessionChange(event.detail.user);
        });
    }

    // Initialize tribe data in storage
    initializeTribeData() {
        if (!window.neuroTribeStorageManager) {
            console.error('NeuroTribe storage manager not available');
            return;
        }

        const tribeData = window.neuroTribeStorageManager.loadTribeData();
        
        // Update available tribes if needed
        if (!tribeData.availableTribes || tribeData.availableTribes.length === 0) {
            tribeData.availableTribes = this.availableTribes;
            window.neuroTribeStorageManager.saveTribeData(tribeData);
        }
    }

    // Handle user session changes
    handleUserSessionChange(user) {
        if (user) {
            this.ensureUserHasTribeProfile(user);
        }
    }

    // Ensure user has a tribe profile
    ensureUserHasTribeProfile(user) {
        if (!window.neuroTribeStorageManager) return;

        let tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
        
        if (!tribeProfile) {
            // Create new tribe profile with default tribe
            const defaultTribe = this.availableTribes[0]; // Focus Tribe
            
            tribeProfile = {
                userId: user.id,
                currentTribe: {
                    tribeId: defaultTribe.id,
                    joinDate: new Date().toISOString(),
                    membershipLevel: 'member',
                    tribeXP: 25
                },
                communityStats: {
                    totalEncouragements: 0,
                    reflectionsShared: 0,
                    missionsCompleted: 0
                },
                tribeHistory: [{
                    tribeId: defaultTribe.id,
                    joinDate: new Date().toISOString(),
                    leaveDate: null
                }],
                lastSwitchDate: null
            };

            window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);
            console.log('Created new tribe profile for user:', user.id);
        }

        return tribeProfile;
    }

    // Get tribe by ID
    getTribeById(tribeId) {
        return this.availableTribes.find(tribe => tribe.id === tribeId);
    }

    // Get available tribes
    getAvailableTribes() {
        return this.availableTribes;
    }

    // Get current tribe profile
    getCurrentTribeProfile() {
        return window.neuroTribeStorageManager?.loadTribeProfile();
    }

    // Get tribe recommendations based on user habits
    getTribeRecommendations(userId) {
        // Simplified recommendation system
        return this.availableTribes.map(tribe => ({
            ...tribe,
            score: Math.random() * 100,
            matchReasons: ['Based on your habit patterns']
        })).sort((a, b) => b.score - a.score);
    }

    // Switch tribe
    switchTribe(newTribeId) {
        const tribeProfile = this.getCurrentTribeProfile();
        if (!tribeProfile) return false;

        const newTribe = this.getTribeById(newTribeId);
        if (!newTribe) return false;

        // Update tribe profile
        tribeProfile.currentTribe = {
            tribeId: newTribeId,
            joinDate: new Date().toISOString(),
            membershipLevel: 'member',
            tribeXP: 0
        };

        tribeProfile.lastSwitchDate = new Date().toISOString();
        
        // Add to history
        tribeProfile.tribeHistory.push({
            tribeId: newTribeId,
            joinDate: new Date().toISOString(),
            leaveDate: null
        });

        // Save updated profile
        window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);

        // Dispatch tribe change event
        document.dispatchEvent(new CustomEvent('tribeChanged', {
            detail: { tribeId: newTribeId, tribe: newTribe }
        }));

        return true;
    }

    // Simulate tribe activity for demo purposes
    simulateTribeActivity(tribeId) {
        // This would normally fetch real data from a server
        console.log(`Simulating activity for tribe: ${tribeId}`);
        
        // Generate some sample activity
        const activities = [
            'New member joined',
            'Mission completed by team',
            'Weekly challenge started',
            'Community milestone reached'
        ];

        return activities;
    }
}

// Initialize the tribe manager
document.addEventListener('DOMContentLoaded', function() {
    window.tribeManager = new TribeManager();
    console.log('Tribe manager initialized');
        }
    }

    // Ensure user has a tribe profile
    ensureUserHasTribeProfile(user) {
        if (!window.neuroTribeStorageManager) return;

        let tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
        
        // If no profile exists or profile is for different user, create new one
        if (!tribeProfile || tribeProfile.userId !== user.email) {
            tribeProfile = new UserTribeProfile({
                userId: user.email
            });
            
            // Auto-assign tribe based on user data
            this.autoAssignTribe(tribeProfile, user);
            
            window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);
        }
    }

    // Auto-assign tribe based on user goals and habits
    autoAssignTribe(tribeProfile, user) {
        try {
            // Get user's habits and profile data
            const userHabits = window.getUserHabits ? window.getUserHabits() : [];
            const userProfile = window.getUserProfile ? window.getUserProfile() : {};
            
            // Analyze user data to determine best tribe
            const tribeScores = this.calculateTribeScores(userHabits, userProfile);
            
            // Get the highest scoring tribe
            const bestTribe = this.getBestTribe(tribeScores);
            
            if (bestTribe) {
                tribeProfile.currentTribe.tribeId = bestTribe.id;
                tribeProfile.currentTribe.tribeName = bestTribe.name;
                tribeProfile.currentTribe.joinDate = new Date().toISOString();
                
                console.log(`Auto-assigned user to ${bestTribe.name}`);
            } else {
                // Default to Focus Tribe if no clear match
                const defaultTribe = this.availableTribes.find(t => t.id === 'focus');
                tribeProfile.currentTribe.tribeId = defaultTribe.id;
                tribeProfile.currentTribe.tribeName = defaultTribe.name;
                tribeProfile.currentTribe.joinDate = new Date().toISOString();
                
                console.log('Auto-assigned user to default Focus Tribe');
            }
        } catch (error) {
            console.error('Error in auto-assigning tribe:', error);
            
            // Fallback to Focus Tribe
            const defaultTribe = this.availableTribes.find(t => t.id === 'focus');
            tribeProfile.currentTribe.tribeId = defaultTribe.id;
            tribeProfile.currentTribe.tribeName = defaultTribe.name;
            tribeProfile.currentTribe.joinDate = new Date().toISOString();
        }
    }

    // Calculate tribe scores based on user data
    calculateTribeScores(userHabits, userProfile) {
        const tribeScores = {};
        
        // Initialize scores
        this.availableTribes.forEach(tribe => {
            tribeScores[tribe.id] = 0;
        });

        // Analyze habits
        userHabits.forEach(habit => {
            const habitText = `${habit.name} ${habit.description || ''}`.toLowerCase();
            
            this.availableTribes.forEach(tribe => {
                // Check for keyword matches
                tribe.keywords.forEach(keyword => {
                    if (habitText.includes(keyword)) {
                        tribeScores[tribe.id] += 2;
                    }
                });
                
                // Check for category matches
                if (habit.category && tribe.habitCategories.includes(habit.category)) {
                    tribeScores[tribe.id] += 3;
                }
            });
        });

        // Analyze user profile goals and preferences
        if (userProfile.goals) {
            const goalsText = userProfile.goals.toLowerCase();
            
            this.availableTribes.forEach(tribe => {
                tribe.keywords.forEach(keyword => {
                    if (goalsText.includes(keyword)) {
                        tribeScores[tribe.id] += 1;
                    }
                });
            });
        }

        // Analyze user's coaching mode preference
        if (userProfile.preferences?.coachingMode) {
            const coachingMode = userProfile.preferences.coachingMode;
            
            switch (coachingMode) {
                case 'growth':
                    tribeScores['growth'] += 2;
                    break;
                case 'discipline':
                    tribeScores['discipline'] += 2;
                    break;
                case 'balance':
                    tribeScores['balance'] += 2;
                    break;
            }
        }

        return tribeScores;
    }

    // Get the best tribe based on scores
    getBestTribe(tribeScores) {
        let bestTribeId = null;
        let highestScore = 0;
        
        Object.entries(tribeScores).forEach(([tribeId, score]) => {
            if (score > highestScore) {
                highestScore = score;
                bestTribeId = tribeId;
            }
        });
        
        return bestTribeId ? this.availableTribes.find(t => t.id === bestTribeId) : null;
    }

    // Get tribe recommendations for user
    getTribeRecommendations(userId) {
        try {
            const userHabits = window.getUserHabits ? window.getUserHabits() : [];
            const userProfile = window.getUserProfile ? window.getUserProfile() : {};
            
            const tribeScores = this.calculateTribeScores(userHabits, userProfile);
            
            // Sort tribes by score
            const recommendations = this.availableTribes
                .map(tribe => ({
                    ...tribe,
                    score: tribeScores[tribe.id] || 0,
                    matchReasons: this.getMatchReasons(tribe, userHabits, userProfile)
                }))
                .sort((a, b) => b.score - a.score);
            
            return recommendations;
        } catch (error) {
            console.error('Error getting tribe recommendations:', error);
            return this.availableTribes.map(tribe => ({ ...tribe, score: 0, matchReasons: [] }));
        }
    }

    // Get reasons why a tribe matches the user
    getMatchReasons(tribe, userHabits, userProfile) {
        const reasons = [];
        
        // Check habit matches
        const habitMatches = userHabits.filter(habit => {
            const habitText = `${habit.name} ${habit.description || ''}`.toLowerCase();
            return tribe.keywords.some(keyword => habitText.includes(keyword)) ||
                   (habit.category && tribe.habitCategories.includes(habit.category));
        });
        
        if (habitMatches.length > 0) {
            reasons.push(`${habitMatches.length} of your habits align with this tribe`);
        }
        
        // Check goal matches
        if (userProfile.goals) {
            const goalsText = userProfile.goals.toLowerCase();
            const goalMatches = tribe.keywords.filter(keyword => goalsText.includes(keyword));
            
            if (goalMatches.length > 0) {
                reasons.push(`Your goals mention: ${goalMatches.join(', ')}`);
            }
        }
        
        return reasons;
    }

    // Switch user to a different tribe
    switchTribe(newTribeId) {
        if (!window.neuroTribeStorageManager) {
            throw new Error('Storage manager not available');
        }

        const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
        
        if (!tribeProfile.canSwitchTribe()) {
            const daysRemaining = tribeProfile.getDaysUntilSwitchAllowed();
            throw new Error(`Cannot switch tribes yet. ${daysRemaining} days remaining in cooldown period.`);
        }

        const newTribe = this.availableTribes.find(t => t.id === newTribeId);
        if (!newTribe) {
            throw new Error('Invalid tribe ID');
        }

        // Switch tribe
        tribeProfile.switchTribe(newTribeId, newTribe.name);
        
        // Save updated profile
        window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);
        
        // Trigger tribe change event
        document.dispatchEvent(new CustomEvent('tribeChanged', {
            detail: {
                oldTribe: tribeProfile.tribeHistory[tribeProfile.tribeHistory.length - 1],
                newTribe: tribeProfile.currentTribe
            }
        }));
        
        return tribeProfile;
    }

    // Get current user's tribe profile
    getCurrentTribeProfile() {
        if (!window.neuroTribeStorageManager) return null;
        return window.neuroTribeStorageManager.loadTribeProfile();
    }

    // Get tribe by ID
    getTribeById(tribeId) {
        return this.availableTribes.find(t => t.id === tribeId);
    }

    // Get all available tribes
    getAvailableTribes() {
        return [...this.availableTribes];
    }

    // Update tribe member statistics
    updateTribeMemberStats(tribeId, stats) {
        if (!window.neuroTribeStorageManager) return false;

        const tribeData = window.neuroTribeStorageManager.loadTribeData();
        
        if (!tribeData.tribeStats) {
            tribeData.tribeStats = {};
        }
        
        tribeData.tribeStats[tribeId] = {
            ...tribeData.tribeStats[tribeId],
            ...stats,
            lastUpdated: new Date().toISOString()
        };
        
        return window.neuroTribeStorageManager.saveTribeData(tribeData);
    }

    // Get tribe statistics
    getTribeStats(tribeId) {
        if (!window.neuroTribeStorageManager) return null;

        const tribeData = window.neuroTribeStorageManager.loadTribeData();
        return tribeData.tribeStats?.[tribeId] || {
            memberCount: 0,
            averageXP: 0,
            activeMissions: 0,
            completedMissions: 0,
            totalEncouragements: 0
        };
    }

    // Generate tribe assignment explanation
    generateAssignmentExplanation(tribeProfile) {
        const currentTribe = this.getTribeById(tribeProfile.currentTribe.tribeId);
        if (!currentTribe) return '';

        const userHabits = window.getUserHabits ? window.getUserHabits() : [];
        const userProfile = window.getUserProfile ? window.getUserProfile() : {};
        
        const matchReasons = this.getMatchReasons(currentTribe, userHabits, userProfile);
        
        let explanation = `You've been assigned to the ${currentTribe.name} because `;
        
        if (matchReasons.length > 0) {
            explanation += matchReasons.join(' and ') + '. ';
        } else {
            explanation += 'it\'s a great starting point for building focused habits. ';
        }
        
        explanation += `This tribe focuses on ${currentTribe.description.toLowerCase()}.`;
        
        return explanation;
    }

    // Check if user should be recommended to switch tribes
    shouldRecommendTribeSwitch(userId) {
        const tribeProfile = this.getCurrentTribeProfile();
        if (!tribeProfile || !tribeProfile.canSwitchTribe()) return false;

        // Get current recommendations
        const recommendations = this.getTribeRecommendations(userId);
        const currentTribeScore = recommendations.find(r => r.id === tribeProfile.currentTribe.tribeId)?.score || 0;
        const bestTribeScore = recommendations[0]?.score || 0;
        
        // Recommend switch if there's a significantly better match (score difference > 3)
        return bestTribeScore > currentTribeScore + 3;
    }

    // Get tribe switch recommendation
    getTribeSwitchRecommendation(userId) {
        if (!this.shouldRecommendTribeSwitch(userId)) return null;

        const recommendations = this.getTribeRecommendations(userId);
        const bestTribe = recommendations[0];
        const tribeProfile = this.getCurrentTribeProfile();
        
        return {
            recommendedTribe: bestTribe,
            currentTribe: this.getTribeById(tribeProfile.currentTribe.tribeId),
            reason: `Based on your recent habits and goals, the ${bestTribe.name} might be a better fit for you.`,
            canSwitch: tribeProfile.canSwitchTribe(),
            daysUntilSwitch: tribeProfile.getDaysUntilSwitchAllowed()
        };
    }

    // Simulate tribe member activity (for demo purposes)
    simulateTribeActivity(tribeId) {
        const baseStats = {
            memberCount: Math.floor(Math.random() * 500) + 100,
            averageXP: Math.floor(Math.random() * 1000) + 200,
            activeMissions: Math.floor(Math.random() * 5) + 1,
            completedMissions: Math.floor(Math.random() * 20) + 5,
            totalEncouragements: Math.floor(Math.random() * 10000) + 1000
        };
        
        this.updateTribeMemberStats(tribeId, baseStats);
        return baseStats;
    }

    // Get tribe engagement level
    getTribeEngagementLevel(tribeId) {
        const stats = this.getTribeStats(tribeId);
        const memberCount = stats.memberCount || 0;
        const activeMissions = stats.activeMissions || 0;
        const averageXP = stats.averageXP || 0;
        
        // Calculate engagement score
        let engagementScore = 0;
        
        if (memberCount > 200) engagementScore += 2;
        else if (memberCount > 100) engagementScore += 1;
        
        if (activeMissions > 3) engagementScore += 2;
        else if (activeMissions > 1) engagementScore += 1;
        
        if (averageXP > 500) engagementScore += 2;
        else if (averageXP > 200) engagementScore += 1;
        
        if (engagementScore >= 5) return 'high';
        if (engagementScore >= 3) return 'medium';
        return 'low';
    }
}

// Create global instance
window.tribeManager = new TribeManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TribeManager;
}
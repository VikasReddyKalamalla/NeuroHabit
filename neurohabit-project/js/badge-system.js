/**
 * NeuroTribe Badge and Achievement System
 * Manages badges, achievements, and unlock conditions
 */

class BadgeSystem {
    constructor(xpSystem) {
        this.xpSystem = xpSystem;
        this.badgeData = this.loadBadgeData();
        this.badgeDefinitions = this.initializeBadgeDefinitions();
        this.achievementCallbacks = new Set();
        
        // Listen for XP changes to check for new achievements
        if (this.xpSystem) {
            this.xpSystem.onCelebration(this.checkForNewAchievements.bind(this));
        }
    }

    /**
     * Load badge data from localStorage
     */
    loadBadgeData() {
        const stored = localStorage.getItem('neurotribe_badge_data');
        if (stored) {
            return JSON.parse(stored);
        }
        
        return {
            earnedBadges: [],
            badgeProgress: {},
            achievements: [],
            lastChecked: Date.now()
        };
    }

    /**
     * Save badge data to localStorage
     */
    saveBadgeData() {
        this.badgeData.lastChecked = Date.now();
        localStorage.setItem('neurotribe_badge_data', JSON.stringify(this.badgeData));
    }

    /**
     * Initialize all badge definitions with unlock conditions
     */
    initializeBadgeDefinitions() {
        return {
            // Achievement Badges - Milestone completions, streak records
            achievement: {
                firstHabit: {
                    id: 'first_habit',
                    name: 'First Steps',
                    description: 'Complete your first habit',
                    icon: '🎯',
                    rarity: 'common',
                    condition: (userData) => userData.habitsCompleted >= 1
                },
                streakWarrior: {
                    id: 'streak_warrior',
                    name: 'Streak Warrior',
                    description: 'Maintain a 7-day streak',
                    icon: '🔥',
                    rarity: 'common',
                    condition: (userData) => userData.longestStreak >= 7
                },
                streakLegend: {
                    id: 'streak_legend',
                    name: 'Streak Legend',
                    description: 'Maintain a 30-day streak',
                    icon: '⚡',
                    rarity: 'rare',
                    condition: (userData) => userData.longestStreak >= 30
                },
                centurion: {
                    id: 'centurion',
                    name: 'Centurion',
                    description: 'Complete 100 habits',
                    icon: '💯',
                    rarity: 'epic',
                    condition: (userData) => userData.habitsCompleted >= 100
                },
                perfectWeek: {
                    id: 'perfect_week',
                    name: 'Perfect Week',
                    description: 'Complete all habits for 7 consecutive days',
                    icon: '⭐',
                    rarity: 'rare',
                    condition: (userData) => userData.perfectDays >= 7
                }
            },

            // Community Badges - Encouragement given/received, helpful contributions
            community: {
                encourager: {
                    id: 'encourager',
                    name: 'Encourager',
                    description: 'Give 10 encouragements to tribe members',
                    icon: '👏',
                    rarity: 'common',
                    condition: (userData) => userData.encouragementsGiven >= 10
                },
                motivator: {
                    id: 'motivator',
                    name: 'Motivator',
                    description: 'Give 50 encouragements to tribe members',
                    icon: '🌟',
                    rarity: 'rare',
                    condition: (userData) => userData.encouragementsGiven >= 50
                },
                inspiration: {
                    id: 'inspiration',
                    name: 'Inspiration',
                    description: 'Receive 25 encouragements from tribe members',
                    icon: '💫',
                    rarity: 'rare',
                    condition: (userData) => userData.encouragementsReceived >= 25
                },
                storyteller: {
                    id: 'storyteller',
                    name: 'Storyteller',
                    description: 'Share 20 reflections with your tribe',
                    icon: '📖',
                    rarity: 'uncommon',
                    condition: (userData) => userData.reflectionsShared >= 20
                },
                helpfulMember: {
                    id: 'helpful_member',
                    name: 'Helpful Member',
                    description: 'Help 5 inactive tribe members',
                    icon: '🤝',
                    rarity: 'rare',
                    condition: (userData) => userData.membersHelped >= 5
                }
            },

            // Mission Badges - Challenge completions, team leadership
            mission: {
                missionRookie: {
                    id: 'mission_rookie',
                    name: 'Mission Rookie',
                    description: 'Complete your first collaborative mission',
                    icon: '🚀',
                    rarity: 'common',
                    condition: (userData) => userData.missionsCompleted >= 1
                },
                missionVeteran: {
                    id: 'mission_veteran',
                    name: 'Mission Veteran',
                    description: 'Complete 10 collaborative missions',
                    icon: '🎖️',
                    rarity: 'uncommon',
                    condition: (userData) => userData.missionsCompleted >= 10
                },
                missionLegend: {
                    id: 'mission_legend',
                    name: 'Mission Legend',
                    description: 'Complete 25 collaborative missions',
                    icon: '🏆',
                    rarity: 'epic',
                    condition: (userData) => userData.missionsCompleted >= 25
                },
                teamLeader: {
                    id: 'team_leader',
                    name: 'Team Leader',
                    description: 'Lead a mission to completion',
                    icon: '👑',
                    rarity: 'rare',
                    condition: (userData) => userData.missionsLed >= 1
                },
                marathoner: {
                    id: 'marathoner',
                    name: 'Marathoner',
                    description: 'Complete a marathon mission (2+ weeks)',
                    icon: '🏃',
                    rarity: 'uncommon',
                    condition: (userData) => userData.marathonMissionsCompleted >= 1
                }
            },

            // Tribe Badges - Tribe loyalty, cross-tribe collaboration
            tribe: {
                tribeNewcomer: {
                    id: 'tribe_newcomer',
                    name: 'Tribe Newcomer',
                    description: 'Join your first tribe',
                    icon: '🌱',
                    rarity: 'common',
                    condition: (userData) => userData.tribesJoined >= 1
                },
                tribeLoyalist: {
                    id: 'tribe_loyalist',
                    name: 'Tribe Loyalist',
                    description: 'Stay in the same tribe for 30 days',
                    icon: '🛡️',
                    rarity: 'uncommon',
                    condition: (userData) => userData.longestTribeMembership >= 30
                },
                tribeAmbassador: {
                    id: 'tribe_ambassador',
                    name: 'Tribe Ambassador',
                    description: 'Participate in cross-tribe missions',
                    icon: '🌍',
                    rarity: 'rare',
                    condition: (userData) => userData.crossTribeMissions >= 3
                },
                tribeElite: {
                    id: 'tribe_elite',
                    name: 'Tribe Elite',
                    description: 'Reach top 10% in tribe leaderboard',
                    icon: '💎',
                    rarity: 'epic',
                    condition: (userData) => userData.tribeRankPercentile <= 10
                },
                tribeFounder: {
                    id: 'tribe_founder',
                    name: 'Tribe Founder',
                    description: 'Be among the first 100 members of a new tribe',
                    icon: '🏗️',
                    rarity: 'legendary',
                    condition: (userData) => userData.foundingMember === true
                }
            },

            // Special Badges - Unique achievements and milestones
            special: {
                earlyAdopter: {
                    id: 'early_adopter',
                    name: 'Early Adopter',
                    description: 'Join NeuroTribe in its first month',
                    icon: '🌟',
                    rarity: 'legendary',
                    condition: (userData) => userData.joinDate < Date.now() - (30 * 24 * 60 * 60 * 1000)
                },
                nightOwl: {
                    id: 'night_owl',
                    name: 'Night Owl',
                    description: 'Complete habits after 10 PM',
                    icon: '🦉',
                    rarity: 'uncommon',
                    condition: (userData) => userData.lateNightHabits >= 10
                },
                earlyBird: {
                    id: 'early_bird',
                    name: 'Early Bird',
                    description: 'Complete habits before 6 AM',
                    icon: '🐦',
                    rarity: 'uncommon',
                    condition: (userData) => userData.earlyMorningHabits >= 10
                },
                weekendWarrior: {
                    id: 'weekend_warrior',
                    name: 'Weekend Warrior',
                    description: 'Maintain consistency on weekends',
                    icon: '⚔️',
                    rarity: 'rare',
                    condition: (userData) => userData.weekendConsistency >= 80
                },
                comeback: {
                    id: 'comeback',
                    name: 'Comeback',
                    description: 'Return after 7+ days of inactivity',
                    icon: '🔄',
                    rarity: 'uncommon',
                    condition: (userData) => userData.comebacks >= 1
                }
            }
        };
    }

    /**
     * Get all available badges
     */
    getAllBadges() {
        const allBadges = [];
        
        Object.keys(this.badgeDefinitions).forEach(category => {
            Object.values(this.badgeDefinitions[category]).forEach(badge => {
                allBadges.push({
                    ...badge,
                    category,
                    earned: this.isBadgeEarned(badge.id),
                    earnedDate: this.getBadgeEarnedDate(badge.id)
                });
            });
        });
        
        return allBadges;
    }

    /**
     * Get badges by category
     */
    getBadgesByCategory(category) {
        if (!this.badgeDefinitions[category]) return [];
        
        return Object.values(this.badgeDefinitions[category]).map(badge => ({
            ...badge,
            category,
            earned: this.isBadgeEarned(badge.id),
            earnedDate: this.getBadgeEarnedDate(badge.id)
        }));
    }

    /**
     * Get earned badges
     */
    getEarnedBadges() {
        return this.badgeData.earnedBadges.map(earnedBadge => {
            const badge = this.findBadgeById(earnedBadge.badgeId);
            return {
                ...badge,
                earnedDate: earnedBadge.earnedDate,
                earned: true
            };
        }).filter(badge => badge.id); // Filter out any badges that no longer exist
    }

    /**
     * Check if a badge is earned
     */
    isBadgeEarned(badgeId) {
        return this.badgeData.earnedBadges.some(badge => badge.badgeId === badgeId);
    }

    /**
     * Get badge earned date
     */
    getBadgeEarnedDate(badgeId) {
        const earnedBadge = this.badgeData.earnedBadges.find(badge => badge.badgeId === badgeId);
        return earnedBadge ? earnedBadge.earnedDate : null;
    }

    /**
     * Find badge by ID
     */
    findBadgeById(badgeId) {
        for (const category of Object.keys(this.badgeDefinitions)) {
            for (const badge of Object.values(this.badgeDefinitions[category])) {
                if (badge.id === badgeId) {
                    return { ...badge, category };
                }
            }
        }
        return null;
    }

    /**
     * Award a badge to the user
     */
    awardBadge(badgeId, userData = {}) {
        if (this.isBadgeEarned(badgeId)) {
            return false; // Badge already earned
        }
        
        const badge = this.findBadgeById(badgeId);
        if (!badge) {
            console.warn(`Badge not found: ${badgeId}`);
            return false;
        }
        
        // Check if condition is met
        if (badge.condition && !badge.condition(userData)) {
            return false;
        }
        
        // Award the badge
        const earnedBadge = {
            badgeId,
            earnedDate: Date.now(),
            userData: { ...userData }
        };
        
        this.badgeData.earnedBadges.push(earnedBadge);
        this.saveBadgeData();
        
        // Trigger achievement notification
        this.triggerAchievementNotification(badge);
        
        return true;
    }

    /**
     * Check for new achievements based on user data
     */
    checkForNewAchievements(celebrationData = {}) {
        // Get current user data (this would typically come from various sources)
        const userData = this.gatherUserData();
        
        // Check all badges for new achievements
        const newBadges = [];
        
        Object.keys(this.badgeDefinitions).forEach(category => {
            Object.values(this.badgeDefinitions[category]).forEach(badge => {
                if (!this.isBadgeEarned(badge.id) && badge.condition(userData)) {
                    if (this.awardBadge(badge.id, userData)) {
                        newBadges.push(badge);
                    }
                }
            });
        });
        
        return newBadges;
    }

    /**
     * Gather user data for badge condition checking
     */
    gatherUserData() {
        // This would typically gather data from various sources
        // For now, we'll use mock data and localStorage
        
        const xpStats = this.xpSystem ? this.xpSystem.getXPStats() : {};
        const storedUserData = JSON.parse(localStorage.getItem('neurotribe_user_data') || '{}');
        
        return {
            // Habit data
            habitsCompleted: storedUserData.habitsCompleted || 0,
            longestStreak: storedUserData.longestStreak || 0,
            perfectDays: storedUserData.perfectDays || 0,
            
            // Community data
            encouragementsGiven: storedUserData.encouragementsGiven || 0,
            encouragementsReceived: storedUserData.encouragementsReceived || 0,
            reflectionsShared: storedUserData.reflectionsShared || 0,
            membersHelped: storedUserData.membersHelped || 0,
            
            // Mission data
            missionsCompleted: storedUserData.missionsCompleted || 0,
            missionsLed: storedUserData.missionsLed || 0,
            marathonMissionsCompleted: storedUserData.marathonMissionsCompleted || 0,
            crossTribeMissions: storedUserData.crossTribeMissions || 0,
            
            // Tribe data
            tribesJoined: storedUserData.tribesJoined || 0,
            longestTribeMembership: storedUserData.longestTribeMembership || 0,
            tribeRankPercentile: storedUserData.tribeRankPercentile || 100,
            foundingMember: storedUserData.foundingMember || false,
            
            // Special data
            joinDate: storedUserData.joinDate || Date.now(),
            lateNightHabits: storedUserData.lateNightHabits || 0,
            earlyMorningHabits: storedUserData.earlyMorningHabits || 0,
            weekendConsistency: storedUserData.weekendConsistency || 0,
            comebacks: storedUserData.comebacks || 0,
            
            // XP data
            totalXP: xpStats.totalXP || 0,
            currentLevel: xpStats.currentLevel || 1
        };
    }

    /**
     * Update user data for badge checking
     */
    updateUserData(updates) {
        const currentData = JSON.parse(localStorage.getItem('neurotribe_user_data') || '{}');
        const updatedData = { ...currentData, ...updates };
        localStorage.setItem('neurotribe_user_data', JSON.stringify(updatedData));
        
        // Check for new achievements
        this.checkForNewAchievements();
    }

    /**
     * Trigger achievement notification
     */
    triggerAchievementNotification(badge) {
        // Notify all registered callbacks
        this.achievementCallbacks.forEach(callback => {
            try {
                callback({
                    type: 'badgeEarned',
                    badge,
                    timestamp: Date.now()
                });
            } catch (error) {
                console.error('Error in achievement callback:', error);
            }
        });
    }

    /**
     * Register callback for achievement notifications
     */
    onAchievement(callback) {
        this.achievementCallbacks.add(callback);
        
        // Return unsubscribe function
        return () => {
            this.achievementCallbacks.delete(callback);
        };
    }

    /**
     * Get badge rarity color
     */
    getRarityColor(rarity) {
        const colors = {
            common: '#9ca3af',
            uncommon: '#10b981',
            rare: '#3b82f6',
            epic: '#8b5cf6',
            legendary: '#f59e0b'
        };
        return colors[rarity] || colors.common;
    }

    /**
     * Get badge progress for partially completed achievements
     */
    getBadgeProgress(badgeId) {
        const badge = this.findBadgeById(badgeId);
        if (!badge || this.isBadgeEarned(badgeId)) return null;
        
        const userData = this.gatherUserData();
        
        // Calculate progress based on badge type
        // This is a simplified version - in practice, you'd have more sophisticated progress tracking
        return this.calculateBadgeProgress(badge, userData);
    }

    /**
     * Calculate progress towards a badge
     */
    calculateBadgeProgress(badge, userData) {
        // This is a simplified progress calculation
        // In practice, you'd have more sophisticated logic for each badge type
        
        const progressMap = {
            // Achievement badges
            'streak_warrior': Math.min(userData.longestStreak / 7, 1),
            'streak_legend': Math.min(userData.longestStreak / 30, 1),
            'centurion': Math.min(userData.habitsCompleted / 100, 1),
            
            // Community badges
            'encourager': Math.min(userData.encouragementsGiven / 10, 1),
            'motivator': Math.min(userData.encouragementsGiven / 50, 1),
            'storyteller': Math.min(userData.reflectionsShared / 20, 1),
            
            // Mission badges
            'mission_veteran': Math.min(userData.missionsCompleted / 10, 1),
            'mission_legend': Math.min(userData.missionsCompleted / 25, 1)
        };
        
        return progressMap[badge.id] || 0;
    }

    /**
     * Get achievement statistics
     */
    getAchievementStats() {
        const allBadges = this.getAllBadges();
        const earnedBadges = this.getEarnedBadges();
        
        const statsByCategory = {};
        const statsByRarity = {};
        
        allBadges.forEach(badge => {
            // Category stats
            if (!statsByCategory[badge.category]) {
                statsByCategory[badge.category] = { total: 0, earned: 0 };
            }
            statsByCategory[badge.category].total++;
            if (badge.earned) {
                statsByCategory[badge.category].earned++;
            }
            
            // Rarity stats
            if (!statsByRarity[badge.rarity]) {
                statsByRarity[badge.rarity] = { total: 0, earned: 0 };
            }
            statsByRarity[badge.rarity].total++;
            if (badge.earned) {
                statsByRarity[badge.rarity].earned++;
            }
        });
        
        return {
            totalBadges: allBadges.length,
            earnedBadges: earnedBadges.length,
            completionPercentage: Math.round((earnedBadges.length / allBadges.length) * 100),
            statsByCategory,
            statsByRarity,
            recentAchievements: earnedBadges
                .sort((a, b) => b.earnedDate - a.earnedDate)
                .slice(0, 5)
        };
    }
}

// Export for use in other modules
window.BadgeSystem = BadgeSystem;
/**
 * Community Analytics Integration
 * Integrates NeuroTribe community data with the existing analytics system
 */

class CommunityAnalyticsIntegration {
    constructor() {
        this.tribeProfile = null;
        this.communityStats = {};
        this.missionStats = {};
        this.engagementMetrics = {};
        this.init();
    }

    init() {
        this.loadCommunityData();
        this.calculateCommunityMetrics();
        this.setupEventListeners();
    }

    /**
     * Load community data from storage
     */
    loadCommunityData() {
        if (window.neuroTribeStorageManager) {
            this.tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
            this.loadMissionData();
            this.loadFeedData();
        }
    }

    /**
     * Load mission participation data
     */
    loadMissionData() {
        if (!window.neuroTribeStorageManager) return;

        const missions = window.neuroTribeStorageManager.loadMissions();
        const missionHistory = window.neuroTribeStorageManager.loadMissionHistory();
        
        this.missionStats = {
            activeMissions: missions.filter(m => m.status === 'active').length,
            completedMissions: missionHistory.filter(m => m.status === 'completed').length,
            totalMissionsJoined: missions.filter(m => 
                m.participants?.some(p => p.userId === this.tribeProfile?.userId)
            ).length,
            missionCompletionRate: this.calculateMissionCompletionRate(missions, missionHistory),
            averageMissionProgress: this.calculateAverageMissionProgress(missions),
            missionTypes: this.analyzeMissionTypes(missions, missionHistory)
        };
    }

    /**
     * Load community feed engagement data
     */
    loadFeedData() {
        if (!window.neuroTribeStorageManager) return;

        const feedItems = window.neuroTribeStorageManager.loadFeedItems();
        const userFeedItems = feedItems.filter(item => 
            item.authorId === this.tribeProfile?.userId
        );

        this.engagementMetrics = {
            totalReflectionsShared: userFeedItems.filter(item => item.type === 'reflection').length,
            totalEncouragements: this.tribeProfile?.communityStats?.totalEncouragements || 0,
            encouragementsReceived: this.tribeProfile?.communityStats?.encouragementsReceived || 0,
            averageEncouragements: this.calculateAverageEncouragements(userFeedItems),
            engagementLevel: this.tribeProfile?.getEngagementLevel() || 'inactive',
            socialImpactScore: this.calculateSocialImpactScore()
        };
    }

    /**
     * Calculate mission completion rate
     */
    calculateMissionCompletionRate(missions, history) {
        const userMissions = [...missions, ...history].filter(m => 
            m.participants?.some(p => p.userId === this.tribeProfile?.userId)
        );
        
        if (userMissions.length === 0) return 0;
        
        const completedCount = userMissions.filter(m => {
            const participant = m.participants?.find(p => p.userId === this.tribeProfile?.userId);
            return participant?.completed || m.status === 'completed';
        }).length;
        
        return Math.round((completedCount / userMissions.length) * 100);
    }

    /**
     * Calculate average mission progress
     */
    calculateAverageMissionProgress(missions) {
        const userMissions = missions.filter(m => 
            m.participants?.some(p => p.userId === this.tribeProfile?.userId)
        );
        
        if (userMissions.length === 0) return 0;
        
        const totalProgress = userMissions.reduce((sum, mission) => {
            const participant = mission.participants?.find(p => p.userId === this.tribeProfile?.userId);
            return sum + (participant?.progress || 0);
        }, 0);
        
        return Math.round(totalProgress / userMissions.length);
    }

    /**
     * Analyze mission types participation
     */
    analyzeMissionTypes(missions, history) {
        const allMissions = [...missions, ...history].filter(m => 
            m.participants?.some(p => p.userId === this.tribeProfile?.userId)
        );
        
        const types = {};
        allMissions.forEach(mission => {
            const type = mission.type || 'unknown';
            types[type] = (types[type] || 0) + 1;
        });
        
        return types;
    }

    /**
     * Calculate average encouragements per reflection
     */
    calculateAverageEncouragements(userFeedItems) {
        const reflections = userFeedItems.filter(item => item.type === 'reflection');
        if (reflections.length === 0) return 0;
        
        const totalEncouragements = reflections.reduce((sum, item) => 
            sum + (item.metadata?.encouragements || 0), 0
        );
        
        return Math.round(totalEncouragements / reflections.length * 10) / 10;
    }

    /**
     * Calculate social impact score based on community contributions
     */
    calculateSocialImpactScore() {
        if (!this.tribeProfile) return 0;
        
        const stats = this.tribeProfile.communityStats;
        const encouragementsGiven = stats.totalEncouragements || 0;
        const encouragementsReceived = stats.encouragementsReceived || 0;
        const reflectionsShared = stats.reflectionsShared || 0;
        const missionsCompleted = stats.missionsCompleted || 0;
        
        // Weighted scoring system
        const score = (
            encouragementsGiven * 2 +      // Giving encouragement is valued highly
            encouragementsReceived * 1 +    // Receiving shows content quality
            reflectionsShared * 3 +         // Sharing content is valuable
            missionsCompleted * 5           // Mission completion shows commitment
        );
        
        return Math.min(100, Math.round(score / 10)); // Scale to 0-100
    }

    /**
     * Calculate overall community metrics
     */
    calculateCommunityMetrics() {
        if (!this.tribeProfile) return;

        this.communityStats = {
            // Tribe Information
            currentTribe: this.tribeProfile.currentTribe.tribeName || 'No Tribe',
            tribeXP: this.tribeProfile.currentTribe.tribeXP || 0,
            membershipLevel: this.tribeProfile.currentTribe.membershipLevel || 'newcomer',
            daysSinceJoined: this.calculateDaysSinceJoined(),
            
            // Community Engagement
            totalCommunityXP: this.tribeProfile.communityStats.totalCommunityXP || 0,
            communityStreak: this.tribeProfile.communityStats.streakDays || 0,
            longestCommunityStreak: this.tribeProfile.communityStats.longestStreak || 0,
            
            // Social Metrics
            socialImpactScore: this.engagementMetrics.socialImpactScore || 0,
            engagementLevel: this.engagementMetrics.engagementLevel || 'inactive',
            
            // Mission Metrics
            missionParticipationRate: this.calculateMissionParticipationRate(),
            missionSuccessRate: this.missionStats.missionCompletionRate || 0,
            
            // Tribe Badges
            tribeBadges: this.tribeProfile.currentTribe.tribeBadges?.length || 0,
            
            // Activity Metrics
            lastEngagement: this.tribeProfile.lastEngagement,
            isActive: !this.tribeProfile.isInactive()
        };
    }

    /**
     * Calculate days since joining current tribe
     */
    calculateDaysSinceJoined() {
        if (!this.tribeProfile?.currentTribe?.joinDate) return 0;
        
        const joinDate = new Date(this.tribeProfile.currentTribe.joinDate);
        const now = new Date();
        return Math.floor((now - joinDate) / (1000 * 60 * 60 * 24));
    }

    /**
     * Calculate mission participation rate
     */
    calculateMissionParticipationRate() {
        if (!window.neuroTribeStorageManager) return 0;
        
        const allMissions = window.neuroTribeStorageManager.loadMissions();
        const tribeMissions = allMissions.filter(m => 
            m.tribeId === this.tribeProfile?.currentTribe?.tribeId
        );
        
        if (tribeMissions.length === 0) return 0;
        
        const participatedMissions = tribeMissions.filter(m => 
            m.participants?.some(p => p.userId === this.tribeProfile?.userId)
        );
        
        return Math.round((participatedMissions.length / tribeMissions.length) * 100);
    }

    /**
     * Get community analytics data for dashboard integration
     */
    getCommunityAnalytics() {
        return {
            tribeInfo: {
                name: this.communityStats.currentTribe,
                xp: this.communityStats.tribeXP,
                level: this.communityStats.membershipLevel,
                daysSinceJoined: this.communityStats.daysSinceJoined,
                badges: this.communityStats.tribeBadges
            },
            engagement: {
                level: this.communityStats.engagementLevel,
                socialImpactScore: this.communityStats.socialImpactScore,
                totalEncouragements: this.engagementMetrics.totalEncouragements,
                encouragementsReceived: this.engagementMetrics.encouragementsReceived,
                reflectionsShared: this.engagementMetrics.totalReflectionsShared,
                averageEncouragements: this.engagementMetrics.averageEncouragements
            },
            missions: {
                active: this.missionStats.activeMissions,
                completed: this.missionStats.completedMissions,
                participationRate: this.communityStats.missionParticipationRate,
                completionRate: this.communityStats.missionSuccessRate,
                averageProgress: this.missionStats.averageMissionProgress,
                types: this.missionStats.missionTypes
            },
            streaks: {
                current: this.communityStats.communityStreak,
                longest: this.communityStats.longestCommunityStreak
            },
            activity: {
                isActive: this.communityStats.isActive,
                lastEngagement: this.communityStats.lastEngagement
            }
        };
    }

    /**
     * Get community-specific analytics cards data
     */
    getCommunityAnalyticsCards() {
        const analytics = this.getCommunityAnalytics();
        
        return [
            {
                id: 'tribe-membership',
                title: 'Tribe Membership',
                icon: '🌟',
                value: analytics.tribeInfo.name,
                subtitle: `${analytics.tribeInfo.level} • ${analytics.tribeInfo.xp} XP`,
                color: 'tribe',
                trend: analytics.tribeInfo.daysSinceJoined > 0 ? 
                    `${analytics.tribeInfo.daysSinceJoined} days` : 'New member'
            },
            {
                id: 'social-impact',
                title: 'Social Impact',
                icon: '💫',
                value: analytics.engagement.socialImpactScore,
                subtitle: 'Impact Score',
                color: 'social',
                trend: this.getSocialImpactTrend()
            },
            {
                id: 'mission-participation',
                title: 'Mission Success',
                icon: '🎯',
                value: `${analytics.missions.completionRate}%`,
                subtitle: `${analytics.missions.completed} completed`,
                color: 'mission',
                trend: analytics.missions.active > 0 ? 
                    `${analytics.missions.active} active` : 'No active missions'
            },
            {
                id: 'community-engagement',
                title: 'Community Engagement',
                icon: '🤝',
                value: analytics.engagement.totalEncouragements,
                subtitle: 'Encouragements Given',
                color: 'engagement',
                trend: `${analytics.engagement.reflectionsShared} reflections shared`
            }
        ];
    }

    /**
     * Get social impact trend description
     */
    getSocialImpactTrend() {
        const level = this.communityStats.engagementLevel;
        const trends = {
            'high': 'Very Active',
            'medium': 'Active',
            'low': 'Moderate',
            'inactive': 'Needs Attention'
        };
        return trends[level] || 'Unknown';
    }

    /**
     * Setup event listeners for real-time updates
     */
    setupEventListeners() {
        // Listen for community data changes
        document.addEventListener('tribeDataUpdated', () => {
            this.loadCommunityData();
            this.calculateCommunityMetrics();
            this.notifyAnalyticsUpdate();
        });

        document.addEventListener('missionCompleted', () => {
            this.loadMissionData();
            this.calculateCommunityMetrics();
            this.notifyAnalyticsUpdate();
        });

        document.addEventListener('encouragementGiven', () => {
            this.loadCommunityData();
            this.calculateCommunityMetrics();
            this.notifyAnalyticsUpdate();
        });

        document.addEventListener('reflectionShared', () => {
            this.loadFeedData();
            this.calculateCommunityMetrics();
            this.notifyAnalyticsUpdate();
        });
    }

    /**
     * Notify analytics system of community data updates
     */
    notifyAnalyticsUpdate() {
        document.dispatchEvent(new CustomEvent('communityAnalyticsUpdated', {
            detail: {
                communityStats: this.communityStats,
                missionStats: this.missionStats,
                engagementMetrics: this.engagementMetrics
            }
        }));
    }

    /**
     * Sync community achievements with personal habit progress
     */
    syncWithPersonalProgress() {
        if (!window.analyticsManager) return;

        const personalProfile = window.analyticsManager.profile;
        const communityAnalytics = this.getCommunityAnalytics();

        // Add community XP to total XP calculation
        const communityXP = communityAnalytics.tribeInfo.xp;
        if (communityXP > 0) {
            personalProfile.communityXP = communityXP;
            personalProfile.totalXP = (personalProfile.xp || 0) + communityXP;
        }

        // Update level calculation to include community contributions
        const combinedXP = personalProfile.totalXP || personalProfile.xp || 0;
        personalProfile.combinedLevel = this.calculateCombinedLevel(combinedXP);

        // Add community achievements to personal achievements
        this.addCommunityAchievements();

        // Save updated profile
        if (window.analyticsManager.saveProfile) {
            window.analyticsManager.saveProfile();
        }
    }

    /**
     * Calculate combined level including community contributions
     */
    calculateCombinedLevel(totalXP) {
        if (totalXP < 150) return 'Novice';
        if (totalXP < 400) return 'Beginner';
        if (totalXP < 800) return 'Intermediate';
        if (totalXP < 1500) return 'Advanced';
        if (totalXP < 3000) return 'Expert';
        if (totalXP < 5000) return 'Master';
        return 'Legend';
    }

    /**
     * Add community-specific achievements
     */
    addCommunityAchievements() {
        if (!window.analyticsManager?.achievements) return;

        const communityAchievements = [
            {
                id: 'tribe_member',
                name: 'Tribe Member',
                description: 'Join your first tribe',
                icon: '🌟',
                unlocked: !!this.tribeProfile?.currentTribe?.tribeId,
                xp: 25,
                category: 'community'
            },
            {
                id: 'encourager',
                name: 'Encourager',
                description: 'Give 10 encouragements to others',
                icon: '🤝',
                unlocked: (this.engagementMetrics.totalEncouragements || 0) >= 10,
                xp: 50,
                category: 'community'
            },
            {
                id: 'mission_participant',
                name: 'Mission Participant',
                description: 'Join your first collaborative mission',
                icon: '🎯',
                unlocked: (this.missionStats.totalMissionsJoined || 0) >= 1,
                xp: 30,
                category: 'community'
            },
            {
                id: 'mission_completer',
                name: 'Mission Completer',
                description: 'Complete 3 collaborative missions',
                icon: '🏆',
                unlocked: (this.missionStats.completedMissions || 0) >= 3,
                xp: 100,
                category: 'community'
            },
            {
                id: 'social_butterfly',
                name: 'Social Butterfly',
                description: 'Share 5 reflections with the community',
                icon: '🦋',
                unlocked: (this.engagementMetrics.totalReflectionsShared || 0) >= 5,
                xp: 75,
                category: 'community'
            },
            {
                id: 'tribe_veteran',
                name: 'Tribe Veteran',
                description: 'Reach veteran status in your tribe',
                icon: '⭐',
                unlocked: this.tribeProfile?.currentTribe?.membershipLevel === 'veteran' ||
                         this.tribeProfile?.currentTribe?.membershipLevel === 'leader',
                xp: 150,
                category: 'community'
            },
            {
                id: 'community_leader',
                name: 'Community Leader',
                description: 'Reach leader status in your tribe',
                icon: '👑',
                unlocked: this.tribeProfile?.currentTribe?.membershipLevel === 'leader',
                xp: 250,
                category: 'community'
            }
        ];

        // Add community achievements to the main achievements array
        communityAchievements.forEach(achievement => {
            const existingIndex = window.analyticsManager.achievements.findIndex(
                a => a.id === achievement.id
            );
            
            if (existingIndex >= 0) {
                // Update existing achievement
                window.analyticsManager.achievements[existingIndex] = achievement;
            } else {
                // Add new achievement
                window.analyticsManager.achievements.push(achievement);
            }
        });
    }

    /**
     * Get community leaderboard data for analytics
     */
    getCommunityLeaderboard() {
        // This would typically come from a backend service
        // For now, return mock data based on current user's tribe
        const currentTribe = this.tribeProfile?.currentTribe?.tribeName || 'Unknown';
        
        return {
            tribeName: currentTribe,
            userRank: this.calculateUserTribeRank(),
            totalMembers: this.estimateTribeMembers(),
            userXP: this.communityStats.tribeXP || 0,
            leaderboardData: this.generateMockTribeLeaderboard()
        };
    }

    /**
     * Calculate user's rank within their tribe (estimated)
     */
    calculateUserTribeRank() {
        const userXP = this.communityStats.tribeXP || 0;
        const membershipLevel = this.communityStats.membershipLevel;
        
        // Estimate rank based on XP and membership level
        if (membershipLevel === 'leader') return Math.floor(Math.random() * 3) + 1; // Top 3
        if (membershipLevel === 'veteran') return Math.floor(Math.random() * 10) + 4; // 4-13
        if (membershipLevel === 'member') return Math.floor(Math.random() * 20) + 14; // 14-33
        return Math.floor(Math.random() * 50) + 34; // 34+
    }

    /**
     * Estimate tribe member count
     */
    estimateTribeMembers() {
        const membershipLevel = this.communityStats.membershipLevel;
        const baseMembers = 50;
        const variation = Math.floor(Math.random() * 30);
        
        return baseMembers + variation;
    }

    /**
     * Generate mock tribe leaderboard for display
     */
    generateMockTribeLeaderboard() {
        const names = ['Alex', 'Sarah', 'Mike', 'Emma', 'David', 'Lisa', 'John', 'Maria', 'Chris', 'Anna'];
        const userXP = this.communityStats.tribeXP || 0;
        const userRank = this.calculateUserTribeRank();
        
        const leaderboard = [];
        
        // Generate top performers
        for (let i = 0; i < Math.min(10, names.length); i++) {
            const isCurrentUser = (i + 1) === userRank;
            const xp = isCurrentUser ? userXP : 
                      Math.floor(Math.random() * 1000) + (userXP > 0 ? userXP + 50 : 500);
            
            leaderboard.push({
                rank: i + 1,
                name: isCurrentUser ? 'You' : names[i],
                xp: xp,
                isCurrentUser: isCurrentUser,
                membershipLevel: this.estimateMembershipLevel(xp)
            });
        }
        
        // Sort by XP descending
        leaderboard.sort((a, b) => b.xp - a.xp);
        
        // Update ranks after sorting
        leaderboard.forEach((entry, index) => {
            entry.rank = index + 1;
        });
        
        return leaderboard;
    }

    /**
     * Estimate membership level based on XP
     */
    estimateMembershipLevel(xp) {
        if (xp >= 1000) return 'leader';
        if (xp >= 500) return 'veteran';
        if (xp >= 100) return 'member';
        return 'newcomer';
    }
}

// Create global instance
window.communityAnalyticsIntegration = new CommunityAnalyticsIntegration();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CommunityAnalyticsIntegration;
}
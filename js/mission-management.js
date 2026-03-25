// js/mission-management.js - Mission Management and Display System

class MissionManager {
    constructor() {
        this.activeMissions = [];
        this.availableMissions = [];
        this.userMissions = new Map(); // userId -> mission participation data
        this.missionTemplates = this.initializeMissionTemplates();
        this.init();
    }

    init() {
        this.loadMissions();
        this.setupEventListeners();
        
        // Auto-generate missions if none exist
        if (this.activeMissions.length === 0) {
            this.generateInitialMissions();
        }
        
        // Initialize integration with generator and lifecycle
        this.initializeIntegrations();
    }

    // Initialize mission templates for generation
    initializeMissionTemplates() {
        return [
            {
                id: 'focus_sprint',
                title: '7 Days of Deep Focus',
                description: 'Complete focused work sessions for 7 consecutive days',
                type: 'sprint',
                duration: { totalDays: 7 },
                requirements: {
                    habitTypes: ['focus', 'productivity', 'mindfulness'],
                    minimumParticipants: 3,
                    targetMetrics: { dailyFocusMinutes: 30 }
                },
                rewards: { xpReward: 75, badges: ['focus_warrior'] },
                category: 'focus',
                tags: ['concentration', 'productivity']
            },
            {
                id: 'discipline_marathon',
                title: 'Consistency Champions',
                description: 'Maintain daily habits for 21 days straight',
                type: 'marathon',
                duration: { totalDays: 21 },
                requirements: {
                    habitTypes: ['routine', 'discipline', 'consistency'],
                    minimumParticipants: 5,
                    targetMetrics: { streakDays: 21 }
                },
                rewards: { xpReward: 150, badges: ['consistency_master'] },
                category: 'discipline',
                tags: ['habits', 'routine', 'discipline']
            },
            {
                id: 'mindset_boost',
                title: 'Gratitude & Growth',
                description: 'Practice daily gratitude and positive mindset exercises',
                type: 'sprint',
                duration: { totalDays: 10 },
                requirements: {
                    habitTypes: ['gratitude', 'mindset', 'mental-health'],
                    minimumParticipants: 4,
                    targetMetrics: { gratitudeEntries: 10 }
                },
                rewards: { xpReward: 100, badges: ['gratitude_guru'] },
                category: 'mindset',
                tags: ['gratitude', 'positivity', 'wellness']
            },
            {
                id: 'energy_challenge',
                title: 'Morning Energy Boost',
                description: 'Start each day with energizing activities',
                type: 'sprint',
                duration: { totalDays: 14 },
                requirements: {
                    habitTypes: ['exercise', 'morning-routine', 'energy'],
                    minimumParticipants: 3,
                    targetMetrics: { morningWorkouts: 14 }
                },
                rewards: { xpReward: 120, badges: ['morning_warrior'] },
                category: 'energy',
                tags: ['exercise', 'morning', 'vitality']
            }
        ];
    }

    // Setup event listeners
    setupEventListeners() {
        document.addEventListener('tribeChanged', (event) => {
            this.handleTribeChange(event.detail);
        });

        document.addEventListener('userHabitCompleted', (event) => {
            this.handleHabitCompletion(event.detail);
        });
    }

    // Load missions from storage
    loadMissions() {
        if (!window.neuroTribeStorageManager) return;

        this.activeMissions = window.neuroTribeStorageManager.loadMissions()
            .filter(mission => mission.status === 'active');
        
        this.availableMissions = this.generateAvailableMissions();
    }

    // Save missions to storage
    saveMissions() {
        if (!window.neuroTribeStorageManager) return false;

        const allMissions = [...this.activeMissions, ...this.availableMissions];
        return window.neuroTribeStorageManager.saveMissions(allMissions);
    }

    // Initialize integrations with generator and lifecycle systems
    initializeIntegrations() {
        // Use mission generator if available
        if (window.missionGenerator) {
            console.log('Mission generator integration initialized');
        }
        
        // Use mission lifecycle manager if available
        if (window.missionLifecycleManager) {
            console.log('Mission lifecycle manager integration initialized');
        }
    }

    // Generate initial missions for new users
    generateInitialMissions() {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile) return;

        const tribeId = tribeProfile.currentTribe.tribeId;
        
        // Use mission generator if available, otherwise fallback to templates
        if (window.missionGenerator) {
            const generatedMissions = window.missionGenerator.generateMissionsForTribe(tribeId, 2);
            this.activeMissions.push(...generatedMissions);
        } else {
            // Fallback to template-based generation
            const relevantTemplates = this.missionTemplates.filter(template => 
                template.category === tribeId || template.category === 'general'
            );

            const missionsToCreate = relevantTemplates.slice(0, 2);
            
            missionsToCreate.forEach(template => {
                const mission = this.createMissionFromTemplate(template, tribeId);
                this.activeMissions.push(mission);
            });
        }

        this.saveMissions();
    }

    // Create mission from template
    createMissionFromTemplate(template, tribeId) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(startDate.getDate() + template.duration.totalDays);

        const tribeData = window.tribeManager?.getTribeById(tribeId);
        
        return new CollaborativeMission({
            title: template.title,
            description: template.description,
            type: template.type,
            tribeId: tribeId,
            tribeName: tribeData?.name || 'Unknown Tribe',
            duration: {
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                totalDays: template.duration.totalDays
            },
            requirements: { ...template.requirements },
            rewards: { ...template.rewards },
            status: 'active',
            metadata: {
                createdBy: 'ai_curator',
                createdAt: new Date().toISOString(),
                category: template.category,
                tags: [...template.tags],
                featured: false,
                seasonal: false
            }
        });
    }

    // Generate available missions based on user's tribe and preferences
    generateAvailableMissions() {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile) return [];

        const tribeId = tribeProfile.currentTribe.tribeId;
        const availableMissions = [];

        // Generate missions from templates that aren't already active
        const activeTemplateIds = this.activeMissions.map(m => 
            this.missionTemplates.find(t => t.title === m.title)?.id
        ).filter(Boolean);

        const unusedTemplates = this.missionTemplates.filter(template => 
            !activeTemplateIds.includes(template.id)
        );

        unusedTemplates.forEach(template => {
            const mission = this.createMissionFromTemplate(template, tribeId);
            mission.status = 'pending';
            availableMissions.push(mission);
        });

        return availableMissions;
    }

    // Join a mission
    joinMission(missionId, userId, userName) {
        const mission = this.findMissionById(missionId);
        if (!mission) {
            throw new Error('Mission not found');
        }

        if (mission.isParticipating(userId)) {
            throw new Error('Already participating in this mission');
        }

        const success = mission.addParticipant(userId, userName);
        if (success) {
            this.saveMissions();
            
            // Update user's tribe profile
            const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
            if (tribeProfile) {
                tribeProfile.addTribeXP(10); // Bonus XP for joining mission
                window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);
            }

            // Dispatch event
            document.dispatchEvent(new CustomEvent('missionJoined', {
                detail: { missionId, userId, mission }
            }));

            return true;
        }

        return false;
    }

    // Leave a mission
    leaveMission(missionId, userId) {
        const mission = this.findMissionById(missionId);
        if (!mission) {
            throw new Error('Mission not found');
        }

        const success = mission.removeParticipant(userId);
        if (success) {
            this.saveMissions();
            
            // Dispatch event
            document.dispatchEvent(new CustomEvent('missionLeft', {
                detail: { missionId, userId, mission }
            }));

            return true;
        }

        return false;
    }

    // Update mission progress for a user
    updateMissionProgress(missionId, userId, progress) {
        const mission = this.findMissionById(missionId);
        if (!mission) return false;

        const success = mission.updateParticipantProgress(userId, progress);
        if (success) {
            this.saveMissions();
            
            // Check if mission is completed
            if (mission.isCompleted() && mission.status === 'active') {
                this.completeMission(missionId);
            }

            // Dispatch event
            document.dispatchEvent(new CustomEvent('missionProgressUpdated', {
                detail: { missionId, userId, progress, mission }
            }));

            return true;
        }

        return false;
    }

    // Complete a mission
    completeMission(missionId) {
        const mission = this.findMissionById(missionId);
        if (!mission) return false;

        mission.status = 'completed';
        
        // Award rewards to participants
        const rewards = mission.awardCompletionRewards();
        rewards.forEach(reward => {
            this.awardMissionRewards(reward);
        });

        // Move to history
        window.neuroTribeStorageManager?.saveMissionToHistory(mission);
        
        // Remove from active missions
        this.activeMissions = this.activeMissions.filter(m => m.id !== missionId);
        
        this.saveMissions();

        // Dispatch event
        document.dispatchEvent(new CustomEvent('missionCompleted', {
            detail: { missionId, mission, rewards }
        }));

        return true;
    }

    // Award mission rewards to user
    awardMissionRewards(reward) {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile || tribeProfile.userId !== reward.userId) return;

        // Award XP
        tribeProfile.addTribeXP(reward.xpAwarded);
        
        // Award badges
        reward.badges.forEach(badgeId => {
            const badge = this.getBadgeById(badgeId);
            if (badge) {
                tribeProfile.addTribeBadge(badge);
            }
        });

        // Record mission completion
        tribeProfile.recordMissionCompleted();

        window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);

        // Create feed item for achievement
        this.createMissionCompletionFeedItem(reward);
    }

    // Create feed item for mission completion
    createMissionCompletionFeedItem(reward) {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile) return;

        const feedItem = new CommunityFeedItem({
            type: 'achievement',
            authorId: reward.userId,
            authorName: tribeProfile.userId, // In real app, this would be the user's display name
            tribeId: tribeProfile.currentTribe.tribeId,
            tribeName: tribeProfile.currentTribe.tribeName,
            content: {
                text: `🎉 Completed a collaborative mission and earned ${reward.xpAwarded} XP!`,
                hashtags: ['mission', 'achievement', 'teamwork']
            },
            metadata: {
                timestamp: new Date().toISOString(),
                visibility: 'public',
                aiCurationScore: 8,
                sentiment: 'positive',
                priority: 'high',
                featured: true
            },
            relatedData: {
                xpEarned: reward.xpAwarded
            }
        });

        // Add to community feed
        if (window.communityFeedManager) {
            window.communityFeedManager.addFeedItem(feedItem);
        }
    }

    // Get badge by ID (placeholder - would be expanded with real badge system)
    getBadgeById(badgeId) {
        const badges = {
            'focus_warrior': {
                id: 'focus_warrior',
                name: 'Focus Warrior',
                description: 'Completed a focus-based mission',
                icon: '🎯',
                category: 'mission'
            },
            'consistency_master': {
                id: 'consistency_master',
                name: 'Consistency Master',
                description: 'Maintained habits for 21+ days',
                icon: '⚡',
                category: 'mission'
            },
            'gratitude_guru': {
                id: 'gratitude_guru',
                name: 'Gratitude Guru',
                description: 'Practiced daily gratitude',
                icon: '🙏',
                category: 'mission'
            },
            'morning_warrior': {
                id: 'morning_warrior',
                name: 'Morning Warrior',
                description: 'Conquered morning routines',
                icon: '🌅',
                category: 'mission'
            }
        };

        return badges[badgeId] || null;
    }

    // Handle tribe changes
    handleTribeChange(tribeChangeData) {
        // Generate new missions for the new tribe
        this.generateInitialMissions();
        
        // Update existing missions if needed
        this.updateMissionsForTribeChange(tribeChangeData.newTribe.tribeId);
    }

    // Update missions when user changes tribes
    updateMissionsForTribeChange(newTribeId) {
        // Leave current tribe-specific missions
        const userId = window.neuroTribeStorageManager?.loadTribeProfile()?.userId;
        if (!userId) return;

        this.activeMissions.forEach(mission => {
            if (mission.tribeId !== newTribeId && mission.isParticipating(userId)) {
                this.leaveMission(mission.id, userId);
            }
        });
    }

    // Handle habit completion for mission progress
    handleHabitCompletion(habitData) {
        const userId = window.neuroTribeStorageManager?.loadTribeProfile()?.userId;
        if (!userId) return;

        // Update progress for relevant missions
        this.activeMissions.forEach(mission => {
            if (mission.isParticipating(userId)) {
                this.updateMissionProgressFromHabit(mission, userId, habitData);
            }
        });
    }

    // Update mission progress based on habit completion
    updateMissionProgressFromHabit(mission, userId, habitData) {
        const participant = mission.getParticipant(userId);
        if (!participant) return;

        // Check if habit is relevant to mission
        const isRelevant = mission.requirements.habitTypes.some(type => 
            habitData.category === type || 
            habitData.tags?.includes(type) ||
            habitData.name.toLowerCase().includes(type)
        );

        if (!isRelevant) return;

        // Calculate progress increment based on mission type
        let progressIncrement = 0;
        
        switch (mission.type) {
            case 'sprint':
                progressIncrement = 100 / mission.duration.totalDays;
                break;
            case 'marathon':
                progressIncrement = 100 / mission.duration.totalDays;
                break;
            default:
                progressIncrement = 5; // Default increment
        }

        const newProgress = Math.min(100, participant.progress + progressIncrement);
        this.updateMissionProgress(mission.id, userId, newProgress);
    }

    // Find mission by ID
    findMissionById(missionId) {
        return this.activeMissions.find(m => m.id === missionId) ||
               this.availableMissions.find(m => m.id === missionId);
    }

    // Get missions for current user's tribe
    getTribeMissions(tribeId) {
        return this.activeMissions.filter(mission => 
            mission.tribeId === tribeId || mission.tribeId === 'all'
        );
    }

    // Get user's active missions
    getUserMissions(userId) {
        return this.activeMissions.filter(mission => 
            mission.isParticipating(userId)
        );
    }

    // Get available missions for user to join
    getAvailableMissions(userId, tribeId) {
        return this.activeMissions.filter(mission => 
            (mission.tribeId === tribeId || mission.tribeId === 'all') &&
            !mission.isParticipating(userId) &&
            mission.participants.length < 20 // Max participants limit
        );
    }

    // Get mission statistics
    getMissionStats() {
        const stats = {
            totalActive: this.activeMissions.length,
            totalParticipants: 0,
            averageCompletion: 0,
            completedToday: 0
        };

        this.activeMissions.forEach(mission => {
            stats.totalParticipants += mission.participants.length;
            stats.averageCompletion += mission.progress.overallCompletion;
        });

        if (this.activeMissions.length > 0) {
            stats.averageCompletion = Math.round(stats.averageCompletion / this.activeMissions.length);
        }

        return stats;
    }

    // Generate mission leaderboard
    generateMissionLeaderboard(missionId) {
        const mission = this.findMissionById(missionId);
        if (!mission) return [];

        return mission.progress.leaderboard.map((entry, index) => ({
            rank: index + 1,
            userId: entry.userId,
            userName: entry.userName,
            progress: entry.progress,
            completed: entry.completed,
            completedAt: entry.completedAt
        }));
    }

    // Check for expired missions
    checkExpiredMissions() {
        // Use lifecycle manager if available
        if (window.missionLifecycleManager) {
            window.missionLifecycleManager.performLifecycleCheck();
            return [];
        }
        
        // Fallback to basic expiration check
        const expiredMissions = this.activeMissions.filter(mission => 
            mission.hasExpired() && mission.status === 'active'
        );

        expiredMissions.forEach(mission => {
            mission.status = 'failed';
            window.neuroTribeStorageManager?.saveMissionToHistory(mission);
        });

        // Remove expired missions from active list
        this.activeMissions = this.activeMissions.filter(mission => 
            !mission.hasExpired() || mission.status !== 'failed'
        );

        if (expiredMissions.length > 0) {
            this.saveMissions();
        }

        return expiredMissions;
    }

    // Auto-generate new missions based on tribe activity
    autoGenerateNewMissions() {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile) return;

        // Only generate if we have fewer than 3 active missions
        if (this.activeMissions.length >= 3) return;

        const tribeId = tribeProfile.currentTribe.tribeId;
        
        // Use mission generator if available
        if (window.missionGenerator) {
            const newMissions = window.missionGenerator.generateMissionsForTribe(
                tribeId, 
                3 - this.activeMissions.length
            );
            
            newMissions.forEach(mission => {
                this.activeMissions.push(mission);
            });
            
            if (newMissions.length > 0) {
                this.saveMissions();
            }
            
            return newMissions;
        }
        
        // Fallback to basic generation
        const newMissions = this.generateAvailableMissions()
            .filter(mission => mission.tribeId === tribeId)
            .slice(0, 3 - this.activeMissions.length);

        newMissions.forEach(mission => {
            mission.status = 'active';
            this.activeMissions.push(mission);
        });

        if (newMissions.length > 0) {
            this.saveMissions();
        }

        return newMissions;
    }
}

// Create global instance
window.missionManager = new MissionManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MissionManager;
}
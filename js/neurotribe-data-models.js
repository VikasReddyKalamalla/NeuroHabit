// js/neurotribe-data-models.js - NeuroTribe Data Models and Storage

// User Tribe Profile Data Model
class UserTribeProfile {
    constructor(data = {}) {
        this.userId = data.userId || null;
        this.currentTribe = {
            tribeId: data.currentTribe?.tribeId || null,
            tribeName: data.currentTribe?.tribeName || '',
            joinDate: data.currentTribe?.joinDate || new Date().toISOString(),
            membershipLevel: data.currentTribe?.membershipLevel || 'newcomer', // newcomer, member, veteran, leader
            tribeXP: data.currentTribe?.tribeXP || 0,
            tribeBadges: data.currentTribe?.tribeBadges || [],
            lastSwitchDate: data.currentTribe?.lastSwitchDate || null
        };
        this.communityStats = {
            totalEncouragements: data.communityStats?.totalEncouragements || 0,
            encouragementsReceived: data.communityStats?.encouragementsReceived || 0,
            reflectionsShared: data.communityStats?.reflectionsShared || 0,
            missionsCompleted: data.communityStats?.missionsCompleted || 0,
            helpfulVotes: data.communityStats?.helpfulVotes || 0,
            totalCommunityXP: data.communityStats?.totalCommunityXP || 0,
            streakDays: data.communityStats?.streakDays || 0,
            longestStreak: data.communityStats?.longestStreak || 0
        };
        this.preferences = {
            feedFrequency: data.preferences?.feedFrequency || 'normal', // low, normal, high
            notificationTypes: data.preferences?.notificationTypes || ['achievements', 'missions', 'encouragements'],
            privacyLevel: data.preferences?.privacyLevel || 'public', // private, friends, public
            autoJoinMissions: data.preferences?.autoJoinMissions || false,
            voiceNotesEnabled: data.preferences?.voiceNotesEnabled || true,
            mentorshipAvailable: data.preferences?.mentorshipAvailable || false
        };
        this.tribeHistory = data.tribeHistory || [];
        this.createdAt = data.createdAt || new Date().toISOString();
        this.lastActive = data.lastActive || new Date().toISOString();
        this.lastEngagement = data.lastEngagement || new Date().toISOString();
    }

    // Validate user tribe profile data
    validate() {
        const errors = [];

        if (!this.userId) errors.push('User ID is required');
        
        // Validate tribe membership levels
        const validLevels = ['newcomer', 'member', 'veteran', 'leader'];
        if (!validLevels.includes(this.currentTribe.membershipLevel)) {
            errors.push(`Invalid membership level: ${this.currentTribe.membershipLevel}`);
        }

        // Validate privacy levels
        const validPrivacyLevels = ['private', 'friends', 'public'];
        if (!validPrivacyLevels.includes(this.preferences.privacyLevel)) {
            errors.push(`Invalid privacy level: ${this.preferences.privacyLevel}`);
        }

        // Validate feed frequency
        const validFrequencies = ['low', 'normal', 'high'];
        if (!validFrequencies.includes(this.preferences.feedFrequency)) {
            errors.push(`Invalid feed frequency: ${this.preferences.feedFrequency}`);
        }

        // Validate XP values
        if (this.currentTribe.tribeXP < 0) errors.push('Tribe XP cannot be negative');
        if (this.communityStats.totalCommunityXP < 0) errors.push('Total community XP cannot be negative');

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Check if user can switch tribes (30-day cooldown)
    canSwitchTribe() {
        if (!this.currentTribe.lastSwitchDate) return true;
        
        const lastSwitch = new Date(this.currentTribe.lastSwitchDate);
        const now = new Date();
        const daysDiff = Math.floor((now - lastSwitch) / (1000 * 60 * 60 * 24));
        
        return daysDiff >= 30;
    }

    // Get days until next tribe switch allowed
    getDaysUntilSwitchAllowed() {
        if (this.canSwitchTribe()) return 0;
        
        const lastSwitch = new Date(this.currentTribe.lastSwitchDate);
        const now = new Date();
        const daysDiff = Math.floor((now - lastSwitch) / (1000 * 60 * 60 * 24));
        
        return Math.max(0, 30 - daysDiff);
    }

    // Switch to new tribe
    switchTribe(newTribeId, newTribeName) {
        if (!this.canSwitchTribe()) {
            throw new Error('Cannot switch tribes yet. Cooldown period active.');
        }

        // Add current tribe to history
        if (this.currentTribe.tribeId) {
            this.tribeHistory.push({
                tribeId: this.currentTribe.tribeId,
                tribeName: this.currentTribe.tribeName,
                joinDate: this.currentTribe.joinDate,
                leaveDate: new Date().toISOString(),
                finalXP: this.currentTribe.tribeXP,
                finalLevel: this.currentTribe.membershipLevel,
                badges: [...this.currentTribe.tribeBadges]
            });
        }

        // Set new tribe
        this.currentTribe = {
            tribeId: newTribeId,
            tribeName: newTribeName,
            joinDate: new Date().toISOString(),
            membershipLevel: 'newcomer',
            tribeXP: 0,
            tribeBadges: [],
            lastSwitchDate: new Date().toISOString()
        };
    }

    // Add XP and update membership level
    addTribeXP(amount) {
        this.currentTribe.tribeXP += amount;
        this.communityStats.totalCommunityXP += amount;
        this.updateMembershipLevel();
        this.updateLastEngagement();
    }

    // Update membership level based on XP and activity
    updateMembershipLevel() {
        const xp = this.currentTribe.tribeXP;
        const reflections = this.communityStats.reflectionsShared;
        const encouragements = this.communityStats.totalEncouragements;
        
        if (xp >= 1000 && reflections >= 20 && encouragements >= 50) {
            this.currentTribe.membershipLevel = 'leader';
        } else if (xp >= 500 && reflections >= 10 && encouragements >= 25) {
            this.currentTribe.membershipLevel = 'veteran';
        } else if (xp >= 100 && reflections >= 3 && encouragements >= 5) {
            this.currentTribe.membershipLevel = 'member';
        }
    }

    // Add badge to current tribe
    addTribeBadge(badge) {
        const exists = this.currentTribe.tribeBadges.find(b => b.id === badge.id);
        if (!exists) {
            this.currentTribe.tribeBadges.push({
                id: badge.id,
                name: badge.name,
                description: badge.description,
                icon: badge.icon,
                category: badge.category,
                earnedAt: new Date().toISOString()
            });
        }
    }

    // Record encouragement given
    recordEncouragementGiven() {
        this.communityStats.totalEncouragements++;
        this.updateLastEngagement();
    }

    // Record encouragement received
    recordEncouragementReceived() {
        this.communityStats.encouragementsReceived++;
        this.updateLastEngagement();
    }

    // Record reflection shared
    recordReflectionShared() {
        this.communityStats.reflectionsShared++;
        this.updateLastEngagement();
    }

    // Record mission completed
    recordMissionCompleted() {
        this.communityStats.missionsCompleted++;
        this.updateLastEngagement();
    }

    // Update last engagement timestamp
    updateLastEngagement() {
        this.lastEngagement = new Date().toISOString();
        this.lastActive = new Date().toISOString();
    }

    // Check if user is inactive (7+ days)
    isInactive() {
        const lastEngagement = new Date(this.lastEngagement);
        const now = new Date();
        const daysDiff = Math.floor((now - lastEngagement) / (1000 * 60 * 60 * 24));
        
        return daysDiff >= 7;
    }

    // Get engagement level based on recent activity
    getEngagementLevel() {
        const daysSinceLastEngagement = Math.floor(
            (new Date() - new Date(this.lastEngagement)) / (1000 * 60 * 60 * 24)
        );

        if (daysSinceLastEngagement <= 1) return 'high';
        if (daysSinceLastEngagement <= 3) return 'medium';
        if (daysSinceLastEngagement <= 7) return 'low';
        return 'inactive';
    }

    // Convert to plain object for storage
    toJSON() {
        return {
            userId: this.userId,
            currentTribe: { ...this.currentTribe },
            communityStats: { ...this.communityStats },
            preferences: { ...this.preferences },
            tribeHistory: [...this.tribeHistory],
            createdAt: this.createdAt,
            lastActive: this.lastActive,
            lastEngagement: this.lastEngagement
        };
    }

    // Create from plain object
    static fromJSON(data) {
        return new UserTribeProfile(data);
    }
}

// Community Feed Item Data Model
class CommunityFeedItem {
    constructor(data = {}) {
        this.id = data.id || this.generateId();
        this.type = data.type || 'reflection'; // achievement, reflection, mission_update, milestone, encouragement
        this.authorId = data.authorId || null;
        this.authorName = data.authorName || '';
        this.tribeId = data.tribeId || null;
        this.tribeName = data.tribeName || '';
        this.content = {
            text: data.content?.text || '',
            voiceNote: data.content?.voiceNote || null, // URL if applicable
            attachments: data.content?.attachments || [],
            hashtags: data.content?.hashtags || [],
            mentions: data.content?.mentions || []
        };
        this.metadata = {
            timestamp: data.metadata?.timestamp || new Date().toISOString(),
            encouragements: data.metadata?.encouragements || 0,
            encouragedBy: data.metadata?.encouragedBy || [],
            visibility: data.metadata?.visibility || 'public', // private, tribe, public
            aiCurationScore: data.metadata?.aiCurationScore || 0,
            sentiment: data.metadata?.sentiment || 'neutral', // positive, neutral, negative
            priority: data.metadata?.priority || 'normal', // low, normal, high
            featured: data.metadata?.featured || false
        };
        this.relatedData = {
            habitId: data.relatedData?.habitId || null,
            missionId: data.relatedData?.missionId || null,
            achievementId: data.relatedData?.achievementId || null,
            streakCount: data.relatedData?.streakCount || null,
            xpEarned: data.relatedData?.xpEarned || null
        };
        this.moderation = {
            status: data.moderation?.status || 'approved', // pending, approved, flagged, removed
            flagCount: data.moderation?.flagCount || 0,
            flagReasons: data.moderation?.flagReasons || [],
            moderatedAt: data.moderation?.moderatedAt || null,
            moderatedBy: data.moderation?.moderatedBy || null
        };
    }

    // Generate unique ID
    generateId() {
        return 'feed_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Validate feed item data
    validate() {
        const errors = [];

        if (!this.id) errors.push('Feed item ID is required');
        if (!this.authorId) errors.push('Author ID is required');
        if (!this.tribeId) errors.push('Tribe ID is required');

        // Validate type
        const validTypes = ['achievement', 'reflection', 'mission_update', 'milestone', 'encouragement'];
        if (!validTypes.includes(this.type)) {
            errors.push(`Invalid feed item type: ${this.type}`);
        }

        // Validate content
        if (!this.content.text && !this.content.voiceNote) {
            errors.push('Feed item must have text or voice note content');
        }

        // Validate text length (280 characters max)
        if (this.content.text && this.content.text.length > 280) {
            errors.push('Text content exceeds 280 character limit');
        }

        // Validate visibility
        const validVisibility = ['private', 'tribe', 'public'];
        if (!validVisibility.includes(this.metadata.visibility)) {
            errors.push(`Invalid visibility: ${this.metadata.visibility}`);
        }

        // Validate sentiment
        const validSentiments = ['positive', 'neutral', 'negative'];
        if (!validSentiments.includes(this.metadata.sentiment)) {
            errors.push(`Invalid sentiment: ${this.metadata.sentiment}`);
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Add encouragement from user
    addEncouragement(userId) {
        if (!this.metadata.encouragedBy.includes(userId)) {
            this.metadata.encouragedBy.push(userId);
            this.metadata.encouragements++;
            return true;
        }
        return false; // Already encouraged by this user
    }

    // Remove encouragement from user
    removeEncouragement(userId) {
        const index = this.metadata.encouragedBy.indexOf(userId);
        if (index > -1) {
            this.metadata.encouragedBy.splice(index, 1);
            this.metadata.encouragements = Math.max(0, this.metadata.encouragements - 1);
            return true;
        }
        return false; // User hadn't encouraged this item
    }

    // Check if user has encouraged this item
    isEncouragedBy(userId) {
        return this.metadata.encouragedBy.includes(userId);
    }

    // Flag content for moderation
    flagContent(userId, reason) {
        if (!this.moderation.flagReasons.includes(reason)) {
            this.moderation.flagReasons.push(reason);
            this.moderation.flagCount++;
            
            // Auto-hide if flagged by multiple users
            if (this.moderation.flagCount >= 3) {
                this.moderation.status = 'flagged';
            }
        }
    }

    // Check if content is visible to user
    isVisibleTo(userId, userTribeId) {
        if (this.moderation.status === 'removed') return false;
        if (this.moderation.status === 'flagged' && this.authorId !== userId) return false;
        
        switch (this.metadata.visibility) {
            case 'private':
                return this.authorId === userId;
            case 'tribe':
                return this.tribeId === userTribeId || this.authorId === userId;
            case 'public':
                return true;
            default:
                return false;
        }
    }

    // Get age of feed item in hours
    getAgeInHours() {
        const now = new Date();
        const timestamp = new Date(this.metadata.timestamp);
        return Math.floor((now - timestamp) / (1000 * 60 * 60));
    }

    // Check if feed item is recent (less than 24 hours)
    isRecent() {
        return this.getAgeInHours() < 24;
    }

    // Convert to plain object for storage
    toJSON() {
        return {
            id: this.id,
            type: this.type,
            authorId: this.authorId,
            authorName: this.authorName,
            tribeId: this.tribeId,
            tribeName: this.tribeName,
            content: { ...this.content },
            metadata: { ...this.metadata },
            relatedData: { ...this.relatedData },
            moderation: { ...this.moderation }
        };
    }

    // Create from plain object
    static fromJSON(data) {
        return new CommunityFeedItem(data);
    }
}

// Collaborative Mission Data Model
class CollaborativeMission {
    constructor(data = {}) {
        this.id = data.id || this.generateId();
        this.title = data.title || '';
        this.description = data.description || '';
        this.type = data.type || 'sprint'; // sprint, marathon, seasonal, battle
        this.tribeId = data.tribeId || null;
        this.tribeName = data.tribeName || '';
        this.duration = {
            startDate: data.duration?.startDate || new Date().toISOString(),
            endDate: data.duration?.endDate || null,
            totalDays: data.duration?.totalDays || 7
        };
        this.requirements = {
            habitTypes: data.requirements?.habitTypes || [],
            minimumParticipants: data.requirements?.minimumParticipants || 3,
            targetMetrics: data.requirements?.targetMetrics || {},
            difficultyLevel: data.requirements?.difficultyLevel || 'normal'
        };
        this.rewards = {
            xpReward: data.rewards?.xpReward || 50,
            badges: data.rewards?.badges || [],
            specialRecognition: data.rewards?.specialRecognition || '',
            bonusMultiplier: data.rewards?.bonusMultiplier || 1.0
        };
        this.participants = data.participants || [];
        this.progress = {
            overallCompletion: data.progress?.overallCompletion || 0,
            individualProgress: new Map(data.progress?.individualProgress || []),
            milestones: data.progress?.milestones || [],
            leaderboard: data.progress?.leaderboard || []
        };
        this.status = data.status || 'active'; // pending, active, completed, failed, cancelled
        this.metadata = {
            createdBy: data.metadata?.createdBy || 'ai_curator',
            createdAt: data.metadata?.createdAt || new Date().toISOString(),
            category: data.metadata?.category || 'general',
            tags: data.metadata?.tags || [],
            featured: data.metadata?.featured || false,
            seasonal: data.metadata?.seasonal || false
        };
        this.engagement = {
            totalParticipants: data.engagement?.totalParticipants || 0,
            activeParticipants: data.engagement?.activeParticipants || 0,
            completionRate: data.engagement?.completionRate || 0,
            averageProgress: data.engagement?.averageProgress || 0,
            encouragementsGiven: data.engagement?.encouragementsGiven || 0
        };
    }

    // Generate unique ID
    generateId() {
        return 'mission_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Validate mission data
    validate() {
        const errors = [];

        if (!this.id) errors.push('Mission ID is required');
        if (!this.title) errors.push('Mission title is required');
        if (!this.description) errors.push('Mission description is required');
        if (!this.tribeId) errors.push('Tribe ID is required');

        // Validate type
        const validTypes = ['sprint', 'marathon', 'seasonal', 'battle'];
        if (!validTypes.includes(this.type)) {
            errors.push(`Invalid mission type: ${this.type}`);
        }

        // Validate status
        const validStatuses = ['pending', 'active', 'completed', 'failed', 'cancelled'];
        if (!validStatuses.includes(this.status)) {
            errors.push(`Invalid mission status: ${this.status}`);
        }

        // Validate duration
        if (this.duration.totalDays <= 0) {
            errors.push('Mission duration must be positive');
        }

        // Validate requirements
        if (this.requirements.minimumParticipants < 1) {
            errors.push('Minimum participants must be at least 1');
        }

        // Validate rewards
        if (this.rewards.xpReward < 0) {
            errors.push('XP reward cannot be negative');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Add participant to mission
    addParticipant(userId, userName) {
        const existingParticipant = this.participants.find(p => p.userId === userId);
        if (!existingParticipant) {
            this.participants.push({
                userId: userId,
                userName: userName,
                joinedAt: new Date().toISOString(),
                progress: 0,
                completed: false,
                lastActivity: new Date().toISOString()
            });
            
            this.engagement.totalParticipants = this.participants.length;
            this.updateEngagementStats();
            return true;
        }
        return false; // Already participating
    }

    // Remove participant from mission
    removeParticipant(userId) {
        const index = this.participants.findIndex(p => p.userId === userId);
        if (index > -1) {
            this.participants.splice(index, 1);
            this.progress.individualProgress.delete(userId);
            this.engagement.totalParticipants = this.participants.length;
            this.updateEngagementStats();
            return true;
        }
        return false; // Not participating
    }

    // Update participant progress
    updateParticipantProgress(userId, progress) {
        const participant = this.participants.find(p => p.userId === userId);
        if (participant) {
            participant.progress = Math.min(100, Math.max(0, progress));
            participant.lastActivity = new Date().toISOString();
            
            if (participant.progress >= 100 && !participant.completed) {
                participant.completed = true;
                participant.completedAt = new Date().toISOString();
            }
            
            this.progress.individualProgress.set(userId, participant.progress);
            this.updateOverallProgress();
            this.updateEngagementStats();
            this.updateLeaderboard();
            
            return true;
        }
        return false; // Participant not found
    }

    // Update overall mission progress
    updateOverallProgress() {
        if (this.participants.length === 0) {
            this.progress.overallCompletion = 0;
            return;
        }

        const totalProgress = this.participants.reduce((sum, p) => sum + p.progress, 0);
        this.progress.overallCompletion = Math.round(totalProgress / this.participants.length);
    }

    // Update engagement statistics
    updateEngagementStats() {
        this.engagement.activeParticipants = this.participants.filter(p => {
            const lastActivity = new Date(p.lastActivity);
            const now = new Date();
            const daysDiff = Math.floor((now - lastActivity) / (1000 * 60 * 60 * 24));
            return daysDiff <= 2; // Active within last 2 days
        }).length;

        const completedCount = this.participants.filter(p => p.completed).length;
        this.engagement.completionRate = this.participants.length > 0 ? 
            Math.round((completedCount / this.participants.length) * 100) : 0;

        this.engagement.averageProgress = this.progress.overallCompletion;
    }

    // Update leaderboard
    updateLeaderboard() {
        this.progress.leaderboard = this.participants
            .map(p => ({
                userId: p.userId,
                userName: p.userName,
                progress: p.progress,
                completed: p.completed,
                completedAt: p.completedAt || null
            }))
            .sort((a, b) => {
                // Sort by completion status first, then by progress
                if (a.completed && !b.completed) return -1;
                if (!a.completed && b.completed) return 1;
                return b.progress - a.progress;
            });
    }

    // Check if mission is completed
    isCompleted() {
        const completedCount = this.participants.filter(p => p.completed).length;
        const requiredCompletions = Math.max(1, Math.ceil(this.participants.length * 0.7)); // 70% completion rate
        
        return completedCount >= requiredCompletions && completedCount >= this.requirements.minimumParticipants;
    }

    // Check if mission has expired
    hasExpired() {
        if (!this.duration.endDate) return false;
        
        const endDate = new Date(this.duration.endDate);
        const now = new Date();
        
        return now > endDate;
    }

    // Get days remaining
    getDaysRemaining() {
        if (!this.duration.endDate) return this.duration.totalDays;
        
        const endDate = new Date(this.duration.endDate);
        const now = new Date();
        const timeDiff = endDate - now;
        
        return Math.max(0, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)));
    }

    // Get mission progress percentage
    getProgressPercentage() {
        return this.progress.overallCompletion;
    }

    // Check if user is participating
    isParticipating(userId) {
        return this.participants.some(p => p.userId === userId);
    }

    // Get participant data
    getParticipant(userId) {
        return this.participants.find(p => p.userId === userId) || null;
    }

    // Award completion rewards to participants
    awardCompletionRewards() {
        const completedParticipants = this.participants.filter(p => p.completed);
        const rewards = [];

        completedParticipants.forEach(participant => {
            const baseXP = this.rewards.xpReward;
            const bonusXP = Math.round(baseXP * (this.rewards.bonusMultiplier - 1));
            
            rewards.push({
                userId: participant.userId,
                xpAwarded: baseXP + bonusXP,
                badges: [...this.rewards.badges],
                specialRecognition: this.rewards.specialRecognition
            });
        });

        return rewards;
    }

    // Convert to plain object for storage
    toJSON() {
        return {
            id: this.id,
            title: this.title,
            description: this.description,
            type: this.type,
            tribeId: this.tribeId,
            tribeName: this.tribeName,
            duration: { ...this.duration },
            requirements: { ...this.requirements },
            rewards: { ...this.rewards },
            participants: [...this.participants],
            progress: {
                overallCompletion: this.progress.overallCompletion,
                individualProgress: Array.from(this.progress.individualProgress.entries()),
                milestones: [...this.progress.milestones],
                leaderboard: [...this.progress.leaderboard]
            },
            status: this.status,
            metadata: { ...this.metadata },
            engagement: { ...this.engagement }
        };
    }

    // Create from plain object
    static fromJSON(data) {
        const mission = new CollaborativeMission(data);
        
        // Restore Map from array
        if (data.progress?.individualProgress) {
            mission.progress.individualProgress = new Map(data.progress.individualProgress);
        }
        
        return mission;
    }
}

// NeuroTribe Storage Manager
class NeuroTribeStorageManager {
    constructor() {
        this.storageKeys = {
            tribeProfile: 'neurohabit_tribe_profile',
            communityFeed: 'neurohabit_community_feed',
            missions: 'neurohabit_tribe_missions',
            tribeData: 'neurohabit_tribe_data',
            tribeSettings: 'neurohabit_tribe_settings',
            feedCache: 'neurohabit_feed_cache',
            missionHistory: 'neurohabit_mission_history'
        };
    }

    // Get user-specific storage key
    getUserKey(baseKey) {
        if (window.userSession && window.userSession.currentUser) {
            return `${baseKey}_${window.userSession.currentUser.email}`;
        }
        return baseKey;
    }

    // Save user tribe profile
    saveTribeProfile(profile) {
        try {
            const profileData = profile instanceof UserTribeProfile ? 
                profile.toJSON() : profile;
            
            const key = this.getUserKey(this.storageKeys.tribeProfile);
            localStorage.setItem(key, JSON.stringify(profileData));
            
            return true;
        } catch (error) {
            console.error('Error saving tribe profile:', error);
            return false;
        }
    }

    // Load user tribe profile
    loadTribeProfile() {
        try {
            const key = this.getUserKey(this.storageKeys.tribeProfile);
            const data = localStorage.getItem(key);
            
            if (!data) {
                // Create default profile
                const defaultProfile = new UserTribeProfile({
                    userId: window.userSession?.currentUser?.email || 'anonymous'
                });
                this.saveTribeProfile(defaultProfile);
                return defaultProfile;
            }
            
            return UserTribeProfile.fromJSON(JSON.parse(data));
        } catch (error) {
            console.error('Error loading tribe profile:', error);
            return new UserTribeProfile();
        }
    }

    // Save community feed items
    saveFeedItems(feedItems) {
        try {
            const feedData = feedItems.map(item => 
                item instanceof CommunityFeedItem ? item.toJSON() : item
            );
            
            const key = this.getUserKey(this.storageKeys.communityFeed);
            localStorage.setItem(key, JSON.stringify(feedData));
            
            return true;
        } catch (error) {
            console.error('Error saving feed items:', error);
            return false;
        }
    }

    // Load community feed items
    loadFeedItems() {
        try {
            const key = this.getUserKey(this.storageKeys.communityFeed);
            const data = localStorage.getItem(key);
            
            if (!data) return [];
            
            const feedData = JSON.parse(data);
            return feedData.map(data => CommunityFeedItem.fromJSON(data));
        } catch (error) {
            console.error('Error loading feed items:', error);
            return [];
        }
    }

    // Save missions
    saveMissions(missions) {
        try {
            const missionData = missions.map(mission => 
                mission instanceof CollaborativeMission ? mission.toJSON() : mission
            );
            
            const key = this.getUserKey(this.storageKeys.missions);
            localStorage.setItem(key, JSON.stringify(missionData));
            
            return true;
        } catch (error) {
            console.error('Error saving missions:', error);
            return false;
        }
    }

    // Load missions
    loadMissions() {
        try {
            const key = this.getUserKey(this.storageKeys.missions);
            const data = localStorage.getItem(key);
            
            if (!data) return [];
            
            const missionData = JSON.parse(data);
            return missionData.map(data => CollaborativeMission.fromJSON(data));
        } catch (error) {
            console.error('Error loading missions:', error);
            return [];
        }
    }

    // Save tribe data (general tribe information)
    saveTribeData(tribeData) {
        try {
            const key = this.getUserKey(this.storageKeys.tribeData);
            localStorage.setItem(key, JSON.stringify(tribeData));
            return true;
        } catch (error) {
            console.error('Error saving tribe data:', error);
            return false;
        }
    }

    // Load tribe data
    loadTribeData() {
        try {
            const key = this.getUserKey(this.storageKeys.tribeData);
            const data = localStorage.getItem(key);
            
            return data ? JSON.parse(data) : {
                availableTribes: [
                    { id: 'focus', name: 'Focus Tribe', color: '#2563eb', description: 'Concentration and mindfulness' },
                    { id: 'discipline', name: 'Discipline Tribe', color: '#7c3aed', description: 'Consistency and self-control' },
                    { id: 'mindset', name: 'Mindset Tribe', color: '#ea580c', description: 'Positive thinking and mental wellness' },
                    { id: 'energy', name: 'Energy Tribe', color: '#16a34a', description: 'Exercise and vitality' },
                    { id: 'growth', name: 'Growth Tribe', color: '#4338ca', description: 'Learning and development' },
                    { id: 'balance', name: 'Balance Tribe', color: '#ec4899', description: 'Work-life harmony' }
                ],
                tribeStats: {},
                globalLeaderboard: []
            };
        } catch (error) {
            console.error('Error loading tribe data:', error);
            return {};
        }
    }

    // Save tribe settings
    saveTribeSettings(settings) {
        try {
            const key = this.getUserKey(this.storageKeys.tribeSettings);
            localStorage.setItem(key, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error saving tribe settings:', error);
            return false;
        }
    }

    // Load tribe settings
    loadTribeSettings() {
        try {
            const key = this.getUserKey(this.storageKeys.tribeSettings);
            const data = localStorage.getItem(key);
            
            return data ? JSON.parse(data) : {
                autoJoinMissions: false,
                notificationsEnabled: true,
                feedRefreshRate: 60, // seconds
                privacyLevel: 'public',
                voiceNotesEnabled: true,
                mentorshipAvailable: false
            };
        } catch (error) {
            console.error('Error loading tribe settings:', error);
            return {};
        }
    }

    // Cache feed data for offline access
    cacheFeedData(feedData) {
        try {
            const cacheData = {
                timestamp: new Date().toISOString(),
                data: feedData,
                version: '1.0'
            };
            
            const key = this.getUserKey(this.storageKeys.feedCache);
            localStorage.setItem(key, JSON.stringify(cacheData));
            
            return true;
        } catch (error) {
            console.error('Error caching feed data:', error);
            return false;
        }
    }

    // Load cached feed data
    loadCachedFeedData() {
        try {
            const key = this.getUserKey(this.storageKeys.feedCache);
            const data = localStorage.getItem(key);
            
            if (!data) return null;
            
            const cacheData = JSON.parse(data);
            
            // Check if cache is still valid (less than 1 hour old)
            const cacheTime = new Date(cacheData.timestamp);
            const now = new Date();
            const hoursDiff = (now - cacheTime) / (1000 * 60 * 60);
            
            if (hoursDiff > 1) {
                // Cache expired
                localStorage.removeItem(key);
                return null;
            }
            
            return cacheData.data;
        } catch (error) {
            console.error('Error loading cached feed data:', error);
            return null;
        }
    }

    // Save mission to history
    saveMissionToHistory(mission) {
        try {
            const history = this.loadMissionHistory();
            const missionData = mission instanceof CollaborativeMission ? mission.toJSON() : mission;
            
            // Add archived timestamp
            if (!missionData.archivedAt) {
                missionData.archivedAt = new Date().toISOString();
            }
            
            history.push(missionData);
            
            // Keep only last 50 completed missions
            if (history.length > 50) {
                history.splice(0, history.length - 50);
            }
            
            const key = this.getUserKey(this.storageKeys.missionHistory);
            localStorage.setItem(key, JSON.stringify(history));
            
            return true;
        } catch (error) {
            console.error('Error saving mission to history:', error);
            return false;
        }
    }

    // Load mission history
    loadMissionHistory() {
        try {
            const key = this.getUserKey(this.storageKeys.missionHistory);
            const data = localStorage.getItem(key);
            
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading mission history:', error);
            return [];
        }
    }

    // Backup all tribe data
    backupTribeData() {
        try {
            const backup = {
                tribeProfile: this.loadTribeProfile().toJSON(),
                feedItems: this.loadFeedItems().map(item => item.toJSON()),
                missions: this.loadMissions().map(mission => mission.toJSON()),
                tribeData: this.loadTribeData(),
                settings: this.loadTribeSettings(),
                missionHistory: this.loadMissionHistory(),
                timestamp: new Date().toISOString(),
                version: '1.0'
            };
            
            return JSON.stringify(backup);
        } catch (error) {
            console.error('Error creating tribe data backup:', error);
            return null;
        }
    }

    // Restore tribe data from backup
    restoreTribeData(backupData) {
        try {
            const data = typeof backupData === 'string' ? 
                JSON.parse(backupData) : backupData;
            
            if (data.tribeProfile) {
                this.saveTribeProfile(UserTribeProfile.fromJSON(data.tribeProfile));
            }
            
            if (data.feedItems) {
                const feedItems = data.feedItems.map(item => CommunityFeedItem.fromJSON(item));
                this.saveFeedItems(feedItems);
            }
            
            if (data.missions) {
                const missions = data.missions.map(mission => CollaborativeMission.fromJSON(mission));
                this.saveMissions(missions);
            }
            
            if (data.tribeData) {
                this.saveTribeData(data.tribeData);
            }
            
            if (data.settings) {
                this.saveTribeSettings(data.settings);
            }
            
            if (data.missionHistory) {
                const key = this.getUserKey(this.storageKeys.missionHistory);
                localStorage.setItem(key, JSON.stringify(data.missionHistory));
            }
            
            return true;
        } catch (error) {
            console.error('Error restoring tribe data:', error);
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

    // Clear all tribe data
    clearAllTribeData() {
        try {
            Object.values(this.storageKeys).forEach(key => {
                const userKey = this.getUserKey(key);
                localStorage.removeItem(userKey);
            });
            return true;
        } catch (error) {
            console.error('Error clearing tribe data:', error);
            return false;
        }
    }

    // Data validation functions
    validateTribeProfile(profileData) {
        try {
            const profile = new UserTribeProfile(profileData);
            return profile.validate();
        } catch (error) {
            return {
                isValid: false,
                errors: [`Invalid profile data: ${error.message}`]
            };
        }
    }

    validateFeedItem(itemData) {
        try {
            const item = new CommunityFeedItem(itemData);
            return item.validate();
        } catch (error) {
            return {
                isValid: false,
                errors: [`Invalid feed item data: ${error.message}`]
            };
        }
    }

    validateMission(missionData) {
        try {
            const mission = new CollaborativeMission(missionData);
            return mission.validate();
        } catch (error) {
            return {
                isValid: false,
                errors: [`Invalid mission data: ${error.message}`]
            };
        }
    }
}

// Create global instances
window.UserTribeProfile = UserTribeProfile;
window.CommunityFeedItem = CommunityFeedItem;
window.CollaborativeMission = CollaborativeMission;
window.neuroTribeStorageManager = new NeuroTribeStorageManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        UserTribeProfile,
        CommunityFeedItem,
        CollaborativeMission,
        NeuroTribeStorageManager
    };
}
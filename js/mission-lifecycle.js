// js/mission-lifecycle.js - Mission Lifecycle Management System

class MissionLifecycleManager {
    constructor() {
        this.lifecycleStates = this.initializeLifecycleStates();
        this.completionDetectors = this.initializeCompletionDetectors();
        this.rewardDistributors = this.initializeRewardDistributors();
        this.leaderboardCalculators = this.initializeLeaderboardCalculators();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.scheduleLifecycleChecks();
    }

    // Initialize mission lifecycle states
    initializeLifecycleStates() {
        return {
            pending: {
                name: 'Pending',
                description: 'Mission created but not yet active',
                canJoin: false,
                canProgress: false,
                nextStates: ['active', 'cancelled']
            },
            active: {
                name: 'Active',
                description: 'Mission is running and accepting participants',
                canJoin: true,
                canProgress: true,
                nextStates: ['completed', 'failed', 'cancelled']
            },
            completed: {
                name: 'Completed',
                description: 'Mission successfully completed by participants',
                canJoin: false,
                canProgress: false,
                nextStates: ['archived']
            },
            failed: {
                name: 'Failed',
                description: 'Mission expired without sufficient completion',
                canJoin: false,
                canProgress: false,
                nextStates: ['archived']
            },
            cancelled: {
                name: 'Cancelled',
                description: 'Mission was cancelled before completion',
                canJoin: false,
                canProgress: false,
                nextStates: ['archived']
            },
            archived: {
                name: 'Archived',
                description: 'Mission moved to historical records',
                canJoin: false,
                canProgress: false,
                nextStates: []
            }
        };
    }

    // Initialize completion detection algorithms
    initializeCompletionDetectors() {
        return {
            percentage: (mission) => {
                const completedParticipants = mission.participants.filter(p => p.completed).length;
                const totalParticipants = mission.participants.length;
                const completionRate = totalParticipants > 0 ? (completedParticipants / totalParticipants) * 100 : 0;
                
                return {
                    isCompleted: completionRate >= 70 && completedParticipants >= mission.requirements.minimumParticipants,
                    completionRate: completionRate,
                    completedCount: completedParticipants,
                    reason: `${completionRate.toFixed(1)}% completion rate`
                };
            },
            
            threshold: (mission) => {
                const completedParticipants = mission.participants.filter(p => p.completed).length;
                const requiredCompletions = Math.max(mission.requirements.minimumParticipants, 
                    Math.ceil(mission.participants.length * 0.6)); // 60% of participants
                
                return {
                    isCompleted: completedParticipants >= requiredCompletions,
                    completionRate: (completedParticipants / mission.participants.length) * 100,
                    completedCount: completedParticipants,
                    reason: `${completedParticipants}/${requiredCompletions} required completions`
                };
            },
            
            consensus: (mission) => {
                const totalProgress = mission.participants.reduce((sum, p) => sum + p.progress, 0);
                const averageProgress = mission.participants.length > 0 ? totalProgress / mission.participants.length : 0;
                const highProgressCount = mission.participants.filter(p => p.progress >= 80).length;
                
                return {
                    isCompleted: averageProgress >= 75 && highProgressCount >= mission.requirements.minimumParticipants,
                    completionRate: averageProgress,
                    completedCount: highProgressCount,
                    reason: `${averageProgress.toFixed(1)}% average progress with ${highProgressCount} high performers`
                };
            }
        };
    }

    // Initialize reward distribution systems
    initializeRewardDistributors() {
        return {
            equal: (mission, participants) => {
                const baseXP = mission.rewards.xpReward;
                return participants.map(participant => ({
                    userId: participant.userId,
                    xpAwarded: baseXP,
                    badges: [...mission.rewards.badges],
                    specialRecognition: mission.rewards.specialRecognition,
                    reason: 'Equal participation reward'
                }));
            },
            
            performance: (mission, participants) => {
                const baseXP = mission.rewards.xpReward;
                return participants.map(participant => {
                    const progressMultiplier = participant.progress / 100;
                    const performanceBonus = participant.completed ? 1.2 : progressMultiplier;
                    const finalXP = Math.round(baseXP * performanceBonus);
                    
                    return {
                        userId: participant.userId,
                        xpAwarded: finalXP,
                        badges: participant.completed ? [...mission.rewards.badges] : [],
                        specialRecognition: participant.completed ? mission.rewards.specialRecognition : '',
                        reason: `Performance-based: ${participant.progress}% progress`
                    };
                });
            },
            
            tiered: (mission, participants) => {
                const baseXP = mission.rewards.xpReward;
                const sortedParticipants = [...participants].sort((a, b) => b.progress - a.progress);
                
                return sortedParticipants.map((participant, index) => {
                    let multiplier = 1.0;
                    let tier = 'Participant';
                    
                    if (index === 0 && participant.completed) {
                        multiplier = 1.5;
                        tier = 'Champion';
                    } else if (index < 3 && participant.completed) {
                        multiplier = 1.3;
                        tier = 'Top Performer';
                    } else if (participant.completed) {
                        multiplier = 1.1;
                        tier = 'Completer';
                    } else if (participant.progress >= 50) {
                        multiplier = 0.7;
                        tier = 'Participant';
                    } else {
                        multiplier = 0.3;
                        tier = 'Attempted';
                    }
                    
                    return {
                        userId: participant.userId,
                        xpAwarded: Math.round(baseXP * multiplier),
                        badges: participant.completed ? [...mission.rewards.badges] : [],
                        specialRecognition: tier === 'Champion' ? `${mission.title} Champion` : '',
                        tier: tier,
                        reason: `${tier} tier reward`
                    };
                });
            }
        };
    }

    // Initialize leaderboard calculation systems
    initializeLeaderboardCalculators() {
        return {
            progress: (mission) => {
                return mission.participants
                    .map(p => ({
                        userId: p.userId,
                        userName: p.userName,
                        score: p.progress,
                        completed: p.completed,
                        lastActivity: p.lastActivity,
                        rank: 0 // Will be calculated after sorting
                    }))
                    .sort((a, b) => {
                        // Sort by completion first, then by progress, then by last activity
                        if (a.completed && !b.completed) return -1;
                        if (!a.completed && b.completed) return 1;
                        if (a.score !== b.score) return b.score - a.score;
                        return new Date(b.lastActivity) - new Date(a.lastActivity);
                    })
                    .map((entry, index) => ({ ...entry, rank: index + 1 }));
            },
            
            velocity: (mission) => {
                const now = new Date();
                const missionStart = new Date(mission.duration.startDate);
                const daysSinceStart = Math.max(1, Math.floor((now - missionStart) / (1000 * 60 * 60 * 24)));
                
                return mission.participants
                    .map(p => ({
                        userId: p.userId,
                        userName: p.userName,
                        score: p.progress / daysSinceStart, // Progress per day
                        completed: p.completed,
                        lastActivity: p.lastActivity,
                        rank: 0
                    }))
                    .sort((a, b) => {
                        if (a.completed && !b.completed) return -1;
                        if (!a.completed && b.completed) return 1;
                        return b.score - a.score;
                    })
                    .map((entry, index) => ({ ...entry, rank: index + 1 }));
            },
            
            consistency: (mission) => {
                // This would require tracking daily progress - simplified for now
                return mission.participants
                    .map(p => {
                        const consistencyScore = p.completed ? 100 : 
                            Math.min(p.progress, 90); // Cap non-completed at 90
                        
                        return {
                            userId: p.userId,
                            userName: p.userName,
                            score: consistencyScore,
                            completed: p.completed,
                            lastActivity: p.lastActivity,
                            rank: 0
                        };
                    })
                    .sort((a, b) => b.score - a.score)
                    .map((entry, index) => ({ ...entry, rank: index + 1 }));
            }
        };
    }

    setupEventListeners() {
        // Listen for habit completions to update mission progress
        document.addEventListener('userHabitCompleted', (event) => {
            this.handleHabitCompletion(event.detail);
        });

        // Listen for user actions that might affect missions
        document.addEventListener('userActionCompleted', (event) => {
            this.handleUserAction(event.detail);
        });

        // Listen for mission state changes
        document.addEventListener('missionStateChanged', (event) => {
            this.handleMissionStateChange(event.detail);
        });
    }

    // Schedule regular lifecycle checks
    scheduleLifecycleChecks() {
        // Check mission states every 5 minutes
        setInterval(() => {
            this.performLifecycleCheck();
        }, 5 * 60 * 1000);

        // Perform immediate check
        setTimeout(() => {
            this.performLifecycleCheck();
        }, 1000);
    }

    // Perform comprehensive lifecycle check
    performLifecycleCheck() {
        if (!window.missionManager) return;

        const activeMissions = window.missionManager.activeMissions;
        
        activeMissions.forEach(mission => {
            this.checkMissionCompletion(mission);
            this.checkMissionExpiration(mission);
            this.updateMissionLeaderboard(mission);
            this.checkMissionHealth(mission);
        });
    }

    // Check if mission should be completed
    checkMissionCompletion(mission) {
        if (mission.status !== 'active') return;

        const detector = this.completionDetectors.percentage; // Default detector
        const result = detector(mission);

        if (result.isCompleted) {
            this.completeMission(mission, result);
        }
    }

    // Check if mission has expired
    checkMissionExpiration(mission) {
        if (mission.status !== 'active') return;

        if (mission.hasExpired()) {
            const completedCount = mission.participants.filter(p => p.completed).length;
            const minRequired = mission.requirements.minimumParticipants;

            if (completedCount >= minRequired) {
                // Sufficient completions - mark as completed
                this.completeMission(mission, {
                    isCompleted: true,
                    completionRate: (completedCount / mission.participants.length) * 100,
                    completedCount: completedCount,
                    reason: 'Time expired with sufficient completions'
                });
            } else {
                // Insufficient completions - mark as failed
                this.failMission(mission, {
                    reason: 'Time expired with insufficient completions',
                    completedCount: completedCount,
                    requiredCount: minRequired
                });
            }
        }
    }

    // Update mission leaderboard
    updateMissionLeaderboard(mission) {
        if (mission.status !== 'active') return;

        const calculator = this.leaderboardCalculators.progress; // Default calculator
        const leaderboard = calculator(mission);
        
        mission.progress.leaderboard = leaderboard;
        
        // Update overall completion percentage
        const totalProgress = mission.participants.reduce((sum, p) => sum + p.progress, 0);
        mission.progress.overallCompletion = mission.participants.length > 0 ? 
            Math.round(totalProgress / mission.participants.length) : 0;
    }

    // Check mission health and engagement
    checkMissionHealth(mission) {
        if (mission.status !== 'active') return;

        const now = new Date();
        const missionStart = new Date(mission.duration.startDate);
        const daysSinceStart = Math.floor((now - missionStart) / (1000 * 60 * 60 * 24));
        
        // Check for low engagement
        const activeParticipants = mission.participants.filter(p => {
            const lastActivity = new Date(p.lastActivity);
            const daysSinceActivity = Math.floor((now - lastActivity) / (1000 * 60 * 60 * 24));
            return daysSinceActivity <= 3; // Active within last 3 days
        }).length;

        const engagementRate = mission.participants.length > 0 ? 
            (activeParticipants / mission.participants.length) * 100 : 0;

        // Update engagement stats
        mission.engagement.activeParticipants = activeParticipants;
        mission.engagement.engagementRate = Math.round(engagementRate);

        // Generate re-engagement prompts if needed
        if (daysSinceStart >= 3 && engagementRate < 50) {
            this.generateReEngagementPrompts(mission);
        }
    }

    // Complete a mission
    completeMission(mission, completionResult) {
        mission.status = 'completed';
        mission.metadata.completedAt = new Date().toISOString();
        mission.metadata.completionReason = completionResult.reason;

        // Distribute rewards
        const completedParticipants = mission.participants.filter(p => p.completed);
        const rewardDistributor = this.rewardDistributors.performance; // Default distributor
        const rewards = rewardDistributor(mission, completedParticipants);

        // Apply rewards to users
        rewards.forEach(reward => {
            this.applyRewardToUser(reward);
        });

        // Create completion feed items
        this.createMissionCompletionFeedItems(mission, rewards);

        // Move to history
        if (window.neuroTribeStorageManager) {
            window.neuroTribeStorageManager.saveMissionToHistory(mission);
        }

        // Remove from active missions
        if (window.missionManager) {
            window.missionManager.activeMissions = window.missionManager.activeMissions
                .filter(m => m.id !== mission.id);
            window.missionManager.saveMissions();
        }

        // Dispatch completion event
        document.dispatchEvent(new CustomEvent('missionCompleted', {
            detail: { 
                missionId: mission.id, 
                mission: mission, 
                rewards: rewards,
                completionResult: completionResult
            }
        }));

        console.log(`Mission completed: ${mission.title} - ${completionResult.reason}`);
    }

    // Fail a mission
    failMission(mission, failureResult) {
        mission.status = 'failed';
        mission.metadata.failedAt = new Date().toISOString();
        mission.metadata.failureReason = failureResult.reason;

        // Provide consolation rewards for participants who made effort
        const participantsWithProgress = mission.participants.filter(p => p.progress >= 25);
        if (participantsWithProgress.length > 0) {
            const consolationRewards = participantsWithProgress.map(participant => ({
                userId: participant.userId,
                xpAwarded: Math.round(mission.rewards.xpReward * 0.3), // 30% consolation XP
                badges: [],
                specialRecognition: '',
                reason: 'Consolation reward for effort'
            }));

            consolationRewards.forEach(reward => {
                this.applyRewardToUser(reward);
            });
        }

        // Move to history
        if (window.neuroTribeStorageManager) {
            window.neuroTribeStorageManager.saveMissionToHistory(mission);
        }

        // Remove from active missions
        if (window.missionManager) {
            window.missionManager.activeMissions = window.missionManager.activeMissions
                .filter(m => m.id !== mission.id);
            window.missionManager.saveMissions();
        }

        // Dispatch failure event
        document.dispatchEvent(new CustomEvent('missionFailed', {
            detail: { 
                missionId: mission.id, 
                mission: mission, 
                failureResult: failureResult
            }
        }));

        console.log(`Mission failed: ${mission.title} - ${failureResult.reason}`);
    }

    // Apply reward to user
    applyRewardToUser(reward) {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile || tribeProfile.userId !== reward.userId) return;

        // Award XP
        tribeProfile.addTribeXP(reward.xpAwarded);

        // Award badges
        reward.badges.forEach(badgeId => {
            const badge = window.missionManager?.getBadgeById(badgeId);
            if (badge) {
                tribeProfile.addTribeBadge(badge);
            }
        });

        // Record mission completion
        tribeProfile.recordMissionCompleted();

        // Save updated profile
        window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);

        console.log(`Awarded ${reward.xpAwarded} XP to user ${reward.userId} - ${reward.reason}`);
    }

    // Create feed items for mission completion
    createMissionCompletionFeedItems(mission, rewards) {
        if (!window.communityFeedManager) return;

        // Create general completion announcement
        const completionFeedItem = new CommunityFeedItem({
            type: 'mission_update',
            authorId: 'system',
            authorName: 'NeuroTribe',
            tribeId: mission.tribeId,
            tribeName: mission.tribeName,
            content: {
                text: `🎉 Mission "${mission.title}" completed! ${rewards.length} tribe members earned rewards!`,
                hashtags: ['mission-complete', 'teamwork', 'achievement']
            },
            metadata: {
                timestamp: new Date().toISOString(),
                visibility: 'public',
                aiCurationScore: 9,
                sentiment: 'positive',
                priority: 'high',
                featured: true
            },
            relatedData: {
                missionId: mission.id,
                xpEarned: rewards.reduce((sum, r) => sum + r.xpAwarded, 0)
            }
        });

        window.communityFeedManager.addFeedItem(completionFeedItem);

        // Create individual achievement items for top performers
        const topPerformers = rewards
            .filter(r => r.tier === 'Champion' || r.tier === 'Top Performer')
            .slice(0, 3); // Top 3 only

        topPerformers.forEach(reward => {
            const achievementFeedItem = new CommunityFeedItem({
                type: 'achievement',
                authorId: reward.userId,
                authorName: reward.userId, // Would be display name in real app
                tribeId: mission.tribeId,
                tribeName: mission.tribeName,
                content: {
                    text: `🏆 Achieved ${reward.tier} status in "${mission.title}"! Earned ${reward.xpAwarded} XP!`,
                    hashtags: ['achievement', 'mission', reward.tier.toLowerCase()]
                },
                metadata: {
                    timestamp: new Date().toISOString(),
                    visibility: 'public',
                    aiCurationScore: 8,
                    sentiment: 'positive',
                    priority: 'high'
                },
                relatedData: {
                    missionId: mission.id,
                    xpEarned: reward.xpAwarded
                }
            });

            window.communityFeedManager.addFeedItem(achievementFeedItem);
        });
    }

    // Generate re-engagement prompts for low-engagement missions
    generateReEngagementPrompts(mission) {
        const prompts = [
            `Don't give up on "${mission.title}"! Your tribe is counting on you! 💪`,
            `${mission.getDaysRemaining()} days left in "${mission.title}" - you've got this! 🚀`,
            `Your progress in "${mission.title}" matters to the whole tribe! Keep going! ⭐`,
            `Small steps count! Even 5 minutes toward "${mission.title}" makes a difference! 🌱`
        ];

        const selectedPrompt = prompts[Math.floor(Math.random() * prompts.length)];

        // Create motivational feed item
        if (window.communityFeedManager) {
            const motivationFeedItem = new CommunityFeedItem({
                type: 'mission_update',
                authorId: 'ai_curator',
                authorName: 'AI Curator',
                tribeId: mission.tribeId,
                tribeName: mission.tribeName,
                content: {
                    text: selectedPrompt,
                    hashtags: ['motivation', 'mission', 'tribe-support']
                },
                metadata: {
                    timestamp: new Date().toISOString(),
                    visibility: 'tribe',
                    aiCurationScore: 7,
                    sentiment: 'positive',
                    priority: 'normal'
                },
                relatedData: {
                    missionId: mission.id
                }
            });

            window.communityFeedManager.addFeedItem(motivationFeedItem);
        }
    }

    // Handle habit completion for mission progress
    handleHabitCompletion(habitData) {
        if (!window.missionManager) return;

        const userId = window.neuroTribeStorageManager?.loadTribeProfile()?.userId;
        if (!userId) return;

        const userMissions = window.missionManager.getUserMissions(userId);
        
        userMissions.forEach(mission => {
            this.updateMissionProgressFromHabit(mission, userId, habitData);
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

        // Calculate progress increment
        const progressIncrement = this.calculateProgressIncrement(mission, habitData);
        const newProgress = Math.min(100, participant.progress + progressIncrement);

        // Update progress
        window.missionManager.updateMissionProgress(mission.id, userId, newProgress);

        console.log(`Updated mission progress: ${mission.title} - User ${userId} now at ${newProgress}%`);
    }

    // Calculate progress increment based on habit and mission
    calculateProgressIncrement(mission, habitData) {
        const baseDailyIncrement = 100 / mission.duration.totalDays;
        
        // Adjust based on habit importance and mission type
        let multiplier = 1.0;
        
        if (mission.type === 'sprint') {
            multiplier = 1.2; // Faster progress for sprints
        } else if (mission.type === 'marathon') {
            multiplier = 0.8; // Slower progress for marathons
        }

        // Bonus for high-value habits
        if (habitData.importance === 'high' || habitData.priority === 'high') {
            multiplier *= 1.3;
        }

        return Math.round(baseDailyIncrement * multiplier);
    }

    // Handle user actions that might affect missions
    handleUserAction(actionData) {
        const { userId, actionType, actionData: data } = actionData;
        
        switch (actionType) {
            case 'reflection_shared':
                this.handleReflectionShared(userId, data);
                break;
            case 'encouragement_given':
                this.handleEncouragementGiven(userId, data);
                break;
            case 'goal_achieved':
                this.handleGoalAchieved(userId, data);
                break;
        }
    }

    // Handle reflection sharing for mission progress
    handleReflectionShared(userId, reflectionData) {
        if (!window.missionManager) return;

        const userMissions = window.missionManager.getUserMissions(userId);
        
        userMissions.forEach(mission => {
            // Small progress boost for sharing reflections
            const participant = mission.getParticipant(userId);
            if (participant && participant.progress < 100) {
                const progressBoost = 2; // 2% boost for sharing reflection
                const newProgress = Math.min(100, participant.progress + progressBoost);
                window.missionManager.updateMissionProgress(mission.id, userId, newProgress);
            }
        });
    }

    // Handle encouragement giving for mission progress
    handleEncouragementGiven(userId, encouragementData) {
        if (!window.missionManager) return;

        const userMissions = window.missionManager.getUserMissions(userId);
        
        userMissions.forEach(mission => {
            // Small progress boost for encouraging others
            const participant = mission.getParticipant(userId);
            if (participant && participant.progress < 100) {
                const progressBoost = 1; // 1% boost for giving encouragement
                const newProgress = Math.min(100, participant.progress + progressBoost);
                window.missionManager.updateMissionProgress(mission.id, userId, newProgress);
            }
        });
    }

    // Handle goal achievement for mission progress
    handleGoalAchieved(userId, goalData) {
        if (!window.missionManager) return;

        const userMissions = window.missionManager.getUserMissions(userId);
        
        userMissions.forEach(mission => {
            // Significant progress boost for achieving goals
            const participant = mission.getParticipant(userId);
            if (participant && participant.progress < 100) {
                const progressBoost = 10; // 10% boost for achieving goals
                const newProgress = Math.min(100, participant.progress + progressBoost);
                window.missionManager.updateMissionProgress(mission.id, userId, newProgress);
            }
        });
    }

    // Handle mission state changes
    handleMissionStateChange(stateChangeData) {
        const { missionId, oldState, newState, reason } = stateChangeData;
        
        console.log(`Mission ${missionId} state changed: ${oldState} -> ${newState} (${reason})`);
        
        // Perform any necessary cleanup or setup based on state change
        switch (newState) {
            case 'active':
                this.handleMissionActivation(missionId);
                break;
            case 'completed':
                this.handleMissionCompletion(missionId);
                break;
            case 'failed':
                this.handleMissionFailure(missionId);
                break;
        }
    }

    // Handle mission activation
    handleMissionActivation(missionId) {
        const mission = window.missionManager?.findMissionById(missionId);
        if (!mission) return;

        // Create activation announcement
        if (window.communityFeedManager) {
            const activationFeedItem = new CommunityFeedItem({
                type: 'mission_update',
                authorId: 'system',
                authorName: 'NeuroTribe',
                tribeId: mission.tribeId,
                tribeName: mission.tribeName,
                content: {
                    text: `🚀 New mission launched: "${mission.title}"! Join now and grow together!`,
                    hashtags: ['new-mission', 'join-now', 'tribe-challenge']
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
                    missionId: mission.id
                }
            });

            window.communityFeedManager.addFeedItem(activationFeedItem);
        }
    }

    // Get mission lifecycle statistics
    getMissionLifecycleStats() {
        if (!window.missionManager) return {};

        const allMissions = [
            ...window.missionManager.activeMissions,
            ...(window.neuroTribeStorageManager?.loadMissionHistory() || [])
        ];

        const stats = {
            total: allMissions.length,
            active: allMissions.filter(m => m.status === 'active').length,
            completed: allMissions.filter(m => m.status === 'completed').length,
            failed: allMissions.filter(m => m.status === 'failed').length,
            averageCompletion: 0,
            totalParticipants: 0,
            totalRewardsDistributed: 0
        };

        if (allMissions.length > 0) {
            const completionRates = allMissions
                .filter(m => m.status === 'completed' || m.status === 'failed')
                .map(m => m.engagement?.completionRate || 0);
            
            stats.averageCompletion = completionRates.length > 0 ? 
                Math.round(completionRates.reduce((sum, rate) => sum + rate, 0) / completionRates.length) : 0;
            
            stats.totalParticipants = allMissions.reduce((sum, m) => sum + m.participants.length, 0);
            
            stats.totalRewardsDistributed = allMissions
                .filter(m => m.status === 'completed')
                .reduce((sum, m) => sum + (m.rewards?.xpReward || 0) * m.participants.filter(p => p.completed).length, 0);
        }

        return stats;
    }
}

// Create global instance
window.missionLifecycleManager = new MissionLifecycleManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MissionLifecycleManager;
}
// js/mission-generator.js - Mission Generation and Lifecycle System

class MissionGenerator {
    constructor() {
        this.seasonalThemes = this.initializeSeasonalThemes();
        this.missionTemplates = this.initializeMissionTemplates();
        this.difficultyLevels = this.initializeDifficultyLevels();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.schedulePeriodicGeneration();
    }

    // Initialize seasonal themes for mission generation
    initializeSeasonalThemes() {
        const now = new Date();
        const month = now.getMonth(); // 0-11
        
        return {
            spring: {
                months: [2, 3, 4], // March, April, May
                themes: ['renewal', 'growth', 'energy', 'fresh-start'],
                keywords: ['spring', 'renewal', 'growth', 'energy', 'fresh', 'bloom'],
                colors: ['#22c55e', '#16a34a', '#65a30d']
            },
            summer: {
                months: [5, 6, 7], // June, July, August
                themes: ['vitality', 'adventure', 'outdoor', 'social'],
                keywords: ['summer', 'vitality', 'adventure', 'outdoor', 'active', 'social'],
                colors: ['#f59e0b', '#f97316', '#ea580c']
            },
            autumn: {
                months: [8, 9, 10], // September, October, November
                themes: ['preparation', 'focus', 'discipline', 'harvest'],
                keywords: ['autumn', 'focus', 'preparation', 'discipline', 'harvest', 'routine'],
                colors: ['#dc2626', '#b91c1c', '#92400e']
            },
            winter: {
                months: [11, 0, 1], // December, January, February
                themes: ['reflection', 'mindfulness', 'planning', 'cozy'],
                keywords: ['winter', 'reflection', 'mindfulness', 'planning', 'cozy', 'indoor'],
                colors: ['#2563eb', '#1d4ed8', '#1e40af']
            }
        };
    }

    // Initialize comprehensive mission templates
    initializeMissionTemplates() {
        return {
            focus: [
                {
                    id: 'deep_work_sprint',
                    title: 'Deep Work Challenge',
                    description: 'Complete focused work sessions without distractions',
                    baseReward: 75,
                    habitTypes: ['focus', 'productivity', 'deep-work'],
                    metrics: { focusMinutes: 30, sessionsPerDay: 2 },
                    variations: ['morning', 'evening', 'weekend']
                },
                {
                    id: 'mindfulness_marathon',
                    title: 'Mindful Moments',
                    description: 'Practice daily mindfulness and meditation',
                    baseReward: 100,
                    habitTypes: ['mindfulness', 'meditation', 'awareness'],
                    metrics: { meditationMinutes: 15, dailyPractice: 1 },
                    variations: ['breathing', 'walking', 'body-scan']
                },
                {
                    id: 'digital_detox',
                    title: 'Digital Detox Days',
                    description: 'Reduce screen time and increase focused activities',
                    baseReward: 90,
                    habitTypes: ['digital-wellness', 'focus', 'mindfulness'],
                    metrics: { screenTimeReduction: 60, focusActivities: 3 },
                    variations: ['weekend', 'evening', 'morning']
                }
            ],
            discipline: [
                {
                    id: 'consistency_challenge',
                    title: 'Consistency Champions',
                    description: 'Maintain daily habits without breaking the chain',
                    baseReward: 150,
                    habitTypes: ['routine', 'consistency', 'discipline'],
                    metrics: { streakDays: 21, habitsPerDay: 3 },
                    variations: ['morning-routine', 'evening-routine', 'all-day']
                },
                {
                    id: 'early_riser',
                    title: 'Early Bird Challenge',
                    description: 'Wake up early and start the day productively',
                    baseReward: 120,
                    habitTypes: ['morning-routine', 'discipline', 'productivity'],
                    metrics: { wakeUpTime: '6:00', morningActivities: 3 },
                    variations: ['5am', '6am', '7am']
                },
                {
                    id: 'habit_stacking',
                    title: 'Habit Stack Master',
                    description: 'Build powerful habit chains and routines',
                    baseReward: 110,
                    habitTypes: ['routine', 'habit-stacking', 'productivity'],
                    metrics: { habitChains: 2, chainLength: 4 },
                    variations: ['morning', 'evening', 'work']
                }
            ],
            mindset: [
                {
                    id: 'gratitude_practice',
                    title: 'Gratitude & Growth',
                    description: 'Practice daily gratitude and positive thinking',
                    baseReward: 100,
                    habitTypes: ['gratitude', 'mindset', 'positivity'],
                    metrics: { gratitudeEntries: 3, positiveAffirmations: 1 },
                    variations: ['morning', 'evening', 'journal']
                },
                {
                    id: 'growth_mindset',
                    title: 'Growth Mindset Challenge',
                    description: 'Embrace challenges and learn from setbacks',
                    baseReward: 130,
                    habitTypes: ['growth-mindset', 'learning', 'resilience'],
                    metrics: { learningActivities: 1, reflectionEntries: 1 },
                    variations: ['daily-learning', 'skill-building', 'reflection']
                },
                {
                    id: 'positive_self_talk',
                    title: 'Inner Voice Transformation',
                    description: 'Replace negative self-talk with empowering thoughts',
                    baseReward: 95,
                    habitTypes: ['self-talk', 'mindset', 'mental-health'],
                    metrics: { affirmations: 5, mindfulMoments: 3 },
                    variations: ['morning-affirmations', 'challenge-reframing', 'success-celebration']
                }
            ],
            energy: [
                {
                    id: 'morning_energy',
                    title: 'Morning Energy Boost',
                    description: 'Start each day with energizing activities',
                    baseReward: 120,
                    habitTypes: ['exercise', 'morning-routine', 'energy'],
                    metrics: { morningWorkouts: 1, energyActivities: 2 },
                    variations: ['cardio', 'strength', 'yoga']
                },
                {
                    id: 'active_lifestyle',
                    title: 'Active Living Challenge',
                    description: 'Incorporate movement throughout the day',
                    baseReward: 140,
                    habitTypes: ['exercise', 'movement', 'health'],
                    metrics: { dailySteps: 8000, activeMinutes: 45 },
                    variations: ['walking', 'stairs', 'stretching']
                },
                {
                    id: 'nutrition_boost',
                    title: 'Fuel Your Body',
                    description: 'Optimize nutrition for sustained energy',
                    baseReward: 110,
                    habitTypes: ['nutrition', 'health', 'energy'],
                    metrics: { healthyMeals: 2, waterIntake: 8 },
                    variations: ['meal-prep', 'hydration', 'whole-foods']
                }
            ],
            growth: [
                {
                    id: 'skill_building',
                    title: 'Skill Builder Challenge',
                    description: 'Dedicate time daily to learning new skills',
                    baseReward: 125,
                    habitTypes: ['learning', 'skills', 'development'],
                    metrics: { learningMinutes: 30, practiceActivities: 1 },
                    variations: ['technical', 'creative', 'personal']
                },
                {
                    id: 'reading_challenge',
                    title: 'Knowledge Seeker',
                    description: 'Read consistently to expand your mind',
                    baseReward: 90,
                    habitTypes: ['reading', 'learning', 'knowledge'],
                    metrics: { readingMinutes: 25, booksPerMonth: 1 },
                    variations: ['fiction', 'non-fiction', 'articles']
                },
                {
                    id: 'creative_practice',
                    title: 'Creative Expression',
                    description: 'Engage in daily creative activities',
                    baseReward: 105,
                    habitTypes: ['creativity', 'expression', 'arts'],
                    metrics: { creativeMinutes: 20, projects: 1 },
                    variations: ['writing', 'drawing', 'music']
                }
            ],
            balance: [
                {
                    id: 'work_life_balance',
                    title: 'Balance Master',
                    description: 'Create healthy boundaries between work and life',
                    baseReward: 115,
                    habitTypes: ['work-life-balance', 'boundaries', 'wellness'],
                    metrics: { workBoundaries: 1, relaxationTime: 60 },
                    variations: ['time-blocking', 'digital-boundaries', 'rest-periods']
                },
                {
                    id: 'stress_management',
                    title: 'Stress-Free Living',
                    description: 'Develop healthy stress management techniques',
                    baseReward: 100,
                    habitTypes: ['stress-management', 'relaxation', 'mental-health'],
                    metrics: { stressReliefActivities: 2, relaxationMinutes: 30 },
                    variations: ['breathing', 'nature', 'hobbies']
                },
                {
                    id: 'social_connection',
                    title: 'Connection Challenge',
                    description: 'Nurture relationships and social connections',
                    baseReward: 85,
                    habitTypes: ['relationships', 'social', 'connection'],
                    metrics: { socialInteractions: 1, qualityTime: 30 },
                    variations: ['family', 'friends', 'community']
                }
            ]
        };
    }

    // Initialize difficulty levels
    initializeDifficultyLevels() {
        return {
            beginner: {
                multiplier: 0.8,
                durationRange: [3, 7],
                participantRange: [2, 5],
                description: 'Perfect for getting started'
            },
            intermediate: {
                multiplier: 1.0,
                durationRange: [7, 14],
                participantRange: [3, 8],
                description: 'For those ready to level up'
            },
            advanced: {
                multiplier: 1.3,
                durationRange: [14, 30],
                participantRange: [5, 12],
                description: 'Challenge yourself to the max'
            },
            expert: {
                multiplier: 1.6,
                durationRange: [21, 45],
                participantRange: [8, 15],
                description: 'Elite level commitment'
            }
        };
    }

    setupEventListeners() {
        // Listen for tribe changes to generate relevant missions
        document.addEventListener('tribeChanged', (event) => {
            this.generateMissionsForTribe(event.detail.newTribe.tribeId);
        });

        // Listen for mission completions to trigger new generation
        document.addEventListener('missionCompleted', (event) => {
            this.handleMissionCompletion(event.detail);
        });

        // Listen for user engagement changes
        document.addEventListener('userEngagementChanged', (event) => {
            this.adjustMissionDifficulty(event.detail);
        });
    }

    // Schedule periodic mission generation
    schedulePeriodicGeneration() {
        // Generate new missions daily at midnight
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        
        const msUntilMidnight = tomorrow.getTime() - now.getTime();
        
        setTimeout(() => {
            this.performDailyMissionGeneration();
            
            // Set up daily interval
            setInterval(() => {
                this.performDailyMissionGeneration();
            }, 24 * 60 * 60 * 1000); // 24 hours
        }, msUntilMidnight);

        // Also generate missions every 6 hours for active users
        setInterval(() => {
            this.performPeriodicMissionGeneration();
        }, 6 * 60 * 60 * 1000); // 6 hours
    }

    // Generate missions for a specific tribe
    generateMissionsForTribe(tribeId, count = 2) {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile) return [];

        const userHabits = this.getUserHabits();
        const userPreferences = this.getUserPreferences();
        const currentSeason = this.getCurrentSeason();
        
        const generatedMissions = [];
        const templates = this.missionTemplates[tribeId] || [];
        
        for (let i = 0; i < count && i < templates.length; i++) {
            const template = templates[i];
            const mission = this.createMissionFromTemplate(
                template, 
                tribeId, 
                userHabits, 
                userPreferences, 
                currentSeason
            );
            
            if (mission) {
                generatedMissions.push(mission);
            }
        }

        // Save generated missions
        if (generatedMissions.length > 0 && window.missionManager) {
            generatedMissions.forEach(mission => {
                window.missionManager.activeMissions.push(mission);
            });
            window.missionManager.saveMissions();
        }

        return generatedMissions;
    }

    // Create mission from template with personalization
    createMissionFromTemplate(template, tribeId, userHabits, userPreferences, currentSeason) {
        const difficulty = this.determineDifficulty(userHabits, userPreferences);
        const difficultyConfig = this.difficultyLevels[difficulty];
        
        const duration = this.calculateDuration(template, difficultyConfig, currentSeason);
        const rewards = this.calculateRewards(template, difficultyConfig, currentSeason);
        const requirements = this.generateRequirements(template, difficultyConfig);
        
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(startDate.getDate() + duration);

        const tribeData = window.tribeManager?.getTribeById(tribeId);
        
        // Personalize title and description
        const personalizedTitle = this.personalizeTitle(template.title, currentSeason, difficulty);
        const personalizedDescription = this.personalizeDescription(template.description, userHabits, currentSeason);

        return new CollaborativeMission({
            title: personalizedTitle,
            description: personalizedDescription,
            type: this.determineMissionType(duration),
            tribeId: tribeId,
            tribeName: tribeData?.name || 'Unknown Tribe',
            duration: {
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                totalDays: duration
            },
            requirements: requirements,
            rewards: rewards,
            status: 'active',
            metadata: {
                createdBy: 'ai_curator',
                createdAt: new Date().toISOString(),
                category: tribeId,
                tags: this.generateTags(template, currentSeason),
                featured: Math.random() < 0.3, // 30% chance of being featured
                seasonal: currentSeason.isActive,
                difficulty: difficulty,
                templateId: template.id
            }
        });
    }

    // Determine user's appropriate difficulty level
    determineDifficulty(userHabits, userPreferences) {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile) return 'beginner';

        const xp = tribeProfile.currentTribe.tribeXP;
        const missionsCompleted = tribeProfile.communityStats.missionsCompleted;
        const membershipLevel = tribeProfile.currentTribe.membershipLevel;

        // Calculate difficulty score
        let difficultyScore = 0;
        
        // XP contribution
        if (xp >= 1000) difficultyScore += 3;
        else if (xp >= 500) difficultyScore += 2;
        else if (xp >= 100) difficultyScore += 1;
        
        // Missions completed contribution
        if (missionsCompleted >= 10) difficultyScore += 2;
        else if (missionsCompleted >= 5) difficultyScore += 1;
        
        // Membership level contribution
        switch (membershipLevel) {
            case 'leader': difficultyScore += 3; break;
            case 'veteran': difficultyScore += 2; break;
            case 'member': difficultyScore += 1; break;
        }

        // User habits consistency
        const habitConsistency = this.calculateHabitConsistency(userHabits);
        if (habitConsistency >= 0.8) difficultyScore += 2;
        else if (habitConsistency >= 0.6) difficultyScore += 1;

        // Map score to difficulty
        if (difficultyScore >= 8) return 'expert';
        if (difficultyScore >= 6) return 'advanced';
        if (difficultyScore >= 3) return 'intermediate';
        return 'beginner';
    }

    // Calculate mission duration based on template and difficulty
    calculateDuration(template, difficultyConfig, currentSeason) {
        const [minDays, maxDays] = difficultyConfig.durationRange;
        
        // Base duration from template or random within range
        let duration = Math.floor(Math.random() * (maxDays - minDays + 1)) + minDays;
        
        // Seasonal adjustments
        if (currentSeason.isActive) {
            if (currentSeason.name === 'winter') duration = Math.min(duration + 3, maxDays); // Longer winter missions
            if (currentSeason.name === 'summer') duration = Math.max(duration - 2, minDays); // Shorter summer missions
        }
        
        return duration;
    }

    // Calculate mission rewards
    calculateRewards(template, difficultyConfig, currentSeason) {
        const baseReward = template.baseReward * difficultyConfig.multiplier;
        
        // Seasonal bonus
        let seasonalBonus = 1.0;
        if (currentSeason.isActive) {
            seasonalBonus = 1.2; // 20% bonus for seasonal missions
        }
        
        const finalXP = Math.round(baseReward * seasonalBonus);
        
        return {
            xpReward: finalXP,
            badges: this.generateBadges(template, difficultyConfig.multiplier >= 1.3),
            specialRecognition: difficultyConfig.multiplier >= 1.3 ? 
                `${template.title} ${difficultyConfig.description}` : '',
            bonusMultiplier: seasonalBonus
        };
    }

    // Generate mission requirements
    generateRequirements(template, difficultyConfig) {
        const [minParticipants, maxParticipants] = difficultyConfig.participantRange;
        
        return {
            habitTypes: [...template.habitTypes],
            minimumParticipants: minParticipants,
            maxParticipants: maxParticipants,
            targetMetrics: { ...template.metrics },
            difficultyLevel: difficultyConfig.description
        };
    }

    // Generate badges for mission
    generateBadges(template, isAdvanced) {
        const badges = [];
        
        // Base badge from template
        if (template.id.includes('focus')) badges.push('focus_warrior');
        if (template.id.includes('discipline') || template.id.includes('consistency')) badges.push('consistency_master');
        if (template.id.includes('gratitude') || template.id.includes('mindset')) badges.push('gratitude_guru');
        if (template.id.includes('energy') || template.id.includes('morning')) badges.push('morning_warrior');
        if (template.id.includes('skill') || template.id.includes('learning')) badges.push('skill_builder');
        if (template.id.includes('balance') || template.id.includes('stress')) badges.push('balance_keeper');
        
        // Advanced difficulty badge
        if (isAdvanced) {
            badges.push('elite_challenger');
        }
        
        return badges;
    }

    // Personalize mission title
    personalizeTitle(baseTitle, currentSeason, difficulty) {
        let title = baseTitle;
        
        // Add seasonal prefix
        if (currentSeason.isActive) {
            const seasonalPrefixes = {
                spring: ['Spring', 'Fresh', 'Renewed'],
                summer: ['Summer', 'Vibrant', 'Active'],
                autumn: ['Autumn', 'Focused', 'Harvest'],
                winter: ['Winter', 'Cozy', 'Reflective']
            };
            
            const prefixes = seasonalPrefixes[currentSeason.name] || [];
            if (prefixes.length > 0) {
                const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
                title = `${prefix} ${title}`;
            }
        }
        
        // Add difficulty indicator for advanced missions
        if (difficulty === 'expert') {
            title = `Elite ${title}`;
        } else if (difficulty === 'advanced') {
            title = `Advanced ${title}`;
        }
        
        return title;
    }

    // Personalize mission description
    personalizeDescription(baseDescription, userHabits, currentSeason) {
        let description = baseDescription;
        
        // Add seasonal context
        if (currentSeason.isActive) {
            const seasonalContexts = {
                spring: 'Embrace the energy of renewal and growth',
                summer: 'Make the most of the vibrant summer energy',
                autumn: 'Harness the focused energy of the harvest season',
                winter: 'Find warmth and reflection in the quiet season'
            };
            
            const context = seasonalContexts[currentSeason.name];
            if (context) {
                description = `${description}. ${context}.`;
            }
        }
        
        return description;
    }

    // Generate relevant tags
    generateTags(template, currentSeason) {
        const tags = [...template.habitTypes];
        
        if (currentSeason.isActive) {
            tags.push(currentSeason.name);
            tags.push(...currentSeason.themes);
        }
        
        return tags;
    }

    // Determine mission type based on duration
    determineMissionType(duration) {
        if (duration <= 7) return 'sprint';
        if (duration <= 21) return 'marathon';
        if (duration >= 28) return 'seasonal';
        return 'marathon';
    }

    // Get current season
    getCurrentSeason() {
        const now = new Date();
        const month = now.getMonth();
        
        for (const [seasonName, seasonData] of Object.entries(this.seasonalThemes)) {
            if (seasonData.months.includes(month)) {
                return {
                    name: seasonName,
                    data: seasonData,
                    isActive: true
                };
            }
        }
        
        return { name: 'general', isActive: false };
    }

    // Get user habits (placeholder - would integrate with actual habit system)
    getUserHabits() {
        // In a real implementation, this would fetch from the habit tracking system
        return window.getUserHabits ? window.getUserHabits() : [];
    }

    // Get user preferences
    getUserPreferences() {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        return tribeProfile?.preferences || {};
    }

    // Calculate habit consistency score
    calculateHabitConsistency(userHabits) {
        if (!userHabits || userHabits.length === 0) return 0;
        
        // Placeholder calculation - would use actual habit completion data
        const totalHabits = userHabits.length;
        const consistentHabits = userHabits.filter(habit => 
            habit.completionRate && habit.completionRate >= 0.7
        ).length;
        
        return totalHabits > 0 ? consistentHabits / totalHabits : 0;
    }

    // Handle mission completion
    handleMissionCompletion(detail) {
        const { mission } = detail;
        
        // Generate replacement mission if needed
        const activeMissions = window.missionManager?.activeMissions || [];
        const tribeMissions = activeMissions.filter(m => m.tribeId === mission.tribeId);
        
        if (tribeMissions.length < 2) {
            // Generate new mission to maintain variety
            setTimeout(() => {
                this.generateMissionsForTribe(mission.tribeId, 1);
            }, 1000);
        }
        
        // Update user's difficulty preference based on completion
        this.updateUserDifficultyPreference(mission);
    }

    // Update user difficulty preference based on mission performance
    updateUserDifficultyPreference(mission) {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile) return;

        const completionRate = mission.engagement.completionRate;
        const userParticipant = mission.getParticipant(tribeProfile.userId);
        
        if (userParticipant && userParticipant.completed) {
            // User completed the mission successfully
            if (completionRate >= 80) {
                // High success rate - user might be ready for harder challenges
                tribeProfile.preferences.preferredDifficulty = 
                    this.increaseDifficulty(tribeProfile.preferences.preferredDifficulty || 'intermediate');
            }
        } else if (userParticipant) {
            // User participated but didn't complete
            if (completionRate < 50) {
                // Low success rate - might need easier challenges
                tribeProfile.preferences.preferredDifficulty = 
                    this.decreaseDifficulty(tribeProfile.preferences.preferredDifficulty || 'intermediate');
            }
        }
        
        window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);
    }

    // Increase difficulty level
    increaseDifficulty(currentDifficulty) {
        const levels = ['beginner', 'intermediate', 'advanced', 'expert'];
        const currentIndex = levels.indexOf(currentDifficulty);
        return levels[Math.min(currentIndex + 1, levels.length - 1)];
    }

    // Decrease difficulty level
    decreaseDifficulty(currentDifficulty) {
        const levels = ['beginner', 'intermediate', 'advanced', 'expert'];
        const currentIndex = levels.indexOf(currentDifficulty);
        return levels[Math.max(currentIndex - 1, 0)];
    }

    // Perform daily mission generation
    performDailyMissionGeneration() {
        console.log('Performing daily mission generation...');
        
        // Clean up expired missions
        if (window.missionManager) {
            window.missionManager.checkExpiredMissions();
        }
        
        // Generate new missions for all tribes if needed
        const allTribes = ['focus', 'discipline', 'mindset', 'energy', 'growth', 'balance'];
        
        allTribes.forEach(tribeId => {
            const activeMissions = window.missionManager?.getTribeMissions(tribeId) || [];
            if (activeMissions.length < 3) {
                this.generateMissionsForTribe(tribeId, 3 - activeMissions.length);
            }
        });
    }

    // Perform periodic mission generation for active users
    performPeriodicMissionGeneration() {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (!tribeProfile) return;

        const engagementLevel = tribeProfile.getEngagementLevel();
        
        // Generate more missions for highly engaged users
        if (engagementLevel === 'high') {
            const currentTribeId = tribeProfile.currentTribe.tribeId;
            const activeMissions = window.missionManager?.getTribeMissions(currentTribeId) || [];
            
            if (activeMissions.length < 4) {
                this.generateMissionsForTribe(currentTribeId, 1);
            }
        }
    }

    // Adjust mission difficulty based on user engagement
    adjustMissionDifficulty(engagementData) {
        const { userId, engagementLevel, tribeId } = engagementData;
        
        // This would be used to influence future mission generation
        // Store engagement preferences for the user
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        if (tribeProfile && tribeProfile.userId === userId) {
            tribeProfile.preferences.engagementLevel = engagementLevel;
            window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);
        }
    }

    // Generate special event missions
    generateSpecialEventMission(eventType, tribeId) {
        const specialEvents = {
            'new-year': {
                title: 'New Year, New Habits',
                description: 'Start the year strong with transformative habits',
                duration: 30,
                bonusMultiplier: 2.0
            },
            'spring-equinox': {
                title: 'Spring Renewal Challenge',
                description: 'Embrace growth and renewal this spring',
                duration: 21,
                bonusMultiplier: 1.5
            },
            'summer-solstice': {
                title: 'Summer Energy Peak',
                description: 'Harness the peak energy of summer',
                duration: 14,
                bonusMultiplier: 1.3
            }
        };
        
        const eventConfig = specialEvents[eventType];
        if (!eventConfig) return null;
        
        // Create special mission based on event
        const templates = this.missionTemplates[tribeId] || [];
        if (templates.length === 0) return null;
        
        const template = templates[0]; // Use first template as base
        const mission = this.createMissionFromTemplate(template, tribeId, [], {}, { isActive: true, name: eventType });
        
        // Override with special event properties
        mission.title = eventConfig.title;
        mission.description = eventConfig.description;
        mission.duration.totalDays = eventConfig.duration;
        mission.rewards.bonusMultiplier = eventConfig.bonusMultiplier;
        mission.metadata.featured = true;
        mission.metadata.seasonal = true;
        mission.metadata.specialEvent = eventType;
        
        return mission;
    }
}

// Create global instance
window.missionGenerator = new MissionGenerator();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MissionGenerator;
}
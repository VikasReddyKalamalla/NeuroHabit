// js/ai-storyteller.js - AI Storyteller System for Dynamic Quest Narratives

class AIStoryTeller {
    constructor() {
        this.storyTemplates = this.initializeStoryTemplates();
        this.titleTemplates = this.initializeTitleTemplates();
        this.difficultyVariants = this.initializeDifficultyVariants();
        this.narrativeElements = this.initializeNarrativeElements();
        this.userPerformanceData = new Map();
        this.init();
    }

    init() {
        // Load user performance data for difficulty adaptation
        this.loadUserPerformanceData();
        
        // Initialize narrative generation cache
        this.narrativeCache = new Map();
        
        console.log('AI Storyteller initialized');
    }

    // Initialize comprehensive story templates by category
    initializeStoryTemplates() {
        return {
            focus: {
                easy: [
                    "Welcome to the Mind Gardens, young seeker. Your journey begins with {habit} - a simple yet powerful practice that will awaken your inner focus. Complete this {duration} and take your first step toward mental clarity.",
                    "The Focus Crystal awaits your touch. Through {habit}, you will learn to channel your scattered thoughts into a beam of pure concentration. Begin this {duration} quest and discover your potential.",
                    "In the Quiet Sanctuary, masters are made through gentle persistence. Your mission: embrace {habit} for {duration} and unlock the first gate of mental discipline."
                ],
                normal: [
                    "The Mind Fortress stands before you, its walls shimmering with untapped potential. To enter, you must prove your dedication through {habit} for {duration}. Only those who persist shall claim the treasures within.",
                    "Ancient scrolls speak of the Concentration Codex, hidden deep within the Focus Valley. Your quest: master {habit} over {duration} and decode the secrets of unwavering attention.",
                    "The Distraction Demons grow stronger each day, but so can you. Forge your mental armor through {habit} for {duration} and become the guardian of your own consciousness."
                ],
                hard: [
                    "The legendary Focus Masters once walked this path, leaving behind trials that test the very limits of mental endurance. Your challenge: conquer {habit} for {duration} and join their immortal ranks.",
                    "Deep in the Void of Scattered Thoughts lies the Crown of Ultimate Focus. Only the most disciplined warriors can retrieve it. Prove your worth through {habit} for {duration}.",
                    "The Final Trial of the Mind Architects awaits. Through {duration} of unwavering {habit}, you will either emerge as a master of mental reality or remain forever lost in the maze of distraction."
                ],
                boss: [
                    "The Grandmaster of Focus has issued a personal challenge. Complete {habit} for {duration} with perfect consistency, and claim the title of Focus Sovereign - a rank achieved by less than 1% of all seekers.",
                    "The Cosmic Focus Engine requires a worthy operator. Your ultimate test: maintain {habit} for {duration} without fail, and gain the power to reshape reality through pure concentration."
                ]
            },
            discipline: {
                easy: [
                    "Every warrior's journey begins with a single step. Your path starts with {habit} - a foundational practice that will build the bedrock of your inner strength. Complete this {duration} and begin your transformation.",
                    "The Training Grounds welcome new recruits. Through {habit}, you will learn the basic principles of self-mastery. Dedicate {duration} to this practice and earn your first stripe.",
                    "In the Academy of Will, students learn that discipline is not punishment, but freedom. Your first lesson: embrace {habit} for {duration} and discover the joy of self-control."
                ],
                normal: [
                    "The Iron Will Forge burns bright, ready to temper your spirit into unbreakable steel. Your trial: endure {habit} for {duration} and emerge stronger than you ever imagined possible.",
                    "The Discipline Realm's gates are guarded by the Trials of Consistency. Prove your worth through {habit} over {duration}, and claim your place among the steadfast warriors.",
                    "Ancient warriors knew that true strength comes from within. Your quest: master {habit} for {duration} and unlock the warrior spirit that lies dormant in your soul."
                ],
                hard: [
                    "The Legendary Spartans left behind the Ultimate Challenge - a test that separates the committed from the merely interested. Conquer {habit} for {duration} and join the elite brotherhood.",
                    "In the Crucible of Champions, only the most dedicated survive. Your mission: maintain {habit} for {duration} with unwavering resolve, and earn the title of Discipline Master.",
                    "The Path of the Unbreakable beckons. Through {duration} of relentless {habit}, you will either forge yourself into living legend or discover the limits of your current strength."
                ],
                boss: [
                    "The Emperor of Discipline has noticed your progress and offers the ultimate test. Complete {habit} for {duration} with perfect execution, and claim the Throne of Unshakeable Will.",
                    "The Cosmic Discipline Matrix seeks a worthy guardian. Your final challenge: maintain {habit} for {duration} without compromise, and gain dominion over the very forces of entropy."
                ]
            },
            mindfulness: {
                easy: [
                    "The Garden of Inner Peace welcomes all who seek tranquility. Your gentle journey begins with {habit} - a practice that will teach you to find stillness in the storm. Nurture this for {duration}.",
                    "In the Meditation Meadows, wisdom grows like wildflowers. Through {habit}, you will learn to tend the garden of your mind. Cultivate this practice for {duration} and watch your awareness bloom.",
                    "The Zen Masters speak of a hidden sanctuary within every soul. Your quest: explore this sacred space through {habit} for {duration} and discover the peace that was always there."
                ],
                normal: [
                    "The Temple of Mindful Awareness stands atop the Mountain of Present Moments. To reach its halls, you must journey through {habit} for {duration}, leaving behind the baggage of past and future.",
                    "Ancient sages discovered the secret of eternal now through dedicated practice. Your mission: unlock this timeless wisdom through {habit} over {duration} and join the awakened ones.",
                    "The Mirror of True Self reflects only for those who dare to look deeply. Polish this sacred glass through {habit} for {duration} and see your authentic nature revealed."
                ],
                hard: [
                    "The Enlightenment Trials await only the most dedicated seekers. Through {duration} of unwavering {habit}, you will either achieve profound awakening or deepen your understanding of the path.",
                    "The Cosmic Consciousness Codex can only be read by those who have mastered the art of presence. Your challenge: maintain {habit} for {duration} and decode the mysteries of existence.",
                    "The Final Gateway to Inner Liberation requires the ultimate sacrifice - the surrender of all seeking. Paradoxically, achieve this through {habit} for {duration}."
                ],
                boss: [
                    "The Buddha of Infinite Awareness offers the ultimate teaching. Complete {habit} for {duration} with perfect mindfulness, and receive transmission of the Deathless State.",
                    "The Universal Mind seeks a conscious co-creator. Your supreme test: maintain {habit} for {duration} in perfect presence, and merge with the source of all awareness."
                ]
            },
            wellbeing: {
                easy: [
                    "The Sanctuary of Self-Care opens its doors to all who choose to honor themselves. Your healing journey begins with {habit} - a gentle practice of self-love. Nurture yourself for {duration}.",
                    "In the Gardens of Wellness, every act of self-care plants seeds of vitality. Through {habit}, you will learn to tend your own well-being. Cultivate this for {duration} and watch yourself flourish.",
                    "The Healers of old knew that caring for oneself is the foundation of caring for others. Your mission: embrace {habit} for {duration} and become your own best friend."
                ],
                normal: [
                    "The Temple of Holistic Health requires dedicated pilgrims who understand that wellness is a journey, not a destination. Your quest: honor {habit} for {duration} and claim your birthright of vitality.",
                    "The Wellness Warriors know that self-care is not selfish but essential. Your challenge: maintain {habit} over {duration} and join the ranks of those who prioritize their own flourishing.",
                    "The Sacred Balance between giving and receiving can only be achieved through intentional self-care. Your path: practice {habit} for {duration} and restore harmony to your life."
                ],
                hard: [
                    "The Masters of Optimal Living have left behind the Ultimate Wellness Challenge. Through {duration} of committed {habit}, you will either achieve peak vitality or discover new depths of self-understanding.",
                    "The Fountain of Eternal Wellness flows only for those who have proven their dedication to self-care. Your trial: maintain {habit} for {duration} and drink from its life-giving waters.",
                    "The Apex of Human Flourishing awaits those brave enough to prioritize their own well-being above all else. Your mission: perfect {habit} over {duration} and claim your place among the truly thriving."
                ],
                boss: [
                    "The Goddess of Radiant Health offers her ultimate blessing. Complete {habit} for {duration} with perfect self-compassion, and receive the gift of unshakeable well-being.",
                    "The Cosmic Wellness Matrix seeks a worthy embodiment. Your final test: maintain {habit} for {duration} with absolute dedication, and become a living example of optimal human potential."
                ]
            },
            creativity: {
                easy: [
                    "The Studio of Infinite Possibilities welcomes new artists to the sacred practice of creation. Your journey begins with {habit} - a gentle awakening of your creative spirit. Explore this for {duration}.",
                    "In the Muse's Garden, inspiration blooms for those who show up consistently. Through {habit}, you will learn to court your creative genius. Tend this practice for {duration} and watch magic unfold.",
                    "The Creative Spark lies dormant in every soul, waiting for the right conditions to ignite. Your quest: kindle this flame through {habit} for {duration} and illuminate your unique gifts."
                ],
                normal: [
                    "The Atelier of the Masters echoes with the dedication of countless artists who came before. Your challenge: honor their legacy through {habit} for {duration} and add your voice to the eternal chorus of creation.",
                    "The Creative Codex reveals its secrets only to those who commit to the daily practice of making. Your mission: unlock these mysteries through {habit} over {duration} and join the ranks of the prolific.",
                    "The Forge of Imagination burns brightest for those who feed it consistently. Your quest: fuel this sacred fire through {habit} for {duration} and transform raw inspiration into tangible beauty."
                ],
                hard: [
                    "The Legendary Artists left behind the Ultimate Creative Challenge - a test that separates the dabbler from the devoted. Master {habit} for {duration} and claim your place in the pantheon of creators.",
                    "The Cosmic Creative Force seeks a worthy channel for its infinite expression. Your trial: maintain {habit} for {duration} with unwavering commitment, and become a conduit for universal creativity.",
                    "The Apex of Artistic Achievement awaits those who dare to make creation their highest priority. Your mission: perfect {habit} over {duration} and transcend the boundaries of ordinary expression."
                ],
                boss: [
                    "The Muse herself offers the ultimate creative partnership. Complete {habit} for {duration} with perfect artistic integrity, and receive the gift of inexhaustible inspiration.",
                    "The Universal Creative Matrix requires a master operator. Your supreme challenge: maintain {habit} for {duration} without compromise, and gain the power to manifest pure imagination into reality."
                ]
            },
            social: {
                easy: [
                    "The Community Gardens welcome all who seek to nurture meaningful connections. Your journey begins with {habit} - a simple practice of reaching out and caring for others. Tend this for {duration}.",
                    "In the Circle of Friendship, bonds are strengthened through consistent acts of kindness. Through {habit}, you will learn the art of authentic connection. Practice this for {duration} and watch relationships bloom.",
                    "The Social Sanctuary offers refuge for those who understand that we are stronger together. Your quest: embrace {habit} for {duration} and discover the joy of genuine community."
                ],
                normal: [
                    "The Bridge Builders of old knew that lasting connections require intentional effort. Your mission: strengthen the bonds of community through {habit} for {duration} and become a master of meaningful relationships.",
                    "The Network of Hearts grows stronger with each genuine connection made. Your challenge: expand this web of caring through {habit} over {duration} and claim your place as a community pillar.",
                    "The Social Architects understand that healthy communities are built one interaction at a time. Your quest: contribute to this grand design through {habit} for {duration}."
                ],
                hard: [
                    "The Masters of Human Connection have left behind the Ultimate Social Challenge. Through {duration} of dedicated {habit}, you will either become a beacon of community leadership or deepen your understanding of human nature.",
                    "The Cosmic Web of Interconnection seeks worthy weavers who understand that every relationship matters. Your trial: strengthen this universal tapestry through {habit} for {duration}.",
                    "The Apex of Social Mastery awaits those who dare to make connection their highest art. Your mission: perfect {habit} over {duration} and become a living example of human unity."
                ],
                boss: [
                    "The Avatar of Universal Love offers the ultimate lesson in connection. Complete {habit} for {duration} with perfect compassion, and receive the gift of seeing the divine in every being.",
                    "The Cosmic Community Matrix requires a master facilitator. Your final challenge: maintain {habit} for {duration} with absolute dedication, and gain the power to heal the divisions that separate us."
                ]
            }
        };
    }

    // Initialize dynamic title templates
    initializeTitleTemplates() {
        return {
            focus: {
                prefixes: ["Mind", "Focus", "Concentration", "Clarity", "Attention", "Awareness", "Mental"],
                themes: ["Fortress", "Crystal", "Codex", "Sanctuary", "Garden", "Temple", "Academy"],
                actions: ["Quest", "Trial", "Challenge", "Journey", "Mission", "Path", "Adventure"],
                modifiers: ["Ancient", "Sacred", "Legendary", "Ultimate", "Cosmic", "Eternal", "Divine"]
            },
            discipline: {
                prefixes: ["Iron", "Steel", "Warrior", "Champion", "Master", "Guardian", "Sentinel"],
                themes: ["Will", "Forge", "Academy", "Realm", "Crucible", "Path", "Trial"],
                actions: ["Challenge", "Quest", "Trial", "Mission", "Journey", "Test", "Ordeal"],
                modifiers: ["Unbreakable", "Legendary", "Ultimate", "Supreme", "Cosmic", "Eternal", "Divine"]
            },
            mindfulness: {
                prefixes: ["Zen", "Peace", "Wisdom", "Serenity", "Tranquil", "Sacred", "Inner"],
                themes: ["Garden", "Temple", "Sanctuary", "Mirror", "Gateway", "Path", "Mountain"],
                actions: ["Journey", "Quest", "Path", "Awakening", "Discovery", "Exploration", "Pilgrimage"],
                modifiers: ["Ancient", "Sacred", "Eternal", "Infinite", "Cosmic", "Divine", "Timeless"]
            },
            wellbeing: {
                prefixes: ["Vital", "Radiant", "Healing", "Wellness", "Health", "Harmony", "Balance"],
                themes: ["Sanctuary", "Garden", "Temple", "Fountain", "Oasis", "Haven", "Refuge"],
                actions: ["Journey", "Quest", "Path", "Healing", "Restoration", "Renewal", "Revival"],
                modifiers: ["Sacred", "Divine", "Eternal", "Ultimate", "Cosmic", "Infinite", "Pure"]
            },
            creativity: {
                prefixes: ["Creative", "Artistic", "Inspired", "Imaginative", "Visionary", "Innovative", "Original"],
                themes: ["Studio", "Atelier", "Forge", "Canvas", "Stage", "Gallery", "Workshop"],
                actions: ["Quest", "Journey", "Adventure", "Creation", "Expression", "Manifestation", "Inspiration"],
                modifiers: ["Infinite", "Boundless", "Limitless", "Cosmic", "Divine", "Eternal", "Ultimate"]
            },
            social: {
                prefixes: ["Community", "Connection", "Unity", "Harmony", "Fellowship", "Bond", "Network"],
                themes: ["Circle", "Bridge", "Garden", "Sanctuary", "Haven", "Gathering", "Alliance"],
                actions: ["Quest", "Journey", "Mission", "Building", "Weaving", "Nurturing", "Strengthening"],
                modifiers: ["Sacred", "Eternal", "Universal", "Cosmic", "Divine", "Infinite", "Ultimate"]
            }
        };
    }

    // Initialize difficulty variants for adaptive storytelling
    initializeDifficultyVariants() {
        return {
            easier: {
                durationModifiers: ["gentle", "gradual", "comfortable", "manageable", "accessible"],
                encouragement: ["You're building a strong foundation", "Every small step counts", "Progress, not perfection"],
                objectives: ["Begin your journey", "Take the first step", "Start building momentum"]
            },
            harder: {
                durationModifiers: ["intensive", "rigorous", "demanding", "challenging", "elite"],
                encouragement: ["You're ready for the next level", "Your dedication has prepared you", "Time to unlock your potential"],
                objectives: ["Master the advanced techniques", "Prove your dedication", "Transcend your limits"]
            },
            boss: {
                durationModifiers: ["legendary", "ultimate", "supreme", "cosmic", "transcendent"],
                encouragement: ["You've earned this ultimate challenge", "Your mastery is nearly complete", "The final test awaits"],
                objectives: ["Achieve perfect mastery", "Claim your legendary status", "Transcend mortal limitations"]
            }
        };
    }

    // Initialize narrative elements for dynamic generation
    initializeNarrativeElements() {
        return {
            timeOfDay: {
                morning: ["dawn", "sunrise", "first light", "early morning", "daybreak"],
                afternoon: ["midday", "noon", "afternoon", "peak hours", "prime time"],
                evening: ["dusk", "sunset", "twilight", "evening", "nightfall"],
                night: ["midnight", "deep night", "witching hour", "late night", "darkness"]
            },
            emotions: {
                positive: ["joy", "excitement", "anticipation", "confidence", "determination", "peace", "fulfillment"],
                challenging: ["uncertainty", "resistance", "doubt", "struggle", "tension", "effort", "perseverance"],
                transformative: ["breakthrough", "awakening", "realization", "transformation", "evolution", "transcendence"]
            },
            metaphors: {
                journey: ["path", "road", "trail", "voyage", "expedition", "pilgrimage", "odyssey"],
                growth: ["seed", "sapling", "bloom", "harvest", "cultivation", "nurturing", "flourishing"],
                strength: ["forge", "tempering", "steel", "diamond", "mountain", "fortress", "foundation"],
                wisdom: ["light", "illumination", "clarity", "insight", "understanding", "revelation", "enlightenment"]
            }
        };
    }

    // Generate dynamic quest title based on habit and user data
    generateQuestTitle(habit, userPerformance = null) {
        try {
            const category = this.mapHabitCategory(habit.category);
            const templates = this.titleTemplates[category];
            
            if (!templates) {
                return this.generateFallbackTitle(habit);
            }

            // Determine difficulty level for title generation
            const difficulty = this.determineTitleDifficulty(habit, userPerformance);
            
            // Select elements based on difficulty
            const prefix = this.selectRandomElement(templates.prefixes);
            const theme = this.selectRandomElement(templates.themes);
            const action = this.selectRandomElement(templates.actions);
            
            // Add modifier for higher difficulties
            let title;
            if (difficulty === 'boss' || difficulty === 'hard') {
                const modifier = this.selectRandomElement(templates.modifiers);
                title = `${modifier} ${prefix} ${theme} ${action}`;
            } else {
                title = `${prefix} ${theme} ${action}`;
            }

            // Add habit-specific customization
            if (habit.title && habit.title.length < 20) {
                title += `: ${habit.title}`;
            }

            return title;
        } catch (error) {
            console.error('Error generating quest title:', error);
            return this.generateFallbackTitle(habit);
        }
    }

    // Generate dynamic storyline based on habit data and user performance
    generateStoryline(habit, userPerformance = null) {
        try {
            const category = this.mapHabitCategory(habit.category);
            const difficulty = this.determineStoryDifficulty(habit, userPerformance);
            
            // Get base template
            const templates = this.storyTemplates[category]?.[difficulty];
            if (!templates || templates.length === 0) {
                return this.generateFallbackStoryline(habit);
            }

            // Select random template
            const baseTemplate = this.selectRandomElement(templates);
            
            // Generate dynamic elements
            const dynamicElements = this.generateDynamicElements(habit, userPerformance);
            
            // Replace placeholders with dynamic content
            let storyline = this.replacePlaceholders(baseTemplate, {
                habit: habit.title || 'your chosen practice',
                duration: this.formatDuration(habit),
                ...dynamicElements
            });

            // Add personalization based on user performance
            if (userPerformance) {
                storyline = this.addPersonalization(storyline, userPerformance, difficulty);
            }

            return storyline;
        } catch (error) {
            console.error('Error generating storyline:', error);
            return this.generateFallbackStoryline(habit);
        }
    }

    // Generate adaptive difficulty quest variant
    generateDifficultyVariant(originalQuest, targetDifficulty, userPerformance) {
        try {
            const questVariant = { ...originalQuest };
            
            // Adjust objective based on target difficulty
            questVariant.objective = this.adjustObjective(originalQuest.objective, targetDifficulty, userPerformance);
            
            // Update difficulty
            questVariant.difficulty = targetDifficulty;
            
            // Regenerate title and storyline for new difficulty
            const habitData = {
                title: originalQuest.title.split(':')[1]?.trim() || originalQuest.title,
                category: originalQuest.category,
                frequencyCount: questVariant.objective.target,
                frequencyPeriod: questVariant.objective.timeframe
            };
            
            questVariant.title = this.generateQuestTitle(habitData, userPerformance);
            questVariant.storyline = this.generateStoryline(habitData, userPerformance);
            
            // Adjust rewards
            questVariant.rewards = this.calculateAdaptiveRewards(targetDifficulty, userPerformance);
            
            return questVariant;
        } catch (error) {
            console.error('Error generating difficulty variant:', error);
            return originalQuest;
        }
    }

    // Analyze user performance patterns for difficulty adaptation
    analyzeUserPerformance(userId, questHistory = []) {
        try {
            if (!userId) return null;

            const performance = {
                userId: userId,
                completionRate: 0,
                averageStreak: 0,
                preferredDifficulty: 'normal',
                burnoutRisk: false,
                readyForChallenge: false,
                lastAnalysis: new Date().toISOString(),
                // Enhanced performance metrics
                recentPerformance: 0,
                difficultyProgression: 'stable',
                questPacing: 'optimal',
                motivationLevel: 'moderate',
                consistencyScore: 0,
                challengeSuccessRate: 0,
                timeToCompletion: 0,
                failurePatterns: [],
                strengths: [],
                recommendations: []
            };

            if (questHistory.length === 0) {
                this.userPerformanceData.set(userId, performance);
                return performance;
            }

            // Calculate basic metrics
            const completedQuests = questHistory.filter(q => q.status === 'completed');
            const failedQuests = questHistory.filter(q => q.status === 'failed');
            performance.completionRate = completedQuests.length / questHistory.length;

            // Calculate recent performance (last 10 quests)
            const recentQuests = questHistory.slice(-10);
            const recentCompleted = recentQuests.filter(q => q.status === 'completed');
            performance.recentPerformance = recentQuests.length > 0 ? 
                recentCompleted.length / recentQuests.length : 0;

            // Calculate streaks and consistency
            const streaks = this.calculateStreaks(questHistory);
            performance.averageStreak = streaks.length > 0 ? 
                streaks.reduce((sum, streak) => sum + streak, 0) / streaks.length : 0;
            performance.consistencyScore = this.calculateConsistencyScore(questHistory);

            // Analyze difficulty progression
            performance.difficultyProgression = this.analyzeDifficultyProgression(questHistory);
            performance.preferredDifficulty = this.determinePreferredDifficulty(questHistory);

            // Calculate challenge success rate
            const challengingQuests = questHistory.filter(q => q.difficulty === 'hard' || q.difficulty === 'boss');
            const challengingCompleted = challengingQuests.filter(q => q.status === 'completed');
            performance.challengeSuccessRate = challengingQuests.length > 0 ? 
                challengingCompleted.length / challengingQuests.length : 0;

            // Assess burnout risk with enhanced algorithm
            performance.burnoutRisk = this.assessAdvancedBurnoutRisk(questHistory, performance);

            // Analyze quest pacing
            performance.questPacing = this.analyzeQuestPacing(questHistory);

            // Determine motivation level
            performance.motivationLevel = this.assessMotivationLevel(performance);

            // Calculate average time to completion
            performance.timeToCompletion = this.calculateAverageCompletionTime(completedQuests);

            // Identify failure patterns
            performance.failurePatterns = this.identifyFailurePatterns(failedQuests);

            // Identify user strengths
            performance.strengths = this.identifyUserStrengths(questHistory, performance);

            // Generate recommendations
            performance.recommendations = this.generatePerformanceRecommendations(performance);

            // Check if ready for challenge
            performance.readyForChallenge = this.assessChallengeReadiness(performance);

            // Store performance data
            this.userPerformanceData.set(userId, performance);
            
            return performance;
        } catch (error) {
            console.error('Error analyzing user performance:', error);
            return null;
        }
    }

    // Generate Boss Quest for high performers
    generateBossQuest(habit, userPerformance) {
        try {
            const category = this.mapHabitCategory(habit.category);
            
            // Create enhanced habit data for boss quest
            const bossHabitData = {
                ...habit,
                frequencyCount: Math.max(habit.frequencyCount * 2, 7), // At least weekly
                frequencyPeriod: habit.frequencyPeriod === 'daily' ? 'weekly' : 'monthly'
            };

            // Generate boss-level title and storyline
            const title = this.generateQuestTitle(bossHabitData, { ...userPerformance, difficulty: 'boss' });
            const storyline = this.generateStoryline(bossHabitData, { ...userPerformance, difficulty: 'boss' });

            const bossQuest = {
                id: `boss_${Date.now()}`,
                habitId: habit.id,
                title: title,
                storyline: storyline,
                category: habit.category,
                zone: this.determineQuestZone(habit.category),
                objective: {
                    type: 'frequency',
                    target: bossHabitData.frequencyCount,
                    current: 0,
                    timeframe: bossHabitData.frequencyPeriod
                },
                difficulty: 'boss',
                rewards: this.calculateAdaptiveRewards('boss', userPerformance),
                status: 'active',
                createdAt: new Date().toISOString(),
                completedAt: null,
                resetCount: 0,
                isBossQuest: true,
                unlockRequirements: {
                    completionRate: 0.8,
                    averageStreak: 5,
                    previousQuestsCompleted: 3
                }
            };

            return bossQuest;
        } catch (error) {
            console.error('Error generating boss quest:', error);
            return null;
        }
    }

    // Helper Methods

    mapHabitCategory(category) {
        const categoryMap = {
            'learning': 'focus',
            'productivity': 'focus',
            'health': 'discipline',
            'fitness': 'discipline',
            'mindfulness': 'mindfulness',
            'personal-growth': 'mindfulness',
            'social': 'social',
            'self-care': 'wellbeing',
            'creativity': 'creativity'
        };
        
        return categoryMap[category] || 'focus';
    }

    determineTitleDifficulty(habit, userPerformance) {
        if (!userPerformance) return 'normal';
        
        if (userPerformance.readyForChallenge && userPerformance.completionRate > 0.8) {
            return 'boss';
        } else if (userPerformance.completionRate > 0.6) {
            return 'hard';
        } else if (userPerformance.completionRate < 0.4) {
            return 'easy';
        }
        
        return 'normal';
    }

    determineStoryDifficulty(habit, userPerformance) {
        if (!userPerformance) return 'normal';
        
        if (userPerformance.burnoutRisk) {
            return 'easy';
        } else if (userPerformance.readyForChallenge) {
            return userPerformance.completionRate > 0.8 ? 'boss' : 'hard';
        }
        
        return userPerformance.preferredDifficulty || 'normal';
    }

    selectRandomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    generateDynamicElements(habit, userPerformance) {
        const timeOfDay = new Date().getHours();
        let timeContext;
        
        if (timeOfDay < 6) timeContext = 'night';
        else if (timeOfDay < 12) timeContext = 'morning';
        else if (timeOfDay < 18) timeContext = 'afternoon';
        else timeContext = 'evening';

        return {
            timeOfDay: this.selectRandomElement(this.narrativeElements.timeOfDay[timeContext]),
            emotion: userPerformance?.burnoutRisk ? 
                this.selectRandomElement(this.narrativeElements.emotions.positive) :
                this.selectRandomElement(this.narrativeElements.emotions.challenging),
            metaphor: this.selectRandomElement(this.narrativeElements.metaphors.journey)
        };
    }

    replacePlaceholders(template, replacements) {
        let result = template;
        
        Object.keys(replacements).forEach(key => {
            const placeholder = `{${key}}`;
            result = result.replace(new RegExp(placeholder, 'g'), replacements[key]);
        });
        
        return result;
    }

    formatDuration(habit) {
        const count = habit.frequencyCount || 1;
        const period = habit.frequencyPeriod || 'daily';
        
        if (period === 'daily') {
            return count === 1 ? 'today' : `${count} days`;
        } else if (period === 'weekly') {
            return count === 1 ? 'this week' : `${count} weeks`;
        } else if (period === 'monthly') {
            return count === 1 ? 'this month' : `${count} months`;
        }
        
        return `${count} ${period}`;
    }

    addPersonalization(storyline, userPerformance, difficulty) {
        if (userPerformance.completionRate > 0.8) {
            storyline += " Your proven dedication has earned you this advanced challenge.";
        } else if (userPerformance.burnoutRisk) {
            storyline += " Remember, consistency matters more than intensity. Take this at your own pace.";
        } else if (difficulty === 'boss') {
            storyline += " This ultimate trial will test everything you've learned on your journey.";
        }
        
        return storyline;
    }

    adjustObjective(originalObjective, targetDifficulty, userPerformance) {
        const adjusted = { ...originalObjective };
        
        switch (targetDifficulty) {
            case 'easy':
                adjusted.target = Math.max(1, Math.floor(originalObjective.target * 0.7));
                break;
            case 'hard':
                adjusted.target = Math.ceil(originalObjective.target * 1.5);
                break;
            case 'boss':
                adjusted.target = Math.ceil(originalObjective.target * 2);
                adjusted.timeframe = originalObjective.timeframe === 'daily' ? 'weekly' : 'monthly';
                break;
        }
        
        return adjusted;
    }

    calculateAdaptiveRewards(difficulty, userPerformance) {
        const baseRewards = {
            'easy': { xp: 10, coins: 3 },
            'normal': { xp: 25, coins: 8 },
            'hard': { xp: 50, coins: 15 },
            'boss': { xp: 100, coins: 30 }
        };
        
        const rewards = { ...baseRewards[difficulty] };
        
        // Bonus for consistent performers
        if (userPerformance?.completionRate > 0.8) {
            rewards.xp = Math.floor(rewards.xp * 1.2);
            rewards.coins = Math.floor(rewards.coins * 1.2);
        }
        
        return {
            ...rewards,
            badges: [],
            unlocks: difficulty === 'boss' ? ['new_zone'] : []
        };
    }

    calculateStreaks(questHistory) {
        // Simplified streak calculation
        const streaks = [];
        let currentStreak = 0;
        
        questHistory.forEach(quest => {
            if (quest.status === 'completed') {
                currentStreak++;
            } else {
                if (currentStreak > 0) {
                    streaks.push(currentStreak);
                    currentStreak = 0;
                }
            }
        });
        
        if (currentStreak > 0) {
            streaks.push(currentStreak);
        }
        
        return streaks;
    }

    determinePreferredDifficulty(questHistory) {
        const difficultyCount = { easy: 0, normal: 0, hard: 0, boss: 0 };
        const completedQuests = questHistory.filter(q => q.status === 'completed');
        
        completedQuests.forEach(quest => {
            difficultyCount[quest.difficulty] = (difficultyCount[quest.difficulty] || 0) + 1;
        });
        
        return Object.keys(difficultyCount).reduce((a, b) => 
            difficultyCount[a] > difficultyCount[b] ? a : b
        );
    }

    assessBurnoutRisk(questHistory) {
        const recentQuests = questHistory.slice(-10);
        const failedRecent = recentQuests.filter(q => q.status === 'failed').length;
        
        return failedRecent > 3;
    }

    assessChallengeReadiness(performance) {
        return performance.completionRate > 0.7 && 
               performance.averageStreak > 3 && 
               !performance.burnoutRisk &&
               performance.recentPerformance > 0.6 &&
               performance.consistencyScore > 0.5;
    }

    // Calculate consistency score based on quest completion patterns
    calculateConsistencyScore(questHistory) {
        if (questHistory.length < 3) return 0;

        const completionDates = questHistory
            .filter(q => q.status === 'completed' && q.completedAt)
            .map(q => new Date(q.completedAt))
            .sort((a, b) => a - b);

        if (completionDates.length < 2) return 0;

        // Calculate variance in completion intervals
        const intervals = [];
        for (let i = 1; i < completionDates.length; i++) {
            const interval = completionDates[i] - completionDates[i - 1];
            intervals.push(interval / (1000 * 60 * 60 * 24)); // Convert to days
        }

        const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
        const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
        
        // Lower variance = higher consistency (inverted and normalized)
        return Math.max(0, 1 - (variance / (avgInterval * avgInterval + 1)));
    }

    // Analyze difficulty progression patterns
    analyzeDifficultyProgression(questHistory) {
        if (questHistory.length < 5) return 'stable';

        const recentQuests = questHistory.slice(-5);
        const difficultyValues = { easy: 1, normal: 2, hard: 3, boss: 4 };
        
        const progressionTrend = recentQuests.map(q => difficultyValues[q.difficulty] || 2);
        
        // Calculate trend
        let increasing = 0, decreasing = 0;
        for (let i = 1; i < progressionTrend.length; i++) {
            if (progressionTrend[i] > progressionTrend[i - 1]) increasing++;
            else if (progressionTrend[i] < progressionTrend[i - 1]) decreasing++;
        }

        if (increasing > decreasing) return 'ascending';
        else if (decreasing > increasing) return 'descending';
        else return 'stable';
    }

    // Enhanced burnout risk assessment
    assessAdvancedBurnoutRisk(questHistory, performance) {
        const recentQuests = questHistory.slice(-10);
        const failedRecent = recentQuests.filter(q => q.status === 'failed').length;
        
        // Multiple burnout indicators
        const indicators = {
            highFailureRate: failedRecent > 3,
            decreasingPerformance: performance.recentPerformance < performance.completionRate - 0.2,
            lowConsistency: performance.consistencyScore < 0.3,
            overambitious: recentQuests.filter(q => q.difficulty === 'hard' || q.difficulty === 'boss').length > 6,
            rapidDifficultyIncrease: performance.difficultyProgression === 'ascending' && performance.recentPerformance < 0.5
        };

        // Count active indicators
        const activeIndicators = Object.values(indicators).filter(Boolean).length;
        
        return activeIndicators >= 2;
    }

    // Analyze quest pacing patterns
    analyzeQuestPacing(questHistory) {
        if (questHistory.length < 5) return 'optimal';

        const completedQuests = questHistory.filter(q => q.status === 'completed' && q.completedAt);
        
        if (completedQuests.length < 3) return 'slow';

        // Calculate average time between quest completions
        const completionDates = completedQuests
            .map(q => new Date(q.completedAt))
            .sort((a, b) => a - b);

        const intervals = [];
        for (let i = 1; i < completionDates.length; i++) {
            const interval = (completionDates[i] - completionDates[i - 1]) / (1000 * 60 * 60 * 24);
            intervals.push(interval);
        }

        const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;

        if (avgInterval < 1) return 'too_fast';
        else if (avgInterval > 7) return 'too_slow';
        else return 'optimal';
    }

    // Assess user motivation level
    assessMotivationLevel(performance) {
        const motivationScore = 
            (performance.completionRate * 0.3) +
            (performance.recentPerformance * 0.4) +
            (performance.consistencyScore * 0.2) +
            (performance.challengeSuccessRate * 0.1);

        if (motivationScore > 0.8) return 'high';
        else if (motivationScore > 0.5) return 'moderate';
        else if (motivationScore > 0.3) return 'low';
        else return 'very_low';
    }

    // Calculate average completion time
    calculateAverageCompletionTime(completedQuests) {
        if (completedQuests.length === 0) return 0;

        const completionTimes = completedQuests
            .filter(q => q.createdAt && q.completedAt)
            .map(q => {
                const created = new Date(q.createdAt);
                const completed = new Date(q.completedAt);
                return (completed - created) / (1000 * 60 * 60 * 24); // Days
            });

        return completionTimes.length > 0 ? 
            completionTimes.reduce((sum, time) => sum + time, 0) / completionTimes.length : 0;
    }

    // Identify failure patterns
    identifyFailurePatterns(failedQuests) {
        const patterns = [];

        if (failedQuests.length === 0) return patterns;

        // Analyze failure by difficulty
        const failuresByDifficulty = {};
        failedQuests.forEach(q => {
            failuresByDifficulty[q.difficulty] = (failuresByDifficulty[q.difficulty] || 0) + 1;
        });

        const mostFailedDifficulty = Object.keys(failuresByDifficulty)
            .reduce((a, b) => failuresByDifficulty[a] > failuresByDifficulty[b] ? a : b);

        if (failuresByDifficulty[mostFailedDifficulty] > 2) {
            patterns.push(`struggles_with_${mostFailedDifficulty}_quests`);
        }

        // Analyze failure by category
        const failuresByCategory = {};
        failedQuests.forEach(q => {
            failuresByCategory[q.category] = (failuresByCategory[q.category] || 0) + 1;
        });

        const mostFailedCategory = Object.keys(failuresByCategory)
            .reduce((a, b) => failuresByCategory[a] > failuresByCategory[b] ? a : b);

        if (failuresByCategory[mostFailedCategory] > 1) {
            patterns.push(`difficulty_with_${mostFailedCategory}_habits`);
        }

        // Check for timing patterns
        const recentFailures = failedQuests.slice(-5);
        if (recentFailures.length > 2) {
            patterns.push('recent_struggle_pattern');
        }

        return patterns;
    }

    // Identify user strengths
    identifyUserStrengths(questHistory, performance) {
        const strengths = [];

        // High completion rate
        if (performance.completionRate > 0.8) {
            strengths.push('excellent_completion_rate');
        }

        // Consistency
        if (performance.consistencyScore > 0.7) {
            strengths.push('highly_consistent');
        }

        // Challenge handling
        if (performance.challengeSuccessRate > 0.6) {
            strengths.push('handles_challenges_well');
        }

        // Long streaks
        if (performance.averageStreak > 5) {
            strengths.push('maintains_long_streaks');
        }

        // Category analysis
        const completedQuests = questHistory.filter(q => q.status === 'completed');
        const categorySuccess = {};
        
        completedQuests.forEach(q => {
            categorySuccess[q.category] = (categorySuccess[q.category] || 0) + 1;
        });

        const strongestCategory = Object.keys(categorySuccess)
            .reduce((a, b) => categorySuccess[a] > categorySuccess[b] ? a : b, '');

        if (strongestCategory && categorySuccess[strongestCategory] > 3) {
            strengths.push(`excels_at_${strongestCategory}`);
        }

        return strengths;
    }

    // Generate performance-based recommendations
    generatePerformanceRecommendations(performance) {
        const recommendations = [];

        // Burnout prevention
        if (performance.burnoutRisk) {
            recommendations.push({
                type: 'burnout_prevention',
                message: 'Consider taking easier quests to rebuild momentum',
                action: 'reduce_difficulty'
            });
        }

        // Pacing adjustments
        if (performance.questPacing === 'too_fast') {
            recommendations.push({
                type: 'pacing',
                message: 'Slow down to maintain sustainable progress',
                action: 'extend_quest_duration'
            });
        } else if (performance.questPacing === 'too_slow') {
            recommendations.push({
                type: 'pacing',
                message: 'Consider more frequent quest objectives',
                action: 'increase_frequency'
            });
        }

        // Challenge readiness
        if (performance.readyForChallenge && !performance.burnoutRisk) {
            recommendations.push({
                type: 'challenge',
                message: 'You\'re ready for more challenging quests',
                action: 'increase_difficulty'
            });
        }

        // Consistency improvement
        if (performance.consistencyScore < 0.4) {
            recommendations.push({
                type: 'consistency',
                message: 'Focus on building consistent habits',
                action: 'simplify_objectives'
            });
        }

        // Motivation boost
        if (performance.motivationLevel === 'low' || performance.motivationLevel === 'very_low') {
            recommendations.push({
                type: 'motivation',
                message: 'Try easier quests with immediate rewards',
                action: 'boost_rewards'
            });
        }

        return recommendations;
    }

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

    generateFallbackTitle(habit) {
        return `Quest: ${habit.title || 'Daily Practice'}`;
    }

    generateFallbackStoryline(habit) {
        return `Embark on a journey of personal growth through ${habit.title || 'your chosen practice'}. Every step forward brings you closer to your goals.`;
    }

    loadUserPerformanceData() {
        try {
            const data = localStorage.getItem('neurohabit_user_performance');
            if (data) {
                const performanceMap = JSON.parse(data);
                Object.keys(performanceMap).forEach(userId => {
                    this.userPerformanceData.set(userId, performanceMap[userId]);
                });
            }
        } catch (error) {
            console.error('Error loading user performance data:', error);
        }
    }

    saveUserPerformanceData() {
        try {
            const performanceMap = {};
            this.userPerformanceData.forEach((performance, userId) => {
                performanceMap[userId] = performance;
            });
            localStorage.setItem('neurohabit_user_performance', JSON.stringify(performanceMap));
        } catch (error) {
            console.error('Error saving user performance data:', error);
        }
    }

    // Public API Methods

    // Get user performance data
    getUserPerformance(userId) {
        return this.userPerformanceData.get(userId) || null;
    }

    // Update user performance data
    updateUserPerformance(userId, questHistory) {
        const performance = this.analyzeUserPerformance(userId, questHistory);
        this.saveUserPerformanceData();
        return performance;
    }

    // Check if user is ready for boss quest
    isReadyForBossQuest(userId) {
        const performance = this.getUserPerformance(userId);
        return performance?.readyForChallenge && performance?.completionRate > 0.8;
    }

    // Get recommended difficulty for user
    getRecommendedDifficulty(userId) {
        const performance = this.getUserPerformance(userId);
        if (!performance) return 'normal';
        
        if (performance.burnoutRisk) return 'easy';
        if (performance.readyForChallenge) return 'hard';
        return performance.preferredDifficulty || 'normal';
    }

    // Clear narrative cache
    clearCache() {
        this.narrativeCache.clear();
    }

    // Intelligent quest pacing for burnout prevention
    calculateOptimalQuestPacing(userId, currentQuests = []) {
        try {
            const performance = this.getUserPerformance(userId);
            if (!performance) return { recommended: 'normal', maxActive: 3 };

            const pacing = {
                recommended: 'normal',
                maxActive: 3,
                suggestedBreak: false,
                pacingReason: 'default'
            };

            // Adjust based on performance indicators
            if (performance.burnoutRisk) {
                pacing.recommended = 'slow';
                pacing.maxActive = 1;
                pacing.suggestedBreak = true;
                pacing.pacingReason = 'burnout_prevention';
            } else if (performance.motivationLevel === 'very_low') {
                pacing.recommended = 'gentle';
                pacing.maxActive = 2;
                pacing.pacingReason = 'motivation_recovery';
            } else if (performance.consistencyScore < 0.3) {
                pacing.recommended = 'steady';
                pacing.maxActive = 2;
                pacing.pacingReason = 'consistency_building';
            } else if (performance.readyForChallenge && performance.motivationLevel === 'high') {
                pacing.recommended = 'accelerated';
                pacing.maxActive = 5;
                pacing.pacingReason = 'high_performance';
            }

            // Consider current quest load
            const activeCount = currentQuests.filter(q => q.status === 'active').length;
            if (activeCount > pacing.maxActive) {
                pacing.suggestedBreak = true;
                pacing.pacingReason = 'overloaded';
            }

            return pacing;
        } catch (error) {
            console.error('Error calculating optimal quest pacing:', error);
            return { recommended: 'normal', maxActive: 3 };
        }
    }

    // Suggest quest break or rest period
    suggestQuestBreak(userId) {
        const performance = this.getUserPerformance(userId);
        if (!performance) return null;

        if (performance.burnoutRisk || performance.motivationLevel === 'very_low') {
            return {
                suggested: true,
                duration: performance.burnoutRisk ? 3 : 1, // days
                reason: performance.burnoutRisk ? 'burnout_prevention' : 'motivation_recovery',
                message: performance.burnoutRisk ? 
                    'Take a few days to recharge and come back stronger' :
                    'A short break might help restore your motivation'
            };
        }

        return { suggested: false };
    }

    // Generate recovery quest for users showing burnout signs
    generateRecoveryQuest(habit, userPerformance) {
        try {
            const recoveryHabit = {
                ...habit,
                frequencyCount: 1,
                frequencyPeriod: 'daily',
                difficulty: 'easy'
            };

            const title = `Gentle Return: ${habit.title}`;
            const storyline = `Welcome back, brave adventurer. The path to mastery includes moments of rest and gentle return. Today, simply reconnect with ${habit.title} at your own pace. There's no pressure, only the joy of beginning again.`;

            return {
                id: `recovery_${Date.now()}`,
                habitId: habit.id,
                title: title,
                storyline: storyline,
                category: habit.category,
                zone: this.determineQuestZone(habit.category),
                objective: {
                    type: 'completion',
                    target: 1,
                    current: 0,
                    timeframe: 'daily'
                },
                difficulty: 'easy',
                rewards: {
                    xp: 20, // Bonus XP for comeback
                    coins: 5,
                    badges: ['comeback_warrior'],
                    unlocks: []
                },
                status: 'active',
                createdAt: new Date().toISOString(),
                completedAt: null,
                resetCount: 0,
                isRecoveryQuest: true
            };
        } catch (error) {
            console.error('Error generating recovery quest:', error);
            return null;
        }
    }

    // Adaptive quest objective adjustment
    adjustQuestObjectiveForPerformance(originalObjective, userPerformance) {
        if (!userPerformance) return originalObjective;

        const adjusted = { ...originalObjective };

        // Reduce objectives for users at risk of burnout
        if (userPerformance.burnoutRisk) {
            adjusted.target = Math.max(1, Math.floor(originalObjective.target * 0.5));
        }
        // Reduce for low motivation
        else if (userPerformance.motivationLevel === 'very_low') {
            adjusted.target = Math.max(1, Math.floor(originalObjective.target * 0.7));
        }
        // Increase for high performers
        else if (userPerformance.readyForChallenge && userPerformance.motivationLevel === 'high') {
            adjusted.target = Math.ceil(originalObjective.target * 1.3);
        }

        return adjusted;
    }

    // Check if user should be offered a boss quest unlock
    shouldUnlockBossQuest(userId, questHistory) {
        const performance = this.getUserPerformance(userId);
        if (!performance) return false;

        // Strict requirements for boss quest unlock
        const requirements = {
            completionRate: performance.completionRate > 0.85,
            averageStreak: performance.averageStreak > 7,
            challengeSuccess: performance.challengeSuccessRate > 0.7,
            consistency: performance.consistencyScore > 0.6,
            recentPerformance: performance.recentPerformance > 0.8,
            noBurnout: !performance.burnoutRisk,
            highMotivation: performance.motivationLevel === 'high'
        };

        // Must meet at least 5 out of 7 requirements
        const metRequirements = Object.values(requirements).filter(Boolean).length;
        
        return metRequirements >= 5;
    }

    // Get story template for category and difficulty
    getStoryTemplate(category, difficulty) {
        const mappedCategory = this.mapHabitCategory(category);
        return this.storyTemplates[mappedCategory]?.[difficulty] || [];
    }
}

// Initialize AI Storyteller when dependencies are ready
function initializeAIStoryTeller() {
    window.aiStoryTeller = new AIStoryTeller();
    
    // Trigger initialization event
    document.dispatchEvent(new CustomEvent('aiStoryTellerReady', {
        detail: { aiStoryTeller: window.aiStoryTeller }
    }));
    
    console.log('AI Storyteller system initialized');
}

// Start initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeAIStoryTeller);

// Also try immediate initialization in case DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAIStoryTeller);
} else {
    initializeAIStoryTeller();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIStoryTeller;
}
// js/ai-curator.js - AI Curator Service for NeuroTribe Community

class AICurator {
    constructor() {
        this.sentimentKeywords = {
            positive: [
                'amazing', 'awesome', 'great', 'excellent', 'fantastic', 'wonderful', 'incredible',
                'proud', 'excited', 'happy', 'grateful', 'blessed', 'motivated', 'inspired',
                'accomplished', 'successful', 'breakthrough', 'progress', 'achievement', 'victory',
                'love', 'joy', 'peace', 'hope', 'confidence', 'strength', 'growth', 'improvement'
            ],
            negative: [
                'terrible', 'awful', 'horrible', 'hate', 'angry', 'frustrated', 'depressed',
                'hopeless', 'worthless', 'failure', 'stupid', 'useless', 'impossible', 'never',
                'can\'t', 'won\'t', 'quit', 'give up', 'stressed', 'overwhelmed', 'exhausted'
            ],
            neutral: [
                'okay', 'fine', 'normal', 'regular', 'usual', 'standard', 'average', 'typical'
            ]
        };

        this.tribeKeywords = {
            focus: ['focus', 'concentration', 'meditation', 'mindfulness', 'attention', 'clarity', 'deep work'],
            discipline: ['discipline', 'consistency', 'routine', 'habit', 'willpower', 'self-control', 'structure'],
            mindset: ['mindset', 'positive', 'gratitude', 'mental health', 'wellness', 'optimism', 'attitude'],
            energy: ['energy', 'exercise', 'fitness', 'workout', 'health', 'vitality', 'strength'],
            growth: ['growth', 'learning', 'skill', 'development', 'education', 'improvement', 'knowledge'],
            balance: ['balance', 'work-life', 'stress', 'relationships', 'harmony', 'peace', 'rest']
        };

        this.engagementFactors = {
            timeOfDay: {
                morning: 1.2,    // Higher engagement in morning
                afternoon: 1.0,  // Normal engagement
                evening: 0.8     // Lower engagement in evening
            },
            contentType: {
                achievement: 1.3,
                milestone: 1.2,
                reflection: 1.0,
                mission_update: 1.1,
                encouragement: 0.9
            },
            userActivity: {
                high: 1.2,
                medium: 1.0,
                low: 0.7,
                inactive: 0.3
            }
        };

        this.init();
    }

    init() {
        // Initialize AI models and data
        this.loadUserBehaviorPatterns();
        this.initializeRecommendationEngine();
    }

    // Load user behavior patterns for personalization
    loadUserBehaviorPatterns() {
        try {
            const patterns = localStorage.getItem('neurohabit_user_behavior_patterns');
            this.userBehaviorPatterns = patterns ? JSON.parse(patterns) : {
                preferredContentTypes: {},
                engagementTimes: {},
                interactionHistory: {},
                responsePatterns: {}
            };
        } catch (error) {
            console.error('Error loading user behavior patterns:', error);
            this.userBehaviorPatterns = {};
        }
    }

    // Initialize recommendation engine
    initializeRecommendationEngine() {
        this.recommendationEngine = {
            contentFilters: new Map(),
            userPreferences: new Map(),
            tribeAnalytics: new Map(),
            engagementPredictors: new Map()
        };
    }

    // Analyze user profile for tribe assignment
    analyzeTribeAssignment(userProfile) {
        try {
            const analysis = {
                recommendedTribe: null,
                confidence: 0,
                reasons: [],
                alternativeTribes: []
            };

            // Get user habits and goals
            const userHabits = this.extractUserHabits(userProfile);
            const userGoals = this.extractUserGoals(userProfile);
            const userPreferences = this.extractUserPreferences(userProfile);

            // Calculate tribe scores
            const tribeScores = this.calculateTribeScores(userHabits, userGoals, userPreferences);

            // Find best tribe match
            const sortedTribes = Object.entries(tribeScores)
                .sort(([,a], [,b]) => b.score - a.score);

            if (sortedTribes.length > 0) {
                const [bestTribeId, bestScore] = sortedTribes[0];
                
                analysis.recommendedTribe = bestTribeId;
                analysis.confidence = Math.min(bestScore.score / 10, 1.0); // Normalize to 0-1
                analysis.reasons = bestScore.reasons;
                
                // Get alternative tribes (top 3)
                analysis.alternativeTribes = sortedTribes.slice(1, 4).map(([tribeId, score]) => ({
                    tribeId,
                    score: score.score,
                    reasons: score.reasons.slice(0, 2) // Top 2 reasons
                }));
            }

            return analysis;
        } catch (error) {
            console.error('Error analyzing tribe assignment:', error);
            return {
                recommendedTribe: 'focus', // Default fallback
                confidence: 0.5,
                reasons: ['Default assignment based on general habit building'],
                alternativeTribes: []
            };
        }
    }

    // Extract user habits from profile
    extractUserHabits(userProfile) {
        const habits = [];
        
        // Get habits from various sources
        if (userProfile.habits) {
            habits.push(...userProfile.habits);
        }
        
        if (window.getUserHabits) {
            habits.push(...window.getUserHabits());
        }
        
        return habits.map(habit => ({
            name: habit.name || '',
            category: habit.category || '',
            description: habit.description || '',
            frequency: habit.frequency || 'daily',
            importance: habit.importance || 'medium'
        }));
    }

    // Extract user goals from profile
    extractUserGoals(userProfile) {
        const goals = [];
        
        if (userProfile.goals) {
            if (typeof userProfile.goals === 'string') {
                goals.push(userProfile.goals);
            } else if (Array.isArray(userProfile.goals)) {
                goals.push(...userProfile.goals);
            }
        }
        
        return goals;
    }

    // Extract user preferences from profile
    extractUserPreferences(userProfile) {
        return {
            coachingMode: userProfile.preferences?.coachingMode || 'balanced',
            motivationStyle: userProfile.preferences?.motivationStyle || 'encouraging',
            challengeLevel: userProfile.preferences?.challengeLevel || 'medium',
            focusAreas: userProfile.preferences?.focusAreas || []
        };
    }

    // Calculate tribe scores based on user data
    calculateTribeScores(userHabits, userGoals, userPreferences) {
        const tribeScores = {};
        
        // Initialize scores for each tribe
        Object.keys(this.tribeKeywords).forEach(tribeId => {
            tribeScores[tribeId] = {
                score: 0,
                reasons: []
            };
        });

        // Analyze habits
        userHabits.forEach(habit => {
            const habitText = `${habit.name} ${habit.description}`.toLowerCase();
            
            Object.entries(this.tribeKeywords).forEach(([tribeId, keywords]) => {
                keywords.forEach(keyword => {
                    if (habitText.includes(keyword)) {
                        const points = this.getHabitImportanceMultiplier(habit.importance) * 2;
                        tribeScores[tribeId].score += points;
                        tribeScores[tribeId].reasons.push(`Your "${habit.name}" habit aligns with ${tribeId} focus`);
                    }
                });
            });
        });

        // Analyze goals
        userGoals.forEach(goal => {
            const goalText = goal.toLowerCase();
            
            Object.entries(this.tribeKeywords).forEach(([tribeId, keywords]) => {
                keywords.forEach(keyword => {
                    if (goalText.includes(keyword)) {
                        tribeScores[tribeId].score += 1.5;
                        tribeScores[tribeId].reasons.push(`Your goals mention ${keyword}`);
                    }
                });
            });
        });

        // Analyze preferences
        if (userPreferences.coachingMode) {
            const modeMapping = {
                'growth': 'growth',
                'discipline': 'discipline',
                'balance': 'balance',
                'energy': 'energy'
            };
            
            const mappedTribe = modeMapping[userPreferences.coachingMode];
            if (mappedTribe && tribeScores[mappedTribe]) {
                tribeScores[mappedTribe].score += 2;
                tribeScores[mappedTribe].reasons.push(`Your coaching preference aligns with ${mappedTribe}`);
            }
        }

        // Remove duplicate reasons and limit to top 3
        Object.keys(tribeScores).forEach(tribeId => {
            tribeScores[tribeId].reasons = [...new Set(tribeScores[tribeId].reasons)].slice(0, 3);
        });

        return tribeScores;
    }

    // Get habit importance multiplier
    getHabitImportanceMultiplier(importance) {
        switch (importance) {
            case 'high': return 1.5;
            case 'medium': return 1.0;
            case 'low': return 0.7;
            default: return 1.0;
        }
    }

    // Curate feed content for personalized experience
    curateFeedContent(userId, tribeId, feedItems = []) {
        try {
            const userProfile = this.getUserProfile(userId);
            const userEngagement = this.getUserEngagementLevel(userId);
            
            // Filter and score feed items
            const scoredItems = feedItems
                .filter(item => this.isContentAppropriate(item))
                .map(item => ({
                    ...item,
                    curationScore: this.calculateContentScore(item, userProfile, userEngagement, tribeId)
                }))
                .sort((a, b) => b.curationScore - a.curationScore);

            // Apply diversity and freshness filters
            const curatedItems = this.applyDiversityFilters(scoredItems, userProfile);
            
            // Update user behavior patterns
            this.updateUserBehaviorPatterns(userId, curatedItems);
            
            return curatedItems;
        } catch (error) {
            console.error('Error curating feed content:', error);
            return feedItems; // Return original items as fallback
        }
    }

    // Check if content is appropriate for community
    isContentAppropriate(item) {
        const content = item.content?.text || '';
        const sentiment = this.analyzeSentiment(content);
        
        // Filter out negative content
        if (sentiment.score < -0.3) {
            return false;
        }
        
        // Check for inappropriate keywords
        const inappropriateKeywords = [
            'hate', 'stupid', 'worthless', 'failure', 'give up', 'quit',
            'impossible', 'never work', 'waste of time'
        ];
        
        const lowerContent = content.toLowerCase();
        return !inappropriateKeywords.some(keyword => lowerContent.includes(keyword));
    }

    // Calculate content score for personalization
    calculateContentScore(item, userProfile, userEngagement, tribeId) {
        let score = 0;
        
        // Base score from AI curation
        score += item.metadata?.aiCurationScore || 0;
        
        // Content type preference
        const contentTypeMultiplier = this.engagementFactors.contentType[item.type] || 1.0;
        score *= contentTypeMultiplier;
        
        // User engagement level
        const engagementMultiplier = this.engagementFactors.userActivity[userEngagement] || 1.0;
        score *= engagementMultiplier;
        
        // Time relevance (newer content gets higher score)
        const ageInHours = item.getAgeInHours ? item.getAgeInHours() : 0;
        const freshnessMultiplier = Math.max(0.3, 1 - (ageInHours / 48)); // Decay over 48 hours
        score *= freshnessMultiplier;
        
        // Tribe relevance
        if (item.tribeId === tribeId) {
            score *= 1.2; // Boost same-tribe content
        }
        
        // Encouragement count (social proof)
        const encouragements = item.metadata?.encouragements || 0;
        score += Math.log(encouragements + 1) * 0.5; // Logarithmic boost
        
        // Personal relevance based on user habits/goals
        const personalRelevance = this.calculatePersonalRelevance(item, userProfile);
        score *= (1 + personalRelevance);
        
        return Math.max(0, score);
    }

    // Calculate personal relevance of content to user
    calculatePersonalRelevance(item, userProfile) {
        const content = item.content?.text || '';
        const lowerContent = content.toLowerCase();
        
        let relevance = 0;
        
        // Check against user's tribe keywords
        if (userProfile.currentTribe?.tribeId) {
            const tribeKeywords = this.tribeKeywords[userProfile.currentTribe.tribeId] || [];
            tribeKeywords.forEach(keyword => {
                if (lowerContent.includes(keyword)) {
                    relevance += 0.1;
                }
            });
        }
        
        // Check against user habits
        const userHabits = this.extractUserHabits(userProfile);
        userHabits.forEach(habit => {
            const habitKeywords = habit.name.toLowerCase().split(' ');
            habitKeywords.forEach(keyword => {
                if (keyword.length > 3 && lowerContent.includes(keyword)) {
                    relevance += 0.05;
                }
            });
        });
        
        return Math.min(relevance, 0.5); // Cap at 50% boost
    }

    // Apply diversity filters to avoid echo chambers
    applyDiversityFilters(scoredItems, userProfile) {
        const diverseItems = [];
        const authorsSeen = new Set();
        const contentTypesSeen = new Map();
        
        for (const item of scoredItems) {
            // Limit items per author to avoid spam
            if (authorsSeen.has(item.authorId)) {
                if (authorsSeen.size < 3) continue; // Skip if we haven't seen enough different authors
            }
            
            // Ensure content type diversity
            const typeCount = contentTypesSeen.get(item.type) || 0;
            if (typeCount >= 3 && diverseItems.length > 10) continue; // Limit same type after 10 items
            
            diverseItems.push(item);
            authorsSeen.add(item.authorId);
            contentTypesSeen.set(item.type, typeCount + 1);
            
            // Limit total items
            if (diverseItems.length >= 50) break;
        }
        
        return diverseItems;
    }

    // Analyze sentiment of text content
    analyzeSentiment(text) {
        if (!text || typeof text !== 'string') {
            return { sentiment: 'neutral', score: 0, confidence: 0 };
        }
        
        const lowerText = text.toLowerCase();
        let positiveScore = 0;
        let negativeScore = 0;
        let totalWords = 0;
        
        // Count positive keywords
        this.sentimentKeywords.positive.forEach(keyword => {
            const matches = (lowerText.match(new RegExp(keyword, 'g')) || []).length;
            positiveScore += matches;
            totalWords += matches;
        });
        
        // Count negative keywords
        this.sentimentKeywords.negative.forEach(keyword => {
            const matches = (lowerText.match(new RegExp(keyword, 'g')) || []).length;
            negativeScore += matches;
            totalWords += matches;
        });
        
        // Calculate sentiment score (-1 to 1)
        const netScore = positiveScore - negativeScore;
        const normalizedScore = totalWords > 0 ? netScore / totalWords : 0;
        
        // Determine sentiment category
        let sentiment = 'neutral';
        if (normalizedScore > 0.2) sentiment = 'positive';
        else if (normalizedScore < -0.2) sentiment = 'negative';
        
        // Calculate confidence based on keyword density
        const wordCount = lowerText.split(' ').length;
        const confidence = Math.min(totalWords / Math.max(wordCount, 1), 1);
        
        return {
            sentiment,
            score: normalizedScore,
            confidence,
            positiveWords: positiveScore,
            negativeWords: negativeScore
        };
    }

    // Validate content for community standards
    validateContent(content) {
        try {
            const validation = {
                approved: true,
                score: 1.0,
                issues: [],
                suggestions: []
            };
            
            const text = content.text || '';
            
            // Check text length
            if (text.length > 280) {
                validation.approved = false;
                validation.issues.push('Text exceeds 280 character limit');
            }
            
            // Analyze sentiment
            const sentiment = this.analyzeSentiment(text);
            validation.score = Math.max(0, sentiment.score + 0.5); // Convert -1,1 to 0,1
            
            if (sentiment.sentiment === 'negative' && sentiment.confidence > 0.3) {
                validation.approved = false;
                validation.issues.push('Content contains negative sentiment');
                validation.suggestions.push('Try rephrasing with more positive language');
            }
            
            // Check for spam patterns
            if (this.detectSpamPatterns(text)) {
                validation.approved = false;
                validation.issues.push('Content appears to be spam');
            }
            
            // Check for inappropriate content
            if (!this.isContentAppropriate({ content: { text } })) {
                validation.approved = false;
                validation.issues.push('Content violates community guidelines');
            }
            
            // Provide suggestions for improvement
            if (validation.score < 0.7) {
                validation.suggestions.push('Consider adding more positive or encouraging language');
            }
            
            if (text.length < 10) {
                validation.suggestions.push('Consider adding more detail to help others');
            }
            
            return validation;
        } catch (error) {
            console.error('Error validating content:', error);
            return {
                approved: false,
                score: 0,
                issues: ['Error processing content'],
                suggestions: []
            };
        }
    }

    // Detect spam patterns in content
    detectSpamPatterns(text) {
        const spamIndicators = [
            /(.)\1{4,}/g, // Repeated characters (aaaaa)
            /[A-Z]{10,}/g, // Excessive caps
            /(http|www)\./gi, // URLs
            /\b(\w+)\s+\1\b/gi, // Repeated words
            /[!]{3,}/g, // Excessive exclamation marks
        ];
        
        return spamIndicators.some(pattern => pattern.test(text));
    }

    // Generate motivational prompts for tribes
    generateMotivationalPrompts(tribeId) {
        const prompts = {
            focus: [
                "Take a moment to center yourself and focus on what matters most today.",
                "Your attention is your superpower. How will you use it today?",
                "Deep work creates deep results. What will you dive into?",
                "Mindfulness isn't just meditation - it's bringing awareness to everything you do."
            ],
            discipline: [
                "Consistency beats perfection every time. What small step will you take today?",
                "Your future self is counting on the choices you make right now.",
                "Discipline is choosing between what you want now and what you want most.",
                "Every habit is a vote for the person you want to become."
            ],
            mindset: [
                "Your thoughts shape your reality. What positive thought will you focus on today?",
                "Gratitude turns what we have into enough. What are you grateful for?",
                "Growth happens outside your comfort zone. What will you try today?",
                "You have the power to reframe any situation. How will you choose to see today?"
            ],
            energy: [
                "Your body is your temple. How will you honor it today?",
                "Energy flows where attention goes. What energizes you most?",
                "Movement is medicine. How will you move your body today?",
                "Fuel your body with intention. What nourishing choice will you make?"
            ],
            growth: [
                "Learning never stops. What new thing will you discover today?",
                "Every expert was once a beginner. What skill are you developing?",
                "Knowledge without action is just information. How will you apply what you know?",
                "Your potential is unlimited. What will you unlock today?"
            ],
            balance: [
                "Balance isn't perfect - it's intentional. What needs your attention today?",
                "Rest is not a reward for work completed, but a requirement for work to continue.",
                "Boundaries are not walls, they're gates with you as the gatekeeper.",
                "Harmony comes from aligning your actions with your values."
            ]
        };
        
        const tribePrompts = prompts[tribeId] || prompts.focus;
        const randomIndex = Math.floor(Math.random() * tribePrompts.length);
        
        return {
            prompt: tribePrompts[randomIndex],
            tribeId,
            timestamp: new Date().toISOString(),
            type: 'motivational'
        };
    }

    // Detect user inactivity and generate re-engagement recommendations
    detectInactivity(userId) {
        try {
            const userProfile = this.getUserProfile(userId);
            const lastEngagement = new Date(userProfile.lastEngagement || Date.now());
            const daysSinceEngagement = Math.floor((Date.now() - lastEngagement) / (1000 * 60 * 60 * 24));
            
            const recommendations = {
                isInactive: daysSinceEngagement >= 7,
                daysSinceEngagement,
                urgencyLevel: this.getInactivityUrgencyLevel(daysSinceEngagement),
                recommendations: []
            };
            
            if (recommendations.isInactive) {
                recommendations.recommendations = this.generateReengagementRecommendations(userProfile, daysSinceEngagement);
            }
            
            return recommendations;
        } catch (error) {
            console.error('Error detecting inactivity:', error);
            return { isInactive: false, recommendations: [] };
        }
    }

    // Get inactivity urgency level
    getInactivityUrgencyLevel(daysSinceEngagement) {
        if (daysSinceEngagement >= 30) return 'critical';
        if (daysSinceEngagement >= 14) return 'high';
        if (daysSinceEngagement >= 7) return 'medium';
        return 'low';
    }

    // Generate re-engagement recommendations
    generateReengagementRecommendations(userProfile, daysSinceEngagement) {
        const recommendations = [];
        const tribeId = userProfile.currentTribe?.tribeId || 'focus';
        
        // Personalized motivational message
        const motivationalPrompt = this.generateMotivationalPrompts(tribeId);
        recommendations.push({
            type: 'motivational_message',
            content: motivationalPrompt.prompt,
            priority: 'high'
        });
        
        // Suggest easy wins
        recommendations.push({
            type: 'easy_win',
            content: 'Start with just 5 minutes today. Small steps lead to big changes.',
            priority: 'high'
        });
        
        // Community connection
        recommendations.push({
            type: 'community_connection',
            content: `Your ${userProfile.currentTribe?.tribeName || 'tribe'} misses you! Check out what others have been achieving.`,
            priority: 'medium'
        });
        
        // Mission suggestion
        if (daysSinceEngagement < 14) {
            recommendations.push({
                type: 'mission_suggestion',
                content: 'Join a collaborative mission to get back on track with others.',
                priority: 'medium'
            });
        }
        
        // Habit reminder
        recommendations.push({
            type: 'habit_reminder',
            content: 'Remember why you started. Your goals are still waiting for you.',
            priority: 'low'
        });
        
        return recommendations;
    }

    // Get user profile (helper method)
    getUserProfile(userId) {
        if (window.neuroTribeStorageManager) {
            return window.neuroTribeStorageManager.loadTribeProfile();
        }
        return { userId, lastEngagement: new Date().toISOString() };
    }

    // Get user engagement level
    getUserEngagementLevel(userId) {
        const userProfile = this.getUserProfile(userId);
        if (userProfile.getEngagementLevel) {
            return userProfile.getEngagementLevel();
        }
        return 'medium'; // Default
    }

    // Update user behavior patterns for learning
    updateUserBehaviorPatterns(userId, curatedItems) {
        try {
            // Track content type preferences
            curatedItems.forEach(item => {
                const contentType = item.type;
                if (!this.userBehaviorPatterns.preferredContentTypes[contentType]) {
                    this.userBehaviorPatterns.preferredContentTypes[contentType] = 0;
                }
                this.userBehaviorPatterns.preferredContentTypes[contentType]++;
            });
            
            // Save updated patterns
            localStorage.setItem('neurohabit_user_behavior_patterns', 
                JSON.stringify(this.userBehaviorPatterns));
        } catch (error) {
            console.error('Error updating user behavior patterns:', error);
        }
    }

    // Get content recommendations for user
    getContentRecommendations(userId, tribeId, limit = 10) {
        try {
            const userProfile = this.getUserProfile(userId);
            const recommendations = [];
            
            // Generate different types of recommendations
            const motivationalPrompt = this.generateMotivationalPrompts(tribeId);
            recommendations.push({
                type: 'motivational',
                content: motivationalPrompt,
                score: 0.9
            });
            
            // Add mission recommendations
            if (window.neuroTribeStorageManager) {
                const missions = window.neuroTribeStorageManager.loadMissions();
                const activeMissions = missions.filter(m => m.status === 'active' && m.tribeId === tribeId);
                
                activeMissions.slice(0, 2).forEach(mission => {
                    recommendations.push({
                        type: 'mission',
                        content: mission,
                        score: 0.8
                    });
                });
            }
            
            // Sort by score and limit
            return recommendations
                .sort((a, b) => b.score - a.score)
                .slice(0, limit);
        } catch (error) {
            console.error('Error getting content recommendations:', error);
            return [];
        }
    }
}

// Create global instance
window.aiCurator = new AICurator();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AICurator;
}
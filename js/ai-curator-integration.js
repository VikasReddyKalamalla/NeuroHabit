// js/ai-curator-integration.js - Integration layer for AI Curator and Content Moderation

class AICuratorIntegration {
    constructor() {
        this.aiCurator = null;
        this.contentModeration = null;
        this.initialized = false;
        
        this.init();
    }

    async init() {
        try {
            // Wait for dependencies to be available
            await this.waitForDependencies();
            
            this.aiCurator = window.aiCurator;
            this.contentModeration = window.contentModerationSystem;
            
            this.initialized = true;
            
            // Set up event listeners
            this.setupEventListeners();
            
            console.log('AI Curator Integration initialized successfully');
        } catch (error) {
            console.error('Error initializing AI Curator Integration:', error);
        }
    }

    // Wait for required dependencies to load
    waitForDependencies() {
        return new Promise((resolve) => {
            const checkDependencies = () => {
                if (window.aiCurator && window.contentModerationSystem) {
                    resolve();
                } else {
                    setTimeout(checkDependencies, 100);
                }
            };
            checkDependencies();
        });
    }

    // Set up event listeners for integration
    setupEventListeners() {
        // Listen for content submission events
        document.addEventListener('contentSubmitted', (event) => {
            this.handleContentSubmission(event.detail);
        });

        // Listen for user engagement events
        document.addEventListener('userEngagement', (event) => {
            this.handleUserEngagement(event.detail);
        });

        // Listen for tribe changes
        document.addEventListener('tribeChanged', (event) => {
            this.handleTribeChange(event.detail);
        });
    }

    // Handle content submission with integrated AI curation and moderation
    async handleContentSubmission(submissionData) {
        try {
            const { content, authorId, tribeId } = submissionData;
            
            // Step 1: Content Moderation
            const moderationResult = this.contentModeration.validateContent(content, authorId);
            
            if (!moderationResult.approved) {
                // Content rejected by moderation
                this.dispatchContentEvent('contentRejected', {
                    contentId: submissionData.contentId,
                    authorId,
                    reason: 'moderation_failed',
                    issues: moderationResult.issues,
                    suggestions: moderationResult.suggestions
                });
                return moderationResult;
            }

            // Step 2: AI Curation Enhancement
            const curationResult = await this.enhanceContentWithAI(content, authorId, tribeId);
            
            // Step 3: Create enhanced feed item
            const enhancedContent = this.createEnhancedFeedItem(content, curationResult, moderationResult);
            
            // Step 4: Determine content distribution
            const distributionPlan = this.createDistributionPlan(enhancedContent, tribeId);
            
            // Dispatch success event
            this.dispatchContentEvent('contentApproved', {
                contentId: submissionData.contentId,
                enhancedContent,
                distributionPlan,
                moderationScore: moderationResult.score,
                curationScore: curationResult.score
            });
            
            return {
                approved: true,
                enhancedContent,
                distributionPlan,
                moderationResult,
                curationResult
            };
        } catch (error) {
            console.error('Error handling content submission:', error);
            return {
                approved: false,
                error: 'Processing error occurred'
            };
        }
    }

    // Enhance content with AI curation
    async enhanceContentWithAI(content, authorId, tribeId) {
        try {
            // Analyze sentiment
            const sentimentAnalysis = this.aiCurator.analyzeSentiment(content.text || '');
            
            // Get personalization score
            const userProfile = this.aiCurator.getUserProfile(authorId);
            const personalizationScore = this.calculatePersonalizationScore(content, userProfile);
            
            // Generate content tags
            const contentTags = this.generateContentTags(content, tribeId);
            
            // Calculate engagement prediction
            const engagementPrediction = this.predictEngagement(content, sentimentAnalysis, personalizationScore);
            
            // Generate content suggestions
            const suggestions = this.generateContentSuggestions(content, sentimentAnalysis);
            
            return {
                sentimentAnalysis,
                personalizationScore,
                contentTags,
                engagementPrediction,
                suggestions,
                score: this.calculateOverallCurationScore(sentimentAnalysis, personalizationScore, engagementPrediction)
            };
        } catch (error) {
            console.error('Error enhancing content with AI:', error);
            return {
                score: 0.5,
                error: 'AI enhancement failed'
            };
        }
    }

    // Calculate personalization score for content
    calculatePersonalizationScore(content, userProfile) {
        let score = 0.5; // Base score
        
        if (!userProfile || !content.text) return score;
        
        const contentText = content.text.toLowerCase();
        const tribeId = userProfile.currentTribe?.tribeId;
        
        // Check tribe relevance
        if (tribeId && this.aiCurator.tribeKeywords[tribeId]) {
            const tribeKeywords = this.aiCurator.tribeKeywords[tribeId];
            const matchingKeywords = tribeKeywords.filter(keyword => 
                contentText.includes(keyword)
            );
            score += matchingKeywords.length * 0.1;
        }
        
        // Check user habit relevance
        const userHabits = this.aiCurator.extractUserHabits(userProfile);
        userHabits.forEach(habit => {
            const habitKeywords = habit.name.toLowerCase().split(' ');
            habitKeywords.forEach(keyword => {
                if (keyword.length > 3 && contentText.includes(keyword)) {
                    score += 0.05;
                }
            });
        });
        
        return Math.min(1.0, score);
    }

    // Generate content tags based on AI analysis
    generateContentTags(content, tribeId) {
        const tags = [];
        const contentText = (content.text || '').toLowerCase();
        
        // Add tribe-specific tags
        if (this.aiCurator.tribeKeywords[tribeId]) {
            this.aiCurator.tribeKeywords[tribeId].forEach(keyword => {
                if (contentText.includes(keyword)) {
                    tags.push(keyword);
                }
            });
        }
        
        // Add content type tags
        if (contentText.includes('streak') || contentText.includes('day')) {
            tags.push('streak');
        }
        if (contentText.includes('goal') || contentText.includes('target')) {
            tags.push('goal');
        }
        if (contentText.includes('challenge') || contentText.includes('difficult')) {
            tags.push('challenge');
        }
        if (contentText.includes('success') || contentText.includes('achieved')) {
            tags.push('success');
        }
        
        // Add sentiment tags
        const sentiment = this.aiCurator.analyzeSentiment(content.text);
        tags.push(`sentiment-${sentiment.sentiment}`);
        
        return [...new Set(tags)]; // Remove duplicates
    }

    // Predict engagement level for content
    predictEngagement(content, sentimentAnalysis, personalizationScore) {
        let engagementScore = 0.5; // Base score
        
        // Sentiment impact
        if (sentimentAnalysis.sentiment === 'positive') {
            engagementScore += 0.2;
        } else if (sentimentAnalysis.sentiment === 'negative') {
            engagementScore -= 0.1;
        }
        
        // Personalization impact
        engagementScore += personalizationScore * 0.3;
        
        // Content length impact (optimal around 100-200 characters)
        const textLength = (content.text || '').length;
        if (textLength >= 50 && textLength <= 250) {
            engagementScore += 0.1;
        } else if (textLength > 250) {
            engagementScore -= 0.05;
        }
        
        // Voice note bonus
        if (content.voiceNote) {
            engagementScore += 0.15;
        }
        
        // Time of day factor
        const hour = new Date().getHours();
        if (hour >= 6 && hour <= 10) { // Morning boost
            engagementScore *= 1.1;
        } else if (hour >= 18 && hour <= 22) { // Evening boost
            engagementScore *= 1.05;
        }
        
        return {
            score: Math.max(0, Math.min(1, engagementScore)),
            predictedLikes: Math.round(engagementScore * 20),
            predictedComments: Math.round(engagementScore * 5),
            viralPotential: engagementScore > 0.8 ? 'high' : engagementScore > 0.6 ? 'medium' : 'low'
        };
    }

    // Generate content improvement suggestions
    generateContentSuggestions(content, sentimentAnalysis) {
        const suggestions = [];
        const text = content.text || '';
        
        // Length suggestions
        if (text.length < 30) {
            suggestions.push({
                type: 'length',
                message: 'Consider adding more detail to help others connect with your experience',
                priority: 'medium'
            });
        } else if (text.length > 250) {
            suggestions.push({
                type: 'length',
                message: 'Consider shortening your message for better engagement',
                priority: 'low'
            });
        }
        
        // Sentiment suggestions
        if (sentimentAnalysis.sentiment === 'negative') {
            suggestions.push({
                type: 'sentiment',
                message: 'Try adding what you learned or how you plan to improve',
                priority: 'high'
            });
        } else if (sentimentAnalysis.sentiment === 'neutral') {
            suggestions.push({
                type: 'sentiment',
                message: 'Consider sharing how this made you feel or what motivated you',
                priority: 'medium'
            });
        }
        
        // Engagement suggestions
        if (!text.includes('?') && text.length > 50) {
            suggestions.push({
                type: 'engagement',
                message: 'Consider asking a question to encourage community interaction',
                priority: 'low'
            });
        }
        
        // Hashtag suggestions
        if (!text.includes('#') && text.length > 30) {
            suggestions.push({
                type: 'hashtag',
                message: 'Add relevant hashtags to help others find your content',
                priority: 'low'
            });
        }
        
        return suggestions;
    }

    // Calculate overall curation score
    calculateOverallCurationScore(sentimentAnalysis, personalizationScore, engagementPrediction) {
        let score = 0;
        
        // Sentiment contribution (30%)
        const sentimentScore = sentimentAnalysis.sentiment === 'positive' ? 1 : 
                             sentimentAnalysis.sentiment === 'neutral' ? 0.7 : 0.3;
        score += sentimentScore * 0.3;
        
        // Personalization contribution (40%)
        score += personalizationScore * 0.4;
        
        // Engagement prediction contribution (30%)
        score += engagementPrediction.score * 0.3;
        
        return Math.max(0, Math.min(1, score));
    }

    // Create enhanced feed item with AI insights
    createEnhancedFeedItem(originalContent, curationResult, moderationResult) {
        return {
            ...originalContent,
            aiEnhancements: {
                curationScore: curationResult.score,
                sentimentAnalysis: curationResult.sentimentAnalysis,
                personalizationScore: curationResult.personalizationScore,
                contentTags: curationResult.contentTags,
                engagementPrediction: curationResult.engagementPrediction,
                suggestions: curationResult.suggestions
            },
            moderationData: {
                score: moderationResult.score,
                confidence: moderationResult.confidence,
                autoApproved: moderationResult.autoApproved,
                warnings: moderationResult.warnings
            },
            metadata: {
                ...originalContent.metadata,
                aiCurationScore: curationResult.score,
                moderationScore: moderationResult.score,
                enhancedAt: new Date().toISOString()
            }
        };
    }

    // Create content distribution plan
    createDistributionPlan(enhancedContent, tribeId) {
        const plan = {
            primaryAudience: tribeId,
            secondaryAudiences: [],
            distributionChannels: ['tribe_feed'],
            priority: 'normal',
            scheduledTime: new Date().toISOString(),
            boostRecommended: false
        };
        
        // Determine if content should be cross-promoted
        const curationScore = enhancedContent.aiEnhancements.curationScore;
        const engagementPrediction = enhancedContent.aiEnhancements.engagementPrediction;
        
        if (curationScore > 0.8 && engagementPrediction.viralPotential === 'high') {
            plan.distributionChannels.push('global_feed');
            plan.priority = 'high';
            plan.boostRecommended = true;
        } else if (curationScore > 0.6) {
            plan.distributionChannels.push('related_tribes');
            plan.priority = 'medium';
        }
        
        // Add timing optimization
        const hour = new Date().getHours();
        if (hour < 6 || hour > 23) {
            // Schedule for better time
            const scheduledDate = new Date();
            scheduledDate.setHours(8, 0, 0, 0);
            if (scheduledDate <= new Date()) {
                scheduledDate.setDate(scheduledDate.getDate() + 1);
            }
            plan.scheduledTime = scheduledDate.toISOString();
        }
        
        return plan;
    }

    // Handle user engagement events
    handleUserEngagement(engagementData) {
        try {
            const { userId, contentId, engagementType, tribeId } = engagementData;
            
            // Update AI learning based on engagement
            this.updateAILearning(userId, contentId, engagementType);
            
            // Update user reputation if needed
            if (engagementType === 'encourage') {
                this.contentModeration.updateUserReputation(userId, { approved: true });
            }
            
            // Generate follow-up recommendations
            const recommendations = this.generateFollowUpRecommendations(userId, engagementType, tribeId);
            
            if (recommendations.length > 0) {
                this.dispatchContentEvent('recommendationsGenerated', {
                    userId,
                    recommendations
                });
            }
        } catch (error) {
            console.error('Error handling user engagement:', error);
        }
    }

    // Update AI learning based on user interactions
    updateAILearning(userId, contentId, engagementType) {
        // This would update machine learning models in a real system
        // For now, we'll update user behavior patterns
        
        try {
            const patterns = JSON.parse(localStorage.getItem('neurohabit_user_behavior_patterns') || '{}');
            
            if (!patterns[userId]) {
                patterns[userId] = {
                    engagementHistory: [],
                    preferences: {},
                    lastUpdated: new Date().toISOString()
                };
            }
            
            patterns[userId].engagementHistory.push({
                contentId,
                engagementType,
                timestamp: new Date().toISOString()
            });
            
            // Keep only last 100 interactions
            if (patterns[userId].engagementHistory.length > 100) {
                patterns[userId].engagementHistory = patterns[userId].engagementHistory.slice(-100);
            }
            
            patterns[userId].lastUpdated = new Date().toISOString();
            
            localStorage.setItem('neurohabit_user_behavior_patterns', JSON.stringify(patterns));
        } catch (error) {
            console.error('Error updating AI learning:', error);
        }
    }

    // Generate follow-up recommendations based on engagement
    generateFollowUpRecommendations(userId, engagementType, tribeId) {
        const recommendations = [];
        
        try {
            if (engagementType === 'encourage') {
                // Suggest similar content to encourage
                recommendations.push({
                    type: 'similar_content',
                    message: 'You might also want to encourage these posts',
                    priority: 'low'
                });
            } else if (engagementType === 'share_reflection') {
                // Suggest joining a mission
                recommendations.push({
                    type: 'join_mission',
                    message: 'Ready for a challenge? Join a collaborative mission!',
                    priority: 'medium'
                });
            }
            
            // Generate tribe-specific recommendations
            const tribeRecommendations = this.aiCurator.generateMotivationalPrompts(tribeId);
            if (tribeRecommendations) {
                recommendations.push({
                    type: 'motivational',
                    message: tribeRecommendations.prompt,
                    priority: 'medium'
                });
            }
        } catch (error) {
            console.error('Error generating follow-up recommendations:', error);
        }
        
        return recommendations;
    }

    // Handle tribe changes
    handleTribeChange(tribeChangeData) {
        try {
            const { userId, oldTribe, newTribe } = tribeChangeData;
            
            // Generate welcome content for new tribe
            const welcomeContent = this.generateTribeWelcomeContent(newTribe.tribeId);
            
            // Update user's content curation preferences
            this.updateCurationPreferences(userId, newTribe.tribeId);
            
            // Dispatch tribe welcome event
            this.dispatchContentEvent('tribeWelcome', {
                userId,
                newTribe,
                welcomeContent
            });
        } catch (error) {
            console.error('Error handling tribe change:', error);
        }
    }

    // Generate welcome content for new tribe members
    generateTribeWelcomeContent(tribeId) {
        const welcomeMessages = {
            focus: "Welcome to the Focus Tribe! 🎯 Here we celebrate deep work, mindfulness, and the power of concentrated effort.",
            discipline: "Welcome to the Discipline Tribe! ⚡ Consistency is our superpower - let's build unstoppable habits together.",
            mindset: "Welcome to the Mindset Tribe! 🧠 Your thoughts shape your reality - let's cultivate positivity and growth.",
            energy: "Welcome to the Energy Tribe! 💪 Fuel your body, energize your life - let's get moving together!",
            growth: "Welcome to the Growth Tribe! 📚 Every day is a chance to learn something new - let's grow together!",
            balance: "Welcome to the Balance Tribe! ⚖️ Harmony in all things - let's find your perfect balance."
        };
        
        return {
            message: welcomeMessages[tribeId] || welcomeMessages.focus,
            tips: this.getTribeSpecificTips(tribeId),
            suggestedActions: this.getSuggestedActions(tribeId)
        };
    }

    // Get tribe-specific tips
    getTribeSpecificTips(tribeId) {
        const tips = {
            focus: [
                "Try the Pomodoro Technique for better concentration",
                "Create a distraction-free environment",
                "Practice mindfulness meditation daily"
            ],
            discipline: [
                "Start with tiny habits that are easy to maintain",
                "Use habit stacking to build routines",
                "Track your consistency to stay motivated"
            ],
            mindset: [
                "Practice gratitude journaling",
                "Reframe negative thoughts positively",
                "Celebrate small wins daily"
            ],
            energy: [
                "Move your body for at least 30 minutes daily",
                "Stay hydrated throughout the day",
                "Prioritize quality sleep"
            ],
            growth: [
                "Read or learn something new daily",
                "Set specific learning goals",
                "Apply what you learn immediately"
            ],
            balance: [
                "Set clear boundaries between work and personal time",
                "Schedule regular breaks and rest",
                "Practice saying no to maintain balance"
            ]
        };
        
        return tips[tribeId] || tips.focus;
    }

    // Get suggested actions for new tribe members
    getSuggestedActions(tribeId) {
        return [
            "Share your first reflection with the tribe",
            "Encourage a fellow tribe member",
            "Join an active collaborative mission",
            "Set a tribe-specific goal"
        ];
    }

    // Update curation preferences for user
    updateCurationPreferences(userId, tribeId) {
        try {
            const preferences = JSON.parse(localStorage.getItem('neurohabit_curation_preferences') || '{}');
            
            preferences[userId] = {
                primaryTribe: tribeId,
                contentPreferences: this.aiCurator.tribeKeywords[tribeId] || [],
                lastUpdated: new Date().toISOString()
            };
            
            localStorage.setItem('neurohabit_curation_preferences', JSON.stringify(preferences));
        } catch (error) {
            console.error('Error updating curation preferences:', error);
        }
    }

    // Dispatch content-related events
    dispatchContentEvent(eventType, eventData) {
        document.dispatchEvent(new CustomEvent(eventType, {
            detail: eventData
        }));
    }

    // Public API methods
    
    // Process content submission
    async processContentSubmission(content, authorId, tribeId) {
        if (!this.initialized) {
            throw new Error('AI Curator Integration not initialized');
        }
        
        return await this.handleContentSubmission({
            content,
            authorId,
            tribeId,
            contentId: `content_${Date.now()}_${authorId}`
        });
    }

    // Get content recommendations for user
    getPersonalizedRecommendations(userId, tribeId, limit = 10) {
        if (!this.initialized) {
            return [];
        }
        
        return this.aiCurator.getContentRecommendations(userId, tribeId, limit);
    }

    // Validate content before submission
    validateContentBeforeSubmission(content, authorId) {
        if (!this.initialized) {
            return { approved: false, error: 'System not initialized' };
        }
        
        return this.contentModeration.validateContent(content, authorId);
    }

    // Get user moderation status
    getUserModerationStatus(userId) {
        if (!this.initialized) {
            return null;
        }
        
        return this.contentModeration.getUserModerationSummary(userId);
    }
}

// Create global instance
window.aiCuratorIntegration = new AICuratorIntegration();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AICuratorIntegration;
}
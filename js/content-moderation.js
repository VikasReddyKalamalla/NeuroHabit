// js/content-moderation.js - Content Validation and Moderation System

class ContentModerationSystem {
    constructor() {
        this.moderationRules = {
            textLength: {
                min: 1,
                max: 280,
                voiceNoteMax: 60 // seconds
            },
            bannedWords: [
                // Profanity and inappropriate content
                'hate', 'stupid', 'idiot', 'loser', 'worthless', 'pathetic',
                // Spam indicators
                'click here', 'buy now', 'limited time', 'act fast',
                // Harmful content
                'self-harm', 'suicide', 'kill myself', 'end it all'
            ],
            spamPatterns: [
                /(.)\1{5,}/g, // Repeated characters (aaaaaa)
                /[A-Z]{15,}/g, // Excessive caps
                /(http|https|www)\./gi, // URLs
                /\b(\w+)\s+\1\s+\1\b/gi, // Triple repeated words
                /[!]{4,}/g, // Excessive exclamation marks
                /[?]{3,}/g, // Excessive question marks
                /\d{10,}/g, // Long number sequences (phone numbers, etc.)
            ],
            positiveKeywords: [
                'progress', 'growth', 'achievement', 'success', 'improvement',
                'grateful', 'thankful', 'proud', 'accomplished', 'motivated',
                'inspired', 'encouraged', 'supported', 'helped', 'learned'
            ],
            negativeKeywords: [
                'failure', 'hopeless', 'useless', 'terrible', 'awful',
                'hate', 'angry', 'frustrated', 'depressed', 'overwhelmed',
                'stressed', 'anxious', 'worried', 'scared', 'confused'
            ]
        };

        this.moderationHistory = new Map();
        this.userReputationScores = new Map();
        this.flaggedContent = new Map();
        
        this.init();
    }

    init() {
        this.loadModerationData();
        this.initializeReputationSystem();
    }

    // Load moderation data from storage
    loadModerationData() {
        try {
            const moderationData = localStorage.getItem('neurohabit_moderation_data');
            if (moderationData) {
                const data = JSON.parse(moderationData);
                this.moderationHistory = new Map(data.moderationHistory || []);
                this.userReputationScores = new Map(data.userReputationScores || []);
                this.flaggedContent = new Map(data.flaggedContent || []);
            }
        } catch (error) {
            console.error('Error loading moderation data:', error);
        }
    }

    // Save moderation data to storage
    saveModerationData() {
        try {
            const data = {
                moderationHistory: Array.from(this.moderationHistory.entries()),
                userReputationScores: Array.from(this.userReputationScores.entries()),
                flaggedContent: Array.from(this.flaggedContent.entries()),
                lastUpdated: new Date().toISOString()
            };
            localStorage.setItem('neurohabit_moderation_data', JSON.stringify(data));
        } catch (error) {
            console.error('Error saving moderation data:', error);
        }
    }

    // Initialize reputation system
    initializeReputationSystem() {
        this.reputationThresholds = {
            trusted: 100,    // Can post without pre-approval
            established: 50, // Reduced moderation
            new: 10,         // Standard moderation
            flagged: -10,    // Increased scrutiny
            banned: -50      // Cannot post
        };
    }

    // Validate content before posting
    validateContent(content, authorId) {
        try {
            const validation = {
                approved: true,
                confidence: 1.0,
                issues: [],
                warnings: [],
                suggestions: [],
                moderationRequired: false,
                autoApproved: false,
                score: 0
            };

            // Check basic requirements
            this.validateBasicRequirements(content, validation);
            
            // Check for banned words and inappropriate content
            this.checkBannedContent(content, validation);
            
            // Check for spam patterns
            this.checkSpamPatterns(content, validation);
            
            // Analyze sentiment and tone
            this.analyzeSentimentForModeration(content, validation);
            
            // Check user reputation
            this.applyReputationModeration(authorId, validation);
            
            // Calculate overall moderation score
            validation.score = this.calculateModerationScore(validation);
            
            // Determine final approval status
            this.determineFinalApproval(validation);
            
            // Record moderation decision
            this.recordModerationDecision(content, authorId, validation);
            
            return validation;
        } catch (error) {
            console.error('Error validating content:', error);
            return {
                approved: false,
                confidence: 0,
                issues: ['Error processing content for moderation'],
                moderationRequired: true,
                score: 0
            };
        }
    }

    // Validate basic content requirements
    validateBasicRequirements(content, validation) {
        const text = content.text || '';
        
        // Check text length
        if (text.length < this.moderationRules.textLength.min) {
            validation.approved = false;
            validation.issues.push('Content is too short');
        }
        
        if (text.length > this.moderationRules.textLength.max) {
            validation.approved = false;
            validation.issues.push(`Content exceeds ${this.moderationRules.textLength.max} character limit`);
        }
        
        // Check voice note duration
        if (content.voiceNote && content.voiceNoteDuration > this.moderationRules.textLength.voiceNoteMax) {
            validation.approved = false;
            validation.issues.push(`Voice note exceeds ${this.moderationRules.textLength.voiceNoteMax} second limit`);
        }
        
        // Check for empty content
        if (!text.trim() && !content.voiceNote) {
            validation.approved = false;
            validation.issues.push('Content cannot be empty');
        }
    }

    // Check for banned words and inappropriate content
    checkBannedContent(content, validation) {
        const text = (content.text || '').toLowerCase();
        
        // Check banned words
        const foundBannedWords = this.moderationRules.bannedWords.filter(word => 
            text.includes(word.toLowerCase())
        );
        
        if (foundBannedWords.length > 0) {
            validation.approved = false;
            validation.issues.push('Content contains inappropriate language');
            validation.moderationRequired = true;
            
            // Don't expose specific banned words for security
            validation.suggestions.push('Please revise your content to use more positive language');
        }
        
        // Check for harmful content patterns
        const harmfulPatterns = [
            /self.?harm/gi,
            /hurt.?myself/gi,
            /want.?to.?die/gi,
            /kill.?myself/gi,
            /end.?it.?all/gi
        ];
        
        const foundHarmfulContent = harmfulPatterns.some(pattern => pattern.test(text));
        if (foundHarmfulContent) {
            validation.approved = false;
            validation.issues.push('Content may contain harmful language');
            validation.moderationRequired = true;
            validation.suggestions.push('If you\'re struggling, please reach out for support');
        }
    }

    // Check for spam patterns
    checkSpamPatterns(content, validation) {
        const text = content.text || '';
        
        let spamScore = 0;
        const spamIssues = [];
        
        this.moderationRules.spamPatterns.forEach(pattern => {
            if (pattern.test(text)) {
                spamScore++;
            }
        });
        
        // Check for excessive repetition
        const words = text.toLowerCase().split(/\s+/);
        const wordCounts = {};
        words.forEach(word => {
            if (word.length > 3) {
                wordCounts[word] = (wordCounts[word] || 0) + 1;
            }
        });
        
        const maxWordCount = Math.max(...Object.values(wordCounts));
        if (maxWordCount > 5) {
            spamScore++;
            spamIssues.push('Excessive word repetition detected');
        }
        
        // Check for promotional content
        const promotionalKeywords = ['buy', 'sale', 'discount', 'offer', 'deal', 'price'];
        const promotionalCount = promotionalKeywords.filter(keyword => 
            text.toLowerCase().includes(keyword)
        ).length;
        
        if (promotionalCount >= 2) {
            spamScore++;
            spamIssues.push('Content appears promotional');
        }
        
        // Apply spam penalties
        if (spamScore >= 3) {
            validation.approved = false;
            validation.issues.push('Content flagged as potential spam');
            validation.moderationRequired = true;
        } else if (spamScore >= 1) {
            validation.warnings.push('Content has spam-like characteristics');
            validation.confidence *= 0.8;
        }
        
        validation.spamScore = spamScore;
    }

    // Analyze sentiment for moderation purposes
    analyzeSentimentForModeration(content, validation) {
        const text = (content.text || '').toLowerCase();
        
        let positiveScore = 0;
        let negativeScore = 0;
        
        // Count positive keywords
        this.moderationRules.positiveKeywords.forEach(keyword => {
            if (text.includes(keyword)) {
                positiveScore++;
            }
        });
        
        // Count negative keywords
        this.moderationRules.negativeKeywords.forEach(keyword => {
            if (text.includes(keyword)) {
                negativeScore++;
            }
        });
        
        const sentimentScore = positiveScore - negativeScore;
        const totalSentimentWords = positiveScore + negativeScore;
        
        // Apply sentiment-based moderation
        if (negativeScore > positiveScore && negativeScore >= 3) {
            validation.warnings.push('Content has predominantly negative sentiment');
            validation.suggestions.push('Consider adding more positive or constructive language');
            validation.confidence *= 0.7;
        }
        
        if (sentimentScore < -2) {
            validation.moderationRequired = true;
            validation.issues.push('Content requires review due to negative sentiment');
        }
        
        validation.sentimentAnalysis = {
            positiveScore,
            negativeScore,
            sentimentScore,
            totalSentimentWords
        };
    }

    // Apply reputation-based moderation
    applyReputationModeration(authorId, validation) {
        const userReputation = this.getUserReputation(authorId);
        
        if (userReputation >= this.reputationThresholds.trusted) {
            // Trusted users get auto-approval for most content
            if (validation.issues.length === 0) {
                validation.autoApproved = true;
                validation.confidence = Math.min(validation.confidence * 1.2, 1.0);
            }
        } else if (userReputation >= this.reputationThresholds.established) {
            // Established users get reduced scrutiny
            validation.confidence = Math.min(validation.confidence * 1.1, 1.0);
        } else if (userReputation <= this.reputationThresholds.flagged) {
            // Flagged users get increased scrutiny
            validation.moderationRequired = true;
            validation.confidence *= 0.5;
            validation.warnings.push('Author has low reputation score');
        } else if (userReputation <= this.reputationThresholds.banned) {
            // Banned users cannot post
            validation.approved = false;
            validation.issues.push('Author is currently restricted from posting');
        }
        
        validation.authorReputation = userReputation;
    }

    // Calculate overall moderation score
    calculateModerationScore(validation) {
        let score = 50; // Base score
        
        // Adjust for issues
        score -= validation.issues.length * 20;
        
        // Adjust for warnings
        score -= validation.warnings.length * 10;
        
        // Adjust for spam score
        score -= (validation.spamScore || 0) * 15;
        
        // Adjust for sentiment
        if (validation.sentimentAnalysis) {
            score += validation.sentimentAnalysis.sentimentScore * 5;
        }
        
        // Adjust for confidence
        score *= validation.confidence;
        
        // Adjust for author reputation
        if (validation.authorReputation) {
            score += Math.min(validation.authorReputation / 10, 20);
        }
        
        return Math.max(0, Math.min(100, score));
    }

    // Determine final approval status
    determineFinalApproval(validation) {
        // Auto-reject if critical issues
        if (validation.issues.length > 0) {
            validation.approved = false;
            return;
        }
        
        // Auto-approve trusted users with high scores
        if (validation.autoApproved && validation.score >= 70) {
            validation.approved = true;
            return;
        }
        
        // Require moderation for borderline content
        if (validation.score < 60 || validation.moderationRequired) {
            validation.approved = false;
            validation.moderationRequired = true;
            return;
        }
        
        // Auto-approve high-quality content
        if (validation.score >= 80) {
            validation.approved = true;
            return;
        }
        
        // Default to requiring moderation for safety
        validation.approved = false;
        validation.moderationRequired = true;
    }

    // Record moderation decision for learning
    recordModerationDecision(content, authorId, validation) {
        const record = {
            contentId: this.generateContentId(content),
            authorId,
            timestamp: new Date().toISOString(),
            decision: validation.approved ? 'approved' : 'rejected',
            score: validation.score,
            issues: validation.issues,
            warnings: validation.warnings,
            moderationRequired: validation.moderationRequired,
            autoApproved: validation.autoApproved
        };
        
        this.moderationHistory.set(record.contentId, record);
        
        // Update user reputation based on decision
        this.updateUserReputation(authorId, validation);
        
        // Save data
        this.saveModerationData();
    }

    // Generate content ID for tracking
    generateContentId(content) {
        const text = content.text || '';
        const timestamp = Date.now();
        return `content_${timestamp}_${text.substring(0, 10).replace(/\s/g, '')}`;
    }

    // Get user reputation score
    getUserReputation(userId) {
        return this.userReputationScores.get(userId) || 0;
    }

    // Update user reputation based on moderation results
    updateUserReputation(userId, validation) {
        const currentReputation = this.getUserReputation(userId);
        let reputationChange = 0;
        
        if (validation.approved && !validation.moderationRequired) {
            // Good content increases reputation
            reputationChange = validation.autoApproved ? 3 : 2;
        } else if (validation.issues.length > 0) {
            // Problematic content decreases reputation
            reputationChange = -5 * validation.issues.length;
        } else if (validation.warnings.length > 0) {
            // Warnings have minor negative impact
            reputationChange = -1 * validation.warnings.length;
        }
        
        const newReputation = Math.max(-100, Math.min(200, currentReputation + reputationChange));
        this.userReputationScores.set(userId, newReputation);
    }

    // Flag content for manual review
    flagContent(contentId, userId, reason, additionalInfo = '') {
        try {
            const flag = {
                contentId,
                flaggedBy: userId,
                reason,
                additionalInfo,
                timestamp: new Date().toISOString(),
                status: 'pending', // pending, reviewed, resolved
                priority: this.getFlagPriority(reason)
            };
            
            if (!this.flaggedContent.has(contentId)) {
                this.flaggedContent.set(contentId, []);
            }
            
            this.flaggedContent.get(contentId).push(flag);
            
            // Update content moderation status if multiple flags
            const flags = this.flaggedContent.get(contentId);
            if (flags.length >= 3) {
                this.escalateContent(contentId, 'multiple_flags');
            }
            
            this.saveModerationData();
            
            return {
                success: true,
                flagId: `flag_${Date.now()}_${userId}`,
                message: 'Content has been flagged for review'
            };
        } catch (error) {
            console.error('Error flagging content:', error);
            return {
                success: false,
                message: 'Error flagging content'
            };
        }
    }

    // Get flag priority based on reason
    getFlagPriority(reason) {
        const highPriorityReasons = ['harassment', 'hate_speech', 'self_harm', 'spam'];
        const mediumPriorityReasons = ['inappropriate', 'off_topic', 'misleading'];
        
        if (highPriorityReasons.includes(reason)) return 'high';
        if (mediumPriorityReasons.includes(reason)) return 'medium';
        return 'low';
    }

    // Escalate content for immediate attention
    escalateContent(contentId, reason) {
        console.warn(`Content ${contentId} escalated for: ${reason}`);
        
        // In a real system, this would notify moderators
        // For now, we'll mark it as requiring immediate review
        const escalation = {
            contentId,
            reason,
            timestamp: new Date().toISOString(),
            status: 'escalated'
        };
        
        // Store escalation
        const escalations = JSON.parse(localStorage.getItem('neurohabit_escalations') || '[]');
        escalations.push(escalation);
        localStorage.setItem('neurohabit_escalations', JSON.stringify(escalations));
    }

    // Get moderation statistics
    getModerationStats() {
        const stats = {
            totalDecisions: this.moderationHistory.size,
            approvedCount: 0,
            rejectedCount: 0,
            moderationRequiredCount: 0,
            autoApprovedCount: 0,
            flaggedContentCount: this.flaggedContent.size,
            averageScore: 0,
            userReputationDistribution: {
                trusted: 0,
                established: 0,
                new: 0,
                flagged: 0,
                banned: 0
            }
        };
        
        let totalScore = 0;
        
        // Analyze moderation history
        this.moderationHistory.forEach(record => {
            if (record.decision === 'approved') {
                stats.approvedCount++;
                if (record.autoApproved) stats.autoApprovedCount++;
            } else {
                stats.rejectedCount++;
            }
            
            if (record.moderationRequired) {
                stats.moderationRequiredCount++;
            }
            
            totalScore += record.score;
        });
        
        stats.averageScore = stats.totalDecisions > 0 ? totalScore / stats.totalDecisions : 0;
        
        // Analyze user reputation distribution
        this.userReputationScores.forEach(reputation => {
            if (reputation >= this.reputationThresholds.trusted) {
                stats.userReputationDistribution.trusted++;
            } else if (reputation >= this.reputationThresholds.established) {
                stats.userReputationDistribution.established++;
            } else if (reputation >= this.reputationThresholds.new) {
                stats.userReputationDistribution.new++;
            } else if (reputation >= this.reputationThresholds.flagged) {
                stats.userReputationDistribution.flagged++;
            } else {
                stats.userReputationDistribution.banned++;
            }
        });
        
        return stats;
    }

    // Get content approval workflow
    createApprovalWorkflow(content, authorId) {
        const validation = this.validateContent(content, authorId);
        
        return {
            contentId: this.generateContentId(content),
            workflow: {
                step1: {
                    name: 'Automated Validation',
                    status: 'completed',
                    result: validation.approved ? 'passed' : 'failed',
                    details: validation
                },
                step2: {
                    name: 'Manual Review',
                    status: validation.moderationRequired ? 'pending' : 'skipped',
                    result: null,
                    details: null
                },
                step3: {
                    name: 'Final Approval',
                    status: validation.approved ? 'completed' : 'pending',
                    result: validation.approved ? 'approved' : 'pending',
                    details: null
                }
            },
            estimatedProcessingTime: validation.moderationRequired ? '2-24 hours' : 'immediate',
            canAppeal: !validation.approved,
            appealDeadline: validation.approved ? null : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        };
    }

    // Handle content appeals
    submitAppeal(contentId, userId, appealReason, additionalInfo = '') {
        try {
            const appeal = {
                contentId,
                userId,
                appealReason,
                additionalInfo,
                timestamp: new Date().toISOString(),
                status: 'pending',
                reviewedBy: null,
                reviewedAt: null,
                decision: null
            };
            
            const appeals = JSON.parse(localStorage.getItem('neurohabit_appeals') || '[]');
            appeals.push(appeal);
            localStorage.setItem('neurohabit_appeals', JSON.stringify(appeals));
            
            return {
                success: true,
                appealId: `appeal_${Date.now()}_${userId}`,
                message: 'Appeal submitted successfully',
                estimatedReviewTime: '1-3 business days'
            };
        } catch (error) {
            console.error('Error submitting appeal:', error);
            return {
                success: false,
                message: 'Error submitting appeal'
            };
        }
    }

    // Get user moderation summary
    getUserModerationSummary(userId) {
        const userHistory = Array.from(this.moderationHistory.values())
            .filter(record => record.authorId === userId);
        
        const reputation = this.getUserReputation(userId);
        const reputationLevel = this.getReputationLevel(reputation);
        
        return {
            userId,
            reputation,
            reputationLevel,
            totalSubmissions: userHistory.length,
            approvedSubmissions: userHistory.filter(r => r.decision === 'approved').length,
            rejectedSubmissions: userHistory.filter(r => r.decision === 'rejected').length,
            averageScore: userHistory.length > 0 ? 
                userHistory.reduce((sum, r) => sum + r.score, 0) / userHistory.length : 0,
            flagsReceived: Array.from(this.flaggedContent.values())
                .flat()
                .filter(flag => flag.contentId.includes(userId)).length,
            canPostWithoutReview: reputation >= this.reputationThresholds.trusted,
            nextReputationThreshold: this.getNextReputationThreshold(reputation)
        };
    }

    // Get reputation level name
    getReputationLevel(reputation) {
        if (reputation >= this.reputationThresholds.trusted) return 'Trusted';
        if (reputation >= this.reputationThresholds.established) return 'Established';
        if (reputation >= this.reputationThresholds.new) return 'New';
        if (reputation >= this.reputationThresholds.flagged) return 'Flagged';
        return 'Restricted';
    }

    // Get next reputation threshold
    getNextReputationThreshold(currentReputation) {
        const thresholds = Object.entries(this.reputationThresholds)
            .sort(([,a], [,b]) => a - b);
        
        for (const [level, threshold] of thresholds) {
            if (currentReputation < threshold) {
                return {
                    level,
                    threshold,
                    pointsNeeded: threshold - currentReputation
                };
            }
        }
        
        return null; // Already at highest level
    }
}

// Create global instance
window.contentModerationSystem = new ContentModerationSystem();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ContentModerationSystem;
}
// js/engagement-monitor.js - AI-driven Engagement Monitoring System

class EngagementMonitor {
    constructor() {
        this.monitoringInterval = null;
        this.inactivityThreshold = 7; // days
        this.checkInterval = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        
        this.engagementMetrics = {
            dailyActivity: new Map(),
            weeklyPatterns: new Map(),
            engagementTrends: new Map(),
            inactiveUsers: new Set(),
            reengagementAttempts: new Map()
        };
        
        this.notificationTemplates = {
            gentle: [
                "Your tribe misses you! 🌟 Come back and see what amazing progress others are making.",
                "Small steps lead to big changes. Ready to take the next one? 💪",
                "Your journey matters. Let's continue building those habits together! 🚀"
            ],
            motivational: [
                "Champions never give up! Your comeback story starts today. 🏆",
                "Every expert was once a beginner. Your growth journey is waiting! 📈",
                "Your future self will thank you for not giving up. Let's go! ⚡"
            ],
            supportive: [
                "It's okay to have tough days. Your tribe is here to support you. 🤝",
                "Progress isn't always linear. What matters is that you keep going. 💙",
                "You're not alone in this journey. Let's take it one step at a time. 🌱"
            ]
        };
        
        this.init();
    }

    init() {
        this.loadEngagementData();
        this.startMonitoring();
        
        // Listen for user activity events
        this.setupActivityListeners();
        
        console.log('Engagement Monitor initialized');
    }

    // Load existing engagement data from storage
    loadEngagementData() {
        try {
            const data = localStorage.getItem('neurohabit_engagement_data');
            if (data) {
                const parsed = JSON.parse(data);
                
                // Restore Maps from arrays
                this.engagementMetrics.dailyActivity = new Map(parsed.dailyActivity || []);
                this.engagementMetrics.weeklyPatterns = new Map(parsed.weeklyPatterns || []);
                this.engagementMetrics.engagementTrends = new Map(parsed.engagementTrends || []);
                this.engagementMetrics.inactiveUsers = new Set(parsed.inactiveUsers || []);
                this.engagementMetrics.reengagementAttempts = new Map(parsed.reengagementAttempts || []);
            }
        } catch (error) {
            console.error('Error loading engagement data:', error);
        }
    }

    // Save engagement data to storage
    saveEngagementData() {
        try {
            const data = {
                dailyActivity: Array.from(this.engagementMetrics.dailyActivity.entries()),
                weeklyPatterns: Array.from(this.engagementMetrics.weeklyPatterns.entries()),
                engagementTrends: Array.from(this.engagementMetrics.engagementTrends.entries()),
                inactiveUsers: Array.from(this.engagementMetrics.inactiveUsers),
                reengagementAttempts: Array.from(this.engagementMetrics.reengagementAttempts.entries()),
                lastUpdated: new Date().toISOString()
            };
            
            localStorage.setItem('neurohabit_engagement_data', JSON.stringify(data));
        } catch (error) {
            console.error('Error saving engagement data:', error);
        }
    }

    // Setup activity listeners to track user engagement
    setupActivityListeners() {
        // Track page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.recordActivity('page_view');
            }
        });

        // Track user interactions
        ['click', 'scroll', 'keydown'].forEach(eventType => {
            document.addEventListener(eventType, () => {
                this.recordActivity('interaction');
            }, { passive: true });
        });

        // Track community-specific activities
        document.addEventListener('feedItemEncouraged', () => {
            this.recordActivity('encouragement_given');
        });

        document.addEventListener('reflectionShared', () => {
            this.recordActivity('reflection_shared');
        });

        document.addEventListener('missionJoined', () => {
            this.recordActivity('mission_joined');
        });

        document.addEventListener('habitCompleted', () => {
            this.recordActivity('habit_completed');
        });
    }

    // Record user activity
    recordActivity(activityType) {
        const userId = this.getCurrentUserId();
        if (!userId) return;

        const today = new Date().toISOString().split('T')[0];
        const timestamp = new Date().toISOString();
        
        // Update daily activity
        const dailyKey = `${userId}_${today}`;
        if (!this.engagementMetrics.dailyActivity.has(dailyKey)) {
            this.engagementMetrics.dailyActivity.set(dailyKey, {
                userId,
                date: today,
                activities: [],
                totalActivities: 0,
                lastActivity: timestamp
            });
        }
        
        const dailyData = this.engagementMetrics.dailyActivity.get(dailyKey);
        dailyData.activities.push({
            type: activityType,
            timestamp
        });
        dailyData.totalActivities++;
        dailyData.lastActivity = timestamp;
        
        // Update user's tribe profile
        this.updateUserEngagement(userId);
        
        // Remove from inactive users if they were marked as inactive
        this.engagementMetrics.inactiveUsers.delete(userId);
        
        // Save data periodically
        if (Math.random() < 0.1) { // 10% chance to save on each activity
            this.saveEngagementData();
        }
    }

    // Update user engagement in their tribe profile
    updateUserEngagement(userId) {
        if (!window.neuroTribeStorageManager) return;

        try {
            const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
            if (tribeProfile && tribeProfile.userId === userId) {
                tribeProfile.updateLastEngagement();
                window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);
            }
        } catch (error) {
            console.error('Error updating user engagement:', error);
        }
    }

    // Start monitoring for inactive users
    startMonitoring() {
        // Run initial check
        this.checkForInactiveUsers();
        
        // Set up periodic monitoring
        this.monitoringInterval = setInterval(() => {
            this.checkForInactiveUsers();
            this.analyzeEngagementPatterns();
            this.saveEngagementData();
        }, this.checkInterval);
    }

    // Stop monitoring
    stopMonitoring() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
    }

    // Check for inactive users and trigger re-engagement
    checkForInactiveUsers() {
        if (!window.neuroTribeStorageManager) return;

        try {
            const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
            if (!tribeProfile) return;

            const userId = tribeProfile.userId;
            const lastEngagement = new Date(tribeProfile.lastEngagement);
            const daysSinceEngagement = Math.floor((Date.now() - lastEngagement) / (1000 * 60 * 60 * 24));
            
            if (daysSinceEngagement >= this.inactivityThreshold) {
                this.handleInactiveUser(userId, daysSinceEngagement);
            }
        } catch (error) {
            console.error('Error checking for inactive users:', error);
        }
    }

    // Handle inactive user detection
    handleInactiveUser(userId, daysSinceEngagement) {
        // Mark user as inactive
        this.engagementMetrics.inactiveUsers.add(userId);
        
        // Check if we've already attempted re-engagement recently
        const lastAttempt = this.engagementMetrics.reengagementAttempts.get(userId);
        const now = Date.now();
        
        if (lastAttempt && (now - lastAttempt.timestamp) < (3 * 24 * 60 * 60 * 1000)) {
            // Don't spam - wait at least 3 days between attempts
            return;
        }
        
        // Generate personalized re-engagement strategy
        const strategy = this.generateReengagementStrategy(userId, daysSinceEngagement);
        
        // Record re-engagement attempt
        this.engagementMetrics.reengagementAttempts.set(userId, {
            timestamp: now,
            daysSinceEngagement,
            strategy: strategy.type,
            attempts: (lastAttempt?.attempts || 0) + 1
        });
        
        // Trigger re-engagement notification
        this.triggerReengagementNotification(userId, strategy);
        
        console.log(`Re-engagement triggered for user ${userId} (${daysSinceEngagement} days inactive)`);
    }

    // Generate personalized re-engagement strategy
    generateReengagementStrategy(userId, daysSinceEngagement) {
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        const userHabits = window.getUserHabits ? window.getUserHabits() : [];
        
        let strategy = {
            type: 'gentle',
            message: '',
            actions: [],
            urgency: 'low'
        };
        
        // Determine strategy based on inactivity duration
        if (daysSinceEngagement >= 30) {
            strategy.type = 'supportive';
            strategy.urgency = 'high';
        } else if (daysSinceEngagement >= 14) {
            strategy.type = 'motivational';
            strategy.urgency = 'medium';
        }
        
        // Select appropriate message template
        const templates = this.notificationTemplates[strategy.type];
        strategy.message = templates[Math.floor(Math.random() * templates.length)];
        
        // Generate personalized actions
        strategy.actions = this.generateReengagementActions(tribeProfile, userHabits, daysSinceEngagement);
        
        return strategy;
    }

    // Generate specific re-engagement actions
    generateReengagementActions(tribeProfile, userHabits, daysSinceEngagement) {
        const actions = [];
        
        // Always suggest starting small
        actions.push({
            type: 'easy_start',
            title: 'Start Small',
            description: 'Complete just one small habit today to get back on track',
            xpReward: 10
        });
        
        // Suggest checking tribe activity
        if (tribeProfile?.currentTribe?.tribeName) {
            actions.push({
                type: 'tribe_check',
                title: `Visit ${tribeProfile.currentTribe.tribeName}`,
                description: 'See what your tribe members have been achieving',
                xpReward: 5
            });
        }
        
        // Suggest joining a mission if not too inactive
        if (daysSinceEngagement < 21) {
            actions.push({
                type: 'mission_join',
                title: 'Join a Mission',
                description: 'Participate in a collaborative challenge with others',
                xpReward: 25
            });
        }
        
        // Suggest sharing a reflection
        actions.push({
            type: 'share_reflection',
            title: 'Share Your Thoughts',
            description: 'Post a quick reflection about your journey',
            xpReward: 15
        });
        
        // Suggest habit review if very inactive
        if (daysSinceEngagement >= 14) {
            actions.push({
                type: 'habit_review',
                title: 'Review Your Habits',
                description: 'Take a moment to adjust your habits if needed',
                xpReward: 20
            });
        }
        
        return actions;
    }

    // Trigger re-engagement notification
    triggerReengagementNotification(userId, strategy) {
        const notification = {
            id: `reengagement_${userId}_${Date.now()}`,
            type: 'reengagement',
            userId,
            title: 'We Miss You! 🌟',
            message: strategy.message,
            actions: strategy.actions,
            urgency: strategy.urgency,
            timestamp: new Date().toISOString(),
            expiresAt: new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)).toISOString() // 7 days
        };
        
        // Store notification for display
        this.storeNotification(notification);
        
        // Trigger notification event
        document.dispatchEvent(new CustomEvent('reengagementNotification', {
            detail: notification
        }));
        
        // If browser supports notifications and user has granted permission
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/assets/icons/neurotribe-icon.png',
                tag: notification.id
            });
        }
    }

    // Store notification for later display
    storeNotification(notification) {
        try {
            const notifications = this.getStoredNotifications();
            notifications.push(notification);
            
            // Keep only last 10 notifications
            if (notifications.length > 10) {
                notifications.splice(0, notifications.length - 10);
            }
            
            localStorage.setItem('neurohabit_reengagement_notifications', JSON.stringify(notifications));
        } catch (error) {
            console.error('Error storing notification:', error);
        }
    }

    // Get stored notifications
    getStoredNotifications() {
        try {
            const data = localStorage.getItem('neurohabit_reengagement_notifications');
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting stored notifications:', error);
            return [];
        }
    }

    // Analyze engagement patterns
    analyzeEngagementPatterns() {
        const userId = this.getCurrentUserId();
        if (!userId) return;

        const patterns = this.calculateEngagementPatterns(userId);
        this.engagementMetrics.engagementTrends.set(userId, patterns);
        
        // Detect concerning trends
        if (patterns.trend === 'declining' && patterns.confidence > 0.7) {
            this.handleDecliningEngagement(userId, patterns);
        }
    }

    // Calculate engagement patterns for a user
    calculateEngagementPatterns(userId) {
        const last30Days = [];
        const now = new Date();
        
        // Collect last 30 days of activity
        for (let i = 0; i < 30; i++) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dailyKey = `${userId}_${dateStr}`;
            
            const dailyData = this.engagementMetrics.dailyActivity.get(dailyKey);
            last30Days.push({
                date: dateStr,
                activities: dailyData?.totalActivities || 0
            });
        }
        
        // Calculate trend
        const trend = this.calculateTrend(last30Days.map(d => d.activities));
        const average = last30Days.reduce((sum, d) => sum + d.activities, 0) / 30;
        const recentAverage = last30Days.slice(0, 7).reduce((sum, d) => sum + d.activities, 0) / 7;
        
        return {
            trend: trend.direction,
            confidence: trend.confidence,
            averageDaily: average,
            recentAverage,
            changePercent: average > 0 ? ((recentAverage - average) / average) * 100 : 0,
            activeDays: last30Days.filter(d => d.activities > 0).length,
            lastActiveDate: last30Days.find(d => d.activities > 0)?.date || null
        };
    }

    // Calculate trend direction and confidence
    calculateTrend(values) {
        if (values.length < 7) {
            return { direction: 'stable', confidence: 0 };
        }
        
        // Simple linear regression to detect trend
        const n = values.length;
        const x = Array.from({ length: n }, (_, i) => i);
        const y = values;
        
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        // Calculate R-squared for confidence
        const yMean = sumY / n;
        const ssRes = y.reduce((sum, yi, i) => {
            const predicted = slope * x[i] + intercept;
            return sum + Math.pow(yi - predicted, 2);
        }, 0);
        const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
        const rSquared = ssTot > 0 ? 1 - (ssRes / ssTot) : 0;
        
        let direction = 'stable';
        if (Math.abs(slope) > 0.1) {
            direction = slope > 0 ? 'increasing' : 'declining';
        }
        
        return {
            direction,
            confidence: Math.max(0, rSquared),
            slope
        };
    }

    // Handle declining engagement
    handleDecliningEngagement(userId, patterns) {
        console.log(`Declining engagement detected for user ${userId}:`, patterns);
        
        // Don't trigger if we've already sent a notification recently
        const lastAttempt = this.engagementMetrics.reengagementAttempts.get(userId);
        if (lastAttempt && (Date.now() - lastAttempt.timestamp) < (5 * 24 * 60 * 60 * 1000)) {
            return; // Wait 5 days between declining engagement notifications
        }
        
        // Generate proactive engagement strategy
        const strategy = {
            type: 'proactive',
            message: "We noticed you might be losing momentum. Let's get you back on track! 🚀",
            actions: [
                {
                    type: 'habit_adjustment',
                    title: 'Adjust Your Habits',
                    description: 'Maybe it\'s time to simplify or change your approach',
                    xpReward: 15
                },
                {
                    type: 'find_accountability',
                    title: 'Find an Accountability Partner',
                    description: 'Connect with someone in your tribe for mutual support',
                    xpReward: 20
                }
            ],
            urgency: 'medium'
        };
        
        this.triggerReengagementNotification(userId, strategy);
    }

    // Get current user ID
    getCurrentUserId() {
        if (window.userSession?.currentUser?.email) {
            return window.userSession.currentUser.email;
        }
        
        if (window.neuroTribeStorageManager) {
            const profile = window.neuroTribeStorageManager.loadTribeProfile();
            return profile?.userId || null;
        }
        
        return null;
    }

    // Get engagement statistics for current user
    getUserEngagementStats(userId = null) {
        const targetUserId = userId || this.getCurrentUserId();
        if (!targetUserId) return null;

        const patterns = this.engagementMetrics.engagementTrends.get(targetUserId);
        const isInactive = this.engagementMetrics.inactiveUsers.has(targetUserId);
        const reengagementAttempts = this.engagementMetrics.reengagementAttempts.get(targetUserId);
        
        // Get recent activity
        const last7Days = [];
        const now = new Date();
        for (let i = 0; i < 7; i++) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dailyKey = `${targetUserId}_${dateStr}`;
            const dailyData = this.engagementMetrics.dailyActivity.get(dailyKey);
            last7Days.push(dailyData?.totalActivities || 0);
        }
        
        return {
            userId: targetUserId,
            isInactive,
            patterns: patterns || null,
            recentActivity: last7Days,
            totalRecentActivity: last7Days.reduce((a, b) => a + b, 0),
            reengagementAttempts: reengagementAttempts?.attempts || 0,
            lastReengagementAttempt: reengagementAttempts?.timestamp || null
        };
    }

    // Get all inactive users (for admin/debugging)
    getInactiveUsers() {
        return Array.from(this.engagementMetrics.inactiveUsers);
    }

    // Force check for specific user
    forceCheckUser(userId) {
        if (!window.neuroTribeStorageManager) return;

        try {
            const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
            if (tribeProfile && tribeProfile.userId === userId) {
                const lastEngagement = new Date(tribeProfile.lastEngagement);
                const daysSinceEngagement = Math.floor((Date.now() - lastEngagement) / (1000 * 60 * 60 * 24));
                
                if (daysSinceEngagement >= this.inactivityThreshold) {
                    this.handleInactiveUser(userId, daysSinceEngagement);
                }
            }
        } catch (error) {
            console.error('Error in force check user:', error);
        }
    }

    // Clear engagement data (for testing/reset)
    clearEngagementData() {
        this.engagementMetrics.dailyActivity.clear();
        this.engagementMetrics.weeklyPatterns.clear();
        this.engagementMetrics.engagementTrends.clear();
        this.engagementMetrics.inactiveUsers.clear();
        this.engagementMetrics.reengagementAttempts.clear();
        
        localStorage.removeItem('neurohabit_engagement_data');
        localStorage.removeItem('neurohabit_reengagement_notifications');
        
        console.log('Engagement data cleared');
    }

    // Get engagement summary for dashboard
    getEngagementSummary() {
        const userId = this.getCurrentUserId();
        if (!userId) return null;

        const stats = this.getUserEngagementStats(userId);
        const notifications = this.getStoredNotifications()
            .filter(n => n.userId === userId && new Date(n.expiresAt) > new Date());
        
        return {
            isActive: !stats?.isInactive,
            recentActivity: stats?.totalRecentActivity || 0,
            trend: stats?.patterns?.trend || 'stable',
            pendingNotifications: notifications.length,
            lastEngagement: stats?.patterns?.lastActiveDate || null
        };
    }
}

// Create global instance
window.engagementMonitor = new EngagementMonitor();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EngagementMonitor;
}
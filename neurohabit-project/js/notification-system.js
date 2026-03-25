/**
 * NeuroHabit Notification System
 * Handles all types of notifications including community updates
 */

class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.preferences = this.loadPreferences();
        this.queue = [];
        this.isProcessing = false;
        this.maxNotifications = 5;
        this.defaultDuration = 5000;
        this.init();
    }

    init() {
        this.createNotificationContainer();
        this.setupEventListeners();
        this.loadStoredNotifications();
        this.startBatchProcessor();
    }

    /**
     * Create notification container in DOM
     */
    createNotificationContainer() {
        if (document.getElementById('notification-container')) return;

        const container = document.createElement('div');
        container.id = 'notification-container';
        container.className = 'notification-container';
        document.body.appendChild(container);
    }

    /**
     * Load notification preferences from storage
     */
    loadPreferences() {
        const defaultPreferences = {
            enabled: true,
            sound: true,
            desktop: false,
            community: {
                achievements: true,
                missions: true,
                encouragements: true,
                reflections: true,
                tribeUpdates: true,
                missionReminders: true
            },
            personal: {
                habitReminders: true,
                streakMilestones: true,
                achievements: true,
                questUpdates: true
            },
            timing: {
                quietHours: {
                    enabled: false,
                    start: '22:00',
                    end: '08:00'
                },
                batchDelay: 2000, // ms between batched notifications
                maxPerBatch: 3
            }
        };

        const stored = localStorage.getItem('neurohabit_notification_preferences');
        return stored ? { ...defaultPreferences, ...JSON.parse(stored) } : defaultPreferences;
    }

    /**
     * Save notification preferences
     */
    savePreferences() {
        localStorage.setItem('neurohabit_notification_preferences', JSON.stringify(this.preferences));
    }

    /**
     * Setup event listeners for various notification triggers
     */
    setupEventListeners() {
        // Community notifications
        document.addEventListener('encouragementReceived', (event) => {
            this.handleCommunityNotification('encouragement', event.detail);
        });

        document.addEventListener('missionCompleted', (event) => {
            this.handleCommunityNotification('missionCompleted', event.detail);
        });

        document.addEventListener('missionJoined', (event) => {
            this.handleCommunityNotification('missionJoined', event.detail);
        });

        document.addEventListener('reflectionEncouraged', (event) => {
            this.handleCommunityNotification('reflectionEncouraged', event.detail);
        });

        document.addEventListener('tribeAssigned', (event) => {
            this.handleCommunityNotification('tribeAssigned', event.detail);
        });

        document.addEventListener('badgeEarned', (event) => {
            this.handleCommunityNotification('badgeEarned', event.detail);
        });

        // Personal notifications
        document.addEventListener('habitCompleted', (event) => {
            this.handlePersonalNotification('habitCompleted', event.detail);
        });

        document.addEventListener('streakMilestone', (event) => {
            this.handlePersonalNotification('streakMilestone', event.detail);
        });

        document.addEventListener('achievementUnlocked', (event) => {
            this.handlePersonalNotification('achievementUnlocked', event.detail);
        });

        // Quest notifications
        document.addEventListener('questCompleted', (event) => {
            this.handlePersonalNotification('questCompleted', event.detail);
        });
    }

    /**
     * Handle community-specific notifications
     */
    handleCommunityNotification(type, data) {
        if (!this.preferences.enabled || !this.preferences.community[type]) return;

        const notification = this.createCommunityNotification(type, data);
        if (notification) {
            this.queueNotification(notification);
        }
    }

    /**
     * Handle personal notifications
     */
    handlePersonalNotification(type, data) {
        if (!this.preferences.enabled || !this.preferences.personal[type]) return;

        const notification = this.createPersonalNotification(type, data);
        if (notification) {
            this.queueNotification(notification);
        }
    }

    /**
     * Create community notification object
     */
    createCommunityNotification(type, data) {
        const templates = {
            encouragement: {
                title: 'Encouragement Received! 🤝',
                message: `${data.fromUser} encouraged your reflection`,
                icon: '🤝',
                color: 'community',
                priority: 'normal',
                actions: [
                    { text: 'View', action: () => this.openCommunityFeed() }
                ]
            },
            missionCompleted: {
                title: 'Mission Completed! 🎯',
                message: `You completed "${data.missionTitle}" and earned ${data.xpEarned} XP`,
                icon: '🎯',
                color: 'success',
                priority: 'high',
                actions: [
                    { text: 'View Rewards', action: () => this.openMissionRewards(data.missionId) }
                ]
            },
            missionJoined: {
                title: 'Mission Joined! ⚔️',
                message: `You joined "${data.missionTitle}" with ${data.participantCount} others`,
                icon: '⚔️',
                color: 'info',
                priority: 'normal',
                actions: [
                    { text: 'View Mission', action: () => this.openMission(data.missionId) }
                ]
            },
            reflectionEncouraged: {
                title: 'Your Reflection Inspired Someone! ✨',
                message: `${data.encouragerName} was encouraged by your reflection`,
                icon: '✨',
                color: 'community',
                priority: 'normal'
            },
            tribeAssigned: {
                title: 'Welcome to Your Tribe! 🌟',
                message: `You've been assigned to ${data.tribeName}`,
                icon: '🌟',
                color: 'tribe',
                priority: 'high',
                actions: [
                    { text: 'Explore Tribe', action: () => this.openTribe() }
                ]
            },
            badgeEarned: {
                title: 'Badge Earned! 🏆',
                message: `You earned the "${data.badgeName}" badge`,
                icon: data.badgeIcon || '🏆',
                color: 'achievement',
                priority: 'high',
                actions: [
                    { text: 'View Badges', action: () => this.openBadges() }
                ]
            }
        };

        const template = templates[type];
        if (!template) return null;

        return {
            id: this.generateId(),
            type: 'community',
            subtype: type,
            ...template,
            timestamp: new Date().toISOString(),
            data: data,
            read: false,
            persistent: ['missionCompleted', 'badgeEarned', 'tribeAssigned'].includes(type)
        };
    }

    /**
     * Create personal notification object
     */
    createPersonalNotification(type, data) {
        const templates = {
            habitCompleted: {
                title: 'Habit Completed! ✅',
                message: `Great job completing "${data.habitName}"`,
                icon: '✅',
                color: 'success',
                priority: 'low'
            },
            streakMilestone: {
                title: `${data.streakDays} Day Streak! 🔥`,
                message: `You're on fire! Keep the momentum going`,
                icon: '🔥',
                color: 'streak',
                priority: 'high',
                actions: [
                    { text: 'View Progress', action: () => this.openAnalytics() }
                ]
            },
            achievementUnlocked: {
                title: 'Achievement Unlocked! 🏅',
                message: `You earned "${data.achievementName}"`,
                icon: data.achievementIcon || '🏅',
                color: 'achievement',
                priority: 'high',
                actions: [
                    { text: 'View Achievements', action: () => this.openAchievements() }
                ]
            },
            questCompleted: {
                title: 'Quest Completed! ⚔️',
                message: `You completed "${data.questName}" and earned ${data.xpEarned} XP`,
                icon: '⚔️',
                color: 'quest',
                priority: 'high',
                actions: [
                    { text: 'View Rewards', action: () => this.openQuestRewards() }
                ]
            }
        };

        const template = templates[type];
        if (!template) return null;

        return {
            id: this.generateId(),
            type: 'personal',
            subtype: type,
            ...template,
            timestamp: new Date().toISOString(),
            data: data,
            read: false,
            persistent: ['streakMilestone', 'achievementUnlocked', 'questCompleted'].includes(type)
        };
    }

    /**
     * Queue notification for display
     */
    queueNotification(notification) {
        // Check quiet hours
        if (this.isQuietHours()) {
            this.storeNotificationForLater(notification);
            return;
        }

        // Add to queue
        this.queue.push(notification);
        
        // Store persistent notifications
        if (notification.persistent) {
            this.storeNotification(notification);
        }

        // Process queue if not already processing
        if (!this.isProcessing) {
            this.processQueue();
        }
    }

    /**
     * Process notification queue with batching
     */
    async processQueue() {
        if (this.queue.length === 0) {
            this.isProcessing = false;
            return;
        }

        this.isProcessing = true;
        const batchSize = this.preferences.timing.maxPerBatch;
        const batch = this.queue.splice(0, batchSize);

        for (let i = 0; i < batch.length; i++) {
            const notification = batch[i];
            this.displayNotification(notification);
            
            // Delay between notifications in batch
            if (i < batch.length - 1) {
                await this.delay(this.preferences.timing.batchDelay);
            }
        }

        // Process next batch after delay
        if (this.queue.length > 0) {
            await this.delay(this.preferences.timing.batchDelay * 2);
            this.processQueue();
        } else {
            this.isProcessing = false;
        }
    }

    /**
     * Display notification in UI
     */
    displayNotification(notification) {
        const container = document.getElementById('notification-container');
        if (!container) return;

        // Remove oldest notification if at max capacity
        const existing = container.querySelectorAll('.notification');
        if (existing.length >= this.maxNotifications) {
            existing[0].remove();
        }

        // Create notification element
        const element = this.createNotificationElement(notification);
        container.appendChild(element);

        // Add to active notifications
        this.notifications.push(notification);

        // Animate in
        requestAnimationFrame(() => {
            element.classList.add('notification--show');
        });

        // Auto-remove after duration (unless persistent)
        if (!notification.persistent) {
            setTimeout(() => {
                this.removeNotification(notification.id);
            }, this.defaultDuration);
        }

        // Play sound if enabled
        if (this.preferences.sound) {
            this.playNotificationSound(notification.priority);
        }

        // Show desktop notification if enabled
        if (this.preferences.desktop) {
            this.showDesktopNotification(notification);
        }
    }

    /**
     * Create notification DOM element
     */
    createNotificationElement(notification) {
        const element = document.createElement('div');
        element.className = `notification notification--${notification.color} notification--${notification.priority}`;
        element.dataset.id = notification.id;

        element.innerHTML = `
            <div class="notification__icon">${notification.icon}</div>
            <div class="notification__content">
                <div class="notification__title">${notification.title}</div>
                <div class="notification__message">${notification.message}</div>
                ${notification.actions ? `
                    <div class="notification__actions">
                        ${notification.actions.map(action => `
                            <button class="notification__action" data-action="${action.text}">
                                ${action.text}
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            <button class="notification__close" aria-label="Close notification">×</button>
        `;

        // Add event listeners
        element.querySelector('.notification__close').addEventListener('click', () => {
            this.removeNotification(notification.id);
        });

        // Add action listeners
        if (notification.actions) {
            notification.actions.forEach(action => {
                const button = element.querySelector(`[data-action="${action.text}"]`);
                if (button) {
                    button.addEventListener('click', () => {
                        action.action();
                        this.removeNotification(notification.id);
                    });
                }
            });
        }

        // Click to dismiss
        element.addEventListener('click', (e) => {
            if (!e.target.closest('.notification__action') && !e.target.closest('.notification__close')) {
                this.removeNotification(notification.id);
            }
        });

        return element;
    }

    /**
     * Remove notification from display
     */
    removeNotification(id) {
        const element = document.querySelector(`[data-id="${id}"]`);
        if (element) {
            element.classList.add('notification--hide');
            setTimeout(() => element.remove(), 300);
        }

        // Remove from active notifications
        this.notifications = this.notifications.filter(n => n.id !== id);
    }

    /**
     * Check if current time is within quiet hours
     */
    isQuietHours() {
        if (!this.preferences.timing.quietHours.enabled) return false;

        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        const [startHour, startMin] = this.preferences.timing.quietHours.start.split(':').map(Number);
        const [endHour, endMin] = this.preferences.timing.quietHours.end.split(':').map(Number);
        
        const startTime = startHour * 60 + startMin;
        const endTime = endHour * 60 + endMin;

        if (startTime <= endTime) {
            return currentTime >= startTime && currentTime <= endTime;
        } else {
            // Quiet hours span midnight
            return currentTime >= startTime || currentTime <= endTime;
        }
    }

    /**
     * Store notification for later display
     */
    storeNotificationForLater(notification) {
        const stored = JSON.parse(localStorage.getItem('neurohabit_pending_notifications') || '[]');
        stored.push(notification);
        localStorage.setItem('neurohabit_pending_notifications', JSON.stringify(stored));
    }

    /**
     * Store persistent notification
     */
    storeNotification(notification) {
        const stored = JSON.parse(localStorage.getItem('neurohabit_notifications') || '[]');
        stored.push(notification);
        
        // Keep only last 50 notifications
        if (stored.length > 50) {
            stored.splice(0, stored.length - 50);
        }
        
        localStorage.setItem('neurohabit_notifications', JSON.stringify(stored));
    }

    /**
     * Load stored notifications on init
     */
    loadStoredNotifications() {
        // Load pending notifications from quiet hours
        const pending = JSON.parse(localStorage.getItem('neurohabit_pending_notifications') || '[]');
        if (pending.length > 0) {
            pending.forEach(notification => this.queueNotification(notification));
            localStorage.removeItem('neurohabit_pending_notifications');
        }
    }

    /**
     * Start batch processor for community events
     */
    startBatchProcessor() {
        // Check for community updates every 30 seconds
        setInterval(() => {
            this.checkCommunityUpdates();
        }, 30000);

        // Check for mission reminders every 5 minutes
        setInterval(() => {
            this.checkMissionReminders();
        }, 300000);
    }

    /**
     * Check for community updates that need notifications
     */
    checkCommunityUpdates() {
        if (!window.neuroTribeStorageManager) return;

        const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
        if (!tribeProfile) return;

        // Check for new encouragements
        this.checkNewEncouragements(tribeProfile);
        
        // Check for mission updates
        this.checkMissionUpdates(tribeProfile);
    }

    /**
     * Check for new encouragements received
     */
    checkNewEncouragements(tribeProfile) {
        const lastCheck = localStorage.getItem('last_encouragement_check');
        const lastCheckTime = lastCheck ? new Date(lastCheck) : new Date(0);
        
        const feedItems = window.neuroTribeStorageManager.loadFeedItems();
        const userItems = feedItems.filter(item => 
            item.authorId === tribeProfile.userId &&
            new Date(item.metadata.timestamp) > lastCheckTime
        );

        userItems.forEach(item => {
            if (item.metadata.encouragements > 0) {
                // This is a simplified check - in a real app, you'd track individual encouragements
                document.dispatchEvent(new CustomEvent('encouragementReceived', {
                    detail: {
                        fromUser: 'Community Member',
                        reflectionId: item.id,
                        encouragements: item.metadata.encouragements
                    }
                }));
            }
        });

        localStorage.setItem('last_encouragement_check', new Date().toISOString());
    }

    /**
     * Check for mission updates and reminders
     */
    checkMissionUpdates(tribeProfile) {
        if (!window.missionManager) return;

        const userMissions = window.missionManager.getUserMissions(tribeProfile.userId);
        
        userMissions.forEach(mission => {
            // Check for missions ending soon
            const daysRemaining = mission.getDaysRemaining();
            if (daysRemaining <= 1 && daysRemaining > 0) {
                this.queueNotification({
                    id: this.generateId(),
                    type: 'community',
                    subtype: 'missionReminder',
                    title: 'Mission Ending Soon! ⏰',
                    message: `"${mission.title}" ends in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}`,
                    icon: '⏰',
                    color: 'warning',
                    priority: 'normal',
                    timestamp: new Date().toISOString(),
                    data: { missionId: mission.id },
                    read: false,
                    persistent: false,
                    actions: [
                        { text: 'View Mission', action: () => this.openMission(mission.id) }
                    ]
                });
            }
        });
    }

    /**
     * Check for mission reminders
     */
    checkMissionReminders() {
        if (!this.preferences.community.missionReminders) return;
        // Implementation would check for inactive missions and remind users
    }

    /**
     * Play notification sound
     */
    playNotificationSound(priority) {
        // Create audio context and play appropriate sound
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            // Different tones for different priorities
            const frequencies = {
                low: 400,
                normal: 600,
                high: 800
            };

            oscillator.frequency.setValueAtTime(frequencies[priority] || 600, audioContext.currentTime);
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.warn('Could not play notification sound:', error);
        }
    }

    /**
     * Show desktop notification
     */
    showDesktopNotification(notification) {
        if (!('Notification' in window)) return;

        if (Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/favicon.ico',
                tag: notification.id
            });
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.showDesktopNotification(notification);
                }
            });
        }
    }

    /**
     * Navigation helper methods
     */
    openCommunityFeed() {
        window.location.href = 'neurotribe.html';
    }

    openMission(missionId) {
        window.location.href = `neurotribe.html#mission-${missionId}`;
    }

    openMissionRewards(missionId) {
        window.location.href = `neurotribe.html#rewards-${missionId}`;
    }

    openTribe() {
        window.location.href = 'neurotribe.html';
    }

    openBadges() {
        window.location.href = 'neurotribe.html#badges';
    }

    openAnalytics() {
        window.location.href = 'analytics.html';
    }

    openAchievements() {
        window.location.href = 'analytics.html#achievements';
    }

    openQuestRewards() {
        window.location.href = 'quest-mode.html#rewards';
    }

    /**
     * Utility methods
     */
    generateId() {
        return 'notification_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Public API methods
     */
    updatePreferences(newPreferences) {
        this.preferences = { ...this.preferences, ...newPreferences };
        this.savePreferences();
    }

    getNotificationHistory() {
        return JSON.parse(localStorage.getItem('neurohabit_notifications') || '[]');
    }

    clearNotificationHistory() {
        localStorage.removeItem('neurohabit_notifications');
    }

    dismissAll() {
        this.notifications.forEach(notification => {
            this.removeNotification(notification.id);
        });
    }

    // Manual notification creation for testing or special cases
    createNotification(config) {
        const notification = {
            id: this.generateId(),
            timestamp: new Date().toISOString(),
            read: false,
            persistent: false,
            ...config
        };
        
        this.queueNotification(notification);
        return notification.id;
    }
}

// Create global instance
window.notificationSystem = new NotificationSystem();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationSystem;
}
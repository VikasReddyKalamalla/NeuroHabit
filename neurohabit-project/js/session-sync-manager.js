// js/session-sync-manager.js - Session Synchronization Manager

/**
 * Session Synchronization Manager
 * Ensures consistent user session and data across all NeuroHabit pages
 */

class SessionSyncManager {
    constructor() {
        this.syncInterval = null;
        this.lastSyncTime = 0;
        this.syncFrequency = 30000; // 30 seconds
        this.crossTabChannel = null;
        this.init();
    }

    init() {
        this.setupCrossTabCommunication();
        this.setupPeriodicSync();
        this.setupEventListeners();
        this.performInitialSync();
    }

    // Setup cross-tab communication using BroadcastChannel
    setupCrossTabCommunication() {
        if ('BroadcastChannel' in window) {
            this.crossTabChannel = new BroadcastChannel('neurohabit-session');
            
            this.crossTabChannel.addEventListener('message', (event) => {
                this.handleCrossTabMessage(event.data);
            });
            
            console.log('Cross-tab communication initialized');
        }
    }

    // Setup periodic synchronization
    setupPeriodicSync() {
        this.syncInterval = setInterval(() => {
            this.performSync();
        }, this.syncFrequency);
    }

    // Setup event listeners for session changes
    setupEventListeners() {
        // Listen for storage changes from other tabs
        window.addEventListener('storage', (event) => {
            this.handleStorageChange(event);
        });

        // Listen for user session changes
        document.addEventListener('userSessionChanged', (event) => {
            this.handleUserSessionChange(event.detail.user);
        });

        // Listen for user logout
        document.addEventListener('userLoggedOut', () => {
            this.handleUserLogout();
        });

        // Listen for page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.performSync();
            }
        });

        // Listen for online/offline status
        window.addEventListener('online', () => {
            this.handleOnlineStatusChange(true);
        });

        window.addEventListener('offline', () => {
            this.handleOnlineStatusChange(false);
        });
    }

    // Perform initial synchronization
    performInitialSync() {
        this.syncUserSession();
        this.syncUserData();
        this.validateDataIntegrity();
        this.lastSyncTime = Date.now();
    }

    // Perform regular synchronization
    performSync() {
        if (!window.userSession?.currentUser) return;

        try {
            this.syncUserData();
            this.syncCommunityData();
            this.syncQuestData();
            this.validateDataIntegrity();
            this.lastSyncTime = Date.now();
            
            // Broadcast sync completion to other tabs
            this.broadcastToOtherTabs({
                type: 'sync_completed',
                timestamp: this.lastSyncTime
            });
            
        } catch (error) {
            console.error('Error during sync:', error);
        }
    }

    // Sync user session data
    syncUserSession() {
        if (!window.userSession) return;

        const currentUser = window.userSession.getCurrentUser();
        if (currentUser) {
            // Update last activity timestamp
            const sessionData = {
                ...currentUser,
                lastActivity: Date.now(),
                lastSync: this.lastSyncTime
            };
            
            localStorage.setItem('neurohabit_current_session', JSON.stringify(sessionData));
        }
    }

    // Sync user data across components
    syncUserData() {
        if (!window.userSession?.currentUser) return;

        try {
            // Sync habit data
            this.syncHabitData();
            
            // Sync profile data
            this.syncProfileData();
            
            // Sync analytics data
            this.syncAnalyticsData();
            
            // Sync settings data
            this.syncSettingsData();
            
        } catch (error) {
            console.error('Error syncing user data:', error);
        }
    }

    // Sync habit data
    syncHabitData() {
        const habits = window.userSession.getUserData('neurohabit_habits') || [];
        
        // Update habit list component if available
        if (window.habitList && window.habitList.habits) {
            const currentHabits = window.habitList.habits;
            
            // Check if habits have been modified
            if (JSON.stringify(currentHabits) !== JSON.stringify(habits)) {
                window.habitList.habits = habits;
                if (typeof window.habitList.renderHabits === 'function') {
                    window.habitList.renderHabits();
                }
            }
        }
    }

    // Sync profile data
    syncProfileData() {
        const profile = window.userSession.getUserData('neurohabit_profile') || {};
        
        // Update profile components if available
        if (window.profileSection) {
            window.profileSection.profile = profile;
            if (typeof window.profileSection.renderProfileSection === 'function') {
                window.profileSection.renderProfileSection();
            }
        }
        
        // Update user session UI
        if (window.userSession.updateUI) {
            window.userSession.updateUI();
        }
    }

    // Sync analytics data
    syncAnalyticsData() {
        if (window.analyticsManager) {
            const habits = window.userSession.getUserData('neurohabit_habits') || [];
            const profile = window.userSession.getUserData('neurohabit_profile') || {};
            const achievements = window.userSession.getUserData('neurohabit_achievements') || [];
            
            window.analyticsManager.habits = habits;
            window.analyticsManager.profile = profile;
            window.analyticsManager.achievements = achievements;
            
            if (typeof window.analyticsManager.updateStats === 'function') {
                window.analyticsManager.updateStats();
            }
        }
    }

    // Sync settings data
    syncSettingsData() {
        const settings = window.userSession.getUserData('neurohabit_settings') || {};
        
        // Apply theme settings
        if (settings.theme && window.themeManager) {
            window.themeManager.setTheme(settings.theme);
        }
        
        // Apply notification settings
        if (settings.notifications && window.notificationSystem) {
            window.notificationSystem.updateSettings(settings.notifications);
        }
    }

    // Sync community data (NeuroTribe)
    syncCommunityData() {
        if (!window.neuroTribeStorageManager) return;

        try {
            const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
            
            if (tribeProfile && window.neuroTribeInit) {
                // Update tribe profile in initialization system
                window.neuroTribeInit.tribeProfile = tribeProfile;
                
                // Update UI if on NeuroTribe page
                if (window.location.pathname.includes('neurotribe.html')) {
                    window.neuroTribeInit.updateUI();
                }
            }
            
        } catch (error) {
            console.error('Error syncing community data:', error);
        }
    }

    // Sync quest data
    syncQuestData() {
        if (!window.userSession?.currentUser) return;

        try {
            const questProfile = window.userSession.getUserData('neurohabit_quest_profile');
            
            if (questProfile && window.questEngine) {
                window.questEngine.questProfile = questProfile;
                
                // Update quest UI if on quest page
                if (window.location.pathname.includes('quest-mode.html')) {
                    if (typeof window.questEngine.updateUI === 'function') {
                        window.questEngine.updateUI();
                    }
                }
            }
            
        } catch (error) {
            console.error('Error syncing quest data:', error);
        }
    }

    // Validate data integrity
    validateDataIntegrity() {
        if (!window.userSession?.currentUser) return;

        try {
            // Check for data corruption or inconsistencies
            const habits = window.userSession.getUserData('neurohabit_habits') || [];
            const profile = window.userSession.getUserData('neurohabit_profile') || {};
            
            // Validate habit data structure
            const validHabits = habits.filter(habit => 
                habit && typeof habit === 'object' && habit.id && habit.name
            );
            
            if (validHabits.length !== habits.length) {
                console.warn('Invalid habit data detected, cleaning up...');
                window.userSession.setUserData('neurohabit_habits', validHabits);
            }
            
            // Validate profile data
            if (!profile.createdAt) {
                profile.createdAt = new Date().toISOString();
                window.userSession.setUserData('neurohabit_profile', profile);
            }
            
            // Validate XP consistency
            this.validateXPConsistency();
            
        } catch (error) {
            console.error('Error validating data integrity:', error);
        }
    }

    // Validate XP consistency across systems
    validateXPConsistency() {
        const profile = window.userSession.getUserData('neurohabit_profile') || {};
        const questProfile = window.userSession.getUserData('neurohabit_quest_profile') || {};
        const tribeProfile = window.neuroTribeStorageManager?.loadTribeProfile();
        
        // Ensure XP values are consistent
        const habitXP = profile.xp || 0;
        const questXP = questProfile.totalXP || 0;
        const tribeXP = tribeProfile?.currentTribe?.tribeXP || 0;
        
        // Use quest XP as the primary source of truth
        const totalXP = Math.max(habitXP, questXP);
        
        if (profile.xp !== totalXP) {
            profile.xp = totalXP;
            window.userSession.setUserData('neurohabit_profile', profile);
        }
        
        if (questProfile.totalXP !== totalXP) {
            questProfile.totalXP = totalXP;
            window.userSession.setUserData('neurohabit_quest_profile', questProfile);
        }
    }

    // Handle cross-tab messages
    handleCrossTabMessage(data) {
        switch (data.type) {
            case 'user_logged_in':
                if (data.user && !window.userSession?.currentUser) {
                    window.userSession.setCurrentUser(data.user.email, data.user.name);
                }
                break;
                
            case 'user_logged_out':
                if (window.userSession?.currentUser) {
                    window.userSession.logout();
                }
                break;
                
            case 'data_updated':
                this.performSync();
                break;
                
            case 'sync_completed':
                // Another tab completed sync, update our last sync time
                if (data.timestamp > this.lastSyncTime) {
                    this.lastSyncTime = data.timestamp;
                }
                break;
        }
    }

    // Handle storage changes from other tabs
    handleStorageChange(event) {
        if (event.key === 'neurohabit_current_session') {
            // Session changed in another tab
            if (event.newValue) {
                const sessionData = JSON.parse(event.newValue);
                if (!window.userSession?.currentUser || 
                    window.userSession.currentUser.email !== sessionData.email) {
                    window.userSession.setCurrentUser(sessionData.email, sessionData.name);
                }
            } else {
                // Session cleared in another tab
                if (window.userSession?.currentUser) {
                    window.userSession.logout();
                }
            }
        } else if (event.key?.startsWith('neurohabit_')) {
            // Other user data changed, trigger sync
            this.performSync();
        }
    }

    // Handle user session changes
    handleUserSessionChange(user) {
        if (user) {
            // Broadcast login to other tabs
            this.broadcastToOtherTabs({
                type: 'user_logged_in',
                user: user
            });
            
            // Perform full sync
            this.performSync();
        }
    }

    // Handle user logout
    handleUserLogout() {
        // Broadcast logout to other tabs
        this.broadcastToOtherTabs({
            type: 'user_logged_out'
        });
        
        // Clear sync interval
        if (this.syncInterval) {
            clearInterval(this.syncInterval);
            this.syncInterval = null;
        }
    }

    // Handle online/offline status changes
    handleOnlineStatusChange(isOnline) {
        if (isOnline) {
            // Back online, perform sync
            this.performSync();
            
            // Show connection status
            this.showConnectionStatus('online', 'Back online');
        } else {
            // Gone offline
            this.showConnectionStatus('offline', 'Offline - changes will sync when reconnected');
        }
    }

    // Show connection status to user
    showConnectionStatus(status, message) {
        let statusElement = document.getElementById('connection-status');
        
        if (!statusElement) {
            statusElement = document.createElement('div');
            statusElement.id = 'connection-status';
            statusElement.className = 'connection-status';
            document.body.appendChild(statusElement);
        }
        
        statusElement.textContent = message;
        statusElement.className = `connection-status connection-status--${status} connection-status--visible`;
        
        // Hide after 3 seconds
        setTimeout(() => {
            statusElement.classList.remove('connection-status--visible');
        }, 3000);
    }

    // Broadcast message to other tabs
    broadcastToOtherTabs(data) {
        if (this.crossTabChannel) {
            this.crossTabChannel.postMessage(data);
        }
    }

    // Force sync (public method)
    forceSync() {
        this.performSync();
    }

    // Get last sync time (public method)
    getLastSyncTime() {
        return this.lastSyncTime;
    }

    // Check if sync is needed
    isSyncNeeded() {
        return Date.now() - this.lastSyncTime > this.syncFrequency;
    }

    // Cleanup resources
    destroy() {
        if (this.syncInterval) {
            clearInterval(this.syncInterval);
        }
        
        if (this.crossTabChannel) {
            this.crossTabChannel.close();
        }
    }
}

// Initialize session sync manager
document.addEventListener('DOMContentLoaded', () => {
    window.sessionSyncManager = new SessionSyncManager();
    console.log('Session Sync Manager initialized');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.sessionSyncManager) {
        window.sessionSyncManager.destroy();
    }
});

// Export for use in other modules
window.SessionSyncManager = SessionSyncManager;
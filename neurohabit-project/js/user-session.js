// js/user-session.js - User Session Management

class UserSession {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadCurrentUser();
        this.updateUI();
    }

    loadCurrentUser() {
        const sessionData = localStorage.getItem('neurohabit_current_session');
        if (sessionData) {
            this.currentUser = JSON.parse(sessionData);
        }
    }

    getCurrentUser() {
        return this.currentUser;
    }

    setCurrentUser(email, name) {
        // Clear previous user data first
        if (this.currentUser && this.currentUser.email !== email) {
            this.clearUserData();
        }
        
        this.currentUser = {
            email: email,
            name: name,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('neurohabit_current_session', JSON.stringify(this.currentUser));
        
        // Update persistent storage with new user
        if (window.persistentStorage) {
            window.persistentStorage.setCurrentUser(email, name);
        }
        
        // Refresh all components with new user data
        this.refreshAllComponents();
        
        // Trigger user session change event
        document.dispatchEvent(new CustomEvent('userSessionChanged', {
            detail: { user: this.currentUser }
        }));
    }

    logout() {
        // Clear all user-specific data from memory
        this.clearUserData();
        
        this.currentUser = null;
        localStorage.removeItem('neurohabit_current_session');
        
        // Trigger logout event
        document.dispatchEvent(new CustomEvent('userLoggedOut'));
    }
    
    clearUserData() {
        // Clear any cached user data in components
        if (window.habitList) {
            window.habitList.habits = [];
            window.habitList.renderHabits();
        }
        
        // Clear quest system data
        if (window.questEngine) {
            window.questEngine.quests = [];
            window.questEngine.questProfile = null;
        }
        
        // Clear quest cards
        if (window.questCardsManager) {
            window.questCardsManager.clearCards();
        }
        
        if (window.analyticsManager) {
            window.analyticsManager.habits = [];
            window.analyticsManager.profile = {};
            window.analyticsManager.updateStats();
        }
    }
    
    refreshAllComponents() {
        // Refresh habit list
        if (window.habitList) {
            window.habitList.habits = window.habitList.loadHabits();
            window.habitList.renderHabits();
        }
        
        // Refresh analytics
        if (window.analyticsManager) {
            window.analyticsManager.habits = window.analyticsManager.loadHabits();
            window.analyticsManager.profile = window.analyticsManager.loadProfile();
            window.analyticsManager.achievements = window.analyticsManager.loadAchievements();
            window.analyticsManager.updateStats();
            window.analyticsManager.renderCategoryBreakdown();
            window.analyticsManager.renderAchievements();
            window.analyticsManager.renderLeaderboard();
        }
        
        // Refresh AI components
        if (window.aiChat) {
            window.aiChat.userProfile = window.aiChat.loadUserProfile();
            window.aiChat.chatHistory = window.aiChat.loadChatHistory();
            window.aiChat.loadMessages();
        }
        
        if (window.freeTimeManager) {
            window.freeTimeManager.completedActivities = window.freeTimeManager.loadCompletedActivities();
        }
        
        // Refresh NeuroMirror
        if (window.neuroMirror) {
            window.neuroMirror.refresh();
        }
        
        // Refresh Profile Section
        if (window.profileSection) {
            window.profileSection.profile = window.profileSection.loadProfile();
            window.profileSection.renderProfileSection();
            window.profileSection.attachEventListeners();
        }
        
        // Refresh Quest System components
        if (window.questEngine) {
            window.questEngine.loadQuests();
            window.questEngine.loadQuestProfile();
        }
        
        if (window.questCards) {
            window.questCards.refreshQuests();
        }
        
        if (window.questZones) {
            window.questZones.refreshZones();
        }
    }

    // Get user-specific storage key
    getUserKey(baseKey) {
        if (!this.currentUser) return baseKey;
        return `${baseKey}_${this.currentUser.email}`;
    }

    // Get user-specific data
    getUserData(key) {
        const userKey = this.getUserKey(key);
        const data = localStorage.getItem(userKey);
        return data ? JSON.parse(data) : null;
    }

    // Set user-specific data
    setUserData(key, data) {
        const userKey = this.getUserKey(key);
        localStorage.setItem(userKey, JSON.stringify(data));
    }

    // Remove user-specific data
    removeUserData(key) {
        const userKey = this.getUserKey(key);
        localStorage.removeItem(userKey);
    }

    updateUI() {
        if (!this.currentUser) return;

        // Update username display with unified XP system (single display only)
        const usernameElement = document.querySelector('.header-nav__username');
        if (usernameElement) {
            const profile = this.getUserData('neurohabit_profile') || {};
            const questProfile = this.getUserData('neurohabit_quest_profile') || {};
            
            // Use quest XP as primary, fall back to habit XP if no quest XP exists
            const totalXP = questProfile.totalXP || profile.xp || 25;
            
            // Calculate level based on total XP
            const level = this.calculateLevel(totalXP);
            
            usernameElement.textContent = `${this.currentUser.name || 'User'} ${level} • ${totalXP} XP`;
        }
        
        // Remove any duplicate username elements that might exist
        const allUsernameElements = document.querySelectorAll('.header-nav__username');
        if (allUsernameElements.length > 1) {
            for (let i = 1; i < allUsernameElements.length; i++) {
                allUsernameElements[i].remove();
            }
        }

        // Update welcome message
        const welcomeTitle = document.querySelector('.welcome-section__title');
        if (welcomeTitle) {
            welcomeTitle.textContent = `Welcome back, ${this.currentUser.name}!`;
        }

        // Update page title
        const pageTitle = document.querySelector('.page-header__title');
        if (pageTitle && pageTitle.textContent.includes('Welcome')) {
            pageTitle.textContent = `Welcome, ${this.currentUser.name}!`;
        }
    }

    // Calculate user level based on total XP (integrated from quest engine)
    calculateLevel(xp) {
        const levels = [
            { level: 'Novice', minXP: 0 },
            { level: 'Apprentice', minXP: 100 },
            { level: 'Adept', minXP: 250 },
            { level: 'Expert', minXP: 500 },
            { level: 'Master', minXP: 1000 },
            { level: 'Grandmaster', minXP: 2000 },
            { level: 'Legend', minXP: 5000 }
        ];

        for (let i = levels.length - 1; i >= 0; i--) {
            if (xp >= levels[i].minXP) {
                return levels[i].level;
            }
        }

        return 'Novice';
    }

    // Get integrated user profile with quest data
    getIntegratedProfile() {
        const profile = this.getUserData('neurohabit_profile') || {};
        const questProfile = this.getUserData('neurohabit_quest_profile') || {};
        
        // Use quest XP as primary, fall back to habit XP if no quest XP exists
        const totalXP = questProfile.totalXP || profile.xp || 25;
        
        return {
            ...profile,
            questProfile: questProfile,
            totalXP: totalXP,
            level: this.calculateLevel(totalXP),
            questsCompleted: questProfile.completedQuests?.length || 0,
            activeQuests: questProfile.activeQuests?.length || 0
        };
    }

    // Update quest profile data
    updateQuestProfile(questProfileData) {
        this.setUserData('neurohabit_quest_profile', questProfileData);
        this.updateUI(); // Refresh UI with new XP totals
    }
}

// Create global instance
window.userSession = new UserSession();

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    if (window.userSession) {
        window.userSession.updateUI();
    }
});


// Helper functions for backward compatibility
window.getUserHabits = function() {
    if (window.userSession) {
        return window.userSession.getUserData('neurohabit_habits') || [];
    }
    return JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
};

window.saveUserHabits = function(habits) {
    if (window.userSession) {
        window.userSession.setUserData('neurohabit_habits', habits);
    } else {
        localStorage.setItem('neurohabit_habits', JSON.stringify(habits));
    }
};

window.getUserProfile = function() {
    if (window.userSession) {
        return window.userSession.getUserData('neurohabit_profile');
    }
    return JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');
};

window.saveUserProfile = function(profile) {
    if (window.userSession) {
        window.userSession.setUserData('neurohabit_profile', profile);
    } else {
        localStorage.setItem('neurohabit_profile', JSON.stringify(profile));
    }
};

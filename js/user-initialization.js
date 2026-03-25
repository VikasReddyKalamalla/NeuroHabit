// js/user-initialization.js

class UserInitialization {
    constructor() {
        this.init();
    }

    init() {
        this.checkFirstTimeUser();
        this.initializeDefaultSettings();
    }

    checkFirstTimeUser() {
        const isFirstTime = !localStorage.getItem('neurohabit_initialized');
        
        if (isFirstTime) {
            this.setupNewUser();
            localStorage.setItem('neurohabit_initialized', 'true');
            localStorage.setItem('neurohabit_first_login', new Date().toISOString());
        }
    }

    setupNewUser() {
        // Set default theme (global setting)
        if (!localStorage.getItem('neurohabit_theme')) {
            localStorage.setItem('neurohabit_theme', 'default');
        }

        // Create default user session if none exists
        let currentUser;
        if (!localStorage.getItem('neurohabit_current_session')) {
            // Generate unique user ID for this session
            const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            currentUser = {
                email: `${userId}@neurohabit.app`,
                name: 'User',
                id: userId,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem('neurohabit_current_session', JSON.stringify(currentUser));
            
            // Set the user session if userSession is available
            if (window.userSession) {
                window.userSession.currentUser = currentUser;
            }
        } else {
            currentUser = JSON.parse(localStorage.getItem('neurohabit_current_session'));
        }

        // Wait for userSession to be available, then initialize user-specific data
        const initUserData = () => {
            if (!window.userSession) {
                setTimeout(initUserData, 100);
                return;
            }

            // Ensure user session has the current user
            if (!window.userSession.currentUser) {
                window.userSession.currentUser = currentUser;
            }

            // Initialize user-specific data using userSession methods
            this.initializeUserSpecificData();
        };

        initUserData();

        console.log('✨ New user initialized with default settings');
    }

    initializeUserSpecificData() {
        // Initialize default profile (user-specific)
        if (!window.userSession.getUserData('neurohabit_profile')) {
            const defaultProfile = {
                name: window.userSession.currentUser.name || 'User',
                streak: 0,
                xp: 25,
                level: 'Novice',
                totalCompletions: 0,
                freeTimeXP: 0,
                joinDate: new Date().toISOString(),
                preferences: {
                    theme: 'default',
                    notifications: true,
                    coachingMode: 'growth'
                }
            };
            window.userSession.setUserData('neurohabit_profile', defaultProfile);
        }

        // Initialize empty habits array (user-specific)
        if (!window.userSession.getUserData('neurohabit_habits')) {
            window.userSession.setUserData('neurohabit_habits', []);
        }

        // Initialize empty chat history (user-specific)
        if (!window.userSession.getUserData('neurohabit_chat_history')) {
            window.userSession.setUserData('neurohabit_chat_history', []);
        }

        // Initialize empty free time activities (user-specific)
        if (!window.userSession.getUserData('neurohabit_freetime_activities')) {
            window.userSession.setUserData('neurohabit_freetime_activities', []);
        }

        // Initialize achievements (user-specific)
        if (!window.userSession.getUserData('neurohabit_achievements')) {
            const defaultAchievements = [
                { id: 'first_habit', name: 'First Step', description: 'Create your first habit', icon: '🎯', unlocked: false, xp: 10 },
                { id: 'week_streak', name: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '🔥', unlocked: false, xp: 50 },
                { id: 'habit_master', name: 'Habit Master', description: 'Complete 50 habits', icon: '⭐', unlocked: false, xp: 100 },
                { id: 'early_bird', name: 'Early Bird', description: 'Complete a habit before 8 AM', icon: '🌅', unlocked: false, xp: 25 },
                { id: 'consistency_king', name: 'Consistency King', description: 'Maintain a 30-day streak', icon: '👑', unlocked: false, xp: 200 },
                { id: 'five_habits', name: 'Multitasker', description: 'Create 5 different habits', icon: '🎨', unlocked: false, xp: 75 },
                { id: 'hundred_club', name: '100 Club', description: 'Complete 100 habits', icon: '💯', unlocked: false, xp: 250 },
                { id: 'month_streak', name: 'Monthly Legend', description: 'Maintain a 30-day streak', icon: '🏆', unlocked: false, xp: 300 }
            ];
            window.userSession.setUserData('neurohabit_achievements', defaultAchievements);
        }

        // Initialize quest profile (user-specific)
        if (!window.userSession.getUserData('neurohabit_quest_profile')) {
            const defaultQuestProfile = {
                userId: window.userSession.currentUser.id,
                totalXP: 25,
                level: 1,
                completedQuests: [],
                activeQuests: [],
                unlockedZones: ['focus-valley'],
                createdAt: new Date().toISOString()
            };
            window.userSession.setUserData('neurohabit_quest_profile', defaultQuestProfile);
        }

        console.log('User-specific data initialized for:', window.userSession.currentUser.email);
    }

    initializeDefaultSettings() {
        // Ensure theme is applied on every page load
        const theme = localStorage.getItem('neurohabit_theme') || 'default';
        this.applyTheme(theme);
    }

    applyTheme(themeName) {
        // This is a simplified version - the full theme switcher will override this
        const themes = {
            default: {
                primary: '#1ed39f',
                secondary: '#794a9a',
                analytics: '#8874e0',
                background: '#e8f8f5',
                cardBg: '#ffffff',
                textDark: '#2c3e50',
                textLight: '#5a6c7d'
            }
        };

        const theme = themes[themeName] || themes.default;
        const root = document.documentElement;

        root.style.setProperty('--color-primary', theme.primary);
        root.style.setProperty('--color-secondary', theme.secondary);
        root.style.setProperty('--color-analytics', theme.analytics);
        root.style.setProperty('--color-background-light', theme.background);
        root.style.setProperty('--color-card-background', theme.cardBg);
        root.style.setProperty('--color-text-dark', theme.textDark);
        root.style.setProperty('--color-text-light', theme.textLight);
    }

    // Method to reset user data (for testing or user request)
    resetUserData() {
        const confirmReset = confirm('Are you sure you want to reset all your data? This cannot be undone.');
        
        if (confirmReset) {
            // Clear all NeuroHabit data
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith('neurohabit_')) {
                    localStorage.removeItem(key);
                }
            });

            // Reinitialize
            this.setupNewUser();
            
            // Reload page to apply changes
            window.location.reload();
        }
    }

    // Get user stats for display
    getUserStats() {
        const profile = JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');
        const habits = JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
        const achievements = JSON.parse(localStorage.getItem('neurohabit_achievements') || '[]');
        
        return {
            profile,
            totalHabits: habits.length,
            unlockedAchievements: achievements.filter(a => a.unlocked).length,
            totalAchievements: achievements.length,
            isNewUser: !localStorage.getItem('neurohabit_initialized')
        };
    }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    window.userInit = new UserInitialization();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UserInitialization;
}
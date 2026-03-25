// js/habit-manager.js - Centralized Habit Management System

class HabitManager {
    constructor() {
        this.habits = [];
        this.listeners = [];
        this.storage = null;
        this.init();
    }

    init() {
        // Wait for persistent storage to be ready
        this.waitForPersistentStorage().then(() => {
            this.storage = window.persistentStorage;
            this.loadHabits();
            this.setupEventListeners();
            console.log('HabitManager initialized with', this.habits.length, 'habits');
            
            // Set up periodic refresh to catch any missed updates
            this.setupPeriodicRefresh();
            
            // Notify all components that habit manager is ready
            document.dispatchEvent(new CustomEvent('habitManagerReady', {
                detail: { habits: this.habits }
            }));
        });
    }

    async waitForPersistentStorage() {
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds max wait
        
        while (!window.persistentStorage && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        if (!window.persistentStorage) {
            console.error('HabitManager: PersistentStorage not available after 5 seconds');
            return false;
        }
        
        console.log('HabitManager: PersistentStorage ready');
        return true;
    }

    setupPeriodicRefresh() {
        // Refresh every 2 seconds to catch any persistence issues
        setInterval(() => {
            const currentCount = this.habits.length;
            const currentHabits = JSON.stringify(this.habits.map(h => ({ id: h.id, completed: h.completed, streak: h.streak })));
            
            this.loadHabits();
            
            const newCount = this.habits.length;
            const newHabits = JSON.stringify(this.habits.map(h => ({ id: h.id, completed: h.completed, streak: h.streak })));
            
            if (newCount !== currentCount || newHabits !== currentHabits) {
                console.log('HabitManager: Detected habit changes, refreshing components');
                this.refreshAllComponents();
            }
        }, 2000);
    }

    async waitForUserSession() {
        let attempts = 0;
        const maxAttempts = 100; // 10 seconds max wait
        
        while ((!window.userSession || !window.userSession.currentUser) && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        if (!window.userSession || !window.userSession.currentUser) {
            console.warn('HabitManager: User session not ready after 10 seconds, proceeding anyway');
            // Try to initialize a default user session if none exists
            this.initializeDefaultSession();
        } else {
            console.log('HabitManager: User session ready for user:', window.userSession.currentUser.email);
        }
    }

    initializeDefaultSession() {
        console.log('HabitManager: Initializing default session...');
        
        // Check if there's a session in localStorage
        const sessionData = localStorage.getItem('neurohabit_current_session');
        if (sessionData && window.userSession) {
            try {
                const user = JSON.parse(sessionData);
                window.userSession.currentUser = user;
                console.log('HabitManager: Restored user session from localStorage:', user.email);
                return true;
            } catch (error) {
                console.error('HabitManager: Error parsing session data:', error);
            }
        }
        
        // If no session exists, create a default one
        if (window.userSession && !window.userSession.currentUser) {
            const defaultUser = {
                email: 'user@neurohabit.app',
                name: 'User',
                id: 'default_user_' + Date.now(),
                loginTime: new Date().toISOString()
            };
            
            window.userSession.setCurrentUser(defaultUser.email, defaultUser.name);
            console.log('HabitManager: Created default user session');
            return true;
        }
        
        return false;
    }

    setupEventListeners() {
        // Listen for user session changes
        document.addEventListener('userSessionChanged', () => {
            this.loadHabits();
            this.notifyListeners('habitsLoaded');
        });

        // Listen for habit creation events
        document.addEventListener('habitCreated', (event) => {
            console.log('HabitManager: Habit created event received');
            this.loadHabits();
            this.notifyListeners('habitCreated', event.detail.habit);
        });

        // Listen for page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                console.log('HabitManager: Page became visible, reloading habits');
                this.reloadHabits();
            }
        });

        // Listen for window focus
        window.addEventListener('focus', () => {
            console.log('HabitManager: Window focused, reloading habits');
            this.reloadHabits();
        });

        // Listen for page load/DOMContentLoaded on each page
        document.addEventListener('DOMContentLoaded', () => {
            console.log('HabitManager: DOM loaded, reloading habits');
            setTimeout(() => {
                this.reloadHabits();
            }, 100);
        });

        // Listen for storage events from other tabs/windows
        window.addEventListener('storage', (event) => {
            if (event.key && event.key.includes('neurohabit_habits')) {
                console.log('HabitManager: Storage changed in another tab, reloading habits');
                this.reloadHabits();
            }
        });

        // Listen for external habit changes from PersistentStorage
        document.addEventListener('habitsChangedExternally', (event) => {
            console.log('HabitManager: Habits changed externally, updating');
            this.habits = event.detail.habits;
            this.refreshAllComponents();
        });
    }

    loadHabits() {
        try {
            if (this.storage) {
                this.habits = this.storage.getHabits();
                console.log('HabitManager: Loaded', this.habits.length, 'habits from PersistentStorage');
            } else {
                console.warn('HabitManager: PersistentStorage not available, using fallback');
                this.habits = JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
            }
            
            // Validate habit data structure
            const originalLength = this.habits.length;
            this.habits = this.habits.filter(habit => 
                habit && 
                typeof habit === 'object' && 
                habit.id && 
                habit.title
            );
            
            console.log('HabitManager: Loaded', this.habits.length, 'valid habits');
            
            // Debug: Log each habit
            this.habits.forEach((habit, index) => {
                console.log(`Habit ${index + 1}:`, habit.title, 'ID:', habit.id);
            });
            
            // If we cleaned up invalid habits, save the cleaned data
            if (originalLength !== this.habits.length) {
                console.log('HabitManager: Cleaned up', originalLength - this.habits.length, 'invalid habits, saving...');
                this.saveHabits();
            }
            
        } catch (error) {
            console.error('Error loading habits:', error);
            this.habits = [];
        }
    }

    saveHabits() {
        try {
            console.log('HabitManager: Attempting to save', this.habits.length, 'habits');
            
            if (this.storage) {
                const success = this.storage.setHabits(this.habits);
                if (success) {
                    console.log('HabitManager: Successfully saved', this.habits.length, 'habits via PersistentStorage');
                } else {
                    console.error('HabitManager: Failed to save via PersistentStorage');
                }
            } else {
                console.warn('HabitManager: PersistentStorage not available, using fallback');
                localStorage.setItem('neurohabit_habits', JSON.stringify(this.habits));
                console.log('HabitManager: Saved to fallback localStorage');
            }
        } catch (error) {
            console.error('Error saving habits:', error);
            // Fallback to basic localStorage
            try {
                localStorage.setItem('neurohabit_habits_backup', JSON.stringify(this.habits));
                console.log('HabitManager: Saved to backup storage');
            } catch (backupError) {
                console.error('HabitManager: Even backup save failed:', backupError);
            }
        }
    }

    addHabit(habitData) {
        console.log('HabitManager: Adding habit:', habitData.title);
        
        let savedHabit;
        
        if (this.storage) {
            // Use PersistentStorage to add habit
            savedHabit = this.storage.addHabit(habitData);
            if (savedHabit) {
                // Reload habits from storage to ensure consistency
                this.habits = this.storage.getHabits();
                console.log('HabitManager: Added habit via PersistentStorage:', savedHabit.title);
            }
        } else {
            // Fallback method
            habitData.id = Date.now() + Math.random();
            habitData.completed = false;
            habitData.streak = 0;
            habitData.completionHistory = [];
            habitData.lastCompleted = null;
            habitData.createdAt = new Date().toISOString();
            
            this.habits.push(habitData);
            this.saveHabits();
            savedHabit = habitData;
            console.log('HabitManager: Added habit via fallback method:', savedHabit.title);
        }
        
        if (savedHabit) {
            console.log('HabitManager: Total habits now:', this.habits.length);
            
            // Notify all listeners
            this.notifyListeners('habitAdded', savedHabit);
            
            // Force refresh all components
            setTimeout(() => {
                this.refreshAllComponents();
            }, 100);
        }
        
        return savedHabit;
    }

    removeHabit(habitId) {
        let success = false;
        let removedHabit = null;
        
        if (this.storage) {
            // Find the habit first
            removedHabit = this.habits.find(h => h.id === habitId);
            success = this.storage.removeHabit(habitId);
            if (success) {
                // Reload habits from storage
                this.habits = this.storage.getHabits();
                console.log('HabitManager: Removed habit via PersistentStorage:', removedHabit?.title);
            }
        } else {
            // Fallback method
            const habitIndex = this.habits.findIndex(h => h.id === habitId);
            if (habitIndex !== -1) {
                removedHabit = this.habits.splice(habitIndex, 1)[0];
                this.saveHabits();
                success = true;
                console.log('HabitManager: Removed habit via fallback method:', removedHabit.title);
            }
        }
        
        if (success && removedHabit) {
            // Notify all listeners
            this.notifyListeners('habitRemoved', removedHabit);
            
            // Force refresh all components
            setTimeout(() => {
                this.refreshAllComponents();
            }, 100);
        }
        
        return success;
    }

    updateHabit(habitId, updates) {
        let success = false;
        let updatedHabit = null;
        
        console.log('HabitManager: Updating habit', habitId, 'with updates:', updates);
        
        if (this.storage) {
            success = this.storage.updateHabit(habitId, updates);
            if (success) {
                // Reload habits from storage
                this.habits = this.storage.getHabits();
                updatedHabit = this.habits.find(h => h.id === habitId);
                console.log('HabitManager: Updated habit via PersistentStorage:', updatedHabit?.title);
            } else {
                console.error('HabitManager: Failed to update via PersistentStorage');
            }
        } else {
            // Fallback method
            const habit = this.habits.find(h => h.id === habitId);
            if (habit) {
                Object.assign(habit, updates);
                this.saveHabits();
                updatedHabit = habit;
                success = true;
                console.log('HabitManager: Updated habit via fallback method:', habit.title);
            } else {
                console.error('HabitManager: Habit not found for update:', habitId);
            }
        }
        
        if (success && updatedHabit) {
            console.log('HabitManager: Habit update successful, notifying listeners');
            
            // Notify all listeners
            this.notifyListeners('habitUpdated', updatedHabit);
            
            // Force immediate refresh of all components
            this.refreshAllComponents();
            
            // Also trigger a delayed refresh to ensure persistence
            setTimeout(() => {
                this.loadHabits();
                this.refreshAllComponents();
            }, 500);
        } else {
            console.error('HabitManager: Habit update failed');
        }
        
        return success;
    }

    getHabits() {
        return [...this.habits]; // Return copy to prevent direct modification
    }

    getHabit(habitId) {
        return this.habits.find(h => h.id === habitId);
    }

    // Register a listener for habit changes
    addListener(callback) {
        this.listeners.push(callback);
    }

    // Remove a listener
    removeListener(callback) {
        const index = this.listeners.indexOf(callback);
        if (index > -1) {
            this.listeners.splice(index, 1);
        }
    }

    // Notify all listeners of changes
    notifyListeners(eventType, data = null) {
        this.listeners.forEach(callback => {
            try {
                callback(eventType, data, this.habits);
            } catch (error) {
                console.error('Error in habit listener:', error);
            }
        });
    }

    // Force reload habits from storage
    reloadHabits() {
        console.log('HabitManager: Force reloading habits from storage');
        const previousCount = this.habits.length;
        this.loadHabits();
        
        // Only refresh if there's actually a change
        if (this.habits.length !== previousCount || this.hasHabitsChanged()) {
            console.log('HabitManager: Habits changed, refreshing components');
            this.refreshAllComponents();
            this.notifyListeners('habitsReloaded', null);
        }
    }

    // Check if habits have actually changed
    hasHabitsChanged() {
        // Simple check - could be enhanced with deep comparison
        return true; // For now, always refresh to ensure consistency
    }

    // Force refresh all components
    refreshAllComponents() {
        console.log('HabitManager: Refreshing all components with', this.habits.length, 'habits');
        
        // Refresh habit list
        if (window.habitList) {
            window.habitList.habits = this.getHabits();
            window.habitList.renderHabits();
        }
        
        // Refresh NeuroMirror
        if (window.neuroMirror) {
            window.neuroMirror.habits = this.getHabits();
            window.neuroMirror.refresh();
        }
        
        // Refresh analytics
        if (window.analyticsManager) {
            window.analyticsManager.habits = this.getHabits();
            window.analyticsManager.updateStats();
        }
        
        // Update dashboard stats
        this.updateDashboardStats();
    }

    updateDashboardStats() {
        const totalHabitsElements = document.querySelectorAll('[data-stat="total-habits"]');
        totalHabitsElements.forEach(el => {
            el.textContent = this.habits.length;
        });
        
        const completedToday = this.habits.filter(h => this.isCompletedToday(h)).length;
        const completionRateElements = document.querySelectorAll('[data-stat="completion-rate"]');
        completionRateElements.forEach(el => {
            const rate = this.habits.length > 0 ? Math.round((completedToday / this.habits.length) * 100) : 0;
            el.textContent = `${rate}%`;
        });
    }

    isCompletedToday(habit) {
        if (!habit.completionHistory || habit.completionHistory.length === 0) return false;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return habit.completionHistory.some(completion => {
            const completionDate = new Date(completion);
            completionDate.setHours(0, 0, 0, 0);
            return completionDate.getTime() === today.getTime();
        });
    }
}

// Create global instance
window.habitManager = new HabitManager();

// Ensure global helper functions work even if called before HabitManager is ready
const originalGetUserHabits = window.getUserHabits;
window.getUserHabits = function() {
    if (window.habitManager && window.habitManager.habits) {
        return window.habitManager.getHabits();
    }
    return originalGetUserHabits ? originalGetUserHabits() : [];
};

const originalSaveUserHabits = window.saveUserHabits;
window.saveUserHabits = function(habits) {
    if (window.habitManager) {
        window.habitManager.habits = habits;
        window.habitManager.saveHabits();
    } else if (originalSaveUserHabits) {
        originalSaveUserHabits(habits);
    }
};

// Update the global helper functions to use HabitManager
window.getUserHabits = function() {
    return window.habitManager ? window.habitManager.getHabits() : [];
};

window.saveUserHabits = function(habits) {
    if (window.habitManager) {
        window.habitManager.habits = habits;
        window.habitManager.saveHabits();
    }
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('HabitManager DOM loaded');
});
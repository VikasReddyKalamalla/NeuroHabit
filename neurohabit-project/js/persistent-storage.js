// js/persistent-storage.js - Robust Persistent Storage System

class PersistentStorage {
    constructor() {
        this.currentUser = null;
        this.storagePrefix = 'neurohabit_';
        this.init();
    }

    init() {
        // Ensure we have a user session
        this.ensureUserSession();
        
        // Listen for storage changes from other tabs
        window.addEventListener('storage', (event) => {
            if (event.key && event.key.startsWith(this.storagePrefix)) {
                this.handleStorageChange(event);
            }
        });

        // Listen for user session changes
        document.addEventListener('userSessionChanged', (event) => {
            this.currentUser = event.detail.user;
            console.log('PersistentStorage: User session changed to:', this.currentUser?.email);
        });
    }

    ensureUserSession() {
        // Check if user session exists in localStorage
        const sessionData = localStorage.getItem(this.storagePrefix + 'current_session');
        
        if (sessionData) {
            try {
                this.currentUser = JSON.parse(sessionData);
                console.log('PersistentStorage: Found existing user session:', this.currentUser.email);
            } catch (error) {
                console.error('PersistentStorage: Error parsing session data:', error);
                this.createDefaultUser();
            }
        } else {
            this.createDefaultUser();
        }

        // Set the user session if userSession is available
        if (window.userSession && this.currentUser) {
            window.userSession.currentUser = this.currentUser;
        }
    }

    createDefaultUser() {
        this.currentUser = {
            email: 'user@neurohabit.app',
            name: 'User',
            id: 'user_' + Date.now(),
            loginTime: new Date().toISOString()
        };

        localStorage.setItem(this.storagePrefix + 'current_session', JSON.stringify(this.currentUser));
        console.log('PersistentStorage: Created default user:', this.currentUser.email);

        // Initialize default user data
        this.initializeUserData();
    }

    initializeUserData() {
        // Initialize empty habits array for new user
        if (!this.getHabits()) {
            this.setHabits([]);
        }

        // Initialize default profile
        if (!this.getUserData('profile')) {
            const defaultProfile = {
                name: this.currentUser.name,
                email: this.currentUser.email,
                xp: 25,
                level: 'Novice',
                streak: 0,
                totalCompletions: 0,
                joinDate: new Date().toISOString().split('T')[0]
            };
            this.setUserData('profile', defaultProfile);
        }
    }

    getUserKey(key) {
        if (!this.currentUser) {
            console.warn('PersistentStorage: No current user, using generic key');
            return this.storagePrefix + key;
        }
        return this.storagePrefix + key + '_' + this.currentUser.email.replace(/[^a-zA-Z0-9]/g, '_');
    }

    getUserData(key) {
        const userKey = this.getUserKey(key);
        const data = localStorage.getItem(userKey);
        
        if (data) {
            try {
                return JSON.parse(data);
            } catch (error) {
                console.error('PersistentStorage: Error parsing data for key:', userKey, error);
                return null;
            }
        }
        return null;
    }

    setUserData(key, data) {
        const userKey = this.getUserKey(key);
        try {
            localStorage.setItem(userKey, JSON.stringify(data));
            console.log('PersistentStorage: Saved data for key:', userKey);
            
            // Broadcast change to other tabs
            this.broadcastChange(key, data);
            
            return true;
        } catch (error) {
            console.error('PersistentStorage: Error saving data for key:', userKey, error);
            return false;
        }
    }

    // Specific methods for habits
    getHabits() {
        const habits = this.getUserData('habits');
        return Array.isArray(habits) ? habits : [];
    }

    setHabits(habits) {
        if (!Array.isArray(habits)) {
            console.error('PersistentStorage: Habits must be an array');
            return false;
        }
        
        console.log('PersistentStorage: Saving', habits.length, 'habits for user:', this.currentUser?.email);
        return this.setUserData('habits', habits);
    }

    addHabit(habit) {
        const habits = this.getHabits();
        
        // Add unique ID and tracking fields
        habit.id = Date.now() + Math.random();
        habit.completed = false;
        habit.streak = 0;
        habit.completionHistory = [];
        habit.lastCompleted = null;
        habit.createdAt = new Date().toISOString();
        
        habits.push(habit);
        
        if (this.setHabits(habits)) {
            console.log('PersistentStorage: Added habit:', habit.title);
            return habit;
        }
        
        return null;
    }

    updateHabit(habitId, updates) {
        const habits = this.getHabits();
        const habitIndex = habits.findIndex(h => h.id === habitId);
        
        if (habitIndex === -1) {
            console.error('PersistentStorage: Habit not found:', habitId);
            return false;
        }
        
        Object.assign(habits[habitIndex], updates);
        
        if (this.setHabits(habits)) {
            console.log('PersistentStorage: Updated habit:', habits[habitIndex].title);
            return true;
        }
        
        return false;
    }

    removeHabit(habitId) {
        const habits = this.getHabits();
        const habitIndex = habits.findIndex(h => h.id === habitId);
        
        if (habitIndex === -1) {
            console.error('PersistentStorage: Habit not found:', habitId);
            return false;
        }
        
        const removedHabit = habits.splice(habitIndex, 1)[0];
        
        if (this.setHabits(habits)) {
            console.log('PersistentStorage: Removed habit:', removedHabit.title);
            return true;
        }
        
        return false;
    }

    // Handle storage changes from other tabs
    handleStorageChange(event) {
        if (event.key.includes('habits')) {
            console.log('PersistentStorage: Habits changed in another tab');
            document.dispatchEvent(new CustomEvent('habitsChangedExternally', {
                detail: { habits: this.getHabits() }
            }));
        }
    }

    // Broadcast changes to other tabs
    broadcastChange(key, data) {
        // Use BroadcastChannel if available
        if ('BroadcastChannel' in window) {
            try {
                const channel = new BroadcastChannel('neurohabit-storage');
                channel.postMessage({
                    type: 'dataChanged',
                    key: key,
                    user: this.currentUser?.email,
                    timestamp: Date.now()
                });
                channel.close();
            } catch (error) {
                console.error('PersistentStorage: Error broadcasting change:', error);
            }
        }
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Set current user
    setCurrentUser(email, name) {
        this.currentUser = {
            email: email,
            name: name,
            id: 'user_' + Date.now(),
            loginTime: new Date().toISOString()
        };

        localStorage.setItem(this.storagePrefix + 'current_session', JSON.stringify(this.currentUser));
        
        // Initialize user data if needed
        this.initializeUserData();
        
        console.log('PersistentStorage: Set current user:', email);
        
        // Dispatch user session change event
        document.dispatchEvent(new CustomEvent('userSessionChanged', {
            detail: { user: this.currentUser }
        }));
    }

    // Clear all user data
    clearUserData() {
        if (!this.currentUser) return;
        
        const userKeys = Object.keys(localStorage).filter(key => 
            key.includes(this.currentUser.email.replace(/[^a-zA-Z0-9]/g, '_'))
        );
        
        userKeys.forEach(key => {
            localStorage.removeItem(key);
        });
        
        console.log('PersistentStorage: Cleared user data for:', this.currentUser.email);
    }

    // Debug method
    debugStorage() {
        console.log('=== PERSISTENT STORAGE DEBUG ===');
        console.log('Current User:', this.currentUser);
        console.log('Habits:', this.getHabits());
        console.log('Profile:', this.getUserData('profile'));
        
        const allKeys = Object.keys(localStorage).filter(k => k.startsWith(this.storagePrefix));
        console.log('All NeuroHabit keys:', allKeys);
        
        allKeys.forEach(key => {
            const value = localStorage.getItem(key);
            console.log(key + ':', value ? value.substring(0, 100) + '...' : 'Empty');
        });
        
        console.log('=== END DEBUG ===');
    }
}

// Create global instance
window.persistentStorage = new PersistentStorage();

// Make it available immediately
document.addEventListener('DOMContentLoaded', () => {
    console.log('PersistentStorage initialized');
});

// Export for use in other modules
window.PersistentStorage = PersistentStorage;
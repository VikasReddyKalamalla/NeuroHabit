// Debug script to test habit persistence

function debugHabits() {
    console.log('=== HABIT DEBUG INFO ===');
    
    // Check user session
    console.log('User Session:', window.userSession);
    console.log('Current User:', window.userSession?.currentUser);
    
    // Check habit manager
    console.log('Habit Manager:', window.habitManager);
    console.log('Habit Manager Habits:', window.habitManager?.habits);
    
    // Check storage directly
    if (window.userSession?.currentUser) {
        const userKey = window.userSession.getUserKey('neurohabit_habits');
        console.log('User Key:', userKey);
        console.log('User Data:', window.userSession.getUserData('neurohabit_habits'));
        console.log('Raw localStorage:', localStorage.getItem(userKey));
    }
    
    // Check fallback storage
    console.log('Fallback localStorage:', localStorage.getItem('neurohabit_habits'));
    
    // Check all localStorage keys
    console.log('All localStorage keys:', Object.keys(localStorage));
    
    console.log('=== END DEBUG INFO ===');
}

function createTestHabit() {
    console.log('Creating test habit...');
    
    const testHabit = {
        title: 'Test Habit ' + Date.now(),
        category: 'health',
        description: 'Test habit for debugging',
        difficulty: 'easy',
        frequencyCount: 1,
        frequencyPeriod: 'daily',
        startDate: new Date().toISOString().split('T')[0]
    };
    
    if (window.habitManager) {
        const savedHabit = window.habitManager.addHabit(testHabit);
        console.log('Test habit created via HabitManager:', savedHabit);
        
        // Check if it was actually saved
        setTimeout(() => {
            console.log('Verification - habits after save:', window.habitManager.getHabits());
            debugHabits();
        }, 1000);
    } else {
        console.log('HabitManager not available');
    }
}

function clearAllHabits() {
    console.log('Clearing all habits...');
    
    if (window.habitManager) {
        window.habitManager.habits = [];
        window.habitManager.saveHabits();
        window.habitManager.refreshAllComponents();
    }
    
    // Also clear from localStorage directly
    if (window.userSession?.currentUser) {
        const userKey = window.userSession.getUserKey('neurohabit_habits');
        localStorage.removeItem(userKey);
    }
    localStorage.removeItem('neurohabit_habits');
    
    console.log('All habits cleared');
    debugHabits();
}

// Make functions available globally for console testing
window.debugHabits = debugHabits;
window.createTestHabit = createTestHabit;
window.clearAllHabits = clearAllHabits;

// Auto-debug on page load
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        console.log('Auto-debugging habits on page load...');
        debugHabits();
    }, 2000);
});
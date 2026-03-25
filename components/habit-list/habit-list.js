// components/habit-list/habit-list.js

class HabitList {
    constructor() {
        this.habits = [];
        this.globalListenerAttached = false;
        this.init();
    }

    init() {
        // Wait for habit manager to be ready
        this.waitForHabitManager().then(() => {
            this.habits = window.habitManager.getHabits();
            this.renderHabits();
            
            // Register with habit manager for updates
            window.habitManager.addListener((eventType, data, allHabits) => {
                this.habits = allHabits;
                this.renderHabits();
            });
        });
        
        // Also listen for habit manager ready event
        document.addEventListener('habitManagerReady', (event) => {
            this.habits = event.detail.habits;
            this.renderHabits();
        });
        
        // Initialize quest system integration
        this.initQuestIntegration();
    }

    async waitForHabitManager() {
        while (!window.habitManager) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    loadHabits() {
        if (window.userSession) {
            return window.userSession.getUserData('neurohabit_habits') || [];
        } else {
            return JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
        }
    }

    saveHabits() {
        if (window.userSession) {
            window.userSession.setUserData('neurohabit_habits', this.habits);
        } else {
            localStorage.setItem('neurohabit_habits', JSON.stringify(this.habits));
        }
    }

    renderHabits() {
        const container = document.querySelector('.habits-section');
        if (!container) return;

        const emptyState = container.querySelector('.empty-state');
        
        // Always get fresh data from habit manager
        if (window.habitManager) {
            this.habits = window.habitManager.getHabits();
        }
        
        if (this.habits.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            
            // Hide habits container if it exists
            const habitsContainer = container.querySelector('.habits-container');
            if (habitsContainer) habitsContainer.style.display = 'none';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        // Create or get habits container
        let habitsContainer = container.querySelector('.habits-container');
        if (!habitsContainer) {
            habitsContainer = document.createElement('div');
            habitsContainer.className = 'habits-container';
            container.appendChild(habitsContainer);
        }

        habitsContainer.style.display = 'flex';
        habitsContainer.innerHTML = this.habits.map(habit => this.renderHabitCard(habit)).join('');

        // Attach event listeners
        this.attachEventListeners();
    }

    renderHabitCard(habit) {
        const isCompletedToday = this.isCompletedToday(habit);
        const categoryIcon = this.getCategoryIcon(habit.category);
        const difficultyColor = this.getDifficultyColor(habit.difficulty);

        return `
            <div class="habit-card ${isCompletedToday ? 'completed' : ''}" data-habit-id="${habit.id}">
                <div class="habit-card__header">
                    <div class="habit-card__icon">${categoryIcon}</div>
                    <div class="habit-card__info">
                        <h3 class="habit-card__title">${habit.title}</h3>
                        <p class="habit-card__meta">
                            <span class="habit-badge habit-badge--${habit.difficulty}">${habit.difficulty}</span>
                            <span>•</span>
                            <span>${habit.frequencyCount}x ${habit.frequencyPeriod}</span>
                        </p>
                    </div>
                    <div class="habit-card__actions">
                        <button class="habit-card__complete-btn ${isCompletedToday ? 'completed' : ''}" 
                                data-habit-id="${habit.id}"
                                ${isCompletedToday ? 'disabled' : ''}
                                title="${isCompletedToday ? 'Completed today' : 'Mark as complete'}"
                                type="button"
                                onclick="window.habitList.completeHabit(${habit.id})">
                            ${isCompletedToday ? '✓' : '○'}
                        </button>
                        <button class="habit-card__delete-btn" 
                                data-habit-id="${habit.id}"
                                title="Delete habit"
                                type="button"
                                onclick="window.habitList.deleteHabit(${habit.id})">
                            🗑️
                        </button>
                    </div>
                </div>
                
                ${habit.description ? `<p class="habit-card__description">${habit.description}</p>` : ''}
                
                <div class="habit-card__stats">
                    <div class="habit-stat">
                        <span class="habit-stat__value">${habit.streak || 0}</span>
                        <span class="habit-stat__label">Day Streak</span>
                    </div>
                    <div class="habit-stat">
                        <span class="habit-stat__value">${habit.completionHistory ? habit.completionHistory.length : 0}</span>
                        <span class="habit-stat__label">Total</span>
                    </div>
                    <div class="habit-stat">
                        <span class="habit-stat__value">${this.getCompletionRate(habit)}%</span>
                        <span class="habit-stat__label">Rate</span>
                    </div>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        // Using inline onclick handlers for maximum reliability
    }

    completeHabit(habitId) {
        if (!window.habitManager) return;
        
        const habit = window.habitManager.getHabit(habitId);
        if (!habit || this.isCompletedToday(habit)) return;

        const now = new Date().toISOString();
        
        // Initialize arrays if they don't exist
        if (!habit.completionHistory) habit.completionHistory = [];
        
        // Add completion
        habit.completionHistory.push(now);
        habit.lastCompleted = now;
        habit.completed = true;
        habit.streak = this.calculateStreak(habit);

        // Update through HabitManager
        const success = window.habitManager.updateHabit(habitId, {
            completionHistory: habit.completionHistory,
            lastCompleted: habit.lastCompleted,
            completed: habit.completed,
            streak: habit.streak
        });

        if (success) {
            this.showCompletionNotification(habit);
            this.updateQuestProgress(habit);
            this.updateDashboardStats();
            
            // Re-render after a short delay
            setTimeout(() => {
                this.habits = window.habitManager.getHabits();
                this.renderHabits();
            }, 100);
        }
    }

    deleteHabit(habitId) {
        if (!window.habitManager) return;
        
        const habit = window.habitManager.getHabit(habitId);
        if (!habit) return;

        const confirmed = confirm(`Are you sure you want to delete "${habit.title}"? This action cannot be undone.`);
        if (!confirmed) return;

        // Remove quest for this habit first
        this.removeQuestForHabit(habitId);

        // Remove through HabitManager
        window.habitManager.removeHabit(habitId);

        // Show deletion notification
        this.showDeletionNotification(habit);

        // Update dashboard stats
        this.updateDashboardStats();
    }

    isCompletedToday(habit) {
        if (!habit.completionHistory || habit.completionHistory.length === 0) return false;

        const today = new Date();
        const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD format

        return habit.completionHistory.some(completion => {
            const completionStr = new Date(completion).toISOString().split('T')[0];
            return completionStr === todayStr;
        });
    }

    calculateStreak(habit) {
        if (!habit.completionHistory || habit.completionHistory.length === 0) return 0;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let streak = 0;
        let checkDate = new Date(today);

        while (true) {
            const dateStr = checkDate.toISOString().split('T')[0];
            const hasCompletion = habit.completionHistory.some(completion => {
                return completion.startsWith(dateStr);
            });

            if (hasCompletion) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    }

    getCompletionRate(habit) {
        if (!habit.startDate || !habit.completionHistory) return 0;

        const startDate = new Date(habit.startDate);
        const today = new Date();
        const daysSinceStart = Math.floor((today - startDate) / (1000 * 60 * 60 * 24)) + 1;

        if (daysSinceStart <= 0) return 0;

        const expectedCompletions = daysSinceStart * (habit.frequencyCount || 1);
        const actualCompletions = habit.completionHistory.length;

        return Math.min(100, Math.round((actualCompletions / expectedCompletions) * 100));
    }

    getCategoryIcon(category) {
        const icons = {
            health: '🏃',
            mindfulness: '🧘',
            productivity: '💼',
            learning: '📚',
            social: '👥',
            creativity: '🎨'
        };
        return icons[category] || '⭐';
    }

    getDifficultyColor(difficulty) {
        const colors = {
            easy: 'green',
            medium: 'orange',
            hard: 'red'
        };
        return colors[difficulty] || 'gray';
    }

    showCompletionNotification(habit) {
        // Calculate XP based on difficulty
        const xpRewards = {
            easy: 10,
            medium: 15,
            hard: 25
        };
        const xpGained = xpRewards[habit.difficulty] || 10;
        
        // Update user XP
        this.addXP(xpGained);
        
        // Create and show notification
        const notification = document.createElement('div');
        notification.className = 'completion-notification';
        notification.innerHTML = `
            <div class="completion-notification__icon">✓</div>
            <div class="completion-notification__content">
                <div class="completion-notification__title">Habit Completed!</div>
                <div class="completion-notification__habit">${habit.title}</div>
                <div class="completion-notification__xp">+${xpGained} XP</div>
            </div>
        `;
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Animate out
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }
    
    addXP(amount) {
        try {
            // Get current profile
            let profile = JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');
            
            // Initialize if needed
            if (!profile.xp) profile.xp = 0;
            if (!profile.level) profile.level = 1;
            
            // Add XP
            profile.xp += amount;
            
            // Calculate level (every 100 XP = 1 level)
            const newLevel = Math.floor(profile.xp / 100) + 1;
            const leveledUp = newLevel > profile.level;
            profile.level = newLevel;
            
            // Save profile
            localStorage.setItem('neurohabit_profile', JSON.stringify(profile));
            
            // Update XP display in header
            const xpElements = document.querySelectorAll('.header-nav__username');
            xpElements.forEach(el => {
                el.textContent = `User Level ${profile.level} • ${profile.xp} XP`;
            });
            
            // Show level up notification if applicable
            if (leveledUp) {
                this.showLevelUpNotification(profile.level);
            }
            
        } catch (error) {
            console.error('Error adding XP:', error);
        }
    }
    
    showLevelUpNotification(newLevel) {
        const notification = document.createElement('div');
        notification.className = 'completion-notification level-up-notification';
        notification.innerHTML = `
            <div class="completion-notification__icon">🎉</div>
            <div class="completion-notification__content">
                <div class="completion-notification__title">Level Up!</div>
                <div class="completion-notification__habit">You reached Level ${newLevel}!</div>
                <div class="completion-notification__xp">Keep going!</div>
            </div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 4000);
    }

    showDeletionNotification(habit) {
        const notification = document.createElement('div');
        notification.className = 'completion-notification deletion-notification';
        notification.innerHTML = `
            <div class="completion-notification__icon">🗑️</div>
            <div class="completion-notification__content">
                <div class="completion-notification__title">Habit Deleted</div>
                <div class="completion-notification__habit">${habit.title}</div>
                <div class="completion-notification__xp">Quest removed</div>
            </div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    updateDashboardStats() {
        // Update Today's Progress
        const totalHabits = this.habits.length;
        const completedToday = this.habits.filter(h => this.isCompletedToday(h)).length;
        const progress = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

        const progressElements = document.querySelectorAll('[data-stat="today-progress"]');
        progressElements.forEach(el => {
            el.textContent = `${progress}%`;
        });

        // Update Total XP
        const profile = JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');
        const xpElements = document.querySelectorAll('[data-stat="total-xp"]');
        xpElements.forEach(el => {
            el.textContent = profile.xp || 25;
        });

        // Update Streak
        const maxStreak = Math.max(...this.habits.map(h => h.streak || 0), 0);
        const streakElements = document.querySelectorAll('[data-stat="streak"]');
        streakElements.forEach(el => {
            el.textContent = maxStreak;
        });

        // Update This Week completions
        const weekCompletions = this.getWeekCompletions();
        const weekElements = document.querySelectorAll('[data-stat="week-completions"]');
        weekElements.forEach(el => {
            el.textContent = weekCompletions;
        });
    }

    getWeekCompletions() {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        return this.habits.reduce((sum, habit) => {
            if (!habit.completionHistory) return sum;
            
            const weekCompletions = habit.completionHistory.filter(completion => {
                return new Date(completion) >= weekAgo;
            }).length;
            
            return sum + weekCompletions;
        }, 0);
    }

    // Quest system integration methods
    updateQuestProgress(habit) {
        if (!window.questEngine) return;

        try {
            // Find active quest for this habit
            const activeQuest = window.questEngine.quests.find(q => 
                q.habitId === habit.id && q.status === 'active'
            );

            if (activeQuest) {
                // Calculate current progress based on habit completion
                const progress = window.questEngine.calculateHabitProgress(habit, activeQuest);
                
                // Update quest progress
                window.questEngine.updateQuestProgress(activeQuest.id, progress);
            }
        } catch (error) {
            console.error('Error updating quest progress:', error);
        }
    }

    createQuestForHabit(habit) {
        if (!window.questEngine) return;

        try {
            // Generate quest from habit
            const newQuests = window.questEngine.generateQuestsFromHabits([habit]);
            
            if (newQuests.length > 0) {
                // Trigger quest creation event
                document.dispatchEvent(new CustomEvent('questCreated', {
                    detail: { 
                        quest: newQuests[0],
                        habit: habit
                    }
                }));
            }
        } catch (error) {
            console.error('Error creating quest for habit:', error);
        }
    }

    removeQuestForHabit(habitId) {
        if (!window.questEngine) return;

        try {
            // Find and remove active quest for this habit
            const activeQuest = window.questEngine.quests.find(q => 
                q.habitId === habitId && q.status === 'active'
            );

            if (activeQuest) {
                // Mark quest as cancelled
                activeQuest.status = 'cancelled';
                activeQuest.completedAt = new Date().toISOString();
                
                // Save quest changes
                window.questEngine.saveQuests();
                
                // Trigger quest removal event
                document.dispatchEvent(new CustomEvent('questRemoved', {
                    detail: { 
                        questId: activeQuest.id,
                        habitId: habitId
                    }
                }));
            }
        } catch (error) {
            console.error('Error removing quest for habit:', error);
        }
    }

    syncWithQuestSystem() {
        if (!window.questEngine) return;

        try {
            // Sync all habits with quest system
            window.questEngine.syncWithHabits(this.habits);
        } catch (error) {
            console.error('Error syncing with quest system:', error);
        }
    }

    initQuestIntegration() {
        // Wait for quest engine to be ready
        if (window.questEngine) {
            this.syncWithQuestSystem();
        } else {
            // Listen for quest engine ready event
            document.addEventListener('questEngineReady', () => {
                this.syncWithQuestSystem();
            });
        }

        // Listen for quest completion events to update habit UI
        document.addEventListener('questCompleted', (event) => {
            const { quest } = event.detail;
            const habit = this.habits.find(h => h.id === quest.habitId);
            
            if (habit) {
                // Update habit UI to reflect quest completion
                this.renderHabits();
            }
        });
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.habits-section')) {
        window.habitList = new HabitList();
    }
});



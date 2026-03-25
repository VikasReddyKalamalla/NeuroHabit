// js/quest-mode-init.js - Quest Mode Initialization and Integration

class QuestModeManager {
    constructor() {
        this.isInitialized = false;
        this.questCardsManager = null;
        this.questZonesManager = null;
        this.currentUser = null;
        
        this.init();
    }

    async init() {
        console.log('Initializing Quest Mode...');
        
        // Wait for dependencies
        await this.waitForDependencies();
        
        // Initialize user session
        this.initializeUserSession();
        
        // Initialize quest system components
        this.initializeQuestComponents();
        
        // Load user's quests
        this.loadUserQuests();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Apply current theme
        this.applyCurrentTheme();
        
        this.isInitialized = true;
        console.log('Quest Mode initialized successfully');
        
        // Trigger ready event
        document.dispatchEvent(new CustomEvent('questModeReady'));
    }

    async waitForDependencies() {
        const maxWait = 10000; // 10 seconds
        const checkInterval = 100;
        let waited = 0;
        
        return new Promise((resolve) => {
            const checkDependencies = () => {
                const dependencies = {
                    userSession: window.userSession,
                    questEngine: window.questEngine,
                    Quest: window.Quest,
                    UserQuestProfile: window.UserQuestProfile
                };
                
                const allReady = Object.values(dependencies).every(dep => dep !== undefined);
                
                if (allReady) {
                    console.log('All quest dependencies ready');
                    resolve();
                } else if (waited >= maxWait) {
                    console.warn('Quest dependencies timeout, proceeding anyway');
                    resolve();
                } else {
                    waited += checkInterval;
                    setTimeout(checkDependencies, checkInterval);
                }
            };
            
            checkDependencies();
        });
    }

    initializeUserSession() {
        this.currentUser = window.userSession?.getCurrentUser();
        
        if (!this.currentUser) {
            console.warn('No user session found, using anonymous user');
            this.currentUser = { email: 'anonymous', name: 'Guest User' };
        }
        
        console.log('Quest Mode initialized for user:', this.currentUser.name);
    }

    initializeQuestComponents() {
        // Initialize quest cards manager
        const questCardsContainer = document.querySelector('.quest-cards-grid');
        if (questCardsContainer) {
            this.questCardsManager = new QuestCardsManager(questCardsContainer);
        }
        
        // Initialize quest zones manager
        const questZonesContainer = document.querySelector('.quest-zones__list');
        if (questZonesContainer) {
            this.questZonesManager = new QuestZonesManager(questZonesContainer);
        }
        
        // Update quest statistics
        this.updateQuestStatistics();
    }

    loadUserQuests() {
        if (!window.questEngine) {
            console.warn('Quest engine not available');
            return;
        }
        
        // Load user's habits and convert to quests
        const userHabits = this.getUserHabits();
        
        if (userHabits.length > 0) {
            console.log(`Loading ${userHabits.length} habits for quest conversion`);
            const newQuests = window.questEngine.generateQuestsFromHabits(userHabits);
            console.log(`Generated ${newQuests.length} new quests`);
        } else {
            console.log('No habits found, showing empty state');
            this.showEmptyState();
        }
        
        // Refresh quest display
        this.refreshQuestDisplay();
    }

    getUserHabits() {
        if (window.userSession) {
            return window.userSession.getUserData('neurohabit_habits') || [];
        }
        
        // Fallback to direct localStorage access
        const userId = this.currentUser.email;
        const userHabitsKey = `neurohabit_habits_${userId}`;
        const habitsData = localStorage.getItem(userHabitsKey);
        return habitsData ? JSON.parse(habitsData) : [];
    }

    refreshQuestDisplay() {
        if (!window.questEngine) return;
        
        const activeQuests = window.questEngine.getActiveQuests();
        
        // Update quest cards
        if (this.questCardsManager) {
            this.questCardsManager.renderQuests(activeQuests);
        }
        
        // Update quest zones
        if (this.questZonesManager) {
            this.questZonesManager.updateQuestCounts(activeQuests);
        }
        
        // Update statistics
        this.updateQuestStatistics();
        
        // Show/hide empty state
        if (activeQuests.length === 0) {
            this.showEmptyState();
        } else {
            this.hideEmptyState();
        }
    }

    updateQuestStatistics() {
        if (!window.questEngine) return;
        
        const stats = window.questEngine.getQuestStatistics();
        const profile = window.questEngine.getQuestProfile();
        
        // Update quest header stats
        this.updateStatElement('.quest-stat:nth-child(1) .quest-stat__value', stats.activeQuestsCount || 0);
        this.updateStatElement('.quest-stat:nth-child(2) .quest-stat__value', stats.completedQuestsCount || 0);
        
        // Update quest level
        const level = profile ? this.calculateQuestLevel(profile.totalXP || 0) : 1;
        this.updateStatElement('.quest-stat:nth-child(3) .quest-stat__value', `Level ${level}`);
    }

    updateStatElement(selector, value) {
        const element = document.querySelector(selector);
        if (element) {
            element.textContent = value;
        }
    }

    calculateQuestLevel(xp) {
        const levels = [
            { level: 1, minXP: 0 },
            { level: 2, minXP: 100 },
            { level: 3, minXP: 250 },
            { level: 4, minXP: 500 },
            { level: 5, minXP: 1000 },
            { level: 6, minXP: 2000 },
            { level: 7, minXP: 5000 }
        ];

        for (let i = levels.length - 1; i >= 0; i--) {
            if (xp >= levels[i].minXP) {
                return levels[i].level;
            }
        }

        return 1;
    }

    showEmptyState() {
        const emptyState = document.querySelector('.quest-empty-state');
        const questGrid = document.querySelector('.quest-cards-grid');
        
        if (emptyState) emptyState.style.display = 'block';
        if (questGrid) questGrid.style.display = 'none';
    }

    hideEmptyState() {
        const emptyState = document.querySelector('.quest-empty-state');
        const questGrid = document.querySelector('.quest-cards-grid');
        
        if (emptyState) emptyState.style.display = 'none';
        if (questGrid) questGrid.style.display = 'grid';
    }

    setupEventListeners() {
        // Create Quest button
        const createQuestBtns = document.querySelectorAll('[data-action="create-quest"]');
        createQuestBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleCreateQuest());
        });
        
        // Quest zone filtering
        const questZones = document.querySelectorAll('.quest-zone');
        questZones.forEach(zone => {
            zone.addEventListener('click', () => {
                const zoneFilter = zone.getAttribute('data-zone');
                this.filterQuestsByZone(zoneFilter);
            });
        });
        
        // Listen for quest completion events
        document.addEventListener('questCompleted', (e) => {
            this.handleQuestCompletion(e.detail);
        });
        
        // Listen for user session changes
        document.addEventListener('userSessionChanged', () => {
            this.handleUserSessionChange();
        });
        
        // Listen for theme changes
        document.addEventListener('themeChanged', () => {
            this.applyCurrentTheme();
        });
        
        // Listen for storage changes (theme changes from other tabs)
        window.addEventListener('storage', (e) => {
            if (e.key === 'neurohabit_theme') {
                setTimeout(() => this.applyCurrentTheme(), 100);
            }
        });
    }

    handleCreateQuest() {
        // Check if user has habits to convert
        const userHabits = this.getUserHabits();
        
        if (userHabits.length === 0) {
            this.showCreateHabitPrompt();
        } else {
            this.showQuestCreationModal(userHabits);
        }
    }

    showCreateHabitPrompt() {
        const modal = document.createElement('div');
        modal.className = 'quest-modal quest-modal--visible';
        modal.innerHTML = `
            <div class="quest-modal__backdrop"></div>
            <div class="quest-modal__content">
                <div class="quest-modal__header">
                    <h2 class="quest-modal__title">Create Your First Quest</h2>
                    <button class="quest-modal__close" data-action="close">×</button>
                </div>
                <div class="quest-modal__body">
                    <div style="text-align: center; padding: 20px;">
                        <div style="font-size: 3rem; margin-bottom: 16px;">🎯</div>
                        <h3>No Habits Found</h3>
                        <p>To create quests, you need to have some habits first. Habits are automatically converted into epic quests!</p>
                        <div style="margin-top: 24px;">
                            <a href="dashboard.html" class="btn-primary" style="text-decoration: none; display: inline-block; padding: 12px 24px;">
                                Create Your First Habit
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Handle close
        modal.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="close"]') || e.target.matches('.quest-modal__backdrop')) {
                modal.remove();
            }
        });
    }

    showQuestCreationModal(habits) {
        // For now, just regenerate quests from existing habits
        if (window.questEngine) {
            const newQuests = window.questEngine.generateQuestsFromHabits(habits);
            this.refreshQuestDisplay();
            
            // Show success message
            this.showNotification(`Generated ${newQuests.length} new quests!`, 'success');
        }
    }

    filterQuestsByZone(zoneFilter) {
        // Update active zone
        document.querySelectorAll('.quest-zone').forEach(zone => {
            zone.classList.remove('quest-zone--active');
        });
        
        const activeZone = document.querySelector(`[data-zone="${zoneFilter}"]`);
        if (activeZone) {
            activeZone.classList.add('quest-zone--active');
        }
        
        // Filter quest cards
        if (this.questCardsManager) {
            this.questCardsManager.filterQuests(zoneFilter);
        }
    }

    handleQuestCompletion(questData) {
        console.log('Quest completed:', questData.quest.title);
        
        // Refresh display
        this.refreshQuestDisplay();
        
        // Show completion notification
        this.showNotification(`Quest completed: ${questData.quest.title}!`, 'success');
        
        // Update user session with new XP
        if (window.userSession && questData.quest.rewards) {
            window.userSession.updateUI();
        }
    }

    handleUserSessionChange() {
        console.log('User session changed, reinitializing quest mode');
        
        // Clear current data
        if (window.questEngine) {
            window.questEngine.quests = [];
            window.questEngine.questProfile = null;
        }
        
        // Reinitialize
        this.init();
    }

    applyCurrentTheme() {
        // The theme is already applied via CSS variables through theme-init.js
        // This method handles quest-mode specific theme updates
        console.log('Quest mode theme updated');
        
        // Apply the current saved theme if not already applied
        const savedTheme = localStorage.getItem('neurohabit_theme') || 'default';
        if (window.applyGlobalTheme) {
            window.applyGlobalTheme(savedTheme);
        }
        
        // Force refresh of quest cards to apply new theme colors
        if (this.questCardsManager) {
            this.questCardsManager.refresh();
        }
        
        // Update any dynamic elements that might need theme refresh
        this.updateQuestStatistics();
        
        // Update quest zones to reflect theme changes
        if (this.questZonesManager) {
            // Trigger a visual refresh of quest zones
            const activeQuests = window.questEngine ? window.questEngine.getActiveQuests() : [];
            this.questZonesManager.updateQuestCounts(activeQuests);
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `quest-notification quest-notification--${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: var(--color-primary);
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: var(--quest-shadow-lg);
            z-index: 10000;
            animation: slideInUp 0.3s ease;
            font-weight: 600;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutDown 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Public API methods
    refresh() {
        this.loadUserQuests();
        this.refreshQuestDisplay();
    }

    getQuestStats() {
        return window.questEngine ? window.questEngine.getQuestStatistics() : {};
    }

    createQuestFromHabit(habit) {
        if (window.questEngine) {
            const newQuests = window.questEngine.generateQuestsFromHabits([habit]);
            this.refreshQuestDisplay();
            return newQuests[0];
        }
        return null;
    }

    // Debug method to create sample quests for testing
    createSampleQuests() {
        const sampleHabits = [
            {
                id: 'sample_1',
                title: 'Morning Meditation',
                category: 'mindfulness',
                difficulty: 'easy',
                frequencyCount: 1,
                frequencyPeriod: 'daily',
                description: '10 minutes of morning meditation'
            },
            {
                id: 'sample_2',
                title: 'Daily Reading',
                category: 'learning',
                difficulty: 'normal',
                frequencyCount: 1,
                frequencyPeriod: 'daily',
                description: 'Read for 30 minutes daily'
            },
            {
                id: 'sample_3',
                title: 'Exercise',
                category: 'health',
                difficulty: 'hard',
                frequencyCount: 3,
                frequencyPeriod: 'weekly',
                description: 'Workout 3 times per week'
            }
        ];

        if (window.questEngine) {
            const newQuests = window.questEngine.generateQuestsFromHabits(sampleHabits);
            this.refreshQuestDisplay();
            this.showNotification(`Created ${newQuests.length} sample quests for testing!`, 'success');
            return newQuests;
        }
        return [];
    }
}

// Quest Cards Manager
class QuestCardsManager {
    constructor(container) {
        this.container = container;
        this.questCards = new Map();
        this.currentFilter = 'all';
    }

    renderQuests(quests) {
        // Clear existing cards
        this.clearCards();
        
        if (quests.length === 0) {
            return;
        }
        
        // Create quest cards
        quests.forEach(quest => {
            const questCard = QuestCard.create(quest, this.container);
            this.questCards.set(quest.id, questCard);
        });
    }

    clearCards() {
        this.questCards.forEach(card => card.destroy());
        this.questCards.clear();
        this.container.innerHTML = '';
    }

    filterQuests(filter) {
        this.currentFilter = filter;
        
        this.questCards.forEach((card, questId) => {
            const quest = card.quest;
            let shouldShow = true;
            
            if (filter !== 'all') {
                const categoryClass = card.getCategoryClass();
                const zoneFilter = filter.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
                
                shouldShow = quest.zone === zoneFilter || 
                           (filter === 'focus-valley' && categoryClass === 'focus') ||
                           (filter === 'discipline-realm' && categoryClass === 'discipline') ||
                           (filter === 'mindset-gardens' && categoryClass === 'mindset') ||
                           (filter === 'wellbeing-sanctuary' && categoryClass === 'wellbeing');
            }
            
            card.element.style.display = shouldShow ? 'block' : 'none';
        });
    }

    refresh() {
        if (window.questEngine) {
            const activeQuests = window.questEngine.getActiveQuests();
            this.renderQuests(activeQuests);
        }
    }
}

// Quest Zones Manager
class QuestZonesManager {
    constructor(container) {
        this.container = container;
    }

    updateQuestCounts(quests) {
        const zoneCounts = {
            'all': quests.length,
            'focus-valley': 0,
            'discipline-realm': 0,
            'mindset-gardens': 0,
            'wellbeing-sanctuary': 0
        };
        
        // Count quests by zone
        quests.forEach(quest => {
            const zone = quest.zone.toLowerCase().replace(' ', '-');
            if (zoneCounts.hasOwnProperty(zone)) {
                zoneCounts[zone]++;
            }
        });
        
        // Update UI
        Object.entries(zoneCounts).forEach(([zone, count]) => {
            const zoneElement = document.querySelector(`[data-zone="${zone}"] .quest-zone__count`);
            if (zoneElement) {
                if (zone === 'all') {
                    zoneElement.textContent = `${count} active`;
                } else {
                    zoneElement.textContent = `${count} quests`;
                }
            }
        });
    }
}

// Initialize Quest Mode when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on quest-mode page
    if (window.location.pathname.includes('quest-mode.html')) {
        window.questModeManager = new QuestModeManager();
    }
});

// Export for global access
window.QuestModeManager = QuestModeManager;
window.QuestCardsManager = QuestCardsManager;
window.QuestZonesManager = QuestZonesManager;
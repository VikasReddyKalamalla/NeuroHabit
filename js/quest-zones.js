// js/quest-zones.js - Quest Zones Management System

class QuestZone {
    constructor(zoneData) {
        this.name = zoneData.name;
        this.key = zoneData.key;
        this.icon = zoneData.icon;
        this.color = zoneData.color;
        this.gradient = zoneData.gradient;
        this.categories = zoneData.categories || [];
        this.unlockLevel = zoneData.unlockLevel || 1;
        this.description = zoneData.description || '';
        this.theme = zoneData.theme || {};
        this.isUnlocked = false;
        this.questCount = 0;
        this.completedQuests = 0;
        this.totalXP = 0;
    }

    // Check if zone should be unlocked based on user level
    checkUnlockStatus(userLevel) {
        this.isUnlocked = userLevel >= this.unlockLevel;
        return this.isUnlocked;
    }

    // Update quest statistics for this zone
    updateStats(quests) {
        const zoneQuests = quests.filter(quest => quest.zone === this.name);
        this.questCount = zoneQuests.filter(q => q.status === 'active').length;
        this.completedQuests = zoneQuests.filter(q => q.status === 'completed').length;
        this.totalXP = zoneQuests
            .filter(q => q.status === 'completed')
            .reduce((sum, quest) => sum + (quest.rewards.xp || 0), 0);
    }

    // Get zone progress percentage
    getProgressPercentage() {
        const totalQuests = this.questCount + this.completedQuests;
        return totalQuests > 0 ? Math.round((this.completedQuests / totalQuests) * 100) : 0;
    }

    // Check if a habit category belongs to this zone
    containsCategory(category) {
        return this.categories.includes(category);
    }

    // Get zone-specific styling
    getThemeStyles() {
        return {
            '--zone-color': this.color,
            '--zone-gradient': this.gradient,
            '--zone-glow': `0 0 20px ${this.color}40`,
            '--zone-shadow': `0 8px 32px ${this.color}20`
        };
    }

    // Generate zone unlock celebration data
    getUnlockCelebration() {
        return {
            title: `${this.name} Unlocked!`,
            message: this.description,
            icon: this.icon,
            color: this.color,
            rewards: {
                xp: this.unlockLevel * 25,
                title: `${this.name} Explorer`
            }
        };
    }

    // Serialize zone data
    toJSON() {
        return {
            name: this.name,
            key: this.key,
            icon: this.icon,
            color: this.color,
            gradient: this.gradient,
            categories: this.categories,
            unlockLevel: this.unlockLevel,
            description: this.description,
            theme: this.theme,
            isUnlocked: this.isUnlocked,
            questCount: this.questCount,
            completedQuests: this.completedQuests,
            totalXP: this.totalXP
        };
    }
}

class QuestZoneManager {
    constructor() {
        this.zones = new Map();
        this.currentZone = 'all';
        this.userLevel = 1;
        this.questCardsManager = null;
        this.unlockedZones = new Set(['focus-valley']); // Focus Valley unlocked by default
        
        this.init();
    }

    init() {
        this.initializeZones();
        this.loadUserProgress();
        this.attachEventListeners();
        this.waitForDependencies();
    }

    // Initialize all quest zones with their themes and properties
    initializeZones() {
        const zoneDefinitions = [
            {
                name: 'Focus Valley',
                key: 'focus-valley',
                icon: '🏔️',
                color: '#4FACFE',
                gradient: 'linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%)',
                categories: ['learning', 'productivity', 'work', 'study'],
                unlockLevel: 1,
                description: 'Where minds sharpen and concentration grows. Master the art of focus through dedicated practice.',
                theme: {
                    atmosphere: 'crystalline',
                    soundscape: 'mountain-winds',
                    particles: 'ice-crystals',
                    lighting: 'cool-blue'
                }
            },
            {
                name: 'Discipline Realm',
                key: 'discipline-realm',
                icon: '🛡️',
                color: '#FF6B6B',
                gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FFE66D 100%)',
                categories: ['health', 'fitness', 'exercise', 'nutrition'],
                unlockLevel: 5,
                description: 'Forge your willpower in the fires of determination. Build unbreakable habits through strength and perseverance.',
                theme: {
                    atmosphere: 'forge-fire',
                    soundscape: 'battle-drums',
                    particles: 'ember-sparks',
                    lighting: 'warm-orange'
                }
            },
            {
                name: 'Mindset Gardens',
                key: 'mindset-gardens',
                icon: '🌸',
                color: '#56AB2F',
                gradient: 'linear-gradient(135deg, #56AB2F 0%, #A8E6CF 100%)',
                categories: ['mindfulness', 'personal-growth', 'meditation', 'reflection'],
                unlockLevel: 3,
                description: 'Cultivate wisdom and inner peace in this sanctuary of growth. Nurture your mind like a sacred garden.',
                theme: {
                    atmosphere: 'zen-garden',
                    soundscape: 'nature-sounds',
                    particles: 'flower-petals',
                    lighting: 'soft-green'
                }
            },
            {
                name: 'Wellbeing Sanctuary',
                key: 'wellbeing-sanctuary',
                icon: '💜',
                color: '#F093FB',
                gradient: 'linear-gradient(135deg, #F093FB 0%, #F5576C 100%)',
                categories: ['social', 'self-care', 'relationships', 'emotional'],
                unlockLevel: 7,
                description: 'Nurture your soul and relationships in this haven of healing. Balance and harmony guide your journey.',
                theme: {
                    atmosphere: 'healing-aura',
                    soundscape: 'gentle-chimes',
                    particles: 'healing-light',
                    lighting: 'warm-purple'
                }
            }
        ];

        // Create zone instances
        zoneDefinitions.forEach(zoneDef => {
            const zone = new QuestZone(zoneDef);
            this.zones.set(zone.key, zone);
        });
    }

    // Load user progress and unlock status
    loadUserProgress() {
        try {
            // Get user level from quest profile or main profile
            if (window.questEngine) {
                const questProfile = window.questEngine.getQuestProfile();
                if (questProfile) {
                    this.userLevel = questProfile.questLevel || 1;
                    this.unlockedZones = new Set(questProfile.unlockedZones || ['focus-valley']);
                }
            } else {
                // Fallback to main profile
                const profile = window.userSession ? 
                    window.userSession.getUserData('neurohabit_profile') : 
                    JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');
                
                if (profile) {
                    this.userLevel = this.calculateLevelFromXP(profile.xp || 0);
                }
            }

            // Update zone unlock status
            this.updateZoneUnlockStatus();
        } catch (error) {
            console.error('Error loading user progress:', error);
        }
    }

    // Calculate user level from XP
    calculateLevelFromXP(xp) {
        if (xp < 100) return 1;
        if (xp < 250) return 2;
        if (xp < 500) return 3;
        if (xp < 1000) return 4;
        if (xp < 2000) return 5;
        if (xp < 3500) return 6;
        if (xp < 5000) return 7;
        return Math.floor(xp / 1000) + 2;
    }

    // Update zone unlock status based on user level
    updateZoneUnlockStatus() {
        this.zones.forEach(zone => {
            const wasUnlocked = zone.isUnlocked;
            zone.checkUnlockStatus(this.userLevel);
            
            // Add to unlocked zones if newly unlocked
            if (zone.isUnlocked) {
                this.unlockedZones.add(zone.key);
                
                // Trigger unlock celebration if newly unlocked
                if (!wasUnlocked && zone.key !== 'focus-valley') {
                    this.triggerZoneUnlock(zone);
                }
            }
        });
    }

    // Wait for dependencies to be ready
    waitForDependencies() {
        if (window.questCardsManager) {
            this.questCardsManager = window.questCardsManager;
            this.updateZoneStats();
        } else {
            setTimeout(() => this.waitForDependencies(), 100);
        }
    }

    // Attach event listeners
    attachEventListeners() {
        // Zone selection
        document.addEventListener('click', (e) => {
            const zoneElement = e.target.closest('.quest-zone');
            if (zoneElement) {
                const zoneKey = zoneElement.getAttribute('data-zone');
                this.selectZone(zoneKey);
            }
        });

        // Listen for quest engine ready
        document.addEventListener('questEngineReady', () => {
            this.loadUserProgress();
            this.updateZoneStats();
        });

        // Listen for quest updates
        document.addEventListener('questUpdated', () => {
            this.updateZoneStats();
        });

        // Listen for quest completion
        document.addEventListener('questCompleted', (e) => {
            this.handleQuestCompletion(e.detail.quest);
        });

        // Listen for level up events
        document.addEventListener('levelUp', (e) => {
            this.handleLevelUp(e.detail.newLevel);
        });
    }

    // Select and activate a zone
    selectZone(zoneKey) {
        // Check if zone is unlocked
        const zone = this.zones.get(zoneKey);
        if (zone && !zone.isUnlocked && zoneKey !== 'all') {
            this.showZoneLockedMessage(zone);
            return;
        }

        // Update active zone in UI
        document.querySelectorAll('.quest-zone').forEach(el => {
            el.classList.remove('quest-zone--active');
        });
        
        const selectedZone = document.querySelector(`[data-zone="${zoneKey}"]`);
        if (selectedZone) {
            selectedZone.classList.add('quest-zone--active');
        }

        this.currentZone = zoneKey;

        // Filter quest cards
        if (this.questCardsManager) {
            this.questCardsManager.filterQuests(zoneKey);
        }

        // Update dashboard title and theme
        this.updateDashboardForZone(zoneKey);

        // Apply zone theme
        this.applyZoneTheme(zoneKey);
    }

    // Update dashboard title and styling for selected zone
    updateDashboardForZone(zoneKey) {
        const titleElement = document.querySelector('.quest-dashboard__title');
        if (!titleElement) return;

        if (zoneKey === 'all') {
            titleElement.textContent = 'Active Quests';
        } else {
            const zone = this.zones.get(zoneKey);
            if (zone) {
                titleElement.textContent = `${zone.name} Quests`;
            }
        }
    }

    // Apply zone-specific theme to the interface
    applyZoneTheme(zoneKey) {
        const questDashboard = document.querySelector('.quest-dashboard');
        if (!questDashboard) return;

        // Remove existing zone theme classes
        questDashboard.classList.remove(
            'quest-dashboard--focus-valley',
            'quest-dashboard--discipline-realm',
            'quest-dashboard--mindset-gardens',
            'quest-dashboard--wellbeing-sanctuary'
        );

        // Apply new zone theme
        if (zoneKey !== 'all') {
            questDashboard.classList.add(`quest-dashboard--${zoneKey}`);
            
            const zone = this.zones.get(zoneKey);
            if (zone) {
                // Apply CSS custom properties for zone theme
                const styles = zone.getThemeStyles();
                Object.keys(styles).forEach(property => {
                    questDashboard.style.setProperty(property, styles[property]);
                });
            }
        } else {
            // Reset to default theme
            questDashboard.style.removeProperty('--zone-color');
            questDashboard.style.removeProperty('--zone-gradient');
            questDashboard.style.removeProperty('--zone-glow');
            questDashboard.style.removeProperty('--zone-shadow');
        }
    }

    // Show zone locked message
    showZoneLockedMessage(zone) {
        const notification = document.createElement('div');
        notification.className = 'zone-locked-notification';
        notification.innerHTML = `
            <div class="zone-locked-notification__content">
                <div class="zone-locked-notification__icon">${zone.icon}</div>
                <div class="zone-locked-notification__text">
                    <div class="zone-locked-notification__title">${zone.name} Locked</div>
                    <div class="zone-locked-notification__message">
                        Reach Level ${zone.unlockLevel} to unlock this zone
                    </div>
                    <div class="zone-locked-notification__progress">
                        Current Level: ${this.userLevel}
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        requestAnimationFrame(() => {
            notification.classList.add('zone-locked-notification--visible');
        });

        setTimeout(() => {
            notification.classList.remove('zone-locked-notification--visible');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Update zone statistics
    updateZoneStats() {
        if (!window.questEngine) return;

        const allQuests = window.questEngine.quests || [];
        
        // Update each zone's statistics
        this.zones.forEach(zone => {
            zone.updateStats(allQuests);
        });

        // Update UI
        this.updateZoneUI();
    }

    // Update zone UI elements
    updateZoneUI() {
        this.zones.forEach(zone => {
            const zoneElement = document.querySelector(`[data-zone="${zone.key}"]`);
            if (!zoneElement) return;

            // Update quest count
            const countElement = zoneElement.querySelector('.quest-zone__count');
            if (countElement) {
                if (zone.isUnlocked) {
                    const count = zone.questCount;
                    countElement.textContent = count > 0 ? 
                        `${count} quest${count > 1 ? 's' : ''}` : 
                        '0 quests';
                } else {
                    countElement.textContent = `Unlock at Level ${zone.unlockLevel}`;
                }
            }

            // Update unlock status
            if (zone.isUnlocked) {
                zoneElement.classList.remove('quest-zone--locked');
            } else {
                zoneElement.classList.add('quest-zone--locked');
            }

            // Update progress indicator if exists
            const progressElement = zoneElement.querySelector('.quest-zone__progress');
            if (progressElement && zone.isUnlocked) {
                const percentage = zone.getProgressPercentage();
                progressElement.style.width = `${percentage}%`;
            }
        });

        // Update "All Quests" count
        const allZoneElement = document.querySelector('[data-zone="all"]');
        if (allZoneElement) {
            const countElement = allZoneElement.querySelector('.quest-zone__count');
            if (countElement && window.questEngine) {
                const activeQuests = window.questEngine.getActiveQuests();
                const totalCount = activeQuests.length;
                countElement.textContent = `${totalCount} active`;
            }
        }
    }

    // Handle quest completion and check for zone unlocks
    handleQuestCompletion(quest) {
        // Update zone stats
        this.updateZoneStats();

        // Check if completion unlocks new zones
        this.checkForZoneUnlocks();
    }

    // Handle level up events
    handleLevelUp(newLevel) {
        this.userLevel = newLevel;
        this.updateZoneUnlockStatus();
        this.updateZoneUI();
    }

    // Check for zone unlocks based on current progress
    checkForZoneUnlocks() {
        // Recalculate user level
        this.loadUserProgress();
        
        // Check each zone for unlock
        this.zones.forEach(zone => {
            if (!zone.isUnlocked && this.userLevel >= zone.unlockLevel) {
                this.unlockZone(zone.key);
            }
        });
    }

    // Unlock a specific zone
    unlockZone(zoneKey) {
        const zone = this.zones.get(zoneKey);
        if (!zone || zone.isUnlocked) return;

        zone.isUnlocked = true;
        this.unlockedZones.add(zoneKey);

        // Save unlock status
        this.saveUnlockStatus();

        // Trigger unlock celebration
        this.triggerZoneUnlock(zone);

        // Update UI
        this.updateZoneUI();
    }

    // Trigger zone unlock celebration
    triggerZoneUnlock(zone) {
        const celebration = zone.getUnlockCelebration();
        
        // Create unlock notification
        const notification = document.createElement('div');
        notification.className = 'zone-unlock-celebration';
        notification.innerHTML = `
            <div class="zone-unlock-celebration__backdrop"></div>
            <div class="zone-unlock-celebration__content">
                <div class="zone-unlock-celebration__icon" style="color: ${zone.color}">
                    ${zone.icon}
                </div>
                <div class="zone-unlock-celebration__title">${celebration.title}</div>
                <div class="zone-unlock-celebration__message">${celebration.message}</div>
                <div class="zone-unlock-celebration__rewards">
                    <div class="zone-unlock-celebration__reward">
                        <span class="zone-unlock-celebration__reward-icon">⭐</span>
                        <span class="zone-unlock-celebration__reward-text">+${celebration.rewards.xp} XP</span>
                    </div>
                    <div class="zone-unlock-celebration__reward">
                        <span class="zone-unlock-celebration__reward-icon">🏆</span>
                        <span class="zone-unlock-celebration__reward-text">${celebration.rewards.title}</span>
                    </div>
                </div>
                <button class="zone-unlock-celebration__continue">Continue Adventure</button>
            </div>
        `;

        document.body.appendChild(notification);

        // Show celebration
        requestAnimationFrame(() => {
            notification.classList.add('zone-unlock-celebration--visible');
        });

        // Handle continue button
        notification.querySelector('.zone-unlock-celebration__continue').addEventListener('click', () => {
            notification.classList.remove('zone-unlock-celebration--visible');
            setTimeout(() => notification.remove(), 300);
        });

        // Award unlock rewards
        this.awardZoneUnlockRewards(celebration.rewards);

        // Dispatch unlock event
        document.dispatchEvent(new CustomEvent('zoneUnlocked', {
            detail: { zone: zone, rewards: celebration.rewards }
        }));
    }

    // Award zone unlock rewards
    awardZoneUnlockRewards(rewards) {
        try {
            // Update quest profile if available
            if (window.questEngine) {
                const questProfile = window.questEngine.getQuestProfile();
                if (questProfile) {
                    questProfile.addXP(rewards.xp);
                    questProfile.addAchievement(rewards.title);
                    window.questEngine.saveQuestProfile();
                }
            }

            // Also update main profile
            let profile = window.userSession ? 
                window.userSession.getUserData('neurohabit_profile') : 
                JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');

            if (!profile) profile = {};
            profile.xp = (profile.xp || 0) + rewards.xp;

            if (window.userSession) {
                window.userSession.setUserData('neurohabit_profile', profile);
                window.userSession.updateUI();
            } else {
                localStorage.setItem('neurohabit_profile', JSON.stringify(profile));
            }

        } catch (error) {
            console.error('Error awarding zone unlock rewards:', error);
        }
    }

    // Save unlock status to storage
    saveUnlockStatus() {
        try {
            const unlockData = {
                unlockedZones: Array.from(this.unlockedZones),
                userLevel: this.userLevel,
                lastUpdate: new Date().toISOString()
            };

            if (window.userSession) {
                window.userSession.setUserData('quest_zone_unlocks', unlockData);
            } else {
                localStorage.setItem('quest_zone_unlocks', JSON.stringify(unlockData));
            }
        } catch (error) {
            console.error('Error saving unlock status:', error);
        }
    }

    // Get zone by category
    getZoneByCategory(category) {
        for (const [key, zone] of this.zones) {
            if (zone.containsCategory(category)) {
                return zone;
            }
        }
        return this.zones.get('focus-valley'); // Default fallback
    }

    // Get all unlocked zones
    getUnlockedZones() {
        return Array.from(this.zones.values()).filter(zone => zone.isUnlocked);
    }

    // Get zone statistics
    getZoneStatistics() {
        const stats = {};
        this.zones.forEach((zone, key) => {
            stats[key] = {
                name: zone.name,
                isUnlocked: zone.isUnlocked,
                questCount: zone.questCount,
                completedQuests: zone.completedQuests,
                totalXP: zone.totalXP,
                progressPercentage: zone.getProgressPercentage()
            };
        });
        return stats;
    }

    // Get current zone
    getCurrentZone() {
        return this.currentZone === 'all' ? null : this.zones.get(this.currentZone);
    }

    // Check if zone is unlocked
    isZoneUnlocked(zoneKey) {
        const zone = this.zones.get(zoneKey);
        return zone ? zone.isUnlocked : false;
    }

    // Get next zone to unlock
    getNextZoneToUnlock() {
        const lockedZones = Array.from(this.zones.values())
            .filter(zone => !zone.isUnlocked)
            .sort((a, b) => a.unlockLevel - b.unlockLevel);
        
        return lockedZones.length > 0 ? lockedZones[0] : null;
    }

    // Get zone unlock progress
    getUnlockProgress() {
        const nextZone = this.getNextZoneToUnlock();
        if (!nextZone) return { completed: true };

        const levelsNeeded = nextZone.unlockLevel - this.userLevel;
        const progress = Math.max(0, Math.min(100, (this.userLevel / nextZone.unlockLevel) * 100));

        return {
            completed: false,
            nextZone: nextZone,
            currentLevel: this.userLevel,
            requiredLevel: nextZone.unlockLevel,
            levelsNeeded: Math.max(0, levelsNeeded),
            progressPercentage: progress
        };
    }
}

// Initialize quest zone manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.questZoneManager = new QuestZoneManager();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { QuestZone, QuestZoneManager };
}

// Zone Navigation and Organization System
class QuestZoneNavigation {
    constructor(questZoneManager) {
        this.zoneManager = questZoneManager;
        this.currentView = 'grid'; // 'grid' or 'list'
        this.sortBy = 'zone'; // 'zone', 'difficulty', 'progress', 'created'
        this.filterBy = 'all'; // 'all', 'active', 'completed', 'difficulty'
        
        this.init();
    }

    init() {
        this.createNavigationUI();
        this.attachEventListeners();
        this.updateZonePreview();
    }

    // Create zone navigation interface
    createNavigationUI() {
        const questDashboard = document.querySelector('.quest-dashboard');
        if (!questDashboard) return;

        // Create zone navigation header
        const navHeader = document.createElement('div');
        navHeader.className = 'zone-navigation';
        navHeader.innerHTML = `
            <div class="zone-navigation__controls">
                <div class="zone-navigation__view-toggle">
                    <button class="zone-nav-btn zone-nav-btn--active" data-view="grid">
                        <span class="zone-nav-btn__icon">⊞</span>
                        Grid
                    </button>
                    <button class="zone-nav-btn" data-view="list">
                        <span class="zone-nav-btn__icon">☰</span>
                        List
                    </button>
                </div>
                
                <div class="zone-navigation__sort">
                    <label for="zone-sort-select">Sort by:</label>
                    <select id="zone-sort-select" class="zone-sort-select">
                        <option value="zone">Zone</option>
                        <option value="difficulty">Difficulty</option>
                        <option value="progress">Progress</option>
                        <option value="created">Created Date</option>
                    </select>
                </div>
                
                <div class="zone-navigation__filter">
                    <label for="zone-filter-select">Filter:</label>
                    <select id="zone-filter-select" class="zone-filter-select">
                        <option value="all">All Quests</option>
                        <option value="active">Active Only</option>
                        <option value="completed">Completed</option>
                        <option value="easy">Easy</option>
                        <option value="normal">Normal</option>
                        <option value="hard">Hard</option>
                        <option value="boss">Boss Quests</option>
                    </select>
                </div>
            </div>
            
            <div class="zone-navigation__stats">
                <div class="zone-stat-item">
                    <span class="zone-stat-item__value" id="total-quests">0</span>
                    <span class="zone-stat-item__label">Total</span>
                </div>
                <div class="zone-stat-item">
                    <span class="zone-stat-item__value" id="active-quests">0</span>
                    <span class="zone-stat-item__label">Active</span>
                </div>
                <div class="zone-stat-item">
                    <span class="zone-stat-item__value" id="completion-rate">0%</span>
                    <span class="zone-stat-item__label">Complete</span>
                </div>
            </div>
        `;

        // Insert navigation before quest cards grid
        const questCardsGrid = document.querySelector('.quest-cards-grid');
        if (questCardsGrid) {
            questCardsGrid.parentNode.insertBefore(navHeader, questCardsGrid);
        }
    }

    // Attach event listeners for navigation
    attachEventListeners() {
        // View toggle buttons
        document.addEventListener('click', (e) => {
            if (e.target.closest('.zone-nav-btn')) {
                const btn = e.target.closest('.zone-nav-btn');
                const view = btn.getAttribute('data-view');
                this.switchView(view);
            }
        });

        // Sort dropdown
        const sortSelect = document.getElementById('zone-sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortBy = e.target.value;
                this.applyFiltersAndSort();
            });
        }

        // Filter dropdown
        const filterSelect = document.getElementById('zone-filter-select');
        if (filterSelect) {
            filterSelect.addEventListener('change', (e) => {
                this.filterBy = e.target.value;
                this.applyFiltersAndSort();
            });
        }

        // Listen for quest updates
        document.addEventListener('questUpdated', () => {
            this.updateNavigationStats();
        });

        document.addEventListener('questCompleted', () => {
            this.updateNavigationStats();
            this.triggerCompletionCelebration();
        });
    }

    // Switch between grid and list view
    switchView(view) {
        this.currentView = view;
        
        // Update button states
        document.querySelectorAll('.zone-nav-btn').forEach(btn => {
            btn.classList.remove('zone-nav-btn--active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('zone-nav-btn--active');

        // Update quest cards container
        const questCardsGrid = document.querySelector('.quest-cards-grid');
        if (questCardsGrid) {
            questCardsGrid.classList.remove('quest-cards-grid--grid', 'quest-cards-grid--list');
            questCardsGrid.classList.add(`quest-cards-grid--${view}`);
        }

        // Apply current filters and sort
        this.applyFiltersAndSort();
    }

    // Apply filters and sorting to quest cards
    applyFiltersAndSort() {
        if (!window.questEngine || !window.questCardsManager) return;

        const allQuests = window.questEngine.quests || [];
        let filteredQuests = this.filterQuests(allQuests);
        let sortedQuests = this.sortQuests(filteredQuests);

        // Update quest cards display
        this.updateQuestCardsDisplay(sortedQuests);
        this.updateNavigationStats();
    }

    // Filter quests based on current filter
    filterQuests(quests) {
        const currentZone = this.zoneManager.currentZone;
        
        // First filter by zone if not 'all'
        let filtered = quests;
        if (currentZone !== 'all') {
            const zone = this.zoneManager.zones.get(currentZone);
            if (zone) {
                filtered = quests.filter(quest => quest.zone === zone.name);
            }
        }

        // Then apply additional filters
        switch (this.filterBy) {
            case 'active':
                return filtered.filter(quest => quest.status === 'active');
            case 'completed':
                return filtered.filter(quest => quest.status === 'completed');
            case 'easy':
            case 'normal':
            case 'hard':
            case 'boss':
                return filtered.filter(quest => quest.difficulty === this.filterBy);
            default:
                return filtered;
        }
    }

    // Sort quests based on current sort criteria
    sortQuests(quests) {
        switch (this.sortBy) {
            case 'zone':
                return quests.sort((a, b) => a.zone.localeCompare(b.zone));
            case 'difficulty':
                const difficultyOrder = { 'easy': 1, 'normal': 2, 'hard': 3, 'boss': 4 };
                return quests.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
            case 'progress':
                return quests.sort((a, b) => {
                    const progressA = (a.objective.current / a.objective.target) * 100;
                    const progressB = (b.objective.current / b.objective.target) * 100;
                    return progressB - progressA;
                });
            case 'created':
                return quests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            default:
                return quests;
        }
    }

    // Update quest cards display with filtered and sorted quests
    updateQuestCardsDisplay(quests) {
        if (!window.questCardsManager) return;

        // Clear existing cards
        window.questCardsManager.clearCards();

        // Show empty state if no quests
        if (quests.length === 0) {
            this.showFilteredEmptyState();
            return;
        }

        // Hide empty state and show grid
        this.hideEmptyState();

        // Create quest cards for filtered quests
        const questCardsContainer = document.querySelector('.quest-cards-grid');
        if (questCardsContainer) {
            quests.forEach(quest => {
                const questCard = new QuestCard(quest, questCardsContainer);
                window.questCardsManager.questCards.set(quest.id, questCard);
            });
        }
    }

    // Show filtered empty state
    showFilteredEmptyState() {
        const emptyState = document.querySelector('.quest-empty-state');
        const questGrid = document.querySelector('.quest-cards-grid');
        
        if (emptyState) {
            emptyState.style.display = 'block';
            emptyState.classList.add('quest-empty-state--filtered');
            
            // Update empty state message based on current filter
            const title = emptyState.querySelector('.quest-empty-state__title');
            const subtitle = emptyState.querySelector('.quest-empty-state__subtitle');
            
            if (title && subtitle) {
                const filterMessages = {
                    'active': {
                        title: 'No Active Quests',
                        subtitle: 'All quests in this zone are completed. Create new quests to continue your adventure!'
                    },
                    'completed': {
                        title: 'No Completed Quests',
                        subtitle: 'Complete some quests to see your achievements here.'
                    },
                    'easy': {
                        title: 'No Easy Quests',
                        subtitle: 'No easy difficulty quests found in this zone.'
                    },
                    'normal': {
                        title: 'No Normal Quests',
                        subtitle: 'No normal difficulty quests found in this zone.'
                    },
                    'hard': {
                        title: 'No Hard Quests',
                        subtitle: 'No hard difficulty quests found in this zone.'
                    },
                    'boss': {
                        title: 'No Boss Quests',
                        subtitle: 'Boss quests are unlocked by demonstrating mastery in regular quests.'
                    }
                };
                
                const message = filterMessages[this.filterBy] || {
                    title: 'No Quests Found',
                    subtitle: 'Try adjusting your filters or create new quests.'
                };
                
                title.textContent = message.title;
                subtitle.textContent = message.subtitle;
            }
        }
        
        if (questGrid) {
            questGrid.style.display = 'none';
        }
    }

    // Hide empty state
    hideEmptyState() {
        const emptyState = document.querySelector('.quest-empty-state');
        const questGrid = document.querySelector('.quest-cards-grid');
        
        if (emptyState) {
            emptyState.style.display = 'none';
            emptyState.classList.remove('quest-empty-state--filtered');
        }
        
        if (questGrid) {
            questGrid.style.display = 'grid';
        }
    }

    // Update navigation statistics
    updateNavigationStats() {
        if (!window.questEngine) return;

        const allQuests = window.questEngine.quests || [];
        const currentZone = this.zoneManager.currentZone;
        
        // Filter quests by current zone
        let zoneQuests = allQuests;
        if (currentZone !== 'all') {
            const zone = this.zoneManager.zones.get(currentZone);
            if (zone) {
                zoneQuests = allQuests.filter(quest => quest.zone === zone.name);
            }
        }

        const activeQuests = zoneQuests.filter(q => q.status === 'active');
        const completedQuests = zoneQuests.filter(q => q.status === 'completed');
        const totalQuests = zoneQuests.length;
        const completionRate = totalQuests > 0 ? Math.round((completedQuests.length / totalQuests) * 100) : 0;

        // Update stat displays
        const totalElement = document.getElementById('total-quests');
        const activeElement = document.getElementById('active-quests');
        const completionElement = document.getElementById('completion-rate');

        if (totalElement) totalElement.textContent = totalQuests;
        if (activeElement) activeElement.textContent = activeQuests.length;
        if (completionElement) completionElement.textContent = `${completionRate}%`;
    }

    // Update zone preview information
    updateZonePreview() {
        const currentZone = this.zoneManager.getCurrentZone();
        if (!currentZone) return;

        // Create or update zone preview panel
        this.createZonePreviewPanel(currentZone);
    }

    // Create zone preview panel
    createZonePreviewPanel(zone) {
        let previewPanel = document.querySelector('.zone-preview-panel');
        
        if (!previewPanel) {
            previewPanel = document.createElement('div');
            previewPanel.className = 'zone-preview-panel';
            
            const questDashboard = document.querySelector('.quest-dashboard');
            if (questDashboard) {
                questDashboard.insertBefore(previewPanel, questDashboard.firstChild);
            }
        }

        previewPanel.innerHTML = `
            <div class="zone-preview-panel__content">
                <div class="zone-preview-panel__header">
                    <div class="zone-preview-panel__icon" style="color: ${zone.color}">
                        ${zone.icon}
                    </div>
                    <div class="zone-preview-panel__info">
                        <h3 class="zone-preview-panel__title">${zone.name}</h3>
                        <p class="zone-preview-panel__description">${zone.description}</p>
                    </div>
                </div>
                
                <div class="zone-preview-panel__stats">
                    <div class="zone-preview-stat">
                        <span class="zone-preview-stat__value">${zone.questCount}</span>
                        <span class="zone-preview-stat__label">Active</span>
                    </div>
                    <div class="zone-preview-stat">
                        <span class="zone-preview-stat__value">${zone.completedQuests}</span>
                        <span class="zone-preview-stat__label">Completed</span>
                    </div>
                    <div class="zone-preview-stat">
                        <span class="zone-preview-stat__value">${zone.totalXP}</span>
                        <span class="zone-preview-stat__label">XP Earned</span>
                    </div>
                    <div class="zone-preview-stat">
                        <span class="zone-preview-stat__value">${zone.getProgressPercentage()}%</span>
                        <span class="zone-preview-stat__label">Progress</span>
                    </div>
                </div>
                
                <div class="zone-preview-panel__progress">
                    <div class="zone-preview-progress-bar">
                        <div class="zone-preview-progress-fill" 
                             style="width: ${zone.getProgressPercentage()}%; background: ${zone.gradient}">
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Apply zone theme to preview panel
        previewPanel.style.setProperty('--zone-color', zone.color);
        previewPanel.style.setProperty('--zone-gradient', zone.gradient);
    }

    // Trigger completion celebration for zone progress
    triggerCompletionCelebration() {
        const currentZone = this.zoneManager.getCurrentZone();
        if (!currentZone) return;

        // Check if zone reached a milestone
        const progressPercentage = currentZone.getProgressPercentage();
        const milestones = [25, 50, 75, 100];
        
        milestones.forEach(milestone => {
            if (progressPercentage >= milestone && !this.hasReachedMilestone(currentZone.key, milestone)) {
                this.showMilestoneCelebration(currentZone, milestone);
                this.markMilestoneReached(currentZone.key, milestone);
            }
        });
    }

    // Check if milestone was already reached
    hasReachedMilestone(zoneKey, milestone) {
        const milestones = JSON.parse(localStorage.getItem('zone_milestones') || '{}');
        return milestones[zoneKey] && milestones[zoneKey].includes(milestone);
    }

    // Mark milestone as reached
    markMilestoneReached(zoneKey, milestone) {
        const milestones = JSON.parse(localStorage.getItem('zone_milestones') || '{}');
        if (!milestones[zoneKey]) {
            milestones[zoneKey] = [];
        }
        milestones[zoneKey].push(milestone);
        localStorage.setItem('zone_milestones', JSON.stringify(milestones));
    }

    // Show milestone celebration
    showMilestoneCelebration(zone, milestone) {
        const celebration = document.createElement('div');
        celebration.className = 'zone-milestone-celebration';
        celebration.innerHTML = `
            <div class="zone-milestone-celebration__content">
                <div class="zone-milestone-celebration__icon" style="color: ${zone.color}">
                    ${zone.icon}
                </div>
                <div class="zone-milestone-celebration__title">
                    ${milestone === 100 ? 'Zone Mastered!' : `${milestone}% Complete!`}
                </div>
                <div class="zone-milestone-celebration__zone">${zone.name}</div>
                <div class="zone-milestone-celebration__message">
                    ${milestone === 100 ? 
                        'You have mastered this zone! All quests completed.' : 
                        `Great progress! You're ${milestone}% through this zone.`
                    }
                </div>
            </div>
        `;

        document.body.appendChild(celebration);

        requestAnimationFrame(() => {
            celebration.classList.add('zone-milestone-celebration--visible');
        });

        setTimeout(() => {
            celebration.classList.remove('zone-milestone-celebration--visible');
            setTimeout(() => celebration.remove(), 300);
        }, 4000);
    }

    // Get current filter and sort settings
    getCurrentSettings() {
        return {
            view: this.currentView,
            sortBy: this.sortBy,
            filterBy: this.filterBy,
            zone: this.zoneManager.currentZone
        };
    }

    // Apply settings
    applySettings(settings) {
        if (settings.view) this.switchView(settings.view);
        if (settings.sortBy) {
            this.sortBy = settings.sortBy;
            const sortSelect = document.getElementById('zone-sort-select');
            if (sortSelect) sortSelect.value = settings.sortBy;
        }
        if (settings.filterBy) {
            this.filterBy = settings.filterBy;
            const filterSelect = document.getElementById('zone-filter-select');
            if (filterSelect) filterSelect.value = settings.filterBy;
        }
        
        this.applyFiltersAndSort();
    }

    // Reset all filters and sorting
    resetFilters() {
        this.sortBy = 'zone';
        this.filterBy = 'all';
        
        const sortSelect = document.getElementById('zone-sort-select');
        const filterSelect = document.getElementById('zone-filter-select');
        
        if (sortSelect) sortSelect.value = 'zone';
        if (filterSelect) filterSelect.value = 'all';
        
        this.applyFiltersAndSort();
    }
}

// Enhanced Quest Zone Manager with Navigation
const originalSelectZone = QuestZoneManager.prototype.selectZone;
QuestZoneManager.prototype.selectZone = function(zoneKey) {
    // Call original selectZone method
    originalSelectZone.call(this, zoneKey);
    
    // Update navigation if available
    if (this.navigation) {
        this.navigation.updateZonePreview();
        this.navigation.updateNavigationStats();
        this.navigation.applyFiltersAndSort();
    }
};

// Initialize navigation when zone manager is ready
document.addEventListener('DOMContentLoaded', () => {
    const initNavigation = () => {
        if (window.questZoneManager) {
            window.questZoneManager.navigation = new QuestZoneNavigation(window.questZoneManager);
            
            // Update navigation when quest engine is ready
            document.addEventListener('questEngineReady', () => {
                if (window.questZoneManager.navigation) {
                    window.questZoneManager.navigation.updateNavigationStats();
                    window.questZoneManager.navigation.applyFiltersAndSort();
                }
            });
        } else {
            setTimeout(initNavigation, 100);
        }
    };
    
    initNavigation();
});

// Export navigation class
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ...module.exports, QuestZoneNavigation };
}
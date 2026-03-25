// components/analytics/analytics.js

class AnalyticsManager {
    constructor() {
        this.habits = [];
        this.profile = this.loadProfile();
        this.achievements = this.loadAchievements();
        this.communityAnalytics = null;
        this.init();
    }

    init() {
        // Wait for habit manager and load habits
        this.waitForHabitManager().then(() => {
            this.habits = window.habitManager.getHabits();
            
            // Register with habit manager for updates
            window.habitManager.addListener((eventType, data, allHabits) => {
                console.log('AnalyticsManager received event:', eventType);
                this.habits = allHabits;
                this.updateStats();
                this.renderCategoryBreakdown();
            });
            
            this.initializeCommunityIntegration();
            this.updateStats();
            this.renderCategoryBreakdown();
            this.renderAchievements();
            this.renderLeaderboard();
            this.renderCommunityAnalytics();
        });
    }

    async waitForHabitManager() {
        while (!window.habitManager) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    /**
     * Initialize community analytics integration
     */
    initializeCommunityIntegration() {
        if (window.communityAnalyticsIntegration) {
            this.communityAnalytics = window.communityAnalyticsIntegration;
            
            // Listen for community analytics updates
            document.addEventListener('communityAnalyticsUpdated', () => {
                this.updateCommunityStats();
                this.renderCommunityAnalytics();
            });
            
            // Sync community data with personal progress
            this.communityAnalytics.syncWithPersonalProgress();
        }
    }

    loadHabits() {
        return window.getUserHabits ? window.getUserHabits() : JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
    }

    loadProfile() {
        const profile = window.getUserProfile ? window.getUserProfile() : JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');
        
        // Load quest profile data for integration
        const questProfile = window.userSession ? 
            window.userSession.getUserData('neurohabit_quest_profile') : 
            JSON.parse(localStorage.getItem('neurohabit_quest_profile') || '{}');
        
        // Set defaults if profile is empty
        return {
            name: 'User',
            streak: 0,
            xp: 25,
            level: 'Novice',
            totalCompletions: 0,
            questProfile: questProfile,
            ...profile
        };
    }

    loadAchievements() {
        const defaultAchievements = [
            { id: 'first_habit', name: 'First Step', description: 'Create your first habit', icon: '🎯', unlocked: false, xp: 10 },
            { id: 'week_streak', name: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '🔥', unlocked: false, xp: 50 },
            { id: 'habit_master', name: 'Habit Master', description: 'Complete 50 habits', icon: '⭐', unlocked: false, xp: 100 },
            { id: 'early_bird', name: 'Early Bird', description: 'Complete a habit before 8 AM', icon: '🌅', unlocked: false, xp: 25 },
            { id: 'consistency_king', name: 'Consistency King', description: 'Maintain a 30-day streak', icon: '👑', unlocked: false, xp: 200 },
            { id: 'five_habits', name: 'Multitasker', description: 'Create 5 different habits', icon: '🎨', unlocked: false, xp: 75 },
            { id: 'hundred_club', name: '100 Club', description: 'Complete 100 habits', icon: '💯', unlocked: false, xp: 250 },
            { id: 'month_streak', name: 'Monthly Legend', description: 'Maintain a 30-day streak', icon: '🏆', unlocked: false, xp: 300 },
            // Quest-related achievements
            { id: 'first_quest', name: 'Quest Beginner', description: 'Complete your first quest', icon: '⚔️', unlocked: false, xp: 15 },
            { id: 'quest_warrior', name: 'Quest Warrior', description: 'Complete 10 quests', icon: '🛡️', unlocked: false, xp: 100 },
            { id: 'boss_slayer', name: 'Boss Slayer', description: 'Complete a Boss Quest', icon: '🐉', unlocked: false, xp: 150 },
            { id: 'zone_explorer', name: 'Zone Explorer', description: 'Unlock all quest zones', icon: '🗺️', unlocked: false, xp: 200 },
            { id: 'quest_master', name: 'Quest Master', description: 'Complete 50 quests', icon: '🏅', unlocked: false, xp: 300 }
        ];

        // Load user-specific achievements
        if (window.userSession) {
            const saved = window.userSession.getUserData('neurohabit_achievements');
            return saved || defaultAchievements;
        } else {
            const saved = JSON.parse(localStorage.getItem('neurohabit_achievements') || 'null');
            return saved || defaultAchievements;
        }
    }

    saveAchievements() {
        if (window.userSession) {
            window.userSession.setUserData('neurohabit_achievements', this.achievements);
        } else {
            localStorage.setItem('neurohabit_achievements', JSON.stringify(this.achievements));
        }
    }

    saveProfile() {
        if (window.saveUserProfile) {
            window.saveUserProfile(this.profile);
        } else {
            localStorage.setItem('neurohabit_profile', JSON.stringify(this.profile));
        }
    }

    updateStats() {
        // Calculate total completions
        const totalCompletions = this.habits.reduce((sum, habit) => {
            return sum + (habit.completionHistory ? habit.completionHistory.length : 0);
        }, 0);

        // Calculate current streak
        const streak = this.calculateStreak();

        // Calculate XP
        const xp = this.calculateXP(totalCompletions, streak);

        // Determine level
        const level = this.calculateLevel(xp);

        // Update profile
        this.profile.totalCompletions = totalCompletions;
        this.profile.streak = streak;
        this.profile.xp = xp;
        this.profile.level = level;
        this.saveProfile();

        // Update UI
        this.updateStatsUI();

        // Check and unlock achievements
        this.checkAchievements();
    }

    calculateStreak() {
        if (this.habits.length === 0) return 0;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let streak = 0;
        let checkDate = new Date(today);

        // Check backwards from today
        while (true) {
            const dateStr = checkDate.toISOString().split('T')[0];
            const hasCompletion = this.habits.some(habit => {
                return habit.completionHistory && habit.completionHistory.some(completion => {
                    return completion.startsWith(dateStr);
                });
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

    calculateXP(completions, streak) {
        const baseXP = 25;
        const completionXP = completions * 10;
        const streakBonus = streak * 5;
        const achievementXP = this.achievements
            .filter(a => a.unlocked)
            .reduce((sum, a) => sum + a.xp, 0);

        // Add quest XP to total
        const questXP = this.profile.questProfile?.totalXP || 0;

        return baseXP + completionXP + streakBonus + achievementXP + questXP;
    }

    calculateLevel(xp) {
        if (xp < 100) return 'Novice';
        if (xp < 250) return 'Beginner';
        if (xp < 500) return 'Intermediate';
        if (xp < 1000) return 'Advanced';
        if (xp < 2500) return 'Expert';
        return 'Master';
    }

    updateStatsUI() {
        // Update stat cards
        const totalHabitsEl = document.querySelector('[data-stat="total-habits"]');
        if (totalHabitsEl) {
            totalHabitsEl.textContent = this.habits.length;
        }

        const totalCompletionsEl = document.querySelector('[data-stat="total-completions"]');
        if (totalCompletionsEl) {
            totalCompletionsEl.textContent = this.profile.totalCompletions;
        }

        const levelEl = document.querySelector('[data-stat="level"]');
        if (levelEl) {
            // Show combined level if community data is available
            const level = this.profile.combinedLevel || this.profile.level;
            levelEl.textContent = level;
        }

        const xpEl = document.querySelector('[data-stat="xp"]');
        if (xpEl) {
            // Show total XP including community XP
            const totalXP = this.profile.totalXP || this.profile.xp;
            xpEl.textContent = `${totalXP} XP`;
        }

        // Update quest-specific stats
        const questsCompletedEl = document.querySelector('[data-stat="quests-completed"]');
        if (questsCompletedEl) {
            questsCompletedEl.textContent = this.profile.questProfile?.completedQuests?.length || 0;
        }

        const activeQuestsEl = document.querySelector('[data-stat="active-quests"]');
        if (activeQuestsEl) {
            activeQuestsEl.textContent = this.profile.questProfile?.activeQuests?.length || 0;
        }

        const questXPEl = document.querySelector('[data-stat="quest-xp"]');
        if (questXPEl) {
            questXPEl.textContent = `${this.profile.questProfile?.totalXP || 0} XP`;
        }

        // Update community-specific stats
        this.updateCommunityStatsUI();
    }

    /**
     * Update community-specific stat displays
     */
    updateCommunityStatsUI() {
        if (!this.communityAnalytics) return;

        const communityData = this.communityAnalytics.getCommunityAnalytics();

        // Update tribe membership stat
        const tribeEl = document.querySelector('[data-stat="current-tribe"]');
        if (tribeEl) {
            tribeEl.textContent = communityData.tribeInfo.name;
        }

        // Update tribe XP stat
        const tribeXPEl = document.querySelector('[data-stat="tribe-xp"]');
        if (tribeXPEl) {
            tribeXPEl.textContent = `${communityData.tribeInfo.xp} XP`;
        }

        // Update social impact stat
        const socialImpactEl = document.querySelector('[data-stat="social-impact"]');
        if (socialImpactEl) {
            socialImpactEl.textContent = communityData.engagement.socialImpactScore;
        }

        // Update mission stats
        const missionsCompletedEl = document.querySelector('[data-stat="missions-completed"]');
        if (missionsCompletedEl) {
            missionsCompletedEl.textContent = communityData.missions.completed;
        }

        const activeMissionsEl = document.querySelector('[data-stat="active-missions"]');
        if (activeMissionsEl) {
            activeMissionsEl.textContent = communityData.missions.active;
        }

        // Update encouragement stats
        const encouragementsEl = document.querySelector('[data-stat="encouragements-given"]');
        if (encouragementsEl) {
            encouragementsEl.textContent = communityData.engagement.totalEncouragements;
        }
    }

    /**
     * Update community stats when community data changes
     */
    updateCommunityStats() {
        if (this.communityAnalytics) {
            this.communityAnalytics.syncWithPersonalProgress();
            this.profile = this.loadProfile(); // Reload profile with updated community data
        }
    }

    renderCategoryBreakdown() {
        const container = document.getElementById('categoryBreakdown');
        if (!container) return;

        // Group habits by category
        const categories = {};
        this.habits.forEach(habit => {
            const category = habit.category || 'other';
            if (!categories[category]) {
                categories[category] = {
                    count: 0,
                    completions: 0,
                    icon: this.getCategoryIcon(category),
                    name: this.getCategoryName(category)
                };
            }
            categories[category].count++;
            categories[category].completions += habit.completionHistory ? habit.completionHistory.length : 0;
        });

        if (Object.keys(categories).length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state__icon"></div>
                    <p class="empty-state__subtitle">No habits yet. Create your first habit to see category breakdown!</p>
                </div>
            `;
            return;
        }

        // Calculate total for percentages
        const total = Object.values(categories).reduce((sum, cat) => sum + cat.completions, 0);

        container.innerHTML = `
            <div class="category-grid">
                ${Object.entries(categories).map(([key, cat]) => {
                    const percentage = total > 0 ? Math.round((cat.completions / total) * 100) : 0;
                    return `
                        <div class="category-card">
                            <div class="category-card__header">
                                <span class="category-card__icon">${cat.icon}</span>
                                <span class="category-card__name">${cat.name}</span>
                            </div>
                            <div class="category-card__stats">
                                <div class="category-stat">
                                    <span class="category-stat__value">${cat.count}</span>
                                    <span class="category-stat__label">Habits</span>
                                </div>
                                <div class="category-stat">
                                    <span class="category-stat__value">${cat.completions}</span>
                                    <span class="category-stat__label">Completions</span>
                                </div>
                            </div>
                            <div class="category-card__progress">
                                <div class="progress-bar">
                                    <div class="progress-bar__fill" style="width: ${percentage}%"></div>
                                </div>
                                <span class="progress-percentage">${percentage}%</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    getCategoryIcon(category) {
        const icons = {
            health: '🏃',
            mindfulness: '🧘',
            productivity: '💼',
            learning: '📚',
            social: '👥',
            creativity: '🎨',
            other: '⭐'
        };
        return icons[category] || icons.other;
    }

    getCategoryName(category) {
        const names = {
            health: 'Health',
            mindfulness: 'Mindfulness',
            productivity: 'Productivity',
            learning: 'Learning',
            social: 'Social',
            creativity: 'Creativity',
            other: 'Other'
        };
        return names[category] || 'Other';
    }

    checkAchievements() {
        let newUnlocks = [];

        // First Habit
        if (!this.achievements[0].unlocked && this.habits.length >= 1) {
            this.achievements[0].unlocked = true;
            newUnlocks.push(this.achievements[0]);
        }

        // Week Streak
        if (!this.achievements[1].unlocked && this.profile.streak >= 7) {
            this.achievements[1].unlocked = true;
            newUnlocks.push(this.achievements[1]);
        }

        // 50 Completions
        if (!this.achievements[2].unlocked && this.profile.totalCompletions >= 50) {
            this.achievements[2].unlocked = true;
            newUnlocks.push(this.achievements[2]);
        }

        // Five Habits
        if (!this.achievements[5].unlocked && this.habits.length >= 5) {
            this.achievements[5].unlocked = true;
            newUnlocks.push(this.achievements[5]);
        }

        // 100 Completions
        if (!this.achievements[6].unlocked && this.profile.totalCompletions >= 100) {
            this.achievements[6].unlocked = true;
            newUnlocks.push(this.achievements[6]);
        }

        // 30 Day Streak
        if (!this.achievements[4].unlocked && this.profile.streak >= 30) {
            this.achievements[4].unlocked = true;
            newUnlocks.push(this.achievements[4]);
        }

        // Quest-related achievements
        const questsCompleted = this.profile.questProfile?.completedQuests?.length || 0;
        const unlockedZones = this.profile.questProfile?.unlockedZones?.length || 0;
        const hasBossQuest = this.profile.questProfile?.completedQuests?.some(q => 
            window.questEngine?.getQuestById(q)?.difficulty === 'boss'
        ) || false;

        // First Quest
        if (!this.achievements[8].unlocked && questsCompleted >= 1) {
            this.achievements[8].unlocked = true;
            newUnlocks.push(this.achievements[8]);
        }

        // Quest Warrior (10 quests)
        if (!this.achievements[9].unlocked && questsCompleted >= 10) {
            this.achievements[9].unlocked = true;
            newUnlocks.push(this.achievements[9]);
        }

        // Boss Slayer
        if (!this.achievements[10].unlocked && hasBossQuest) {
            this.achievements[10].unlocked = true;
            newUnlocks.push(this.achievements[10]);
        }

        // Zone Explorer (all 4 zones unlocked)
        if (!this.achievements[11].unlocked && unlockedZones >= 4) {
            this.achievements[11].unlocked = true;
            newUnlocks.push(this.achievements[11]);
        }

        // Quest Master (50 quests)
        if (!this.achievements[12].unlocked && questsCompleted >= 50) {
            this.achievements[12].unlocked = true;
            newUnlocks.push(this.achievements[12]);
        }

        if (newUnlocks.length > 0) {
            this.saveAchievements();
            this.showAchievementNotification(newUnlocks);
        }
    }

    showAchievementNotification(achievements) {
        achievements.forEach((achievement, index) => {
            setTimeout(() => {
                const notification = document.createElement('div');
                notification.className = 'achievement-notification';
                notification.innerHTML = `
                    <div class="achievement-notification__icon">${achievement.icon}</div>
                    <div class="achievement-notification__content">
                        <div class="achievement-notification__title">Achievement Unlocked!</div>
                        <div class="achievement-notification__name">${achievement.name}</div>
                        <div class="achievement-notification__xp">+${achievement.xp} XP</div>
                    </div>
                `;
                document.body.appendChild(notification);

                setTimeout(() => {
                    notification.classList.add('show');
                }, 100);

                setTimeout(() => {
                    notification.classList.remove('show');
                    setTimeout(() => notification.remove(), 300);
                }, 4000);
            }, index * 500);
        });
    }

    renderAchievements() {
        const container = document.getElementById('achievementsContainer');
        if (!container) return;

        const unlockedCount = this.achievements.filter(a => a.unlocked).length;

        if (unlockedCount === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state__icon"></div>
                    <p class="empty-state__subtitle">No achievements yet. Keep building habits!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="achievements-header">
                <h3>Unlocked: ${unlockedCount} / ${this.achievements.length}</h3>
            </div>
            <div class="achievements-grid">
                ${this.achievements.map(achievement => `
                    <div class="achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}">
                        <div class="achievement-card__icon">${achievement.icon}</div>
                        <div class="achievement-card__name">${achievement.name}</div>
                        <div class="achievement-card__description">${achievement.description}</div>
                        <div class="achievement-card__xp">+${achievement.xp} XP</div>
                        ${achievement.unlocked ? '<div class="achievement-card__badge">✓</div>' : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderLeaderboard() {
        const container = document.getElementById('leaderboardContainer');
        if (!container) return;

        // Generate mock leaderboard data (in production, this would come from a backend)
        const leaderboardData = this.generateLeaderboardData();

        container.innerHTML = `
            <div class="leaderboard-list">
                ${leaderboardData.map((user, index) => `
                    <div class="leaderboard-item ${user.isCurrentUser ? 'current-user' : ''}">
                        <div class="leaderboard-rank ${index < 3 ? 'top-three' : ''}">
                            ${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                        </div>
                        <div class="leaderboard-avatar">${user.avatar}</div>
                        <div class="leaderboard-info">
                            <div class="leaderboard-name">${user.name} ${user.isCurrentUser ? '(You)' : ''}</div>
                            <div class="leaderboard-stats">
                                <span>${user.streak} day streak</span>
                                <span>•</span>
                                <span>${user.completions} completions</span>
                            </div>
                        </div>
                        <div class="leaderboard-xp">${user.xp} XP</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    generateLeaderboardData() {
        // Use community leaderboard if available
        if (this.communityAnalytics) {
            const communityLeaderboard = this.communityAnalytics.getCommunityLeaderboard();
            if (communityLeaderboard.leaderboardData.length > 0) {
                return communityLeaderboard.leaderboardData.map(entry => ({
                    name: entry.name,
                    avatar: entry.isCurrentUser ? '👤' : '👨',
                    xp: entry.xp,
                    streak: Math.floor(Math.random() * 30) + 1, // Mock streak data
                    completions: Math.floor(entry.xp / 10), // Estimate completions from XP
                    isCurrentUser: entry.isCurrentUser,
                    membershipLevel: entry.membershipLevel
                }));
            }
        }

        // Fallback to original mock data
        const names = ['Alex', 'Sarah', 'Mike', 'Emma', 'David', 'Lisa', 'John', 'Maria'];
        const avatars = ['👨', '👩', '🧑', '👨‍💼', '👩‍💼', '🧑‍💻', '👨‍🎓', '👩‍🎓'];
        
        const leaderboard = names.map((name, index) => ({
            name,
            avatar: avatars[index],
            xp: Math.floor(Math.random() * 2000) + 500,
            streak: Math.floor(Math.random() * 50) + 1,
            completions: Math.floor(Math.random() * 150) + 20,
            isCurrentUser: false
        }));

        // Add current user
        leaderboard.push({
            name: this.profile.name,
            avatar: '👤',
            xp: this.profile.totalXP || this.profile.xp,
            streak: this.profile.streak,
            completions: this.profile.totalCompletions,
            isCurrentUser: true
        });

        // Sort by XP
        leaderboard.sort((a, b) => b.xp - a.xp);

        return leaderboard.slice(0, 10);
    }

    /**
     * Render community analytics section
     */
    renderCommunityAnalytics() {
        if (!this.communityAnalytics) return;

        const container = document.getElementById('communityAnalyticsContainer');
        if (!container) return;

        const communityCards = this.communityAnalytics.getCommunityAnalyticsCards();
        const communityData = this.communityAnalytics.getCommunityAnalytics();

        container.innerHTML = `
            <div class="community-analytics-grid">
                ${communityCards.map(card => `
                    <div class="community-card community-card--${card.color}">
                        <div class="community-card__header">
                            <span class="community-card__icon">${card.icon}</span>
                            <span class="community-card__title">${card.title}</span>
                        </div>
                        <div class="community-card__value">${card.value}</div>
                        <div class="community-card__subtitle">${card.subtitle}</div>
                        <div class="community-card__trend">${card.trend}</div>
                    </div>
                `).join('')}
            </div>
            
            <div class="community-details">
                <div class="community-section">
                    <h4>Mission Performance</h4>
                    <div class="mission-stats">
                        <div class="mission-stat">
                            <span class="mission-stat__label">Participation Rate</span>
                            <span class="mission-stat__value">${communityData.missions.participationRate}%</span>
                        </div>
                        <div class="mission-stat">
                            <span class="mission-stat__label">Success Rate</span>
                            <span class="mission-stat__value">${communityData.missions.completionRate}%</span>
                        </div>
                        <div class="mission-stat">
                            <span class="mission-stat__label">Average Progress</span>
                            <span class="mission-stat__value">${communityData.missions.averageProgress}%</span>
                        </div>
                    </div>
                </div>
                
                <div class="community-section">
                    <h4>Engagement Metrics</h4>
                    <div class="engagement-stats">
                        <div class="engagement-stat">
                            <span class="engagement-stat__label">Encouragements Given</span>
                            <span class="engagement-stat__value">${communityData.engagement.totalEncouragements}</span>
                        </div>
                        <div class="engagement-stat">
                            <span class="engagement-stat__label">Encouragements Received</span>
                            <span class="engagement-stat__value">${communityData.engagement.encouragementsReceived}</span>
                        </div>
                        <div class="engagement-stat">
                            <span class="engagement-stat__label">Reflections Shared</span>
                            <span class="engagement-stat__value">${communityData.engagement.reflectionsShared}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

// Initialize Analytics when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('categoryBreakdown')) {
        window.analyticsManager = new AnalyticsManager();
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnalyticsManager;
}

/**
 * Notification Preferences Manager
 * Handles user preferences for notification types and timing
 */

class NotificationPreferences {
    constructor() {
        this.preferences = null;
        this.init();
    }

    init() {
        this.loadPreferences();
        this.setupEventListeners();
    }

    /**
     * Load preferences from notification system
     */
    loadPreferences() {
        if (window.notificationSystem) {
            this.preferences = window.notificationSystem.preferences;
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            this.renderPreferencesUI();
        });
    }

    /**
     * Render notification preferences UI
     */
    renderPreferencesUI() {
        const container = document.getElementById('notificationPreferences');
        if (!container || !this.preferences) return;

        container.innerHTML = `
            <div class="notification-preferences">
                <div class="preference-section">
                    <h3 class="preference-section__title">General Settings</h3>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="enabled" ${this.preferences.enabled ? 'checked' : ''}>
                            <span class="preference-text">Enable notifications</span>
                        </label>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="sound" ${this.preferences.sound ? 'checked' : ''}>
                            <span class="preference-text">Play notification sounds</span>
                        </label>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="desktop" ${this.preferences.desktop ? 'checked' : ''}>
                            <span class="preference-text">Show desktop notifications</span>
                        </label>
                    </div>
                </div>

                <div class="preference-section">
                    <h3 class="preference-section__title">Community Notifications</h3>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="community.achievements" ${this.preferences.community.achievements ? 'checked' : ''}>
                            <span class="preference-text">Achievement unlocks</span>
                        </label>
                        <p class="preference-description">Get notified when you earn badges or reach milestones</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="community.missions" ${this.preferences.community.missions ? 'checked' : ''}>
                            <span class="preference-text">Mission updates</span>
                        </label>
                        <p class="preference-description">Updates about mission completions and new missions</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="community.encouragements" ${this.preferences.community.encouragements ? 'checked' : ''}>
                            <span class="preference-text">Encouragements received</span>
                        </label>
                        <p class="preference-description">When someone encourages your reflections</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="community.reflections" ${this.preferences.community.reflections ? 'checked' : ''}>
                            <span class="preference-text">Reflection interactions</span>
                        </label>
                        <p class="preference-description">When your reflections inspire others</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="community.tribeUpdates" ${this.preferences.community.tribeUpdates ? 'checked' : ''}>
                            <span class="preference-text">Tribe updates</span>
                        </label>
                        <p class="preference-description">Important tribe announcements and changes</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="community.missionReminders" ${this.preferences.community.missionReminders ? 'checked' : ''}>
                            <span class="preference-text">Mission reminders</span>
                        </label>
                        <p class="preference-description">Reminders about ending missions and inactive participation</p>
                    </div>
                </div>

                <div class="preference-section">
                    <h3 class="preference-section__title">Personal Notifications</h3>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="personal.habitReminders" ${this.preferences.personal.habitReminders ? 'checked' : ''}>
                            <span class="preference-text">Habit reminders</span>
                        </label>
                        <p class="preference-description">Reminders to complete your daily habits</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="personal.streakMilestones" ${this.preferences.personal.streakMilestones ? 'checked' : ''}>
                            <span class="preference-text">Streak milestones</span>
                        </label>
                        <p class="preference-description">Celebrate your habit streaks</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="personal.achievements" ${this.preferences.personal.achievements ? 'checked' : ''}>
                            <span class="preference-text">Personal achievements</span>
                        </label>
                        <p class="preference-description">Personal milestone achievements</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="personal.questUpdates" ${this.preferences.personal.questUpdates ? 'checked' : ''}>
                            <span class="preference-text">Quest updates</span>
                        </label>
                        <p class="preference-description">Quest completions and new quest availability</p>
                    </div>
                </div>

                <div class="preference-section">
                    <h3 class="preference-section__title">Timing Settings</h3>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <input type="checkbox" class="preference-checkbox" 
                                   data-setting="timing.quietHours.enabled" ${this.preferences.timing.quietHours.enabled ? 'checked' : ''}>
                            <span class="preference-text">Enable quiet hours</span>
                        </label>
                        <p class="preference-description">Pause notifications during specified hours</p>
                    </div>
                    
                    <div class="preference-item quiet-hours-settings ${this.preferences.timing.quietHours.enabled ? '' : 'disabled'}">
                        <div class="time-range-inputs">
                            <div class="time-input-group">
                                <label class="time-label">Start time</label>
                                <input type="time" class="time-input" 
                                       data-setting="timing.quietHours.start" 
                                       value="${this.preferences.timing.quietHours.start}">
                            </div>
                            <div class="time-input-group">
                                <label class="time-label">End time</label>
                                <input type="time" class="time-input" 
                                       data-setting="timing.quietHours.end" 
                                       value="${this.preferences.timing.quietHours.end}">
                            </div>
                        </div>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <span class="preference-text">Batch delay (seconds)</span>
                            <input type="range" class="preference-range" 
                                   data-setting="timing.batchDelay" 
                                   min="1" max="10" step="0.5"
                                   value="${this.preferences.timing.batchDelay / 1000}">
                            <span class="range-value">${this.preferences.timing.batchDelay / 1000}s</span>
                        </label>
                        <p class="preference-description">Delay between multiple notifications</p>
                    </div>
                    
                    <div class="preference-item">
                        <label class="preference-label">
                            <span class="preference-text">Max notifications per batch</span>
                            <input type="range" class="preference-range" 
                                   data-setting="timing.maxPerBatch" 
                                   min="1" max="5" step="1"
                                   value="${this.preferences.timing.maxPerBatch}">
                            <span class="range-value">${this.preferences.timing.maxPerBatch}</span>
                        </label>
                        <p class="preference-description">Maximum notifications shown at once</p>
                    </div>
                </div>

                <div class="preference-actions">
                    <button class="btn btn--primary" id="saveNotificationPreferences">
                        Save Preferences
                    </button>
                    <button class="btn btn--secondary" id="testNotification">
                        Test Notification
                    </button>
                    <button class="btn btn--outline" id="resetNotificationPreferences">
                        Reset to Defaults
                    </button>
                </div>
            </div>
        `;

        this.attachEventListeners();
    }

    /**
     * Attach event listeners to preference controls
     */
    attachEventListeners() {
        // Checkbox changes
        document.querySelectorAll('.preference-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.updatePreference(e.target.dataset.setting, e.target.checked);
            });
        });

        // Range input changes
        document.querySelectorAll('.preference-range').forEach(range => {
            range.addEventListener('input', (e) => {
                const value = e.target.dataset.setting === 'timing.batchDelay' ? 
                    parseFloat(e.target.value) * 1000 : 
                    parseInt(e.target.value);
                
                this.updatePreference(e.target.dataset.setting, value);
                
                // Update display value
                const valueDisplay = e.target.parentNode.querySelector('.range-value');
                if (valueDisplay) {
                    valueDisplay.textContent = e.target.dataset.setting === 'timing.batchDelay' ? 
                        `${e.target.value}s` : e.target.value;
                }
            });
        });

        // Time input changes
        document.querySelectorAll('.time-input').forEach(input => {
            input.addEventListener('change', (e) => {
                this.updatePreference(e.target.dataset.setting, e.target.value);
            });
        });

        // Quiet hours toggle
        const quietHoursCheckbox = document.querySelector('[data-setting="timing.quietHours.enabled"]');
        if (quietHoursCheckbox) {
            quietHoursCheckbox.addEventListener('change', (e) => {
                const settingsDiv = document.querySelector('.quiet-hours-settings');
                if (settingsDiv) {
                    settingsDiv.classList.toggle('disabled', !e.target.checked);
                }
            });
        }

        // Action buttons
        document.getElementById('saveNotificationPreferences')?.addEventListener('click', () => {
            this.savePreferences();
        });

        document.getElementById('testNotification')?.addEventListener('click', () => {
            this.testNotification();
        });

        document.getElementById('resetNotificationPreferences')?.addEventListener('click', () => {
            this.resetPreferences();
        });
    }

    /**
     * Update a specific preference
     */
    updatePreference(path, value) {
        const keys = path.split('.');
        let current = this.preferences;
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) current[keys[i]] = {};
            current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = value;
    }

    /**
     * Save preferences to notification system
     */
    savePreferences() {
        if (window.notificationSystem) {
            window.notificationSystem.updatePreferences(this.preferences);
            
            // Show success notification
            window.notificationSystem.createNotification({
                title: 'Preferences Saved! ✅',
                message: 'Your notification preferences have been updated',
                icon: '✅',
                color: 'success',
                priority: 'normal',
                type: 'system'
            });
        }
    }

    /**
     * Test notification with current settings
     */
    testNotification() {
        if (window.notificationSystem) {
            window.notificationSystem.createNotification({
                title: 'Test Notification 🧪',
                message: 'This is a test notification to preview your settings',
                icon: '🧪',
                color: 'info',
                priority: 'normal',
                type: 'test',
                actions: [
                    { text: 'Great!', action: () => {} }
                ]
            });
        }
    }

    /**
     * Reset preferences to defaults
     */
    resetPreferences() {
        if (confirm('Are you sure you want to reset all notification preferences to defaults?')) {
            // Reset to default preferences
            this.preferences = {
                enabled: true,
                sound: true,
                desktop: false,
                community: {
                    achievements: true,
                    missions: true,
                    encouragements: true,
                    reflections: true,
                    tribeUpdates: true,
                    missionReminders: true
                },
                personal: {
                    habitReminders: true,
                    streakMilestones: true,
                    achievements: true,
                    questUpdates: true
                },
                timing: {
                    quietHours: {
                        enabled: false,
                        start: '22:00',
                        end: '08:00'
                    },
                    batchDelay: 2000,
                    maxPerBatch: 3
                }
            };

            this.renderPreferencesUI();
            this.savePreferences();
        }
    }

    /**
     * Get notification statistics
     */
    getNotificationStats() {
        if (!window.notificationSystem) return null;

        const history = window.notificationSystem.getNotificationHistory();
        const now = new Date();
        const last24Hours = history.filter(n => 
            (now - new Date(n.timestamp)) < 24 * 60 * 60 * 1000
        );
        const last7Days = history.filter(n => 
            (now - new Date(n.timestamp)) < 7 * 24 * 60 * 60 * 1000
        );

        return {
            total: history.length,
            last24Hours: last24Hours.length,
            last7Days: last7Days.length,
            byType: this.groupNotificationsByType(history),
            mostCommon: this.getMostCommonNotificationType(history)
        };
    }

    /**
     * Group notifications by type
     */
    groupNotificationsByType(notifications) {
        const groups = {};
        notifications.forEach(n => {
            const type = n.subtype || n.type;
            groups[type] = (groups[type] || 0) + 1;
        });
        return groups;
    }

    /**
     * Get most common notification type
     */
    getMostCommonNotificationType(notifications) {
        const groups = this.groupNotificationsByType(notifications);
        const entries = Object.entries(groups);
        if (entries.length === 0) return null;
        
        return entries.reduce((max, current) => 
            current[1] > max[1] ? current : max
        );
    }

    /**
     * Export preferences for backup
     */
    exportPreferences() {
        const data = {
            preferences: this.preferences,
            stats: this.getNotificationStats(),
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'neurohabit-notification-preferences.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * Import preferences from backup
     */
    importPreferences(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.preferences) {
                    this.preferences = data.preferences;
                    this.renderPreferencesUI();
                    this.savePreferences();
                    
                    if (window.notificationSystem) {
                        window.notificationSystem.createNotification({
                            title: 'Preferences Imported! 📥',
                            message: 'Your notification preferences have been restored',
                            icon: '📥',
                            color: 'success',
                            priority: 'normal',
                            type: 'system'
                        });
                    }
                }
            } catch (error) {
                console.error('Error importing preferences:', error);
                alert('Error importing preferences. Please check the file format.');
            }
        };
        reader.readAsText(file);
    }
}

// Create global instance
window.notificationPreferences = new NotificationPreferences();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationPreferences;
}
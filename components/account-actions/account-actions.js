// components/account-actions/account-actions.js

class AccountActions {
    constructor() {
        this.init();
    }

    init() {
        this.attachEventListeners();
    }

    attachEventListeners() {
        // Export Data
        const exportBtn = document.getElementById('exportDataBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportData());
        }

        // Import Data
        const importBtn = document.getElementById('importDataBtn');
        const importInput = document.getElementById('importFileInput');
        if (importBtn && importInput) {
            importBtn.addEventListener('click', () => importInput.click());
            importInput.addEventListener('change', (e) => this.importData(e));
        }

        // Reset Progress
        const resetBtn = document.getElementById('resetProgressBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetProgress());
        }

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    logout() {
        const confirmed = confirm('Are you sure you want to logout?');
        if (confirmed) {
            // Use user session logout
            if (window.userSession) {
                window.userSession.logout();
            }
            
            // Clear session data
            sessionStorage.clear();
            
            // Show logout message
            this.showToast('✓ Logging out...', 'info');
            
            // Redirect to login page after short delay
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1000);
        }
    }

    exportData() {
        try {
            // Gather all user-specific data
            const exportData = {
                profile: window.getUserProfile ? window.getUserProfile() : JSON.parse(localStorage.getItem('neurohabit_profile') || '{}'),
                habits: window.getUserHabits ? window.getUserHabits() : JSON.parse(localStorage.getItem('neurohabit_habits') || '[]'),
                acceptedSuggestions: window.userSession ? window.userSession.getUserData('accepted_suggestions') || [] : JSON.parse(localStorage.getItem('accepted_suggestions') || '[]'),
                rejectedSuggestions: window.userSession ? window.userSession.getUserData('rejected_suggestions') || [] : JSON.parse(localStorage.getItem('rejected_suggestions') || '[]'),
                chatHistory: window.userSession ? window.userSession.getUserData('neurohabit_chat_history') || [] : JSON.parse(localStorage.getItem('neurohabit_chat_history') || '[]'),
                freeTimeActivities: window.userSession ? window.userSession.getUserData('neurohabit_freetime_activities') || [] : JSON.parse(localStorage.getItem('neurohabit_freetime_activities') || '[]'),
                achievements: window.userSession ? window.userSession.getUserData('neurohabit_achievements') || [] : JSON.parse(localStorage.getItem('neurohabit_achievements') || '[]'),
                theme: localStorage.getItem('neurohabit_theme') || 'default',
                exportDate: new Date().toISOString(),
                version: '1.0'
            };

            // Create blob and download
            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `neurohabit-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            this.showToast('✓ Data exported successfully!', 'success');
        } catch (error) {
            console.error('Export error:', error);
            this.showToast('✗ Failed to export data', 'error');
        }
    }

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importData = JSON.parse(e.target.result);

                // Validate data structure
                if (!importData.version) {
                    throw new Error('Invalid backup file');
                }

                // Confirm import
                const confirmed = confirm(
                    'This will replace all your current data. Are you sure you want to continue?'
                );

                if (!confirmed) {
                    event.target.value = ''; // Reset file input
                    return;
                }

                // Import data using user session if available
                if (importData.profile) {
                    if (window.saveUserProfile) {
                        window.saveUserProfile(importData.profile);
                    } else {
                        localStorage.setItem('neurohabit_profile', JSON.stringify(importData.profile));
                    }
                }
                if (importData.habits) {
                    if (window.saveUserHabits) {
                        window.saveUserHabits(importData.habits);
                    } else {
                        localStorage.setItem('neurohabit_habits', JSON.stringify(importData.habits));
                    }
                }
                if (importData.acceptedSuggestions) {
                    if (window.userSession) {
                        window.userSession.setUserData('accepted_suggestions', importData.acceptedSuggestions);
                    } else {
                        localStorage.setItem('accepted_suggestions', JSON.stringify(importData.acceptedSuggestions));
                    }
                }
                if (importData.rejectedSuggestions) {
                    if (window.userSession) {
                        window.userSession.setUserData('rejected_suggestions', importData.rejectedSuggestions);
                    } else {
                        localStorage.setItem('rejected_suggestions', JSON.stringify(importData.rejectedSuggestions));
                    }
                }
                if (importData.chatHistory) {
                    if (window.userSession) {
                        window.userSession.setUserData('neurohabit_chat_history', importData.chatHistory);
                    } else {
                        localStorage.setItem('neurohabit_chat_history', JSON.stringify(importData.chatHistory));
                    }
                }
                if (importData.freeTimeActivities) {
                    if (window.userSession) {
                        window.userSession.setUserData('neurohabit_freetime_activities', importData.freeTimeActivities);
                    } else {
                        localStorage.setItem('neurohabit_freetime_activities', JSON.stringify(importData.freeTimeActivities));
                    }
                }
                if (importData.achievements) {
                    if (window.userSession) {
                        window.userSession.setUserData('neurohabit_achievements', importData.achievements);
                    } else {
                        localStorage.setItem('neurohabit_achievements', JSON.stringify(importData.achievements));
                    }
                }
                if (importData.theme) {
                    localStorage.setItem('neurohabit_theme', importData.theme);
                }

                this.showToast('✓ Data imported successfully! Reloading...', 'success');
                
                // Reload page after 2 seconds
                setTimeout(() => {
                    window.location.reload();
                }, 2000);

            } catch (error) {
                console.error('Import error:', error);
                this.showToast('✗ Failed to import data. Invalid file format.', 'error');
            }

            // Reset file input
            event.target.value = '';
        };

        reader.readAsText(file);
    }

    resetProgress() {
        // Show confirmation dialog
        const confirmed = confirm(
            '⚠️ WARNING: This will delete all your habits, progress, and stats.\n\n' +
            'Your profile information will be kept.\n\n' +
            'This action cannot be undone. Are you sure?'
        );

        if (!confirmed) return;

        // Double confirmation
        const doubleConfirm = confirm(
            'Are you absolutely sure? This is your last chance to cancel.'
        );

        if (!doubleConfirm) return;

        try {
            // Clear habit-related data using user session
            if (window.userSession) {
                window.userSession.removeUserData('neurohabit_habits');
                window.userSession.removeUserData('accepted_suggestions');
                window.userSession.removeUserData('rejected_suggestions');
                window.userSession.removeUserData('neurohabit_chat_history');
                window.userSession.removeUserData('neurohabit_freetime_activities');
                window.userSession.removeUserData('neurohabit_achievements');
                
                // Reset profile stats but keep personal info
                const profile = window.userSession.getUserData('neurohabit_profile') || {};
                profile.xp = 15;
                profile.level = 'Novice';
                profile.badges = [];
                profile.streak = 0;
                profile.totalCompletions = 0;
                window.userSession.setUserData('neurohabit_profile', profile);
            } else {
                // Fallback to localStorage
                localStorage.removeItem('neurohabit_habits');
                localStorage.removeItem('accepted_suggestions');
                localStorage.removeItem('rejected_suggestions');
                localStorage.removeItem('neurohabit_chat_history');
                localStorage.removeItem('neurohabit_freetime_activities');
                localStorage.removeItem('neurohabit_achievements');

                // Reset profile stats but keep personal info
                const profile = JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');
                profile.xp = 15;
                profile.level = 'Novice';
                profile.badges = [];
                profile.streak = 0;
                profile.totalCompletions = 0;
                localStorage.setItem('neurohabit_profile', JSON.stringify(profile));
            }

            this.showToast('✓ Progress reset successfully! Reloading...', 'success');

            // Reload page after 2 seconds
            setTimeout(() => {
                window.location.reload();
            }, 2000);

        } catch (error) {
            console.error('Reset error:', error);
            this.showToast('✗ Failed to reset progress', 'error');
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `account-toast account-toast--${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.account-actions-section')) {
        new AccountActions();
    }
});

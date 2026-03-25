// js/engagement-ui.js - Engagement Monitoring UI Components

class EngagementUI {
    constructor() {
        this.activeNotifications = new Map();
        this.notificationContainer = null;
        this.engagementStatusElement = null;
        
        this.init();
    }

    init() {
        this.createNotificationContainer();
        this.setupEventListeners();
        this.loadPendingNotifications();
        
        console.log('Engagement UI initialized');
    }

    // Create notification container
    createNotificationContainer() {
        this.notificationContainer = document.createElement('div');
        this.notificationContainer.id = 'engagement-notifications';
        this.notificationContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
            pointer-events: none;
        `;
        document.body.appendChild(this.notificationContainer);
    }

    // Setup event listeners
    setupEventListeners() {
        // Listen for re-engagement notifications
        document.addEventListener('reengagementNotification', (event) => {
            this.showReengagementNotification(event.detail);
        });

        // Listen for engagement status changes
        document.addEventListener('engagementStatusChanged', (event) => {
            this.updateEngagementStatus(event.detail);
        });

        // Listen for page visibility changes to check for notifications
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.checkForNewNotifications();
            }
        });
    }

    // Load and display pending notifications
    loadPendingNotifications() {
        if (!window.engagementMonitor) return;

        const notifications = window.engagementMonitor.getStoredNotifications();
        const now = new Date();
        
        notifications.forEach(notification => {
            if (new Date(notification.expiresAt) > now && !this.activeNotifications.has(notification.id)) {
                this.showReengagementNotification(notification);
            }
        });
    }

    // Show re-engagement notification
    showReengagementNotification(notification) {
        if (this.activeNotifications.has(notification.id)) {
            return; // Already showing
        }

        const notificationElement = this.createNotificationElement(notification);
        this.notificationContainer.appendChild(notificationElement);
        this.activeNotifications.set(notification.id, notificationElement);

        // Auto-hide after 30 seconds if not interacted with
        setTimeout(() => {
            if (this.activeNotifications.has(notification.id)) {
                this.hideNotification(notification.id);
            }
        }, 30000);
    }

    // Create notification element
    createNotificationElement(notification) {
        const element = document.createElement('div');
        element.className = `reengagement-notification ${notification.urgency || 'medium'}`;
        element.style.pointerEvents = 'auto';
        
        element.innerHTML = `
            <div class="notification-header">
                <h3 class="notification-title">${notification.title}</h3>
                <button class="close-btn" onclick="window.engagementUI.hideNotification('${notification.id}')">&times;</button>
            </div>
            <div class="notification-message">${notification.message}</div>
            <div class="notification-actions">
                ${notification.actions.map(action => `
                    <div class="action-item" onclick="window.engagementUI.handleActionClick('${notification.id}', '${action.type}')">
                        <div class="action-title">
                            ${action.title}
                            <span class="xp-reward">+${action.xpReward} XP</span>
                        </div>
                        <div class="action-description">${action.description}</div>
                    </div>
                `).join('')}
            </div>
        `;

        return element;
    }

    // Hide notification
    hideNotification(notificationId) {
        const element = this.activeNotifications.get(notificationId);
        if (element) {
            element.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (element.parentNode) {
                    element.parentNode.removeChild(element);
                }
                this.activeNotifications.delete(notificationId);
            }, 300);
        }
    }

    // Handle action click
    handleActionClick(notificationId, actionType) {
        console.log(`Action clicked: ${actionType} for notification ${notificationId}`);
        
        // Record the action
        this.recordActionTaken(notificationId, actionType);
        
        // Handle specific actions
        switch (actionType) {
            case 'easy_start':
                this.handleEasyStart();
                break;
            case 'tribe_check':
                this.handleTribeCheck();
                break;
            case 'mission_join':
                this.handleMissionJoin();
                break;
            case 'share_reflection':
                this.handleShareReflection();
                break;
            case 'habit_review':
                this.handleHabitReview();
                break;
            case 'habit_adjustment':
                this.handleHabitAdjustment();
                break;
            case 'find_accountability':
                this.handleFindAccountability();
                break;
        }
        
        // Hide the notification after action
        this.hideNotification(notificationId);
        
        // Show success message
        this.showSuccessMessage(actionType);
    }

    // Record action taken for analytics
    recordActionTaken(notificationId, actionType) {
        try {
            const actionData = {
                notificationId,
                actionType,
                timestamp: new Date().toISOString(),
                userId: window.engagementMonitor?.getCurrentUserId()
            };
            
            const actions = JSON.parse(localStorage.getItem('neurohabit_engagement_actions') || '[]');
            actions.push(actionData);
            
            // Keep only last 100 actions
            if (actions.length > 100) {
                actions.splice(0, actions.length - 100);
            }
            
            localStorage.setItem('neurohabit_engagement_actions', JSON.stringify(actions));
        } catch (error) {
            console.error('Error recording action:', error);
        }
    }

    // Handle easy start action
    handleEasyStart() {
        // Navigate to dashboard or habits page
        if (window.location.pathname !== '/dashboard.html') {
            window.location.href = 'dashboard.html';
        } else {
            // Highlight the first habit or show a simple habit suggestion
            this.highlightFirstHabit();
        }
    }

    // Handle tribe check action
    handleTribeCheck() {
        // Navigate to NeuroTribe page
        window.location.href = 'neurotribe.html';
    }

    // Handle mission join action
    handleMissionJoin() {
        // Navigate to NeuroTribe page and scroll to missions
        window.location.href = 'neurotribe.html#missions';
    }

    // Handle share reflection action
    handleShareReflection() {
        // Navigate to NeuroTribe page and open reflection composer
        window.location.href = 'neurotribe.html#compose';
    }

    // Handle habit review action
    handleHabitReview() {
        // Navigate to settings or habits management page
        window.location.href = 'settings.html#habits';
    }

    // Handle habit adjustment action
    handleHabitAdjustment() {
        // Show habit adjustment modal or navigate to habits page
        if (window.showHabitModal) {
            window.showHabitModal();
        } else {
            window.location.href = 'dashboard.html';
        }
    }

    // Handle find accountability action
    handleFindAccountability() {
        // Navigate to tribe page and highlight community features
        window.location.href = 'neurotribe.html#community';
    }

    // Highlight first habit (helper method)
    highlightFirstHabit() {
        const firstHabitCard = document.querySelector('.habit-card');
        if (firstHabitCard) {
            firstHabitCard.style.animation = 'pulse 1s ease-in-out 3';
            firstHabitCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    // Show success message
    showSuccessMessage(actionType) {
        const messages = {
            easy_start: 'Great! Let\'s start with small steps. 🌟',
            tribe_check: 'Welcome back to your tribe! 🎯',
            mission_join: 'Ready for a new challenge! 💪',
            share_reflection: 'Time to inspire others with your journey! ✨',
            habit_review: 'Smart move! Reviewing habits leads to better results. 📊',
            habit_adjustment: 'Adapting is key to success! 🔄',
            find_accountability: 'Together we achieve more! 🤝'
        };
        
        const message = messages[actionType] || 'Action completed! 🎉';
        this.showToast(message, 'success');
    }

    // Show toast message
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `engagement-toast ${type}`;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#3b82f6'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 1001;
            animation: slideInUp 0.3s ease-out;
        `;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOutDown 0.3s ease-in';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // Update engagement status display
    updateEngagementStatus(statusData) {
        const statusElements = document.querySelectorAll('.engagement-status');
        
        statusElements.forEach(element => {
            element.className = `engagement-status ${statusData.status}`;
            element.innerHTML = `
                <span class="status-icon"></span>
                ${statusData.status.toUpperCase()}
            `;
            
            // Add animation for status change
            element.classList.add('engagement-status-change');
            setTimeout(() => {
                element.classList.remove('engagement-status-change');
            }, 500);
        });
    }

    // Create engagement status indicator
    createEngagementStatus(container) {
        if (!window.engagementMonitor) return;

        const summary = window.engagementMonitor.getEngagementSummary();
        if (!summary) return;

        const statusElement = document.createElement('div');
        statusElement.className = `engagement-status ${summary.isActive ? 'active' : 'inactive'}`;
        statusElement.innerHTML = `
            <span class="status-icon"></span>
            ${summary.isActive ? 'ACTIVE' : 'INACTIVE'}
        `;
        
        container.appendChild(statusElement);
        return statusElement;
    }

    // Create engagement chart
    createEngagementChart(container) {
        if (!window.engagementMonitor) return;

        const stats = window.engagementMonitor.getUserEngagementStats();
        if (!stats) return;

        const chartElement = document.createElement('div');
        chartElement.className = 'engagement-chart';
        
        const recentActivity = stats.recentActivity || [];
        const maxActivity = Math.max(...recentActivity, 1);
        
        chartElement.innerHTML = `
            <div class="chart-header">
                <h3 class="chart-title">7-Day Activity</h3>
                <span class="chart-period">Last 7 days</span>
            </div>
            <div class="chart-container">
                ${recentActivity.map((activity, index) => {
                    const height = (activity / maxActivity) * 100;
                    const level = activity === 0 ? 'low' : activity < maxActivity * 0.3 ? 'low' : 
                                 activity < maxActivity * 0.7 ? 'medium' : 'high';
                    const date = new Date();
                    date.setDate(date.getDate() - (recentActivity.length - 1 - index));
                    
                    return `
                        <div class="chart-bar ${level}" 
                             style="height: ${Math.max(height, 4)}%"
                             data-value="${activity} activities on ${date.toLocaleDateString()}">
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        
        container.appendChild(chartElement);
        return chartElement;
    }

    // Create engagement summary card
    createEngagementSummary(container) {
        if (!window.engagementMonitor) return;

        const summary = window.engagementMonitor.getEngagementSummary();
        if (!summary) return;

        const summaryElement = document.createElement('div');
        summaryElement.className = 'engagement-summary';
        
        summaryElement.innerHTML = `
            <div class="summary-header">
                <h3 class="summary-title">Engagement Overview</h3>
                <div class="engagement-status ${summary.isActive ? 'active' : 'inactive'}">
                    <span class="status-icon"></span>
                    ${summary.isActive ? 'ACTIVE' : 'INACTIVE'}
                </div>
            </div>
            <div class="summary-stats">
                <div class="stat-item">
                    <span class="stat-value">${summary.recentActivity}</span>
                    <span class="stat-label">Recent Activity</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${summary.trend}</span>
                    <span class="stat-label">Trend</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${summary.pendingNotifications}</span>
                    <span class="stat-label">Notifications</span>
                </div>
            </div>
        `;
        
        container.appendChild(summaryElement);
        return summaryElement;
    }

    // Check for new notifications
    checkForNewNotifications() {
        if (!window.engagementMonitor) return;

        const notifications = window.engagementMonitor.getStoredNotifications();
        const now = new Date();
        
        notifications.forEach(notification => {
            if (new Date(notification.expiresAt) > now && 
                !this.activeNotifications.has(notification.id)) {
                this.showReengagementNotification(notification);
            }
        });
    }

    // Get engagement action history
    getActionHistory() {
        try {
            const actions = localStorage.getItem('neurohabit_engagement_actions');
            return actions ? JSON.parse(actions) : [];
        } catch (error) {
            console.error('Error getting action history:', error);
            return [];
        }
    }

    // Clear all notifications
    clearAllNotifications() {
        this.activeNotifications.forEach((element, id) => {
            this.hideNotification(id);
        });
    }

    // Show engagement dashboard (for admin/debugging)
    showEngagementDashboard() {
        if (!window.engagementMonitor) return;

        const dashboard = document.createElement('div');
        dashboard.id = 'engagement-dashboard';
        dashboard.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 600px;
            max-height: 80vh;
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            z-index: 1002;
            overflow-y: auto;
            padding: 20px;
        `;

        const stats = window.engagementMonitor.getUserEngagementStats();
        const inactiveUsers = window.engagementMonitor.getInactiveUsers();
        const actionHistory = this.getActionHistory();

        dashboard.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0;">Engagement Dashboard</h2>
                <button onclick="document.body.removeChild(document.getElementById('engagement-dashboard'))" 
                        style="background: none; border: none; font-size: 1.5rem; cursor: pointer;">&times;</button>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h3>Current User Stats</h3>
                <pre style="background: #f8f9fa; padding: 10px; border-radius: 6px; overflow-x: auto;">
${JSON.stringify(stats, null, 2)}
                </pre>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h3>Inactive Users (${inactiveUsers.length})</h3>
                <div style="background: #f8f9fa; padding: 10px; border-radius: 6px;">
                    ${inactiveUsers.length > 0 ? inactiveUsers.join(', ') : 'No inactive users'}
                </div>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h3>Recent Actions (${actionHistory.length})</h3>
                <div style="max-height: 200px; overflow-y: auto; background: #f8f9fa; padding: 10px; border-radius: 6px;">
                    ${actionHistory.slice(-10).map(action => `
                        <div style="margin-bottom: 8px; padding: 8px; background: white; border-radius: 4px;">
                            <strong>${action.actionType}</strong> - ${new Date(action.timestamp).toLocaleString()}
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div style="display: flex; gap: 10px;">
                <button onclick="window.engagementMonitor.forceCheckUser(window.engagementMonitor.getCurrentUserId())"
                        style="padding: 8px 16px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer;">
                    Force Check Current User
                </button>
                <button onclick="window.engagementMonitor.clearEngagementData()"
                        style="padding: 8px 16px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer;">
                    Clear All Data
                </button>
            </div>
        `;

        document.body.appendChild(dashboard);
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            transform: translateY(100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutDown {
        from {
            transform: translateY(0);
            opacity: 1;
        }
        to {
            transform: translateY(100%);
            opacity: 0;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Create global instance
window.engagementUI = new EngagementUI();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EngagementUI;
}
// js/suggestions-ui.js - Proactive Suggestions UI Components

class SuggestionsUI {
    constructor() {
        this.activeSuggestions = new Map();
        this.suggestionContainer = null;
        
        this.init();
    }

    init() {
        this.createSuggestionContainer();
        this.setupEventListeners();
        this.loadPendingSuggestions();
        
        console.log('Suggestions UI initialized');
    }

    // Create suggestion container
    createSuggestionContainer() {
        this.suggestionContainer = document.createElement('div');
        this.suggestionContainer.id = 'proactive-suggestions';
        this.suggestionContainer.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 999;
            pointer-events: none;
        `;
        document.body.appendChild(this.suggestionContainer);
    }

    // Setup event listeners
    setupEventListeners() {
        // Listen for proactive suggestions
        document.addEventListener('proactiveSuggestion', (event) => {
            this.showProactiveSuggestion(event.detail);
        });
    }

    // Load and display pending suggestions
    loadPendingSuggestions() {
        if (!window.proactiveSuggestions) return;

        const suggestions = window.proactiveSuggestions.getStoredSuggestions();
        const now = new Date();
        const userId = window.proactiveSuggestions.getCurrentUserId();
        
        suggestions.forEach(suggestion => {
            if (suggestion.userId === userId && 
                new Date(suggestion.expiresAt) > now && 
                !this.activeSuggestions.has(suggestion.id)) {
                this.showProactiveSuggestion(suggestion);
            }
        });
    }

    // Show proactive suggestion
    showProactiveSuggestion(suggestion) {
        if (this.activeSuggestions.has(suggestion.id)) {
            return; // Already showing
        }

        const suggestionElement = this.createSuggestionElement(suggestion);
        this.suggestionContainer.appendChild(suggestionElement);
        this.activeSuggestions.set(suggestion.id, suggestionElement);

        // Auto-hide after 45 seconds if not interacted with
        setTimeout(() => {
            if (this.activeSuggestions.has(suggestion.id)) {
                this.hideSuggestion(suggestion.id);
            }
        }, 45000);
    }

    // Create suggestion element
    createSuggestionElement(suggestion) {
        const element = document.createElement('div');
        element.className = `proactive-suggestion ${suggestion.type} ${suggestion.urgency || 'medium'}`;
        element.style.cssText = `
            max-width: 420px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            animation: slideInRight 0.5s ease-out;
            border: 1px solid rgba(255, 255, 255, 0.1);
            pointer-events: auto;
            backdrop-filter: blur(10px);
        `;

        // Apply type-specific styling
        this.applySuggestionStyling(element, suggestion);
        
        element.innerHTML = this.generateSuggestionHTML(suggestion);
        
        return element;
    }

    // Apply suggestion-specific styling
    applySuggestionStyling(element, suggestion) {
        const styles = {
            mission_boost: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
            mission_challenge: 'linear-gradient(135deg, #5f27cd 0%, #341f97 100%)',
            mission_regular: 'linear-gradient(135deg, #00d2d3 0%, #54a0ff 100%)',
            mission_seasonal: 'linear-gradient(135deg, #ff9ff3 0%, #f368e0 100%)',
            tribe_switch: 'linear-gradient(135deg, #3742fa 0%, #2f3542 100%)',
            tribe_reactivation: 'linear-gradient(135deg, #2ed573 0%, #1e90ff 100%)'
        };
        
        const style = styles[suggestion.type];
        if (style) {
            element.style.background = style;
        }
    }

    // Generate suggestion HTML
    generateSuggestionHTML(suggestion) {
        const baseHTML = `
            <div class="suggestion-header">
                <h3 class="suggestion-title">${suggestion.title}</h3>
                <button class="close-btn" onclick="window.suggestionsUI.hideSuggestion('${suggestion.id}')">&times;</button>
            </div>
            <div class="suggestion-message">${suggestion.message}</div>
        `;

        let actionsHTML = '';
        
        switch (suggestion.type) {
            case 'mission_boost':
            case 'mission_challenge':
            case 'mission_regular':
            case 'mission_seasonal':
                actionsHTML = this.generateMissionSuggestionActions(suggestion);
                break;
            case 'tribe_switch':
                actionsHTML = this.generateTribeSwitchActions(suggestion);
                break;
            case 'tribe_reactivation':
                actionsHTML = this.generateReactivationActions(suggestion);
                break;
        }

        return baseHTML + actionsHTML;
    }

    // Generate mission suggestion actions
    generateMissionSuggestionActions(suggestion) {
        const mission = suggestion.mission;
        if (!mission) return '';

        return `
            <div class="suggestion-actions">
                <div class="mission-preview">
                    <div class="mission-info">
                        <div class="mission-duration">${mission.duration.totalDays} days</div>
                        <div class="mission-reward">+${mission.rewards.xpReward} XP</div>
                    </div>
                    <div class="mission-description">${mission.description}</div>
                </div>
                <div class="action-buttons">
                    <button class="action-btn primary" onclick="window.suggestionsUI.handleMissionAction('${suggestion.id}', 'create')">
                        Create Mission
                    </button>
                    <button class="action-btn secondary" onclick="window.suggestionsUI.handleMissionAction('${suggestion.id}', 'view')">
                        View Details
                    </button>
                </div>
            </div>
        `;
    }

    // Generate tribe switch actions
    generateTribeSwitchActions(suggestion) {
        const recommended = suggestion.recommendedTribe;
        const current = suggestion.currentTribe;
        
        if (!recommended || !current) return '';

        return `
            <div class="suggestion-actions">
                <div class="tribe-comparison">
                    <div class="tribe-info current">
                        <div class="tribe-name">Current: ${current.name}</div>
                    </div>
                    <div class="switch-arrow">→</div>
                    <div class="tribe-info recommended">
                        <div class="tribe-name">Suggested: ${recommended.name}</div>
                        <div class="match-score">Match: ${Math.round(recommended.score * 10)}%</div>
                    </div>
                </div>
                <div class="switch-reasons">
                    ${suggestion.reasons.slice(0, 2).map(reason => `
                        <div class="reason-item">• ${reason}</div>
                    `).join('')}
                </div>
                <div class="action-buttons">
                    <button class="action-btn primary" onclick="window.suggestionsUI.handleTribeSwitchAction('${suggestion.id}', 'switch')">
                        Switch Tribe
                    </button>
                    <button class="action-btn secondary" onclick="window.suggestionsUI.handleTribeSwitchAction('${suggestion.id}', 'learn_more')">
                        Learn More
                    </button>
                </div>
            </div>
        `;
    }

    // Generate reactivation actions
    generateReactivationActions(suggestion) {
        const strategies = suggestion.strategies || [];
        
        return `
            <div class="suggestion-actions">
                <div class="reactivation-strategies">
                    ${strategies.slice(0, 3).map(strategy => `
                        <div class="strategy-item" onclick="window.suggestionsUI.handleReactivationAction('${suggestion.id}', '${strategy.action}')">
                            <div class="strategy-title">${strategy.title}</div>
                            <div class="strategy-description">${strategy.description}</div>
                            <div class="strategy-reward">+${strategy.xpReward} XP</div>
                        </div>
                    `).join('')}
                </div>
                <div class="action-buttons">
                    <button class="action-btn secondary" onclick="window.suggestionsUI.hideSuggestion('${suggestion.id}')">
                        Maybe Later
                    </button>
                </div>
            </div>
        `;
    }

    // Handle mission actions
    handleMissionAction(suggestionId, action) {
        const suggestion = this.getSuggestionById(suggestionId);
        if (!suggestion) return;

        switch (action) {
            case 'create':
                this.createMissionFromSuggestion(suggestion);
                break;
            case 'view':
                this.showMissionDetails(suggestion.mission);
                break;
        }

        this.recordSuggestionAction(suggestionId, action);
        this.hideSuggestion(suggestionId);
        this.showSuccessMessage('Mission suggestion accepted! 🎯');
    }

    // Handle tribe switch actions
    handleTribeSwitchAction(suggestionId, action) {
        const suggestion = this.getSuggestionById(suggestionId);
        if (!suggestion) return;

        switch (action) {
            case 'switch':
                this.switchToRecommendedTribe(suggestion);
                break;
            case 'learn_more':
                this.showTribeDetails(suggestion.recommendedTribe);
                break;
        }

        this.recordSuggestionAction(suggestionId, action);
        this.hideSuggestion(suggestionId);
        
        if (action === 'switch') {
            this.showSuccessMessage('Welcome to your new tribe! 🎉');
        }
    }

    // Handle reactivation actions
    handleReactivationAction(suggestionId, action) {
        const suggestion = this.getSuggestionById(suggestionId);
        if (!suggestion) return;

        switch (action) {
            case 'create_sprint_mission':
                this.createSprintMission();
                break;
            case 'share_reflection':
                this.openReflectionComposer();
                break;
            case 'encourage_members':
                this.navigateToTribeFeed();
                break;
            case 'host_focus_session':
                this.hostFocusSession();
                break;
            case 'accountability_checkin':
                this.startAccountabilityCheckin();
                break;
            case 'gratitude_circle':
                this.startGratitudeCircle();
                break;
        }

        this.recordSuggestionAction(suggestionId, action);
        this.hideSuggestion(suggestionId);
        this.showSuccessMessage('Great initiative! Your tribe will appreciate this. 🌟');
    }

    // Create mission from suggestion
    createMissionFromSuggestion(suggestion) {
        if (!window.neuroTribeStorageManager || !suggestion.mission) return;

        try {
            const missions = window.neuroTribeStorageManager.loadMissions();
            const newMission = new CollaborativeMission(suggestion.mission);
            newMission.status = 'active'; // Make it active instead of suggested
            
            missions.push(newMission);
            window.neuroTribeStorageManager.saveMissions(missions);
            
            // Trigger mission created event
            document.dispatchEvent(new CustomEvent('missionCreated', {
                detail: newMission
            }));
            
            console.log('Mission created from suggestion:', newMission.title);
        } catch (error) {
            console.error('Error creating mission from suggestion:', error);
        }
    }

    // Switch to recommended tribe
    switchToRecommendedTribe(suggestion) {
        if (!window.tribeManager || !suggestion.recommendedTribe) return;

        try {
            window.tribeManager.switchTribe(suggestion.recommendedTribe.id);
            console.log('Switched to tribe:', suggestion.recommendedTribe.name);
        } catch (error) {
            console.error('Error switching tribe:', error);
            this.showErrorMessage('Unable to switch tribes at this time.');
        }
    }

    // Action implementations
    createSprintMission() {
        // Navigate to mission creation or auto-create a simple sprint
        window.location.href = 'neurotribe.html#create-mission';
    }

    openReflectionComposer() {
        window.location.href = 'neurotribe.html#compose';
    }

    navigateToTribeFeed() {
        window.location.href = 'neurotribe.html#feed';
    }

    hostFocusSession() {
        // This would integrate with a focus session feature
        this.showInfoMessage('Focus session feature coming soon! 🎯');
    }

    startAccountabilityCheckin() {
        // This would create an accountability post
        this.showInfoMessage('Accountability check-in started! 📊');
    }

    startGratitudeCircle() {
        // This would create a gratitude sharing thread
        this.showInfoMessage('Gratitude circle initiated! 🙏');
    }

    // Show mission details modal
    showMissionDetails(mission) {
        const modal = document.createElement('div');
        modal.className = 'mission-details-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1003;
        `;

        modal.innerHTML = `
            <div class="modal-content" style="
                background: white;
                border-radius: 12px;
                padding: 24px;
                max-width: 500px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
            ">
                <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <h2 style="margin: 0;">${mission.title}</h2>
                    <button onclick="document.body.removeChild(this.closest('.mission-details-modal'))" 
                            style="background: none; border: none; font-size: 1.5rem; cursor: pointer;">&times;</button>
                </div>
                <div class="modal-body">
                    <p><strong>Description:</strong> ${mission.description}</p>
                    <p><strong>Duration:</strong> ${mission.duration.totalDays} days</p>
                    <p><strong>Type:</strong> ${mission.type}</p>
                    <p><strong>XP Reward:</strong> ${mission.rewards.xpReward}</p>
                    <p><strong>Minimum Participants:</strong> ${mission.requirements.minimumParticipants}</p>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    // Show tribe details
    showTribeDetails(tribe) {
        // Navigate to tribe information page or show modal
        window.location.href = `neurotribe.html#tribe-${tribe.id}`;
    }

    // Hide suggestion
    hideSuggestion(suggestionId) {
        const element = this.activeSuggestions.get(suggestionId);
        if (element) {
            element.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (element.parentNode) {
                    element.parentNode.removeChild(element);
                }
                this.activeSuggestions.delete(suggestionId);
            }, 300);
        }
    }

    // Get suggestion by ID
    getSuggestionById(suggestionId) {
        if (!window.proactiveSuggestions) return null;
        
        const suggestions = window.proactiveSuggestions.getStoredSuggestions();
        return suggestions.find(s => s.id === suggestionId);
    }

    // Record suggestion action
    recordSuggestionAction(suggestionId, action) {
        try {
            const actionData = {
                suggestionId,
                action,
                timestamp: new Date().toISOString(),
                userId: window.proactiveSuggestions?.getCurrentUserId()
            };
            
            const actions = JSON.parse(localStorage.getItem('neurohabit_suggestion_actions') || '[]');
            actions.push(actionData);
            
            // Keep only last 100 actions
            if (actions.length > 100) {
                actions.splice(0, actions.length - 100);
            }
            
            localStorage.setItem('neurohabit_suggestion_actions', JSON.stringify(actions));
        } catch (error) {
            console.error('Error recording suggestion action:', error);
        }
    }

    // Show success message
    showSuccessMessage(message) {
        this.showToast(message, 'success');
    }

    // Show error message
    showErrorMessage(message) {
        this.showToast(message, 'error');
    }

    // Show info message
    showInfoMessage(message) {
        this.showToast(message, 'info');
    }

    // Show toast message
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `suggestion-toast ${type}`;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 1004;
            animation: slideInUp 0.3s ease-out;
            max-width: 400px;
            text-align: center;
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
        }, 4000);
    }

    // Clear all suggestions
    clearAllSuggestions() {
        this.activeSuggestions.forEach((element, id) => {
            this.hideSuggestion(id);
        });
    }

    // Get suggestion action history
    getSuggestionActionHistory() {
        try {
            const actions = localStorage.getItem('neurohabit_suggestion_actions');
            return actions ? JSON.parse(actions) : [];
        } catch (error) {
            console.error('Error getting suggestion action history:', error);
            return [];
        }
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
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
    
    .proactive-suggestion .close-btn {
        background: none;
        border: none;
        color: inherit;
        font-size: 1.2rem;
        cursor: pointer;
        opacity: 0.7;
        transition: opacity 0.2s ease;
        padding: 4px;
        border-radius: 4px;
    }
    
    .proactive-suggestion .close-btn:hover {
        opacity: 1;
        background: rgba(255, 255, 255, 0.1);
    }
    
    .proactive-suggestion .suggestion-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }
    
    .proactive-suggestion .suggestion-title {
        font-size: 1.1rem;
        font-weight: 600;
        margin: 0;
    }
    
    .proactive-suggestion .suggestion-message {
        margin-bottom: 16px;
        line-height: 1.5;
        font-size: 0.95rem;
    }
    
    .proactive-suggestion .action-buttons {
        display: flex;
        gap: 8px;
        margin-top: 12px;
    }
    
    .proactive-suggestion .action-btn {
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s ease;
        flex: 1;
    }
    
    .proactive-suggestion .action-btn.primary {
        background: rgba(255, 255, 255, 0.9);
        color: #333;
    }
    
    .proactive-suggestion .action-btn.secondary {
        background: rgba(255, 255, 255, 0.2);
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.3);
    }
    
    .proactive-suggestion .action-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    }
    
    .proactive-suggestion .mission-preview {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 12px;
    }
    
    .proactive-suggestion .mission-info {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        font-size: 0.85rem;
        font-weight: 600;
    }
    
    .proactive-suggestion .tribe-comparison {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
        font-size: 0.9rem;
    }
    
    .proactive-suggestion .switch-arrow {
        font-size: 1.2rem;
        font-weight: bold;
    }
    
    .proactive-suggestion .strategy-item {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 8px;
        cursor: pointer;
        transition: background 0.2s ease;
    }
    
    .proactive-suggestion .strategy-item:hover {
        background: rgba(255, 255, 255, 0.2);
    }
    
    .proactive-suggestion .strategy-title {
        font-weight: 600;
        margin-bottom: 4px;
    }
    
    .proactive-suggestion .strategy-description {
        font-size: 0.85rem;
        opacity: 0.9;
        margin-bottom: 4px;
    }
    
    .proactive-suggestion .strategy-reward {
        font-size: 0.8rem;
        font-weight: 600;
        color: #fbbf24;
    }
`;
document.head.appendChild(style);

// Create global instance
window.suggestionsUI = new SuggestionsUI();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SuggestionsUI;
}
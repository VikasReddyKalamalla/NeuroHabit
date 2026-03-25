// js/quest-cards.js - Interactive Quest Card Component System

class QuestCard {
    constructor(quest, container) {
        this.quest = quest;
        this.container = container;
        this.element = null;
        this.progressBar = null;
        this.isAnimating = false;
        
        this.init();
    }

    init() {
        this.createElement();
        this.attachEventListeners();
        this.updateProgress();
    }

    createElement() {
        this.element = document.createElement('div');
        this.element.className = `quest-card quest-card--${this.getCategoryClass()}`;
        this.element.setAttribute('data-quest-id', this.quest.id);
        this.element.setAttribute('data-difficulty', this.quest.difficulty);
        
        this.element.innerHTML = this.generateCardHTML();
        
        if (this.container) {
            this.container.appendChild(this.element);
        }
        
        // Initialize progress bar reference
        this.progressBar = this.element.querySelector('.quest-card__progress-fill');
    }

    generateCardHTML() {
        const progressPercentage = this.calculateProgressPercentage();
        const difficultyIcon = this.getDifficultyIcon();
        const zoneIcon = this.getZoneIcon();
        
        return `
            <div class="quest-card__header">
                <div class="quest-card__zone-badge">
                    <span class="quest-card__zone-icon">${zoneIcon}</span>
                    <span class="quest-card__zone-name">${this.quest.zone}</span>
                </div>
                <div class="quest-card__difficulty">
                    <span class="quest-card__difficulty-icon">${difficultyIcon}</span>
                    <span class="quest-card__difficulty-text">${this.quest.difficulty}</span>
                </div>
            </div>
            
            <div class="quest-card__content">
                <h3 class="quest-card__title">${this.quest.title}</h3>
                <p class="quest-card__storyline">${this.quest.storyline}</p>
                
                <div class="quest-card__objective">
                    <div class="quest-card__objective-text">
                        ${this.formatObjective()}
                    </div>
                    <div class="quest-card__progress-container">
                        <div class="quest-card__progress-bar">
                            <div class="quest-card__progress-fill" style="width: ${progressPercentage}%"></div>
                            <div class="quest-card__progress-particles"></div>
                        </div>
                        <div class="quest-card__progress-text">
                            ${this.quest.objective.current}/${this.quest.objective.target}
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="quest-card__footer">
                <div class="quest-card__rewards">
                    <div class="quest-card__reward">
                        <span class="quest-card__reward-icon">⭐</span>
                        <span class="quest-card__reward-value">${this.quest.rewards.xp} XP</span>
                    </div>
                    ${this.quest.rewards.coins ? `
                        <div class="quest-card__reward">
                            <span class="quest-card__reward-icon">🪙</span>
                            <span class="quest-card__reward-value">${this.quest.rewards.coins}</span>
                        </div>
                    ` : ''}
                </div>
                
                <div class="quest-card__actions">
                    <button class="quest-card__action-btn quest-card__action-btn--primary" 
                            data-action="view-details">
                        View Quest
                    </button>
                    ${this.quest.status === 'active' ? `
                        <button class="quest-card__action-btn quest-card__action-btn--secondary" 
                                data-action="mark-progress">
                            Update Progress
                        </button>
                    ` : ''}
                </div>
            </div>
            
            <div class="quest-card__glow quest-card__glow--${this.getCategoryClass()}"></div>
        `;
    }

    getCategoryClass() {
        const categoryMapping = {
            'learning': 'focus',
            'productivity': 'focus',
            'health': 'discipline',
            'fitness': 'discipline',
            'mindfulness': 'mindset',
            'personal-growth': 'mindset',
            'social': 'wellbeing',
            'self-care': 'wellbeing',
            'creativity': 'mindset'
        };
        
        return categoryMapping[this.quest.category] || 'focus';
    }

    getDifficultyIcon() {
        const icons = {
            'easy': '🌟',
            'normal': '⚔️',
            'hard': '🔥',
            'boss': '👑'
        };
        
        return icons[this.quest.difficulty] || '⚔️';
    }

    getZoneIcon() {
        const zoneIcons = {
            'Focus Valley': '🏔️',
            'Discipline Realm': '🛡️',
            'Mindset Gardens': '🌸',
            'Wellbeing Sanctuary': '💜'
        };
        
        return zoneIcons[this.quest.zone] || '🌟';
    }

    formatObjective() {
        const { type, target, timeframe } = this.quest.objective;
        
        if (type === 'completion') {
            return `Complete ${target} time${target > 1 ? 's' : ''} this ${timeframe}`;
        } else if (type === 'frequency') {
            return `Maintain ${target} ${timeframe} completions`;
        } else if (type === 'streak') {
            return `Build a ${target}-day streak`;
        }
        
        return `Complete ${target} times`;
    }

    calculateProgressPercentage() {
        if (this.quest.objective.target === 0) return 0;
        return Math.min((this.quest.objective.current / this.quest.objective.target) * 100, 100);
    }

    attachEventListeners() {
        // Hover effects
        this.element.addEventListener('mouseenter', () => this.onHover());
        this.element.addEventListener('mouseleave', () => this.onHoverEnd());
        
        // Click handlers for action buttons
        this.element.addEventListener('click', (e) => {
            const action = e.target.getAttribute('data-action');
            if (action) {
                e.preventDefault();
                e.stopPropagation();
                this.handleAction(action);
            }
        });
        
        // Card click for details
        this.element.addEventListener('click', (e) => {
            if (!e.target.closest('.quest-card__actions')) {
                this.showQuestDetails();
            }
        });
    }

    onHover() {
        if (this.isAnimating) return;
        
        this.element.classList.add('quest-card--hovered');
        
        // Add subtle glow animation
        const glow = this.element.querySelector('.quest-card__glow');
        if (glow) {
            glow.style.opacity = '0.15';
        }
        
        // Animate progress particles if quest is active
        if (this.quest.status === 'active') {
            this.animateProgressParticles();
        }
    }

    onHoverEnd() {
        this.element.classList.remove('quest-card--hovered');
        
        const glow = this.element.querySelector('.quest-card__glow');
        if (glow) {
            glow.style.opacity = '0';
        }
    }

    animateProgressParticles() {
        const particles = this.element.querySelector('.quest-card__progress-particles');
        if (!particles) return;
        
        particles.innerHTML = '';
        
        // Create floating particles
        for (let i = 0; i < 3; i++) {
            const particle = document.createElement('div');
            particle.className = 'quest-card__particle';
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.animationDelay = `${i * 0.2}s`;
            particles.appendChild(particle);
        }
        
        // Remove particles after animation
        setTimeout(() => {
            particles.innerHTML = '';
        }, 2000);
    }

    handleAction(action) {
        switch (action) {
            case 'view-details':
                this.showQuestDetails();
                break;
            case 'mark-progress':
                this.showProgressUpdate();
                break;
            default:
                console.warn('Unknown quest card action:', action);
        }
    }

    showQuestDetails() {
        // Create and show quest detail modal
        const modal = new QuestDetailModal(this.quest);
        modal.show();
    }

    showProgressUpdate() {
        // Show progress update interface
        const progressModal = new QuestProgressModal(this.quest, (newProgress) => {
            this.updateQuestProgress(newProgress);
        });
        progressModal.show();
    }

    updateQuestProgress(newProgress) {
        if (!window.questEngine) {
            console.error('Quest engine not available');
            return;
        }
        
        try {
            const updatedQuest = window.questEngine.updateQuestProgress(this.quest.id, {
                current: newProgress
            });
            
            this.quest = updatedQuest;
            this.updateProgress();
            
            // Trigger completion animation if quest is completed
            if (updatedQuest.isCompleted()) {
                this.triggerCompletionAnimation();
            }
            
        } catch (error) {
            console.error('Error updating quest progress:', error);
        }
    }

    updateProgress() {
        const progressPercentage = this.calculateProgressPercentage();
        
        // Update progress bar
        if (this.progressBar) {
            this.progressBar.style.width = `${progressPercentage}%`;
        }
        
        // Update progress text
        const progressText = this.element.querySelector('.quest-card__progress-text');
        if (progressText) {
            progressText.textContent = `${this.quest.objective.current}/${this.quest.objective.target}`;
        }
        
        // Update card state if completed
        if (this.quest.status === 'completed') {
            this.element.classList.add('quest-card--completed');
        }
    }

    triggerCompletionAnimation() {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        this.element.classList.add('quest-card--completing');
        
        // Create completion particles
        this.createCompletionParticles();
        
        // Play completion sound if available
        this.playCompletionSound();
        
        // Reset animation state after completion
        setTimeout(() => {
            this.isAnimating = false;
            this.element.classList.remove('quest-card--completing');
            this.element.classList.add('quest-card--completed');
        }, 2000);
    }

    createCompletionParticles() {
        const particleContainer = document.createElement('div');
        particleContainer.className = 'quest-card__completion-particles';
        this.element.appendChild(particleContainer);
        
        // Create multiple particles with different animations
        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            particle.className = 'quest-card__completion-particle';
            particle.style.left = `${50 + (Math.random() - 0.5) * 100}%`;
            particle.style.top = `${50 + (Math.random() - 0.5) * 100}%`;
            particle.style.animationDelay = `${i * 0.1}s`;
            particleContainer.appendChild(particle);
        }
        
        // Remove particles after animation
        setTimeout(() => {
            particleContainer.remove();
        }, 3000);
    }

    playCompletionSound() {
        // Play a subtle completion sound if audio is enabled
        try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
            audio.volume = 0.3;
            audio.play().catch(() => {
                // Ignore audio play errors (user interaction required)
            });
        } catch (error) {
            // Ignore audio errors
        }
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
    }

    // Static method to create quest card from quest data
    static create(quest, container) {
        return new QuestCard(quest, container);
    }
}

// Quest Detail Modal Component
class QuestDetailModal {
    constructor(quest) {
        this.quest = quest;
        this.modal = null;
    }

    show() {
        this.createModal();
        document.body.appendChild(this.modal);
        
        // Trigger show animation
        requestAnimationFrame(() => {
            this.modal.classList.add('quest-modal--visible');
        });
        
        this.attachEventListeners();
    }

    createModal() {
        this.modal = document.createElement('div');
        this.modal.className = 'quest-modal';
        
        this.modal.innerHTML = `
            <div class="quest-modal__backdrop"></div>
            <div class="quest-modal__content">
                <div class="quest-modal__header">
                    <h2 class="quest-modal__title">${this.quest.title}</h2>
                    <button class="quest-modal__close" data-action="close">×</button>
                </div>
                
                <div class="quest-modal__body">
                    <div class="quest-modal__zone">
                        <span class="quest-modal__zone-icon">${this.getZoneIcon()}</span>
                        <span class="quest-modal__zone-name">${this.quest.zone}</span>
                        <span class="quest-modal__difficulty quest-modal__difficulty--${this.quest.difficulty}">
                            ${this.quest.difficulty.toUpperCase()}
                        </span>
                    </div>
                    
                    <div class="quest-modal__storyline">
                        <h3>Quest Storyline</h3>
                        <p>${this.quest.storyline}</p>
                    </div>
                    
                    <div class="quest-modal__objective">
                        <h3>Objective</h3>
                        <p>${this.formatObjective()}</p>
                        <div class="quest-modal__progress">
                            <div class="quest-modal__progress-bar">
                                <div class="quest-modal__progress-fill" 
                                     style="width: ${this.calculateProgressPercentage()}%"></div>
                            </div>
                            <span class="quest-modal__progress-text">
                                ${this.quest.objective.current}/${this.quest.objective.target} completed
                            </span>
                        </div>
                    </div>
                    
                    <div class="quest-modal__rewards">
                        <h3>Rewards</h3>
                        <div class="quest-modal__reward-list">
                            <div class="quest-modal__reward">
                                <span class="quest-modal__reward-icon">⭐</span>
                                <span class="quest-modal__reward-text">${this.quest.rewards.xp} Experience Points</span>
                            </div>
                            ${this.quest.rewards.coins ? `
                                <div class="quest-modal__reward">
                                    <span class="quest-modal__reward-icon">🪙</span>
                                    <span class="quest-modal__reward-text">${this.quest.rewards.coins} Coins</span>
                                </div>
                            ` : ''}
                            ${this.quest.rewards.badges && this.quest.rewards.badges.length > 0 ? 
                                this.quest.rewards.badges.map(badge => `
                                    <div class="quest-modal__reward">
                                        <span class="quest-modal__reward-icon">🏆</span>
                                        <span class="quest-modal__reward-text">${badge}</span>
                                    </div>
                                `).join('') : ''
                            }
                        </div>
                    </div>
                </div>
                
                <div class="quest-modal__footer">
                    ${this.quest.status === 'active' ? `
                        <button class="quest-modal__action-btn quest-modal__action-btn--primary" 
                                data-action="update-progress">
                            Update Progress
                        </button>
                    ` : ''}
                    <button class="quest-modal__action-btn quest-modal__action-btn--secondary" 
                            data-action="close">
                        Close
                    </button>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        this.modal.addEventListener('click', (e) => {
            const action = e.target.getAttribute('data-action');
            
            if (action === 'close' || e.target.classList.contains('quest-modal__backdrop')) {
                this.hide();
            } else if (action === 'update-progress') {
                this.hide();
                // Show progress update modal
                const progressModal = new QuestProgressModal(this.quest);
                progressModal.show();
            }
        });
        
        // Close on escape key
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
    }

    handleKeyDown(e) {
        if (e.key === 'Escape') {
            this.hide();
        }
    }

    hide() {
        this.modal.classList.remove('quest-modal--visible');
        
        setTimeout(() => {
            if (this.modal && this.modal.parentNode) {
                this.modal.parentNode.removeChild(this.modal);
            }
            document.removeEventListener('keydown', this.handleKeyDown.bind(this));
        }, 300);
    }

    getZoneIcon() {
        const zoneIcons = {
            'Focus Valley': '🏔️',
            'Discipline Realm': '🛡️',
            'Mindset Gardens': '🌸',
            'Wellbeing Sanctuary': '💜'
        };
        
        return zoneIcons[this.quest.zone] || '🌟';
    }

    formatObjective() {
        const { type, target, timeframe } = this.quest.objective;
        
        if (type === 'completion') {
            return `Complete this quest ${target} time${target > 1 ? 's' : ''} this ${timeframe}`;
        } else if (type === 'frequency') {
            return `Maintain ${target} ${timeframe} completions`;
        } else if (type === 'streak') {
            return `Build a ${target}-day streak`;
        }
        
        return `Complete ${target} times`;
    }

    calculateProgressPercentage() {
        if (this.quest.objective.target === 0) return 0;
        return Math.min((this.quest.objective.current / this.quest.objective.target) * 100, 100);
    }
}

// Quest Progress Update Modal
class QuestProgressModal {
    constructor(quest, onUpdate) {
        this.quest = quest;
        this.onUpdate = onUpdate;
        this.modal = null;
    }

    show() {
        this.createModal();
        document.body.appendChild(this.modal);
        
        requestAnimationFrame(() => {
            this.modal.classList.add('quest-modal--visible');
        });
        
        this.attachEventListeners();
    }

    createModal() {
        this.modal = document.createElement('div');
        this.modal.className = 'quest-modal quest-modal--progress';
        
        this.modal.innerHTML = `
            <div class="quest-modal__backdrop"></div>
            <div class="quest-modal__content">
                <div class="quest-modal__header">
                    <h2 class="quest-modal__title">Update Quest Progress</h2>
                    <button class="quest-modal__close" data-action="close">×</button>
                </div>
                
                <div class="quest-modal__body">
                    <div class="quest-progress-form">
                        <h3>${this.quest.title}</h3>
                        <p class="quest-progress-form__objective">${this.formatObjective()}</p>
                        
                        <div class="quest-progress-form__current">
                            <label for="progress-input">Current Progress:</label>
                            <div class="quest-progress-form__input-group">
                                <input type="number" 
                                       id="progress-input" 
                                       min="0" 
                                       max="${this.quest.objective.target}"
                                       value="${this.quest.objective.current}"
                                       class="quest-progress-form__input">
                                <span class="quest-progress-form__max">/ ${this.quest.objective.target}</span>
                            </div>
                        </div>
                        
                        <div class="quest-progress-form__preview">
                            <div class="quest-progress-form__progress-bar">
                                <div class="quest-progress-form__progress-fill" 
                                     style="width: ${this.calculateProgressPercentage()}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="quest-modal__footer">
                    <button class="quest-modal__action-btn quest-modal__action-btn--primary" 
                            data-action="save">
                        Update Progress
                    </button>
                    <button class="quest-modal__action-btn quest-modal__action-btn--secondary" 
                            data-action="close">
                        Cancel
                    </button>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        const input = this.modal.querySelector('#progress-input');
        const progressFill = this.modal.querySelector('.quest-progress-form__progress-fill');
        
        // Update preview as user types
        input.addEventListener('input', () => {
            const value = parseInt(input.value) || 0;
            const percentage = Math.min((value / this.quest.objective.target) * 100, 100);
            progressFill.style.width = `${percentage}%`;
        });
        
        this.modal.addEventListener('click', (e) => {
            const action = e.target.getAttribute('data-action');
            
            if (action === 'close' || e.target.classList.contains('quest-modal__backdrop')) {
                this.hide();
            } else if (action === 'save') {
                this.saveProgress();
            }
        });
        
        // Close on escape key
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
    }

    saveProgress() {
        const input = this.modal.querySelector('#progress-input');
        const newProgress = parseInt(input.value) || 0;
        
        if (newProgress < 0 || newProgress > this.quest.objective.target) {
            alert(`Progress must be between 0 and ${this.quest.objective.target}`);
            return;
        }
        
        if (this.onUpdate) {
            this.onUpdate(newProgress);
        }
        
        this.hide();
    }

    handleKeyDown(e) {
        if (e.key === 'Escape') {
            this.hide();
        }
    }

    hide() {
        this.modal.classList.remove('quest-modal--visible');
        
        setTimeout(() => {
            if (this.modal && this.modal.parentNode) {
                this.modal.parentNode.removeChild(this.modal);
            }
            document.removeEventListener('keydown', this.handleKeyDown.bind(this));
        }, 300);
    }

    formatObjective() {
        const { type, target, timeframe } = this.quest.objective;
        
        if (type === 'completion') {
            return `Complete ${target} time${target > 1 ? 's' : ''} this ${timeframe}`;
        } else if (type === 'frequency') {
            return `Maintain ${target} ${timeframe} completions`;
        } else if (type === 'streak') {
            return `Build a ${target}-day streak`;
        }
        
        return `Complete ${target} times`;
    }

    calculateProgressPercentage() {
        if (this.quest.objective.target === 0) return 0;
        return Math.min((this.quest.objective.current / this.quest.objective.target) * 100, 100);
    }
}

// Quest Cards Manager - Manages multiple quest cards
class QuestCardsManager {
    constructor(container) {
        this.container = container;
        this.questCards = new Map();
        this.currentFilter = 'all';
        
        this.init();
    }

    init() {
        this.attachEventListeners();
        this.loadQuests();
    }

    attachEventListeners() {
        // Listen for quest engine ready event
        document.addEventListener('questEngineReady', () => {
            this.loadQuests();
        });
        
        // Listen for quest updates
        document.addEventListener('questUpdated', (e) => {
            this.updateQuestCard(e.detail.quest);
        });
        
        // Listen for quest completion
        document.addEventListener('questCompleted', (e) => {
            this.handleQuestCompletion(e.detail.quest);
        });
    }

    loadQuests() {
        if (!window.questEngine) {
            console.warn('Quest engine not available yet');
            return;
        }
        
        const quests = window.questEngine.getActiveQuests();
        this.renderQuests(quests);
    }

    renderQuests(quests) {
        // Clear existing cards
        this.clearCards();
        
        if (quests.length === 0) {
            this.showEmptyState();
            return;
        }
        
        this.hideEmptyState();
        
        // Create quest cards
        quests.forEach(quest => {
            const questCard = new QuestCard(quest, this.container);
            this.questCards.set(quest.id, questCard);
        });
    }

    updateQuestCard(quest) {
        const existingCard = this.questCards.get(quest.id);
        
        if (existingCard) {
            existingCard.quest = quest;
            existingCard.updateProgress();
        } else {
            // Create new card for new quest
            const questCard = new QuestCard(quest, this.container);
            this.questCards.set(quest.id, questCard);
        }
    }

    handleQuestCompletion(quest) {
        const questCard = this.questCards.get(quest.id);
        if (questCard) {
            questCard.triggerCompletionAnimation();
        }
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

    clearCards() {
        this.questCards.forEach(card => card.destroy());
        this.questCards.clear();
    }

    showEmptyState() {
        const emptyState = document.querySelector('.quest-empty-state');
        if (emptyState) {
            emptyState.style.display = 'block';
        }
    }

    hideEmptyState() {
        const emptyState = document.querySelector('.quest-empty-state');
        if (emptyState) {
            emptyState.style.display = 'none';
        }
        
        const questGrid = document.querySelector('.quest-cards-grid');
        if (questGrid) {
            questGrid.style.display = 'grid';
        }
    }

    // Public methods for external control
    refresh() {
        this.loadQuests();
    }

    getQuestCard(questId) {
        return this.questCards.get(questId);
    }

    getAllQuestCards() {
        return Array.from(this.questCards.values());
    }
}

// Initialize quest cards when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const questCardsContainer = document.querySelector('.quest-cards-grid');
    if (questCardsContainer) {
        window.questCardsManager = new QuestCardsManager(questCardsContainer);
    }
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { QuestCard, QuestDetailModal, QuestProgressModal, QuestCardsManager };
}

// Real-time Progress Visualization System
class QuestProgressSync {
    constructor() {
        this.questCardsManager = null;
        this.habitObserver = null;
        this.progressAnimations = new Map();
        
        this.init();
    }

    init() {
        // Wait for quest cards manager to be ready
        this.waitForQuestCardsManager();
        
        // Set up habit completion monitoring
        this.setupHabitObserver();
        
        // Set up periodic sync
        this.setupPeriodicSync();
        
        // Listen for habit completion events
        this.setupEventListeners();
    }

    waitForQuestCardsManager() {
        if (window.questCardsManager) {
            this.questCardsManager = window.questCardsManager;
            this.syncAllQuestProgress();
        } else {
            setTimeout(() => this.waitForQuestCardsManager(), 100);
        }
    }

    setupHabitObserver() {
        // Monitor localStorage changes for habit updates
        window.addEventListener('storage', (e) => {
            if (e.key === 'neurohabit_habits') {
                this.handleHabitDataChange();
            }
        });

        // Monitor user session changes if available
        if (window.userSession) {
            const originalSetUserData = window.userSession.setUserData;
            window.userSession.setUserData = (key, data) => {
                const result = originalSetUserData.call(window.userSession, key, data);
                if (key === 'neurohabit_habits') {
                    this.handleHabitDataChange();
                }
                return result;
            };
        }
    }

    setupPeriodicSync() {
        // Sync progress every 30 seconds
        setInterval(() => {
            this.syncAllQuestProgress();
        }, 30000);
    }

    setupEventListeners() {
        // Listen for custom habit completion events
        document.addEventListener('habitCompleted', (e) => {
            this.handleHabitCompletion(e.detail);
        });

        // Listen for quest engine updates
        document.addEventListener('questUpdated', (e) => {
            this.handleQuestUpdate(e.detail.quest);
        });

        // Listen for manual progress updates
        document.addEventListener('questProgressUpdated', (e) => {
            this.handleManualProgressUpdate(e.detail);
        });
    }

    handleHabitDataChange() {
        // Debounce rapid changes
        clearTimeout(this.syncTimeout);
        this.syncTimeout = setTimeout(() => {
            this.syncAllQuestProgress();
        }, 500);
    }

    handleHabitCompletion(habitData) {
        if (!this.questCardsManager || !window.questEngine) return;

        // Find quest associated with this habit
        const activeQuests = window.questEngine.getActiveQuests();
        const relatedQuest = activeQuests.find(quest => 
            quest.habitId === habitData.id || 
            quest.title.toLowerCase().includes(habitData.title.toLowerCase())
        );

        if (relatedQuest) {
            // Calculate new progress based on habit completion
            const newProgress = this.calculateQuestProgressFromHabit(habitData, relatedQuest);
            
            // Update quest progress with animation
            this.updateQuestProgressWithAnimation(relatedQuest.id, newProgress);
        }
    }

    calculateQuestProgressFromHabit(habit, quest) {
        if (!habit.completionHistory) return { current: 0 };

        const now = new Date();
        let current = 0;

        if (quest.objective.timeframe === 'daily') {
            // Check if completed today
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const completedToday = habit.completionHistory.some(completion => {
                const completionDate = new Date(completion);
                completionDate.setHours(0, 0, 0, 0);
                return completionDate.getTime() === today.getTime();
            });
            
            current = completedToday ? 1 : 0;
        } else if (quest.objective.timeframe === 'weekly') {
            // Count completions in current week
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay());
            weekStart.setHours(0, 0, 0, 0);
            
            current = habit.completionHistory.filter(completion => {
                return new Date(completion) >= weekStart;
            }).length;
        } else if (quest.objective.timeframe === 'monthly') {
            // Count completions in current month
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            
            current = habit.completionHistory.filter(completion => {
                return new Date(completion) >= monthStart;
            }).length;
        }

        return { current: Math.min(current, quest.objective.target) };
    }

    updateQuestProgressWithAnimation(questId, newProgress) {
        if (!window.questEngine) return;

        try {
            // Get current quest state
            const quest = window.questEngine.getQuestById(questId);
            if (!quest) return;

            const oldProgress = quest.objective.current;
            const progressDiff = newProgress.current - oldProgress;

            // Update quest progress in engine
            const updatedQuest = window.questEngine.updateQuestProgress(questId, newProgress);

            // Get quest card and animate progress change
            const questCard = this.questCardsManager.getQuestCard(questId);
            if (questCard && progressDiff > 0) {
                this.animateProgressIncrease(questCard, oldProgress, newProgress.current, updatedQuest.objective.target);
            }

            // Check for completion
            if (updatedQuest.isCompleted()) {
                this.triggerQuestCompletionEffects(questCard, updatedQuest);
            }

        } catch (error) {
            console.error('Error updating quest progress with animation:', error);
        }
    }

    animateProgressIncrease(questCard, oldProgress, newProgress, target) {
        if (!questCard || !questCard.element) return;

        const progressBar = questCard.element.querySelector('.quest-card__progress-fill');
        const progressText = questCard.element.querySelector('.quest-card__progress-text');
        
        if (!progressBar || !progressText) return;

        // Prevent multiple animations on same card
        if (this.progressAnimations.has(questCard.quest.id)) {
            clearTimeout(this.progressAnimations.get(questCard.quest.id));
        }

        // Calculate percentages
        const oldPercentage = (oldProgress / target) * 100;
        const newPercentage = (newProgress / target) * 100;

        // Add progress increase animation class
        questCard.element.classList.add('quest-card--progress-updating');

        // Animate progress bar fill
        progressBar.style.transition = 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
        progressBar.style.width = `${newPercentage}%`;

        // Animate progress text with counter
        this.animateProgressCounter(progressText, oldProgress, newProgress, target);

        // Add particle effects for significant progress
        if (newProgress - oldProgress >= 1) {
            this.createProgressParticles(questCard.element);
        }

        // Show progress notification
        this.showProgressNotification(questCard.quest, oldProgress, newProgress);

        // Clean up animation state
        const animationTimeout = setTimeout(() => {
            questCard.element.classList.remove('quest-card--progress-updating');
            this.progressAnimations.delete(questCard.quest.id);
        }, 1000);

        this.progressAnimations.set(questCard.quest.id, animationTimeout);
    }

    animateProgressCounter(textElement, oldValue, newValue, target) {
        const duration = 800;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);
            
            const currentValue = Math.round(oldValue + (newValue - oldValue) * easeOut);
            textElement.textContent = `${currentValue}/${target}`;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    createProgressParticles(cardElement) {
        const particleContainer = document.createElement('div');
        particleContainer.className = 'quest-card__progress-particles-burst';
        cardElement.appendChild(particleContainer);

        // Create multiple particles
        for (let i = 0; i < 6; i++) {
            const particle = document.createElement('div');
            particle.className = 'quest-card__progress-particle';
            particle.style.left = `${20 + Math.random() * 60}%`;
            particle.style.top = `${30 + Math.random() * 40}%`;
            particle.style.animationDelay = `${i * 0.1}s`;
            particleContainer.appendChild(particle);
        }

        // Remove particles after animation
        setTimeout(() => {
            particleContainer.remove();
        }, 2000);
    }

    showProgressNotification(quest, oldProgress, newProgress) {
        const notification = document.createElement('div');
        notification.className = 'quest-progress-notification';
        
        const progressDiff = newProgress - oldProgress;
        const isCompleted = newProgress >= quest.objective.target;
        
        notification.innerHTML = `
            <div class="quest-progress-notification__icon">
                ${isCompleted ? '🏆' : '⚡'}
            </div>
            <div class="quest-progress-notification__content">
                <div class="quest-progress-notification__title">
                    ${isCompleted ? 'Quest Completed!' : 'Progress Updated!'}
                </div>
                <div class="quest-progress-notification__quest">${quest.title}</div>
                <div class="quest-progress-notification__progress">
                    ${isCompleted ? 
                        `+${quest.rewards.xp} XP Earned!` : 
                        `+${progressDiff} progress (${newProgress}/${quest.objective.target})`
                    }
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        // Show notification
        requestAnimationFrame(() => {
            notification.classList.add('quest-progress-notification--visible');
        });

        // Hide and remove notification
        setTimeout(() => {
            notification.classList.remove('quest-progress-notification--visible');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    triggerQuestCompletionEffects(questCard, quest) {
        if (!questCard) return;

        // Trigger completion animation on card
        questCard.triggerCompletionAnimation();

        // Create screen-wide celebration effect
        this.createCompletionCelebration();

        // Update quest statistics
        this.updateQuestStatistics();

        // Dispatch completion event
        document.dispatchEvent(new CustomEvent('questCompleted', {
            detail: { quest: quest }
        }));
    }

    createCompletionCelebration() {
        const celebration = document.createElement('div');
        celebration.className = 'quest-completion-celebration';
        
        // Create confetti particles
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'quest-completion-confetti';
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.animationDelay = `${Math.random() * 2}s`;
            confetti.style.backgroundColor = this.getRandomColor();
            celebration.appendChild(confetti);
        }

        document.body.appendChild(celebration);

        // Remove celebration after animation
        setTimeout(() => {
            celebration.remove();
        }, 4000);
    }

    getRandomColor() {
        const colors = ['#FF6B6B', '#4FACFE', '#56AB2F', '#F093FB', '#FFE66D'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    syncAllQuestProgress() {
        if (!window.questEngine || !this.questCardsManager) return;

        try {
            // Get current habits data
            const habits = this.loadCurrentHabits();
            if (!habits || habits.length === 0) return;

            // Get active quests
            const activeQuests = window.questEngine.getActiveQuests();

            // Sync each quest with its corresponding habit
            activeQuests.forEach(quest => {
                const relatedHabit = this.findRelatedHabit(quest, habits);
                if (relatedHabit) {
                    const currentProgress = this.calculateQuestProgressFromHabit(relatedHabit, quest);
                    
                    // Only update if progress has changed
                    if (currentProgress.current !== quest.objective.current) {
                        window.questEngine.updateQuestProgress(quest.id, currentProgress);
                        
                        // Update quest card display
                        const questCard = this.questCardsManager.getQuestCard(quest.id);
                        if (questCard) {
                            questCard.quest = window.questEngine.getQuestById(quest.id);
                            questCard.updateProgress();
                        }
                    }
                }
            });

        } catch (error) {
            console.error('Error syncing quest progress:', error);
        }
    }

    loadCurrentHabits() {
        if (window.userSession) {
            return window.userSession.getUserData('neurohabit_habits') || [];
        }
        return JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
    }

    findRelatedHabit(quest, habits) {
        // First try to match by habit ID
        let habit = habits.find(h => h.id === quest.habitId);
        
        // If not found, try to match by title similarity
        if (!habit) {
            const questTitle = quest.title.toLowerCase();
            habit = habits.find(h => {
                const habitTitle = h.title.toLowerCase();
                return questTitle.includes(habitTitle) || habitTitle.includes(questTitle);
            });
        }

        return habit;
    }

    updateQuestStatistics() {
        if (!window.questEngine) return;

        const stats = window.questEngine.getQuestStatistics();
        
        // Update quest header stats
        const activeQuestsElement = document.querySelector('.quest-stat__value');
        if (activeQuestsElement) {
            activeQuestsElement.textContent = stats.activeQuestsCount || 0;
        }

        const completedQuestsElements = document.querySelectorAll('.quest-stat__value');
        if (completedQuestsElements[1]) {
            completedQuestsElements[1].textContent = stats.completedQuestsCount || 0;
        }

        // Update quest level if available
        const questProfile = window.questEngine.getQuestProfile();
        if (questProfile && completedQuestsElements[2]) {
            const level = this.calculateQuestLevel(questProfile.totalXP);
            completedQuestsElements[2].textContent = `Level ${level}`;
        }
    }

    calculateQuestLevel(xp) {
        if (xp < 100) return 1;
        if (xp < 250) return 2;
        if (xp < 500) return 3;
        if (xp < 1000) return 4;
        if (xp < 2000) return 5;
        return Math.floor(xp / 1000) + 3;
    }

    handleQuestUpdate(quest) {
        // Update quest card display when quest is updated externally
        if (this.questCardsManager) {
            const questCard = this.questCardsManager.getQuestCard(quest.id);
            if (questCard) {
                questCard.quest = quest;
                questCard.updateProgress();
            }
        }
    }

    handleManualProgressUpdate(data) {
        // Handle manual progress updates from quest cards
        const { questId, oldProgress, newProgress } = data;
        
        const questCard = this.questCardsManager.getQuestCard(questId);
        if (questCard && newProgress > oldProgress) {
            this.animateProgressIncrease(
                questCard, 
                oldProgress, 
                newProgress, 
                questCard.quest.objective.target
            );
        }
    }

    // Public methods for external integration
    forceSync() {
        this.syncAllQuestProgress();
    }

    getProgressStats() {
        if (!window.questEngine) return {};
        
        const activeQuests = window.questEngine.getActiveQuests();
        const totalProgress = activeQuests.reduce((sum, quest) => {
            return sum + (quest.objective.current / quest.objective.target);
        }, 0);
        
        return {
            totalQuests: activeQuests.length,
            averageProgress: activeQuests.length > 0 ? totalProgress / activeQuests.length : 0,
            completedToday: activeQuests.filter(q => q.objective.current >= q.objective.target).length
        };
    }
}

// Extend QuestCard class to support real-time updates
const originalUpdateQuestProgress = QuestCard.prototype.updateQuestProgress;
QuestCard.prototype.updateQuestProgress = function(newProgress) {
    const oldProgress = this.quest.objective.current;
    
    // Call original method
    originalUpdateQuestProgress.call(this, newProgress);
    
    // Dispatch manual progress update event
    document.dispatchEvent(new CustomEvent('questProgressUpdated', {
        detail: {
            questId: this.quest.id,
            oldProgress: oldProgress,
            newProgress: newProgress
        }
    }));
};

// Initialize progress sync system
document.addEventListener('DOMContentLoaded', () => {
    // Wait for quest cards manager to be ready
    const initProgressSync = () => {
        if (window.questCardsManager) {
            window.questProgressSync = new QuestProgressSync();
        } else {
            setTimeout(initProgressSync, 100);
        }
    };
    
    initProgressSync();
});

// Integrate with existing habit completion system
document.addEventListener('DOMContentLoaded', () => {
    // Override habit completion to trigger quest updates
    if (window.HabitList) {
        const originalCompleteHabit = HabitList.prototype.completeHabit;
        HabitList.prototype.completeHabit = function(habitId) {
            const habit = this.habits.find(h => h.id === habitId);
            
            // Call original method
            originalCompleteHabit.call(this, habitId);
            
            // Trigger quest progress update
            if (habit && window.questProgressSync) {
                document.dispatchEvent(new CustomEvent('habitCompleted', {
                    detail: habit
                }));
            }
        };
    }
});

// Quest Zone Integration and Filtering
class QuestZoneManager {
    constructor() {
        this.currentZone = 'all';
        this.questCardsManager = null;
        
        this.init();
    }

    init() {
        this.attachEventListeners();
        this.waitForQuestCardsManager();
    }

    waitForQuestCardsManager() {
        if (window.questCardsManager) {
            this.questCardsManager = window.questCardsManager;
        } else {
            setTimeout(() => this.waitForQuestCardsManager(), 100);
        }
    }

    attachEventListeners() {
        // Zone selection
        document.addEventListener('click', (e) => {
            const zoneElement = e.target.closest('.quest-zone');
            if (zoneElement && !zoneElement.classList.contains('quest-zone--locked')) {
                const zone = zoneElement.getAttribute('data-zone');
                this.selectZone(zone);
            }
        });

        // Create quest button
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="create-quest"]')) {
                this.showCreateQuestModal();
            }
        });
    }

    selectZone(zone) {
        // Update active zone
        document.querySelectorAll('.quest-zone').forEach(el => {
            el.classList.remove('quest-zone--active');
        });
        
        const selectedZone = document.querySelector(`[data-zone="${zone}"]`);
        if (selectedZone) {
            selectedZone.classList.add('quest-zone--active');
        }

        this.currentZone = zone;

        // Filter quest cards
        if (this.questCardsManager) {
            this.questCardsManager.filterQuests(zone);
        }

        // Update dashboard title
        this.updateDashboardTitle(zone);
    }

    updateDashboardTitle(zone) {
        const titleElement = document.querySelector('.quest-dashboard__title');
        if (!titleElement) return;

        const zoneTitles = {
            'all': 'Active Quests',
            'focus-valley': 'Focus Valley Quests',
            'discipline-realm': 'Discipline Realm Quests',
            'mindset-gardens': 'Mindset Gardens Quests',
            'wellbeing-sanctuary': 'Wellbeing Sanctuary Quests'
        };

        titleElement.textContent = zoneTitles[zone] || 'Active Quests';
    }

    showCreateQuestModal() {
        // For now, show a simple alert - this would be replaced with actual quest creation
        alert('Quest creation from habits will be implemented in the next phase. For now, quests are automatically generated from your existing habits.');
        
        // Trigger quest generation from existing habits
        this.generateQuestsFromHabits();
    }

    generateQuestsFromHabits() {
        if (!window.questEngine) {
            console.warn('Quest engine not available');
            return;
        }

        try {
            // Load current habits
            const habits = this.loadHabits();
            
            if (habits.length === 0) {
                alert('No habits found. Please create some habits first from the Dashboard.');
                return;
            }

            // Generate quests from habits
            const newQuests = window.questEngine.generateQuestsFromHabits(habits);
            
            if (newQuests.length > 0) {
                // Refresh quest cards display
                if (this.questCardsManager) {
                    this.questCardsManager.refresh();
                }
                
                // Show success message
                this.showQuestGenerationSuccess(newQuests.length);
            } else {
                alert('All your habits already have active quests!');
            }

        } catch (error) {
            console.error('Error generating quests from habits:', error);
            alert('Error generating quests. Please try again.');
        }
    }

    loadHabits() {
        if (window.userSession) {
            return window.userSession.getUserData('neurohabit_habits') || [];
        }
        return JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
    }

    showQuestGenerationSuccess(count) {
        const notification = document.createElement('div');
        notification.className = 'quest-generation-notification';
        notification.innerHTML = `
            <div class="quest-generation-notification__icon">⚔️</div>
            <div class="quest-generation-notification__content">
                <div class="quest-generation-notification__title">Quests Generated!</div>
                <div class="quest-generation-notification__message">
                    ${count} new quest${count > 1 ? 's' : ''} created from your habits
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        requestAnimationFrame(() => {
            notification.classList.add('quest-generation-notification--visible');
        });

        setTimeout(() => {
            notification.classList.remove('quest-generation-notification--visible');
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }

    updateZoneStats() {
        if (!window.questEngine) return;

        const activeQuests = window.questEngine.getActiveQuests();
        
        // Update zone quest counts
        const zoneCounts = {
            'focus-valley': 0,
            'discipline-realm': 0,
            'mindset-gardens': 0,
            'wellbeing-sanctuary': 0
        };

        activeQuests.forEach(quest => {
            const zoneKey = quest.zone.toLowerCase().replace(' ', '-');
            if (zoneCounts.hasOwnProperty(zoneKey)) {
                zoneCounts[zoneKey]++;
            }
        });

        // Update UI
        Object.keys(zoneCounts).forEach(zoneKey => {
            const zoneElement = document.querySelector(`[data-zone="${zoneKey}"]`);
            if (zoneElement) {
                const countElement = zoneElement.querySelector('.quest-zone__count');
                if (countElement) {
                    const count = zoneCounts[zoneKey];
                    countElement.textContent = count > 0 ? `${count} quest${count > 1 ? 's' : ''}` : '0 quests';
                }
            }
        });

        // Update "All Quests" count
        const allZoneElement = document.querySelector('[data-zone="all"]');
        if (allZoneElement) {
            const countElement = allZoneElement.querySelector('.quest-zone__count');
            if (countElement) {
                const totalCount = activeQuests.length;
                countElement.textContent = `${totalCount} active`;
            }
        }
    }
}

// Initialize quest zone manager
document.addEventListener('DOMContentLoaded', () => {
    window.questZoneManager = new QuestZoneManager();
    
    // Update zone stats when quest engine is ready
    document.addEventListener('questEngineReady', () => {
        if (window.questZoneManager) {
            window.questZoneManager.updateZoneStats();
        }
    });
});

// Auto-generate quests on page load if none exist
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.questEngine && window.questZoneManager) {
            const activeQuests = window.questEngine.getActiveQuests();
            
            if (activeQuests.length === 0) {
                // Auto-generate quests from existing habits
                window.questZoneManager.generateQuestsFromHabits();
            }
            
            // Update zone statistics
            window.questZoneManager.updateZoneStats();
        }
    }, 1000);
});
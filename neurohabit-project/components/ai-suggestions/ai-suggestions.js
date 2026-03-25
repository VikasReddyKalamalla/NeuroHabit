// components/ai-suggestions/ai-suggestions.js

class AIHabitSuggestions {
    constructor() {
        this.currentMode = 'starter';
        this.filters = {
            category: 'all',
            difficulty: 'all',
            duration: 'all'
        };
        this.suggestions = [];
        
        // Load user-specific data
        if (window.userSession) {
            this.acceptedHabits = window.userSession.getUserData('accepted_suggestions') || [];
            this.rejectedHabits = window.userSession.getUserData('rejected_suggestions') || [];
        } else {
            this.acceptedHabits = JSON.parse(localStorage.getItem('accepted_suggestions') || '[]');
            this.rejectedHabits = JSON.parse(localStorage.getItem('rejected_suggestions') || '[]');
        }
        
        this.init();
    }

    init() {
        this.renderSuggestionsUI();
        this.attachEventListeners();
    }

    renderSuggestionsUI() {
        const container = document.getElementById('suggestions');
        if (!container) return;

        container.innerHTML = `
            <div class="ai-suggestions">
                <!-- Mode Selector -->
                <div class="ai-mode-selector">
                    <h3 class="ai-mode-selector__title">Choose Your AI Mode</h3>
                    <div class="ai-mode-grid">
                        <button class="ai-mode-card active" data-mode="starter">
                            <div class="ai-mode-card__icon">🌱</div>
                            <div class="ai-mode-card__name">Starter Mode</div>
                            <div class="ai-mode-card__desc">Easy habits for beginners</div>
                        </button>
                        <button class="ai-mode-card" data-mode="growth">
                            <div class="ai-mode-card__icon">🧠</div>
                            <div class="ai-mode-card__name">Growth Mode</div>
                            <div class="ai-mode-card__desc">Focus & productivity</div>
                        </button>
                        <button class="ai-mode-card" data-mode="challenge">
                            <div class="ai-mode-card__icon">💪</div>
                            <div class="ai-mode-card__name">Challenge Mode</div>
                            <div class="ai-mode-card__desc">Tough 7-day challenges</div>
                        </button>
                        <button class="ai-mode-card" data-mode="mindful">
                            <div class="ai-mode-card__icon">🧘</div>
                            <div class="ai-mode-card__name">Mindful Mode</div>
                            <div class="ai-mode-card__desc">Mental health & calm</div>
                        </button>
                    </div>
                </div>

                <!-- Filter Bar -->
                <div class="ai-filter-bar">
                    <div class="ai-filter-group">
                        <label>Category</label>
                        <select class="ai-filter-select" data-filter="category">
                            <option value="all">All Categories</option>
                            <option value="health">🏃 Health</option>
                            <option value="mindfulness">🧘 Mindfulness</option>
                            <option value="productivity">💼 Productivity</option>
                            <option value="learning">📚 Learning</option>
                            <option value="social">👥 Social</option>
                            <option value="creativity">🎨 Creativity</option>
                        </select>
                    </div>
                    <div class="ai-filter-group">
                        <label>Difficulty</label>
                        <select class="ai-filter-select" data-filter="difficulty">
                            <option value="all">All Levels</option>
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>
                    </div>
                    <div class="ai-filter-group">
                        <label>Duration</label>
                        <select class="ai-filter-select" data-filter="duration">
                            <option value="all">Any Duration</option>
                            <option value="short">5-10 min</option>
                            <option value="medium">15-30 min</option>
                            <option value="long">30+ min</option>
                        </select>
                    </div>
                    <button class="btn-primary ai-generate-btn">
                        ✨ Generate Suggestions
                    </button>
                </div>

                <!-- Suggestions Container -->
                <div class="ai-suggestions-container">
                    <div class="ai-suggestions-empty">
                        <div class="ai-suggestions-empty__icon">🤖</div>
                        <h3>Ready to discover new habits?</h3>
                        <p>Select your preferred mode and click "Generate Suggestions" to get personalized habit recommendations</p>
                    </div>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        // Mode selection
        document.querySelectorAll('.ai-mode-card').forEach(card => {
            card.addEventListener('click', (e) => {
                document.querySelectorAll('.ai-mode-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                this.currentMode = card.dataset.mode;
            });
        });

        // Filter changes
        document.querySelectorAll('.ai-filter-select').forEach(select => {
            select.addEventListener('change', (e) => {
                this.filters[e.target.dataset.filter] = e.target.value;
            });
        });

        // Generate button
        const generateBtn = document.querySelector('.ai-generate-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateSuggestions());
        }
    }

    async generateSuggestions() {
        const container = document.querySelector('.ai-suggestions-container');
        
        // Show loading state
        container.innerHTML = `
            <div class="ai-loading">
                <div class="ai-loading__spinner"></div>
                <p>AI is analyzing your profile and generating personalized suggestions...</p>
            </div>
        `;

        // Simulate AI processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Generate suggestions based on mode and filters
        this.suggestions = this.getAISuggestions();
        this.renderSuggestions();
    }

    getAISuggestions() {
        const habitDatabase = {
            starter: [
                { title: 'Drink a glass of water', category: 'health', difficulty: 'easy', duration: 'short', description: 'Start your day hydrated', frequency: 1, period: 'daily', xp: 5 },
                { title: '5-minute morning stretch', category: 'health', difficulty: 'easy', duration: 'short', description: 'Wake up your body gently', frequency: 1, period: 'daily', xp: 10 },
                { title: 'Write 3 things you\'re grateful for', category: 'mindfulness', difficulty: 'easy', duration: 'short', description: 'Practice daily gratitude', frequency: 1, period: 'daily', xp: 10 },
                { title: 'Make your bed', category: 'productivity', difficulty: 'easy', duration: 'short', description: 'Start with a small win', frequency: 1, period: 'daily', xp: 5 },
                { title: 'Read 10 pages', category: 'learning', difficulty: 'easy', duration: 'short', description: 'Build a reading habit', frequency: 1, period: 'daily', xp: 15 },
            ],
            growth: [
                { title: 'Deep work session (25 min)', category: 'productivity', difficulty: 'medium', duration: 'medium', description: 'Focus on one important task', frequency: 2, period: 'daily', xp: 25 },
                { title: 'Learn a new skill for 30 min', category: 'learning', difficulty: 'medium', duration: 'medium', description: 'Invest in yourself daily', frequency: 1, period: 'daily', xp: 30 },
                { title: 'Journal your thoughts', category: 'mindfulness', difficulty: 'medium', duration: 'medium', description: 'Reflect on your day', frequency: 1, period: 'daily', xp: 20 },
                { title: 'Exercise for 30 minutes', category: 'health', difficulty: 'medium', duration: 'medium', description: 'Build physical strength', frequency: 3, period: 'weekly', xp: 30 },
                { title: 'Plan tomorrow\'s priorities', category: 'productivity', difficulty: 'medium', duration: 'short', description: 'End your day organized', frequency: 1, period: 'daily', xp: 15 },
            ],
            challenge: [
                { title: '7-Day No Social Media Challenge', category: 'productivity', difficulty: 'hard', duration: 'long', description: 'Reclaim your attention', frequency: 7, period: 'weekly', xp: 100 },
                { title: 'Wake up at 5 AM', category: 'productivity', difficulty: 'hard', duration: 'short', description: 'Join the 5 AM club', frequency: 7, period: 'weekly', xp: 50 },
                { title: 'Cold shower every morning', category: 'health', difficulty: 'hard', duration: 'short', description: 'Build mental toughness', frequency: 7, period: 'weekly', xp: 40 },
                { title: 'Write 1000 words daily', category: 'creativity', difficulty: 'hard', duration: 'long', description: 'Develop writing discipline', frequency: 7, period: 'weekly', xp: 60 },
                { title: 'No sugar for 7 days', category: 'health', difficulty: 'hard', duration: 'long', description: 'Reset your taste buds', frequency: 7, period: 'weekly', xp: 70 },
            ],
            mindful: [
                { title: '10-minute meditation', category: 'mindfulness', difficulty: 'medium', duration: 'short', description: 'Find inner peace', frequency: 1, period: 'daily', xp: 20 },
                { title: 'Evening gratitude practice', category: 'mindfulness', difficulty: 'easy', duration: 'short', description: 'End your day positively', frequency: 1, period: 'daily', xp: 15 },
                { title: 'Mindful breathing (5 min)', category: 'mindfulness', difficulty: 'easy', duration: 'short', description: 'Center yourself', frequency: 2, period: 'daily', xp: 10 },
                { title: 'Digital detox hour', category: 'mindfulness', difficulty: 'medium', duration: 'long', description: 'Disconnect to reconnect', frequency: 1, period: 'daily', xp: 25 },
                { title: 'Nature walk', category: 'mindfulness', difficulty: 'easy', duration: 'medium', description: 'Connect with nature', frequency: 3, period: 'weekly', xp: 20 },
            ]
        };

        let suggestions = habitDatabase[this.currentMode] || habitDatabase.starter;

        // Apply filters
        if (this.filters.category !== 'all') {
            suggestions = suggestions.filter(s => s.category === this.filters.category);
        }
        if (this.filters.difficulty !== 'all') {
            suggestions = suggestions.filter(s => s.difficulty === this.filters.difficulty);
        }
        if (this.filters.duration !== 'all') {
            suggestions = suggestions.filter(s => s.duration === this.filters.duration);
        }

        // Add AI reasoning
        suggestions = suggestions.map(s => ({
            ...s,
            id: Date.now() + Math.random(),
            aiReason: this.generateAIReason(s),
            matchScore: Math.floor(Math.random() * 20) + 80
        }));

        return suggestions;
    }

    generateAIReason(habit) {
        const reasons = {
            starter: [
                'Perfect for building consistency',
                'Great starting point for beginners',
                'Low commitment, high impact',
                'Easy to maintain daily'
            ],
            growth: [
                'Aligns with your growth goals',
                'Builds discipline and focus',
                'Proven to boost productivity',
                'Develops long-term skills'
            ],
            challenge: [
                'Pushes you beyond comfort zone',
                'Transforms habits in 7 days',
                'Builds mental resilience',
                'Creates breakthrough results'
            ],
            mindful: [
                'Reduces stress and anxiety',
                'Improves mental clarity',
                'Enhances emotional well-being',
                'Promotes inner peace'
            ]
        };

        const modeReasons = reasons[this.currentMode] || reasons.starter;
        return modeReasons[Math.floor(Math.random() * modeReasons.length)];
    }

    renderSuggestions() {
        const container = document.querySelector('.ai-suggestions-container');
        
        if (this.suggestions.length === 0) {
            container.innerHTML = `
                <div class="ai-suggestions-empty">
                    <div class="ai-suggestions-empty__icon">🔍</div>
                    <h3>No suggestions found</h3>
                    <p>Try adjusting your filters to see more recommendations</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="ai-suggestions-header">
                <h3>🤖 AI Recommendations (${this.suggestions.length})</h3>
                <p>Based on your ${this.currentMode} mode preferences</p>
            </div>
            <div class="ai-suggestions-list">
                ${this.suggestions.map(s => this.createSuggestionCard(s)).join('')}
            </div>
        `;

        this.attachSuggestionListeners();
    }

    createSuggestionCard(suggestion) {
        const categoryEmojis = {
            health: '🏃',
            mindfulness: '🧘',
            productivity: '💼',
            learning: '📚',
            social: '👥',
            creativity: '🎨'
        };

        const difficultyColors = {
            easy: 'teal',
            medium: 'orange',
            hard: 'red'
        };

        return `
            <div class="ai-suggestion-card" data-suggestion-id="${suggestion.id}">
                <div class="ai-suggestion-card__header">
                    <div class="ai-suggestion-card__icon">${categoryEmojis[suggestion.category]}</div>
                    <div class="ai-suggestion-card__match">
                        <span class="ai-suggestion-card__match-score">${suggestion.matchScore}%</span>
                        <span class="ai-suggestion-card__match-label">Match</span>
                    </div>
                </div>
                
                <h4 class="ai-suggestion-card__title">${suggestion.title}</h4>
                <p class="ai-suggestion-card__description">${suggestion.description}</p>
                
                <div class="ai-suggestion-card__ai-reason">
                    <span class="ai-suggestion-card__ai-icon">✨</span>
                    <span>${suggestion.aiReason}</span>
                </div>
                
                <div class="ai-suggestion-card__meta">
                    <span class="ai-suggestion-card__badge ai-suggestion-card__badge--${difficultyColors[suggestion.difficulty]}">
                        ${suggestion.difficulty}
                    </span>
                    <span class="ai-suggestion-card__duration">${this.getDurationText(suggestion.duration)}</span>
                    <span class="ai-suggestion-card__xp">+${suggestion.xp} XP</span>
                </div>
                
                <div class="ai-suggestion-card__actions">
                    <button class="ai-suggestion-card__btn ai-suggestion-card__btn--reject" data-action="reject">
                        ✕ Not for me
                    </button>
                    <button class="ai-suggestion-card__btn ai-suggestion-card__btn--accept" data-action="accept">
                        ✓ Add to Habits
                    </button>
                </div>
            </div>
        `;
    }

    getDurationText(duration) {
        const durations = {
            short: '5-10 min',
            medium: '15-30 min',
            long: '30+ min'
        };
        return durations[duration] || '10 min';
    }

    attachSuggestionListeners() {
        document.querySelectorAll('[data-action="accept"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.ai-suggestion-card');
                const suggestionId = parseFloat(card.dataset.suggestionId);
                this.acceptSuggestion(suggestionId);
            });
        });

        document.querySelectorAll('[data-action="reject"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.ai-suggestion-card');
                const suggestionId = parseFloat(card.dataset.suggestionId);
                this.rejectSuggestion(suggestionId);
            });
        });
    }

    acceptSuggestion(suggestionId) {
        const suggestion = this.suggestions.find(s => s.id === suggestionId);
        if (!suggestion) return;

        // Add to habits (user-specific)
        const habits = window.getUserHabits ? window.getUserHabits() : JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
        const newHabit = {
            id: Date.now(),
            title: suggestion.title,
            category: suggestion.category,
            description: suggestion.description,
            difficulty: suggestion.difficulty,
            frequencyCount: suggestion.frequency,
            frequencyPeriod: suggestion.period,
            reminder: false,
            startDate: new Date().toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
            completed: false,
            streak: 0,
            completionHistory: [],
            fromAI: true
        };

        habits.push(newHabit);
        
        if (window.saveUserHabits) {
            window.saveUserHabits(habits);
        } else {
            localStorage.setItem('neurohabit_habits', JSON.stringify(habits));
        }

        // Track accepted (user-specific)
        this.acceptedHabits.push(suggestionId);
        if (window.userSession) {
            window.userSession.setUserData('accepted_suggestions', this.acceptedHabits);
        } else {
            localStorage.setItem('accepted_suggestions', JSON.stringify(this.acceptedHabits));
        }

        // Remove from suggestions
        this.suggestions = this.suggestions.filter(s => s.id !== suggestionId);
        
        // Show success message
        this.showToast('✓ Habit added successfully!', 'success');
        
        // Re-render
        this.renderSuggestions();
    }

    rejectSuggestion(suggestionId) {
        // Track rejected (user-specific)
        this.rejectedHabits.push(suggestionId);
        if (window.userSession) {
            window.userSession.setUserData('rejected_suggestions', this.rejectedHabits);
        } else {
            localStorage.setItem('rejected_suggestions', JSON.stringify(this.rejectedHabits));
        }

        // Remove from suggestions
        this.suggestions = this.suggestions.filter(s => s.id !== suggestionId);
        
        // Show message
        this.showToast('Suggestion removed', 'info');
        
        // Re-render
        this.renderSuggestions();
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `ai-toast ai-toast--${type}`;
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
    new AIHabitSuggestions();
});

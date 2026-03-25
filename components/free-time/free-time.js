// components/free-time/free-time.js

class FreeTimeManager {
    constructor() {
        this.selectedTime = null;
        this.selectedCategories = [];
        this.difficulty = 'all';
        this.learningStyle = 'all';
        this.recommendations = [];
        this.completedActivities = this.loadCompletedActivities();
        
        this.skillDatabase = this.initializeSkillDatabase();
        this.init();
    }

    init() {
        this.renderInterface();
        this.attachEventListeners();
    }

    initializeSkillDatabase() {
        return {
            tech: [
                {
                    id: 'react-basics',
                    title: 'React Fundamentals',
                    description: 'Learn React hooks and component basics',
                    category: 'tech',
                    difficulty: 'beginner',
                    duration: 30,
                    xp: 50,
                    trending: true,
                    tags: ['JavaScript', 'Frontend', 'React'],
                    steps: [
                        'Understand JSX syntax',
                        'Learn useState hook',
                        'Create your first component',
                        'Build a simple counter app'
                    ],
                    resources: ['React.dev', 'FreeCodeCamp']
                },
                {
                    id: 'python-automation',
                    title: 'Python Automation Scripts',
                    description: 'Automate daily tasks with Python',
                    category: 'tech',
                    difficulty: 'intermediate',
                    duration: 45,
                    xp: 75,
                    trending: true,
                    tags: ['Python', 'Automation', 'Scripting'],
                    steps: [
                        'Set up Python environment',
                        'Learn file operations',
                        'Create a file organizer script',
                        'Schedule automated tasks'
                    ],
                    resources: ['Automate the Boring Stuff', 'Real Python']
                },
                {
                    id: 'git-workflow',
                    title: 'Git & GitHub Workflow',
                    description: 'Master version control essentials',
                    category: 'tech',
                    difficulty: 'beginner',
                    duration: 20,
                    xp: 40,
                    trending: false,
                    tags: ['Git', 'GitHub', 'Version Control'],
                    steps: [
                        'Initialize a repository',
                        'Learn commit best practices',
                        'Create and merge branches',
                        'Push to GitHub'
                    ],
                    resources: ['GitHub Docs', 'Git Immersion']
                }
            ],
            ai: [
                {
                    id: 'chatgpt-prompts',
                    title: 'ChatGPT Prompt Engineering',
                    description: 'Write effective AI prompts',
                    category: 'ai',
                    difficulty: 'beginner',
                    duration: 15,
                    xp: 30,
                    trending: true,
                    tags: ['AI', 'ChatGPT', 'Prompts'],
                    steps: [
                        'Understand prompt structure',
                        'Learn context setting',
                        'Practice role-based prompts',
                        'Create a prompt library'
                    ],
                    resources: ['OpenAI Cookbook', 'Prompt Engineering Guide']
                },
                {
                    id: 'ml-basics',
                    title: 'Machine Learning Basics',
                    description: 'Introduction to ML concepts',
                    category: 'ai',
                    difficulty: 'intermediate',
                    duration: 60,
                    xp: 100,
                    trending: true,
                    tags: ['ML', 'Python', 'Data Science'],
                    steps: [
                        'Understand supervised learning',
                        'Learn about datasets',
                        'Train a simple model',
                        'Evaluate model performance'
                    ],
                    resources: ['Coursera ML', 'Kaggle Learn']
                }
            ],
            design: [
                {
                    id: 'figma-basics',
                    title: 'Figma Design Fundamentals',
                    description: 'Create stunning UI designs',
                    category: 'design',
                    difficulty: 'beginner',
                    duration: 30,
                    xp: 50,
                    trending: true,
                    tags: ['Figma', 'UI/UX', 'Design'],
                    steps: [
                        'Learn Figma interface',
                        'Create frames and components',
                        'Design a mobile app screen',
                        'Export assets'
                    ],
                    resources: ['Figma Learn', 'YouTube Tutorials']
                },
                {
                    id: 'color-theory',
                    title: 'Color Theory for Designers',
                    description: 'Master color combinations',
                    category: 'design',
                    difficulty: 'beginner',
                    duration: 20,
                    xp: 35,
                    trending: false,
                    tags: ['Design', 'Color', 'Theory'],
                    steps: [
                        'Understand color wheel',
                        'Learn complementary colors',
                        'Create color palettes',
                        'Apply to a project'
                    ],
                    resources: ['Adobe Color', 'Coolors.co']
                }
            ],
            communication: [
                {
                    id: 'public-speaking',
                    title: 'Public Speaking Basics',
                    description: 'Overcome fear and speak confidently',
                    category: 'communication',
                    difficulty: 'beginner',
                    duration: 25,
                    xp: 45,
                    trending: false,
                    tags: ['Speaking', 'Communication', 'Confidence'],
                    steps: [
                        'Practice breathing techniques',
                        'Structure your speech',
                        'Record yourself speaking',
                        'Get feedback'
                    ],
                    resources: ['Toastmasters', 'TED Talks']
                },
                {
                    id: 'writing-skills',
                    title: 'Effective Writing Skills',
                    description: 'Write clear and compelling content',
                    category: 'communication',
                    difficulty: 'intermediate',
                    duration: 40,
                    xp: 60,
                    trending: true,
                    tags: ['Writing', 'Content', 'Communication'],
                    steps: [
                        'Learn writing frameworks',
                        'Practice daily writing',
                        'Edit and refine',
                        'Publish your work'
                    ],
                    resources: ['Grammarly Blog', 'Hemingway Editor']
                }
            ],
            freelancing: [
                {
                    id: 'portfolio-building',
                    title: 'Build a Winning Portfolio',
                    description: 'Showcase your best work',
                    category: 'freelancing',
                    difficulty: 'beginner',
                    duration: 45,
                    xp: 70,
                    trending: true,
                    tags: ['Portfolio', 'Career', 'Freelancing'],
                    steps: [
                        'Select your best projects',
                        'Write case studies',
                        'Design portfolio website',
                        'Share on social media'
                    ],
                    resources: ['Behance', 'Dribbble']
                },
                {
                    id: 'freelance-pricing',
                    title: 'Freelance Pricing Strategy',
                    description: 'Price your services right',
                    category: 'freelancing',
                    difficulty: 'intermediate',
                    duration: 30,
                    xp: 55,
                    trending: false,
                    tags: ['Pricing', 'Business', 'Freelancing'],
                    steps: [
                        'Calculate your costs',
                        'Research market rates',
                        'Create pricing tiers',
                        'Communicate value'
                    ],
                    resources: ['Freelancers Union', 'Upwork Blog']
                }
            ]
        };
    }

    renderInterface() {
        const container = document.getElementById('freetime');
        if (!container) return;

        container.innerHTML = `
            <div class="freetime-container">
                <!-- Time Selector -->
                <div class="time-selector">
                    <button class="time-chip" data-time="15">⏱️ 15 mins</button>
                    <button class="time-chip" data-time="30">⏰ 30 mins</button>
                    <button class="time-chip" data-time="60">🕐 1 hour</button>
                    <button class="time-chip" data-time="120">🕑 2+ hours</button>
                </div>

                <!-- Category Selector -->
                <div class="category-selector">
                    <h3 class="category-selector__title">What interests you?</h3>
                    <div class="category-chips">
                        <button class="category-chip" data-category="tech">💻 Tech & Programming</button>
                        <button class="category-chip" data-category="ai">🧠 AI & Machine Learning</button>
                        <button class="category-chip" data-category="design">🎨 Design & Creativity</button>
                        <button class="category-chip" data-category="communication">💬 Communication</button>
                        <button class="category-chip" data-category="freelancing">💰 Freelancing & Growth</button>
                    </div>
                </div>

                <!-- Filters -->
                <div class="filters-section">
                    <div class="filter-group">
                        <label for="difficultyFilter">Difficulty Level</label>
                        <select id="difficultyFilter">
                            <option value="all">All Levels</option>
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label for="learningStyleFilter">Learning Style</label>
                        <select id="learningStyleFilter">
                            <option value="all">All Styles</option>
                            <option value="visual">Visual (Videos, Diagrams)</option>
                            <option value="practical">Practical (Hands-on)</option>
                            <option value="theoretical">Theoretical (Reading)</option>
                        </select>
                    </div>
                </div>

                <!-- Generate Button -->
                <button class="generate-btn" id="generateBtn" disabled>
                    🎯 Generate Recommendations
                </button>

                <!-- Recommendations -->
                <div id="recommendationsContainer"></div>
            </div>

            <!-- Activity Modal -->
            <div class="activity-modal" id="activityModal">
                <div class="activity-modal__content">
                    <div class="activity-modal__header">
                        <h2 class="activity-modal__title" id="modalTitle"></h2>
                        <button class="activity-modal__close" id="modalClose">&times;</button>
                    </div>
                    <div class="activity-modal__body" id="modalBody"></div>
                    <div class="activity-modal__footer">
                        <button class="action-btn action-btn--secondary" id="modalCancel">Cancel</button>
                        <button class="action-btn action-btn--primary" id="modalComplete">Complete & Log</button>
                    </div>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        // Time selection
        document.querySelectorAll('.time-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                document.querySelectorAll('.time-chip').forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                this.selectedTime = parseInt(e.target.dataset.time);
                this.updateGenerateButton();
            });
        });

        // Category selection
        document.querySelectorAll('.category-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                const category = e.target.dataset.category;
                e.target.classList.toggle('selected');
                
                if (this.selectedCategories.includes(category)) {
                    this.selectedCategories = this.selectedCategories.filter(c => c !== category);
                } else {
                    this.selectedCategories.push(category);
                }
                this.updateGenerateButton();
            });
        });

        // Filters
        document.getElementById('difficultyFilter').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
        });

        document.getElementById('learningStyleFilter').addEventListener('change', (e) => {
            this.learningStyle = e.target.value;
        });

        // Generate button
        document.getElementById('generateBtn').addEventListener('click', () => {
            this.generateRecommendations();
        });
    }

    updateGenerateButton() {
        const btn = document.getElementById('generateBtn');
        btn.disabled = !this.selectedTime || this.selectedCategories.length === 0;
    }

    generateRecommendations() {
        const container = document.getElementById('recommendationsContainer');
        
        // Show loading
        container.innerHTML = `
            <div class="loading-state">
                <div class="loading-spinner"></div>
                <p class="loading-text">Analyzing your preferences and generating personalized recommendations...</p>
            </div>
        `;

        // Simulate AI processing
        setTimeout(() => {
            this.recommendations = this.getFilteredRecommendations();
            this.renderRecommendations();
        }, 1500);
    }

    getFilteredRecommendations() {
        let allRecommendations = [];

        // Get recommendations from selected categories
        this.selectedCategories.forEach(category => {
            if (this.skillDatabase[category]) {
                allRecommendations = [...allRecommendations, ...this.skillDatabase[category]];
            }
        });

        // Filter by time
        allRecommendations = allRecommendations.filter(rec => rec.duration <= this.selectedTime);

        // Filter by difficulty
        if (this.difficulty !== 'all') {
            allRecommendations = allRecommendations.filter(rec => rec.difficulty === this.difficulty);
        }

        // Sort by trending and XP
        allRecommendations.sort((a, b) => {
            if (a.trending && !b.trending) return -1;
            if (!a.trending && b.trending) return 1;
            return b.xp - a.xp;
        });

        return allRecommendations;
    }

    renderRecommendations() {
        const container = document.getElementById('recommendationsContainer');

        if (this.recommendations.length === 0) {
            container.innerHTML = `
                <div class="freetime-empty">
                    <div class="freetime-empty__icon">🔍</div>
                    <h3 class="freetime-empty__title">No recommendations found</h3>
                    <p class="freetime-empty__subtitle">Try adjusting your filters or selecting different categories</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="recommendations-section">
                <div class="recommendations-header">
                    <h3 class="recommendations-title">Recommended for You</h3>
                    <span class="recommendations-count">${this.recommendations.length} activities found</span>
                </div>
                <div class="recommendations-grid">
                    ${this.recommendations.map(rec => this.renderRecommendationCard(rec)).join('')}
                </div>
            </div>
        `;

        // Attach card event listeners
        this.attachCardListeners();
    }

    renderRecommendationCard(rec) {
        const categoryIcon = this.getCategoryIcon(rec.category);
        
        return `
            <div class="recommendation-card" data-id="${rec.id}">
                <div class="recommendation-card__header">
                    <div class="recommendation-card__icon">${categoryIcon}</div>
                    <div class="recommendation-card__badges">
                        ${rec.trending ? '<span class="badge badge--trending">🔥 Trending</span>' : ''}
                        <span class="badge badge--difficulty ${rec.difficulty}">${rec.difficulty}</span>
                        <span class="badge badge--xp">+${rec.xp} XP</span>
                    </div>
                </div>
                <h3 class="recommendation-card__title">${rec.title}</h3>
                <p class="recommendation-card__description">${rec.description}</p>
                <div class="recommendation-card__meta">
                    <span class="meta-item">⏱️ ${rec.duration} mins</span>
                    <span class="meta-item">📚 ${rec.steps.length} steps</span>
                </div>
                <div class="recommendation-card__tags">
                    ${rec.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
                <div class="recommendation-card__actions">
                    <button class="action-btn action-btn--primary start-activity" data-id="${rec.id}">
                        Start Learning
                    </button>
                    <button class="action-btn action-btn--secondary view-details" data-id="${rec.id}">
                        Details
                    </button>
                </div>
            </div>
        `;
    }

    getCategoryIcon(category) {
        const icons = {
            tech: '💻',
            ai: '🧠',
            design: '🎨',
            communication: '💬',
            freelancing: '💰'
        };
        return icons[category] || '⭐';
    }

    attachCardListeners() {
        document.querySelectorAll('.start-activity').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.startActivity(id);
            });
        });

        document.querySelectorAll('.view-details').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.viewDetails(id);
            });
        });
    }

    startActivity(id) {
        const activity = this.findActivity(id);
        if (!activity) return;

        this.showActivityModal(activity, true);
    }

    viewDetails(id) {
        const activity = this.findActivity(id);
        if (!activity) return;

        this.showActivityModal(activity, false);
    }

    findActivity(id) {
        for (let category in this.skillDatabase) {
            const found = this.skillDatabase[category].find(a => a.id === id);
            if (found) return found;
        }
        return null;
    }

    showActivityModal(activity, isStarting) {
        const modal = document.getElementById('activityModal');
        const title = document.getElementById('modalTitle');
        const body = document.getElementById('modalBody');

        title.textContent = activity.title;

        body.innerHTML = `
            <div class="activity-detail">
                <div class="activity-detail__label">Description</div>
                <div class="activity-detail__content">${activity.description}</div>
            </div>

            <div class="activity-detail">
                <div class="activity-detail__label">Learning Steps</div>
                <ul class="activity-steps">
                    ${activity.steps.map((step, i) => `
                        <li>
                            <span class="step-number">${i + 1}</span>
                            <span>${step}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>

            <div class="activity-detail">
                <div class="activity-detail__label">Resources</div>
                <div class="activity-detail__content">${activity.resources.join(', ')}</div>
            </div>

            ${isStarting ? `
                <div class="activity-detail">
                    <div class="activity-detail__label">Reflection Notes (Optional)</div>
                    <textarea class="reflection-textarea" id="reflectionNotes" placeholder="What did you learn? Any insights?"></textarea>
                </div>
            ` : ''}
        `;

        modal.classList.add('active');

        // Modal close handlers
        document.getElementById('modalClose').onclick = () => modal.classList.remove('active');
        document.getElementById('modalCancel').onclick = () => modal.classList.remove('active');
        
        if (isStarting) {
            document.getElementById('modalComplete').onclick = () => {
                this.completeActivity(activity);
                modal.classList.remove('active');
            };
        } else {
            document.getElementById('modalComplete').style.display = 'none';
        }
    }

    completeActivity(activity) {
        const reflection = document.getElementById('reflectionNotes')?.value || '';

        const completion = {
            activityId: activity.id,
            title: activity.title,
            category: activity.category,
            xp: activity.xp,
            duration: activity.duration,
            completedAt: new Date().toISOString(),
            reflection: reflection
        };

        this.completedActivities.push(completion);
        this.saveCompletedActivities();

        // Update profile XP
        this.updateProfileXP(activity.xp);

        // Show success notification
        this.showCompletionNotification(activity);

        // Update analytics if available
        if (window.analyticsManager) {
            window.analyticsManager.updateStats();
        }
    }

    updateProfileXP(xp) {
        if (window.userSession) {
            const profile = window.userSession.getUserData('neurohabit_profile') || {};
            profile.xp = (profile.xp || 25) + xp;
            profile.freeTimeXP = (profile.freeTimeXP || 0) + xp;
            window.userSession.setUserData('neurohabit_profile', profile);
        } else {
            const profile = JSON.parse(localStorage.getItem('neurohabit_profile') || '{}');
            profile.xp = (profile.xp || 25) + xp;
            profile.freeTimeXP = (profile.freeTimeXP || 0) + xp;
            localStorage.setItem('neurohabit_profile', JSON.stringify(profile));
        }
    }

    showCompletionNotification(activity) {
        const notification = document.createElement('div');
        notification.className = 'completion-notification';
        notification.innerHTML = `
            <div class="completion-notification__icon">✓</div>
            <div class="completion-notification__content">
                <div class="completion-notification__title">Activity Completed!</div>
                <div class="completion-notification__habit">${activity.title}</div>
                <div class="completion-notification__xp">+${activity.xp} XP</div>
            </div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    loadCompletedActivities() {
        if (window.userSession) {
            return window.userSession.getUserData('neurohabit_freetime_activities') || [];
        }
        return JSON.parse(localStorage.getItem('neurohabit_freetime_activities') || '[]');
    }

    saveCompletedActivities() {
        if (window.userSession) {
            window.userSession.setUserData('neurohabit_freetime_activities', this.completedActivities);
        } else {
            localStorage.setItem('neurohabit_freetime_activities', JSON.stringify(this.completedActivities));
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('freetime')) {
        window.freeTimeManager = new FreeTimeManager();
    }
});

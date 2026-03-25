// components/habit-modal/habit-modal.js

class HabitModal {
    constructor() {
        this.modal = null;
        this.overlay = null;
        this.init();
    }

    init() {
        this.createModal();
        this.attachEventListeners();
    }

    createModal() {
        const modalHTML = `
            <div class="modal-overlay" id="habitModalOverlay">
                <div class="habit-modal">
                    <div class="habit-modal__header">
                        <h2 class="habit-modal__title">Create New Habit</h2>
                        <button class="habit-modal__close" id="closeModal">&times;</button>
                    </div>
                    
                    <div class="habit-modal__body">
                        <form id="habitForm">
                            <!-- Habit Title -->
                            <div class="form-group">
                                <label for="habitTitle">Habit Title *</label>
                                <input type="text" id="habitTitle" placeholder="e.g., Morning Meditation" required>
                                <p class="form-hint">Give your habit a clear, motivating name</p>
                            </div>

                            <!-- Category -->
                            <div class="form-group">
                                <label>Category *</label>
                                <div class="category-pills">
                                    <button type="button" class="category-pill" data-category="health">🏃 Health</button>
                                    <button type="button" class="category-pill" data-category="mindfulness">🧘 Mindfulness</button>
                                    <button type="button" class="category-pill" data-category="productivity">💼 Productivity</button>
                                    <button type="button" class="category-pill" data-category="learning">📚 Learning</button>
                                    <button type="button" class="category-pill" data-category="social">👥 Social</button>
                                    <button type="button" class="category-pill" data-category="creativity">🎨 Creativity</button>
                                </div>
                                <input type="hidden" id="habitCategory" required>
                            </div>

                            <!-- Description -->
                            <div class="form-group">
                                <label for="habitDescription">Description (Optional)</label>
                                <textarea id="habitDescription" placeholder="Why is this habit important to you?"></textarea>
                            </div>

                            <!-- Difficulty -->
                            <div class="form-group">
                                <label>Difficulty Level *</label>
                                <div class="difficulty-selector">
                                    <div class="difficulty-option" data-difficulty="easy">
                                        <span class="difficulty-option__label">Easy</span>
                                        <span class="difficulty-option__desc">5-10 min</span>
                                    </div>
                                    <div class="difficulty-option" data-difficulty="medium">
                                        <span class="difficulty-option__label">Medium</span>
                                        <span class="difficulty-option__desc">15-30 min</span>
                                    </div>
                                    <div class="difficulty-option" data-difficulty="hard">
                                        <span class="difficulty-option__label">Hard</span>
                                        <span class="difficulty-option__desc">30+ min</span>
                                    </div>
                                </div>
                                <input type="hidden" id="habitDifficulty" required>
                            </div>

                            <!-- Frequency -->
                            <div class="form-group">
                                <label for="habitFrequency">Frequency Goal *</label>
                                <div class="frequency-group">
                                    <input type="number" id="habitFrequencyCount" class="frequency-input" value="1" min="1" max="7" required>
                                    <select id="habitFrequencyPeriod" class="frequency-select" required>
                                        <option value="daily">times per day</option>
                                        <option value="weekly" selected>times per week</option>
                                    </select>
                                </div>
                                <p class="form-hint">Start small and build consistency</p>
                            </div>

                            <!-- Reminder -->
                            <div class="form-group">
                                <div class="toggle-group">
                                    <label for="habitReminder" style="margin: 0;">Set Reminder</label>
                                    <label class="toggle-switch">
                                        <input type="checkbox" id="habitReminder">
                                        <span class="toggle-slider"></span>
                                    </label>
                                </div>
                                <div class="reminder-section" id="reminderSection">
                                    <div class="time-input-group">
                                        <input type="time" id="habitReminderTime" value="09:00">
                                    </div>
                                </div>
                            </div>

                            <!-- Start Date -->
                            <div class="form-group">
                                <label for="habitStartDate">Start Date *</label>
                                <input type="date" id="habitStartDate" required>
                            </div>
                        </form>
                    </div>

                    <div class="habit-modal__footer">
                        <button type="button" class="btn-secondary" id="cancelBtn">Cancel</button>
                        <button type="submit" form="habitForm" class="btn-primary">Create Habit</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modal = document.getElementById('habitModalOverlay');
    }

    attachEventListeners() {
        // Open modal buttons
        const addHabitButtons = document.querySelectorAll('[data-action="add-habit"]');
        addHabitButtons.forEach(btn => {
            btn.addEventListener('click', () => this.open());
        });

        // Close modal
        document.getElementById('closeModal').addEventListener('click', () => this.close());
        document.getElementById('cancelBtn').addEventListener('click', () => this.close());
        
        // Close on overlay click
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        // Category selection
        const categoryPills = document.querySelectorAll('.category-pill');
        categoryPills.forEach(pill => {
            pill.addEventListener('click', (e) => {
                categoryPills.forEach(p => p.classList.remove('selected'));
                pill.classList.add('selected');
                document.getElementById('habitCategory').value = pill.dataset.category;
            });
        });

        // Difficulty selection
        const difficultyOptions = document.querySelectorAll('.difficulty-option');
        difficultyOptions.forEach(option => {
            option.addEventListener('click', () => {
                difficultyOptions.forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                document.getElementById('habitDifficulty').value = option.dataset.difficulty;
            });
        });

        // Reminder toggle
        document.getElementById('habitReminder').addEventListener('change', (e) => {
            const reminderSection = document.getElementById('reminderSection');
            if (e.target.checked) {
                reminderSection.classList.add('active');
            } else {
                reminderSection.classList.remove('active');
            }
        });

        // Form submission
        document.getElementById('habitForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        // Set default start date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('habitStartDate').value = today;
    }

    handleSubmit() {
        const formData = {
            title: document.getElementById('habitTitle').value,
            category: document.getElementById('habitCategory').value,
            description: document.getElementById('habitDescription').value,
            difficulty: document.getElementById('habitDifficulty').value,
            frequencyCount: document.getElementById('habitFrequencyCount').value,
            frequencyPeriod: document.getElementById('habitFrequencyPeriod').value,
            reminder: document.getElementById('habitReminder').checked,
            reminderTime: document.getElementById('habitReminderTime').value,
            startDate: document.getElementById('habitStartDate').value,
            createdAt: new Date().toISOString()
        };

        // Validate required fields
        if (!formData.title || !formData.category || !formData.difficulty) {
            alert('Please fill in all required fields');
            return;
        }

        // Save habit using HabitManager
        const savedHabit = this.saveHabit(formData);

        // Show success message
        alert('Habit created successfully!');

        // Close modal and reset form
        this.close();
        document.getElementById('habitForm').reset();
        
        // Create quest for new habit if quest system is available
        if (savedHabit && window.habitList) {
            window.habitList.createQuestForHabit(savedHabit);
        }
    }

    saveHabit(habitData) {
        console.log('Saving habit:', habitData);
        
        // Wait for habit manager to be ready
        if (window.habitManager) {
            const savedHabit = window.habitManager.addHabit(habitData);
            console.log('Habit saved via HabitManager:', savedHabit);
            return savedHabit;
        } else {
            // Wait for habit manager to initialize
            console.log('HabitManager not ready, waiting...');
            setTimeout(() => {
                if (window.habitManager) {
                    const savedHabit = window.habitManager.addHabit(habitData);
                    console.log('Habit saved via HabitManager (delayed):', savedHabit);
                } else {
                    console.warn('HabitManager still not available, using fallback');
                    this.saveHabitFallback(habitData);
                }
            }, 500);
        }
    }

    saveHabitFallback(habitData) {
        // Fallback method if HabitManager is not available
        let habits = window.getUserHabits ? window.getUserHabits() : JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
        
        // Add new habit with unique ID and tracking fields
        habitData.id = Date.now() + Math.random();
        habitData.completed = false;
        habitData.streak = 0;
        habitData.completionHistory = [];
        habitData.lastCompleted = null;
        habitData.createdAt = new Date().toISOString();
        
        habits.push(habitData);
        
        // Save back (user-specific)
        if (window.saveUserHabits) {
            window.saveUserHabits(habits);
        } else {
            localStorage.setItem('neurohabit_habits', JSON.stringify(habits));
        }
        
        console.log('Habit saved (fallback method):', habitData);
        console.log('Total habits now:', habits.length);
        
        // Manually trigger refresh
        document.dispatchEvent(new CustomEvent('habitCreated', {
            detail: { habit: habitData }
        }));
        
        return habitData;
    }

    open() {
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.modal.classList.remove('active');
        document.body.style.overflow = '';
        
        // Reset form
        document.getElementById('habitForm').reset();
        document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('selected'));
        document.querySelectorAll('.difficulty-option').forEach(o => o.classList.remove('selected'));
        document.getElementById('reminderSection').classList.remove('active');
    }

    updateDashboardStats() {
        // Update total habits count
        const habits = window.getUserHabits ? window.getUserHabits() : JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
        
        const totalHabitsElements = document.querySelectorAll('[data-stat="total-habits"]');
        totalHabitsElements.forEach(el => {
            el.textContent = habits.length;
        });
        
        // Update other stats if elements exist
        const completionRateElements = document.querySelectorAll('[data-stat="completion-rate"]');
        completionRateElements.forEach(el => {
            const completedToday = habits.filter(h => this.isCompletedToday(h)).length;
            const rate = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;
            el.textContent = `${rate}%`;
        });
    }

    isCompletedToday(habit) {
        if (!habit.completionHistory || habit.completionHistory.length === 0) return false;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return habit.completionHistory.some(completion => {
            const completionDate = new Date(completion);
            completionDate.setHours(0, 0, 0, 0);
            return completionDate.getTime() === today.getTime();
        });
    }
}

// Initialize modal when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new HabitModal();
    
    // Debug: Log current habits on page load
    console.log('Current habits on page load:', window.getUserHabits ? window.getUserHabits() : JSON.parse(localStorage.getItem('neurohabit_habits') || '[]'));
});

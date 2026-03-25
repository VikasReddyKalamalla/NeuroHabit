// components/profile-section/profile-section.js

class ProfileSection {
    constructor() {
        this.profile = this.loadProfile();
        this.init();
    }

    init() {
        this.renderProfileSection();
        this.attachEventListeners();
    }

    loadProfile() {
        // Use user-specific data if session exists
        if (window.userSession) {
            const currentUser = window.userSession.getCurrentUser();
            if (currentUser) {
                let profile = window.userSession.getUserData('neurohabit_profile');
                
                // If no profile exists for this user, create a fresh one
                if (!profile) {
                    profile = {
                        name: currentUser.name,
                        email: currentUser.email,
                        age: '',
                        gender: 'Prefer not to say',
                        avatar: '',
                        bio: '',
                        goals: [],
                        joinDate: new Date().toISOString().split('T')[0],
                        level: 'Novice',
                        xp: 15,
                        badges: [],
                        streak: 0,
                        totalCompletions: 0
                    };
                    
                    // Save the new profile
                    window.userSession.setUserData('neurohabit_profile', profile);
                }
                
                return profile;
            }
        }
        
        // Fallback to default
        const defaultProfile = {
            name: 'User',
            email: 'user@example.com',
            age: '',
            gender: 'Prefer not to say',
            avatar: '',
            bio: '',
            goals: [],
            joinDate: new Date().toISOString().split('T')[0],
            level: 'Novice',
            xp: 15,
            badges: [],
            streak: 0,
            totalCompletions: 0
        };
        
        return defaultProfile;
    }

    saveProfile() {
        if (window.userSession) {
            window.userSession.setUserData('neurohabit_profile', this.profile);
        } else {
            localStorage.setItem('neurohabit_profile', JSON.stringify(this.profile));
        }
    }

    renderProfileSection() {
        const container = document.querySelector('.profile-section');
        if (!container) return;

        const habits = window.getUserHabits ? window.getUserHabits() : JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
        const totalHabits = habits.length;
        const activeStreak = Math.max(...habits.map(h => h.streak || 0), 0);
        const totalCompletions = habits.reduce((sum, h) => sum + (h.completionHistory?.length || 0), 0);

        container.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar-section">
                    <div class="profile-avatar" id="profileAvatar">
                        ${this.profile.avatar ? 
                            `<img src="${this.profile.avatar}" alt="Profile">` : 
                            `<div class="profile-avatar-placeholder">${this.getInitials()}</div>`
                        }
                        <button class="profile-avatar-edit" id="avatarEditBtn">
                            <span>📷</span>
                        </button>
                    </div>
                    <input type="file" id="avatarInput" accept="image/*" style="display: none;">
                </div>

                <div class="profile-info">
                    <h2 class="profile-name">${this.profile.name}</h2>
                    <p class="profile-email">${this.profile.email}</p>
                    <div class="profile-level-badge">
                        <span class="profile-level-icon">🏆</span>
                        <span class="profile-level-text">${this.profile.level}</span>
                        <span class="profile-xp">${this.profile.xp} XP</span>
                    </div>
                </div>

                <div class="profile-quick-stats">
                    <div class="quick-stat">
                        <div class="quick-stat__value">${totalHabits}</div>
                        <div class="quick-stat__label">Habits</div>
                    </div>
                    <div class="quick-stat">
                        <div class="quick-stat__value">${activeStreak}</div>
                        <div class="quick-stat__label">Streak</div>
                    </div>
                    <div class="quick-stat">
                        <div class="quick-stat__value">${totalCompletions}</div>
                        <div class="quick-stat__label">Total</div>
                    </div>
                </div>
            </div>

            <div class="profile-progress-section">
                <h3 class="profile-section-title">Level Progress</h3>
                <div class="profile-xp-bar">
                    <div class="profile-xp-fill" style="width: ${(this.profile.xp % 100)}%"></div>
                </div>
                <p class="profile-xp-text">${this.profile.xp % 100}/100 XP to next level</p>
            </div>

            <form class="profile-form" id="profileForm">
                <div class="profile-form-grid">
                    <div class="form-group">
                        <label for="profileName">
                            <span class="form-label-icon">👤</span>
                            Full Name
                        </label>
                        <input type="text" id="profileName" value="${this.profile.name}" required>
                    </div>

                    <div class="form-group">
                        <label for="profileEmail">
                            <span class="form-label-icon">📧</span>
                            Email Address
                        </label>
                        <input type="email" id="profileEmail" value="${this.profile.email}" readonly>
                        <span class="form-hint">Email cannot be changed</span>
                    </div>

                    <div class="form-group">
                        <label for="profileAge">
                            <span class="form-label-icon">🎂</span>
                            Age
                        </label>
                        <input type="number" id="profileAge" value="${this.profile.age}" min="13" max="120">
                    </div>

                    <div class="form-group">
                        <label for="profileGender">
                            <span class="form-label-icon">⚧</span>
                            Gender
                        </label>
                        <select id="profileGender">
                            <option ${this.profile.gender === 'Prefer not to say' ? 'selected' : ''}>Prefer not to say</option>
                            <option ${this.profile.gender === 'Male' ? 'selected' : ''}>Male</option>
                            <option ${this.profile.gender === 'Female' ? 'selected' : ''}>Female</option>
                            <option ${this.profile.gender === 'Non-binary' ? 'selected' : ''}>Non-binary</option>
                            <option ${this.profile.gender === 'Other' ? 'selected' : ''}>Other</option>
                        </select>
                    </div>
                </div>

                <div class="form-group form-group--full">
                    <label for="profileBio">
                        <span class="form-label-icon">✍️</span>
                        Bio
                    </label>
                    <textarea id="profileBio" rows="3" placeholder="Tell us about yourself and your goals...">${this.profile.bio || ''}</textarea>
                    <span class="form-hint">Share your journey and what motivates you</span>
                </div>

                <div class="form-group form-group--full">
                    <label>
                        <span class="form-label-icon">🎯</span>
                        Your Goals
                    </label>
                    <div class="goals-container" id="goalsContainer">
                        ${this.renderGoals()}
                    </div>
                    <button type="button" class="btn-add-goal" id="addGoalBtn">
                        <span>+</span> Add Goal
                    </button>
                </div>

                <div class="profile-form-actions">
                    <button type="button" class="btn-secondary" id="cancelBtn">Cancel</button>
                    <button type="submit" class="btn-primary">
                        <span>💾</span> Save Changes
                    </button>
                </div>
            </form>
        `;
    }

    renderGoals() {
        if (!this.profile.goals || this.profile.goals.length === 0) {
            return '<p class="goals-empty">No goals added yet. Click "Add Goal" to get started!</p>';
        }

        return this.profile.goals.map((goal, index) => `
            <div class="goal-item">
                <input type="text" class="goal-input" value="${goal}" data-index="${index}">
                <button type="button" class="goal-remove" data-index="${index}">×</button>
            </div>
        `).join('');
    }

    getInitials() {
        return this.profile.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    }

    attachEventListeners() {
        // Avatar upload
        const avatarEditBtn = document.getElementById('avatarEditBtn');
        const avatarInput = document.getElementById('avatarInput');
        
        if (avatarEditBtn && avatarInput) {
            avatarEditBtn.addEventListener('click', () => avatarInput.click());
            avatarInput.addEventListener('change', (e) => this.handleAvatarUpload(e));
        }

        // Form submission
        const form = document.getElementById('profileForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmit();
            });
        }

        // Cancel button
        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.renderProfileSection());
        }

        // Add goal button
        const addGoalBtn = document.getElementById('addGoalBtn');
        if (addGoalBtn) {
            addGoalBtn.addEventListener('click', () => this.addGoal());
        }

        // Goal inputs and remove buttons
        this.attachGoalListeners();
    }

    attachGoalListeners() {
        // Remove goal buttons
        document.querySelectorAll('.goal-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.removeGoal(index);
            });
        });

        // Goal input changes
        document.querySelectorAll('.goal-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.profile.goals[index] = e.target.value;
            });
        });
    }

    handleAvatarUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.profile.avatar = e.target.result;
            this.saveProfile();
            this.renderProfileSection();
            this.attachEventListeners();
            this.showToast('Profile picture updated!', 'success');
        };
        reader.readAsDataURL(file);
    }

    handleFormSubmit() {
        // Get form values
        this.profile.name = document.getElementById('profileName').value;
        this.profile.age = document.getElementById('profileAge').value;
        this.profile.gender = document.getElementById('profileGender').value;
        this.profile.bio = document.getElementById('profileBio').value;

        // Save profile
        this.saveProfile();

        // Show success message
        this.showToast('Profile updated successfully!', 'success');

        // Update header if needed
        this.updateHeaderName();
    }

    addGoal() {
        if (!this.profile.goals) this.profile.goals = [];
        this.profile.goals.push('');
        
        const goalsContainer = document.getElementById('goalsContainer');
        goalsContainer.innerHTML = this.renderGoals();
        this.attachGoalListeners();

        // Focus on new input
        const inputs = goalsContainer.querySelectorAll('.goal-input');
        if (inputs.length > 0) {
            inputs[inputs.length - 1].focus();
        }
    }

    removeGoal(index) {
        this.profile.goals.splice(index, 1);
        const goalsContainer = document.getElementById('goalsContainer');
        goalsContainer.innerHTML = this.renderGoals();
        this.attachGoalListeners();
    }

    updateHeaderName() {
        const usernameElements = document.querySelectorAll('.header-nav__username');
        usernameElements.forEach(el => {
            const parts = el.textContent.split(' ');
            parts[0] = this.profile.name.split(' ')[0];
            el.textContent = parts.join(' ');
        });
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `profile-toast profile-toast--${type}`;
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
    if (document.querySelector('.profile-section')) {
        window.profileSection = new ProfileSection();
    }
});

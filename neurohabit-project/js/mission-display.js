// js/mission-display.js - Mission Display Components

class MissionDisplay {
    constructor() {
        this.container = null;
        this.currentUser = null;
        this.currentTribe = null;
        this.init();
    }

    init() {
        this.container = document.getElementById('missionsContainer');
        if (!this.container) return;

        this.setupEventListeners();
        this.loadUserData();
        this.renderMissions();
        
        // Auto-refresh missions every 30 seconds
        setInterval(() => {
            this.refreshMissions();
        }, 30000);
    }

    setupEventListeners() {
        // Listen for mission events
        document.addEventListener('missionJoined', (event) => {
            this.handleMissionJoined(event.detail);
        });

        document.addEventListener('missionLeft', (event) => {
            this.handleMissionLeft(event.detail);
        });

        document.addEventListener('missionProgressUpdated', (event) => {
            this.handleMissionProgressUpdated(event.detail);
        });

        document.addEventListener('missionCompleted', (event) => {
            this.handleMissionCompleted(event.detail);
        });

        document.addEventListener('tribeChanged', (event) => {
            this.handleTribeChanged(event.detail);
        });

        // Listen for user session changes
        document.addEventListener('userSessionChanged', (event) => {
            this.loadUserData();
            this.renderMissions();
        });
    }

    loadUserData() {
        if (!window.neuroTribeStorageManager) return;

        const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
        if (tribeProfile) {
            this.currentUser = {
                id: tribeProfile.userId,
                name: tribeProfile.userId, // In real app, would be display name
                tribeId: tribeProfile.currentTribe.tribeId,
                tribeName: tribeProfile.currentTribe.tribeName
            };
            this.currentTribe = tribeProfile.currentTribe;
        }
    }

    renderMissions() {
        if (!this.container || !window.missionManager) return;

        const tribeId = this.currentTribe?.tribeId;
        if (!tribeId) {
            this.renderEmptyState('Please join a tribe to see missions');
            return;
        }

        const activeMissions = window.missionManager.getTribeMissions(tribeId);
        const userMissions = this.currentUser ? 
            window.missionManager.getUserMissions(this.currentUser.id) : [];
        const availableMissions = this.currentUser ? 
            window.missionManager.getAvailableMissions(this.currentUser.id, tribeId) : [];

        if (activeMissions.length === 0) {
            this.renderEmptyState('No missions available for your tribe');
            return;
        }

        this.container.innerHTML = '';

        // Create sections
        if (userMissions.length > 0) {
            this.renderMissionSection('Your Active Missions', userMissions, 'user-missions');
        }

        if (availableMissions.length > 0) {
            this.renderMissionSection('Available Missions', availableMissions, 'available-missions');
        }

        // Show other tribe missions for reference
        const otherMissions = activeMissions.filter(mission => 
            !userMissions.includes(mission) && !availableMissions.includes(mission)
        );
        
        if (otherMissions.length > 0) {
            this.renderMissionSection('Other Tribe Missions', otherMissions, 'other-missions');
        }
    }

    renderMissionSection(title, missions, sectionId) {
        const section = document.createElement('div');
        section.className = 'mission-section';
        section.id = sectionId;

        const header = document.createElement('div');
        header.className = 'mission-section-header';
        header.innerHTML = `
            <h3 class="mission-section-title">${title}</h3>
            <span class="mission-section-count">${missions.length} mission${missions.length !== 1 ? 's' : ''}</span>
        `;

        const grid = document.createElement('div');
        grid.className = 'missions-grid';

        missions.forEach(mission => {
            const missionCard = this.createMissionCard(mission);
            grid.appendChild(missionCard);
        });

        section.appendChild(header);
        section.appendChild(grid);
        this.container.appendChild(section);
    }

    createMissionCard(mission) {
        const card = document.createElement('div');
        card.className = `mission-card ${this.getMissionCardClasses(mission)}`;
        card.dataset.missionId = mission.id;

        const isParticipating = this.currentUser && mission.isParticipating(this.currentUser.id);
        const userProgress = isParticipating ? 
            mission.getParticipant(this.currentUser.id)?.progress || 0 : 0;

        card.innerHTML = `
            ${this.renderMissionHeader(mission)}
            ${this.renderMissionProgress(mission, userProgress, isParticipating)}
            ${this.renderMissionStats(mission)}
            ${this.renderMissionParticipants(mission)}
            ${this.renderMissionRewards(mission)}
            ${this.renderMissionTimeline(mission)}
            ${this.renderMissionActions(mission, isParticipating)}
        `;

        this.attachMissionCardEvents(card, mission);
        return card;
    }

    getMissionCardClasses(mission) {
        const classes = [];
        
        if (mission.metadata?.featured) classes.push('mission-card--featured');
        if (mission.status === 'completed') classes.push('mission-card--completed');
        if (mission.hasExpired()) classes.push('mission-card--expired');
        
        return classes.join(' ');
    }

    renderMissionHeader(mission) {
        return `
            <div class="mission-header">
                <div class="mission-info">
                    <h4 class="mission-title">${mission.title}</h4>
                    <p class="mission-description">${mission.description}</p>
                </div>
                <div class="mission-type-badge mission-type-badge--${mission.type}">
                    ${mission.type}
                </div>
            </div>
        `;
    }

    renderMissionProgress(mission, userProgress, isParticipating) {
        const overallProgress = mission.progress.overallCompletion;
        const progressToShow = isParticipating ? userProgress : overallProgress;
        const progressLabel = isParticipating ? 'Your Progress' : 'Team Progress';

        return `
            <div class="mission-progress">
                <div class="mission-progress-header">
                    <span class="mission-progress-label">${progressLabel}</span>
                    <span class="mission-progress-percentage">${Math.round(progressToShow)}%</span>
                </div>
                <div class="mission-progress-bar">
                    <div class="mission-progress-fill" style="width: ${progressToShow}%"></div>
                </div>
            </div>
        `;
    }

    renderMissionStats(mission) {
        const daysRemaining = mission.getDaysRemaining();
        const participantCount = mission.participants.length;
        const completionRate = mission.engagement.completionRate;

        return `
            <div class="mission-stats">
                <div class="mission-stat">
                    <span class="mission-stat-value">${daysRemaining}</span>
                    <span class="mission-stat-label">Days Left</span>
                </div>
                <div class="mission-stat">
                    <span class="mission-stat-value">${participantCount}</span>
                    <span class="mission-stat-label">Participants</span>
                </div>
                <div class="mission-stat">
                    <span class="mission-stat-value">${completionRate}%</span>
                    <span class="mission-stat-label">Completion</span>
                </div>
            </div>
        `;
    }

    renderMissionParticipants(mission) {
        if (mission.participants.length === 0) {
            return `
                <div class="mission-participants">
                    <div class="mission-participants-header">
                        <span class="mission-participants-title">Participants</span>
                        <span class="mission-participants-count">Be the first to join!</span>
                    </div>
                </div>
            `;
        }

        const participantsToShow = mission.participants.slice(0, 8); // Show max 8 avatars
        const remainingCount = Math.max(0, mission.participants.length - 8);

        const participantAvatars = participantsToShow.map(participant => {
            const initials = this.getUserInitials(participant.userName);
            const statusClass = participant.completed ? 'completed' : 'active';
            
            return `
                <div class="mission-participant-avatar mission-participant-avatar--${statusClass}" 
                     title="${participant.userName} - ${Math.round(participant.progress)}% complete">
                    ${initials}
                </div>
            `;
        }).join('');

        const remainingIndicator = remainingCount > 0 ? 
            `<div class="mission-participant-avatar" title="${remainingCount} more participants">+${remainingCount}</div>` : '';

        return `
            <div class="mission-participants">
                <div class="mission-participants-header">
                    <span class="mission-participants-title">Participants</span>
                    <span class="mission-participants-count">${mission.participants.length} joined</span>
                </div>
                <div class="mission-participants-list">
                    ${participantAvatars}
                    ${remainingIndicator}
                </div>
            </div>
        `;
    }

    renderMissionRewards(mission) {
        const rewards = [];
        
        if (mission.rewards.xpReward > 0) {
            rewards.push(`
                <div class="mission-reward-item">
                    <span class="mission-reward-icon">⚡</span>
                    <span>${mission.rewards.xpReward} XP</span>
                </div>
            `);
        }

        if (mission.rewards.badges && mission.rewards.badges.length > 0) {
            mission.rewards.badges.forEach(badgeId => {
                const badge = window.missionManager?.getBadgeById(badgeId);
                if (badge) {
                    rewards.push(`
                        <div class="mission-reward-item">
                            <span class="mission-reward-icon">${badge.icon}</span>
                            <span>${badge.name}</span>
                        </div>
                    `);
                }
            });
        }

        if (rewards.length === 0) return '';

        return `
            <div class="mission-rewards">
                <div class="mission-rewards-title">
                    <span>🏆</span> Rewards
                </div>
                <div class="mission-rewards-list">
                    ${rewards.join('')}
                </div>
            </div>
        `;
    }

    renderMissionTimeline(mission) {
        const totalDays = mission.duration.totalDays;
        const daysRemaining = mission.getDaysRemaining();
        const daysElapsed = totalDays - daysRemaining;
        const timeProgress = Math.max(0, Math.min(100, (daysElapsed / totalDays) * 100));

        return `
            <div class="mission-timeline">
                <div class="mission-timeline-header">
                    <span class="mission-timeline-title">Timeline</span>
                    <span class="mission-timeline-remaining">${daysRemaining} days remaining</span>
                </div>
                <div class="mission-timeline-bar">
                    <div class="mission-timeline-progress" style="width: ${timeProgress}%"></div>
                </div>
            </div>
        `;
    }

    renderMissionActions(mission, isParticipating) {
        const isExpired = mission.hasExpired();
        const isCompleted = mission.status === 'completed';
        const canJoin = !isParticipating && !isExpired && !isCompleted && 
                       mission.participants.length < 20; // Max participants

        if (isCompleted) {
            return `
                <div class="mission-actions">
                    <button class="mission-action-btn mission-action-btn--secondary" disabled>
                        <span>✅</span> Completed
                    </button>
                </div>
            `;
        }

        if (isExpired) {
            return `
                <div class="mission-actions">
                    <button class="mission-action-btn mission-action-btn--secondary" disabled>
                        <span>⏰</span> Expired
                    </button>
                </div>
            `;
        }

        if (isParticipating) {
            return `
                <div class="mission-actions">
                    <button class="mission-action-btn mission-action-btn--secondary" 
                            onclick="missionDisplay.showMissionDetails('${mission.id}')">
                        <span>📊</span> View Progress
                    </button>
                    <button class="mission-action-btn mission-action-btn--danger" 
                            onclick="missionDisplay.leaveMission('${mission.id}')">
                        <span>🚪</span> Leave
                    </button>
                </div>
            `;
        }

        if (canJoin) {
            return `
                <div class="mission-actions">
                    <button class="mission-action-btn mission-action-btn--primary" 
                            onclick="missionDisplay.joinMission('${mission.id}')">
                        <span>🚀</span> Join Mission
                    </button>
                    <button class="mission-action-btn mission-action-btn--secondary" 
                            onclick="missionDisplay.showMissionDetails('${mission.id}')">
                        <span>ℹ️</span> Details
                    </button>
                </div>
            `;
        }

        return `
            <div class="mission-actions">
                <button class="mission-action-btn mission-action-btn--secondary" 
                        onclick="missionDisplay.showMissionDetails('${mission.id}')">
                    <span>👀</span> View Only
                </button>
            </div>
        `;
    }

    attachMissionCardEvents(card, mission) {
        // Add hover effects and click handlers
        card.addEventListener('mouseenter', () => {
            this.handleMissionCardHover(card, mission);
        });

        card.addEventListener('mouseleave', () => {
            this.handleMissionCardLeave(card, mission);
        });
    }

    handleMissionCardHover(card, mission) {
        // Add subtle animation or highlight effect
        card.style.transform = 'translateY(-2px)';
    }

    handleMissionCardLeave(card, mission) {
        // Remove hover effects
        card.style.transform = '';
    }

    // Mission action handlers
    joinMission(missionId) {
        if (!this.currentUser || !window.missionManager) return;

        try {
            const success = window.missionManager.joinMission(
                missionId, 
                this.currentUser.id, 
                this.currentUser.name
            );

            if (success) {
                this.showNotification('Successfully joined mission!', 'success');
                this.renderMissions(); // Refresh display
            }
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    leaveMission(missionId) {
        if (!this.currentUser || !window.missionManager) return;

        if (!confirm('Are you sure you want to leave this mission?')) return;

        try {
            const success = window.missionManager.leaveMission(missionId, this.currentUser.id);

            if (success) {
                this.showNotification('Left mission successfully', 'info');
                this.renderMissions(); // Refresh display
            }
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    showMissionDetails(missionId) {
        const mission = window.missionManager?.findMissionById(missionId);
        if (!mission) return;

        // Create and show mission details modal
        this.showMissionModal(mission);
    }

    showMissionModal(mission) {
        const modal = document.createElement('div');
        modal.className = 'mission-modal-overlay';
        modal.innerHTML = `
            <div class="mission-modal">
                <div class="mission-modal-header">
                    <h3>${mission.title}</h3>
                    <button class="mission-modal-close" onclick="this.closest('.mission-modal-overlay').remove()">×</button>
                </div>
                <div class="mission-modal-content">
                    <p><strong>Description:</strong> ${mission.description}</p>
                    <p><strong>Type:</strong> ${mission.type}</p>
                    <p><strong>Duration:</strong> ${mission.duration.totalDays} days</p>
                    <p><strong>Participants:</strong> ${mission.participants.length}</p>
                    
                    ${this.renderMissionLeaderboard(mission)}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    renderMissionLeaderboard(mission) {
        if (mission.participants.length === 0) {
            return '<p>No participants yet.</p>';
        }

        const leaderboard = window.missionManager?.generateMissionLeaderboard(mission.id) || [];
        
        const leaderboardItems = leaderboard.slice(0, 10).map(entry => {
            const rankClass = entry.rank <= 3 ? 
                ['', 'gold', 'silver', 'bronze'][entry.rank] : '';
            
            return `
                <div class="mission-leaderboard-item">
                    <div class="mission-leaderboard-rank mission-leaderboard-rank--${rankClass}">
                        ${entry.rank}
                    </div>
                    <div class="mission-leaderboard-user">${entry.userName}</div>
                    <div class="mission-leaderboard-progress">${Math.round(entry.progress)}%</div>
                </div>
            `;
        }).join('');

        return `
            <div class="mission-leaderboard">
                <div class="mission-leaderboard-header">
                    <div class="mission-leaderboard-title">
                        <span>🏆</span> Leaderboard
                    </div>
                </div>
                <div class="mission-leaderboard-list">
                    ${leaderboardItems}
                </div>
            </div>
        `;
    }

    // Event handlers
    handleMissionJoined(detail) {
        this.showNotification(`Joined mission: ${detail.mission.title}`, 'success');
        this.renderMissions();
    }

    handleMissionLeft(detail) {
        this.showNotification(`Left mission: ${detail.mission.title}`, 'info');
        this.renderMissions();
    }

    handleMissionProgressUpdated(detail) {
        // Update progress bar animation
        const card = document.querySelector(`[data-mission-id="${detail.missionId}"]`);
        if (card) {
            const progressBar = card.querySelector('.mission-progress-fill');
            const progressText = card.querySelector('.mission-progress-percentage');
            
            if (progressBar && progressText) {
                progressBar.style.width = `${detail.progress}%`;
                progressText.textContent = `${Math.round(detail.progress)}%`;
                
                // Add animation class
                card.classList.add('mission-progress-update');
                setTimeout(() => {
                    card.classList.remove('mission-progress-update');
                }, 600);
            }
        }
    }

    handleMissionCompleted(detail) {
        this.showNotification(`Mission completed: ${detail.mission.title}! 🎉`, 'success');
        
        // Add celebration animation
        const card = document.querySelector(`[data-mission-id="${detail.missionId}"]`);
        if (card) {
            card.classList.add('mission-completion-celebration');
            setTimeout(() => {
                this.renderMissions(); // Refresh to show completed state
            }, 1000);
        }
    }

    handleTribeChanged(detail) {
        this.loadUserData();
        this.renderMissions();
    }

    // Utility methods
    getUserInitials(userName) {
        return userName.split(' ')
            .map(name => name.charAt(0).toUpperCase())
            .join('')
            .substring(0, 2);
    }

    refreshMissions() {
        // Check for expired missions
        if (window.missionManager) {
            window.missionManager.checkExpiredMissions();
            window.missionManager.autoGenerateNewMissions();
        }
        
        this.renderMissions();
    }

    renderEmptyState(message) {
        this.container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state__icon">🚀</div>
                <h3 class="empty-state__title">No missions available</h3>
                <p class="empty-state__subtitle">${message}</p>
            </div>
        `;
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.textContent = message;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Create global instance
window.missionDisplay = new MissionDisplay();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MissionDisplay;
}
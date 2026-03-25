// js/neurotribe-init.js

/**
 * NeuroTribe Page Initialization
 * Integrates with tribe management system and data models
 */

class NeuroTribeInit {
    constructor() {
        this.tribeProfile = null;
        this.currentTribe = null;
        this.init();
    }

    init() {
        // Show basic content immediately
        this.showBasicContent();
        
        // Wait for dependencies to load
        this.waitForDependencies().then(() => {
            this.initializeTribeSystem();
            this.initializeCommunityFeed();
            this.initializeReflectionComposer();
            this.initializeLeaderboardSystem();
            this.initializeGamificationSystems();
            this.initializeEngagementSystems();
            this.initializeEventListeners();
            this.loadInitialData();
            this.updateUI();
        });
    }

    // Wait for required dependencies
    async waitForDependencies() {
        const maxWait = 2000; // Reduced to 2 seconds
        const startTime = Date.now();
        
        // Show loading state
        this.showLoadingState();
        
        // Only wait for essential dependencies
        while (Date.now() - startTime < maxWait) {
            if (window.tribeManager && 
                window.neuroTribeStorageManager && 
                window.UserTribeProfile) {
                
                // Hide loading state
                this.hideLoadingState();
                return;
            }
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        
        console.warn('Some NeuroTribe dependencies may not be loaded, continuing anyway');
        this.hideLoadingState();
    }

    // Show loading state for NeuroTribe components
    showLoadingState() {
        document.body.classList.add('neurotribe-loading');
        
        // Add loading states to main sections
        const sections = [
            '.community-feed',
            '.mission-center', 
            '.leaderboard',
            '.tribe-members'
        ];
        
        sections.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.classList.add('content-loading');
            }
        });
        
        // Immediately show some basic content to prevent blank page
        this.showBasicContent();
    }

    // Hide loading state
    hideLoadingState() {
        document.body.classList.remove('neurotribe-loading');
        document.body.classList.add('neurotribe-loaded');
        
        // Remove loading states and add loaded states
        const sections = [
            '.community-feed',
            '.mission-center',
            '.leaderboard', 
            '.tribe-members'
        ];
        
        sections.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.classList.remove('content-loading');
                element.classList.add('content-loaded');
            }
        });
        
        // Remove loaded class after animation
        setTimeout(() => {
            document.body.classList.remove('neurotribe-loaded');
        }, 500);
    }

    // Initialize tribe system
    initializeTribeSystem() {
        try {
            // Ensure user has tribe profile
            if (window.userSession?.currentUser && window.tribeManager) {
                window.tribeManager.ensureUserHasTribeProfile(window.userSession.currentUser);
            }
            
            // Load user's tribe profile
            if (window.neuroTribeStorageManager) {
                this.tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
            }
            
            if (this.tribeProfile?.currentTribe?.tribeId && window.tribeManager) {
                this.currentTribe = window.tribeManager.getTribeById(this.tribeProfile.currentTribe.tribeId);
            }
            
            // If no tribe profile exists, create a default one
            if (!this.tribeProfile) {
                this.createDefaultTribeProfile();
            }
            
            console.log('NeuroTribe system initialized', {
                profile: this.tribeProfile,
                tribe: this.currentTribe
            });
        } catch (error) {
            console.error('Error initializing tribe system:', error);
            // Create fallback tribe profile
            this.createDefaultTribeProfile();
        }
    }

    // Initialize community feed system
    initializeCommunityFeed() {
        try {
            // Initialize the community feed manager if available
            if (window.CommunityFeedManager) {
                this.communityFeedManager = new window.CommunityFeedManager();
                window.communityFeedManager = this.communityFeedManager;
                console.log('Community feed system initialized');
            } else {
                console.log('Community feed manager not available, using basic feed');
            }
        } catch (error) {
            console.error('Error initializing community feed:', error);
        }
    }

    // Initialize reflection composer system
    initializeReflectionComposer() {
        try {
            // Initialize the reflection composer if available
            if (window.ReflectionComposer) {
                this.reflectionComposer = new window.ReflectionComposer();
                window.reflectionComposer = this.reflectionComposer;
                console.log('Reflection composer system initialized');
            } else {
                console.log('Reflection composer not available');
            }
        } catch (error) {
            console.error('Error initializing reflection composer:', error);
        }
    }

    // Initialize leaderboard system
    initializeLeaderboardSystem() {
        try {
            // The leaderboard system is initialized automatically
            // We just need to trigger initial data load
            if (window.leaderboardSystem) {
                window.leaderboardSystem.refreshLeaderboards();
                console.log('Leaderboard system initialized');
            } else {
                console.log('Leaderboard system not available, using sample data');
            }
        } catch (error) {
            console.error('Error initializing leaderboard system:', error);
        }
    }

    // Initialize gamification systems
    initializeGamificationSystems() {
        try {
            // The gamification integration is initialized automatically via its own DOMContentLoaded listener
            // We just need to wait for it to be available
            const checkGamification = () => {
                if (window.gamificationIntegration) {
                    console.log('Gamification systems integrated successfully');
                    
                    // Connect with tribe profile for initial data
                    if (this.tribeProfile) {
                        this.syncGamificationData();
                    }
                } else {
                    setTimeout(checkGamification, 100);
                }
            };
            
            checkGamification();
            
        } catch (error) {
            console.error('Error initializing gamification systems:', error);
        }
    }

    // Initialize engagement and reactivation systems
    initializeEngagementSystems() {
        try {
            // Engagement monitoring is initialized automatically
            if (window.engagementMonitor) {
                console.log('Engagement monitoring system initialized');
                
                // Record initial page visit
                window.engagementMonitor.recordActivity('page_view');
            }
            
            // Engagement UI is initialized automatically
            if (window.engagementUI) {
                console.log('Engagement UI system initialized');
            }
            
            // Proactive suggestions system is initialized automatically
            if (window.proactiveSuggestions) {
                console.log('Proactive suggestions system initialized');
                
                // Trigger initial suggestion check after a delay
                setTimeout(() => {
                    window.proactiveSuggestions.checkForSuggestionOpportunities();
                }, 5000); // 5 second delay to allow page to fully load
            }
            
            // Suggestions UI is initialized automatically
            if (window.suggestionsUI) {
                console.log('Suggestions UI system initialized');
            }
            
        } catch (error) {
            console.error('Error initializing engagement systems:', error);
        }
    }

    // Sync gamification data with tribe profile
    syncGamificationData() {
        if (!window.gamificationIntegration || !this.tribeProfile) return;
        
        try {
            // Update gamification user data with tribe profile stats
            const userData = {
                encouragementsGiven: this.tribeProfile.communityStats.totalEncouragements,
                reflectionsShared: this.tribeProfile.communityStats.reflectionsShared,
                missionsCompleted: this.tribeProfile.communityStats.missionsCompleted,
                tribesJoined: 1, // At least current tribe
                longestTribeMembership: Math.floor((Date.now() - new Date(this.tribeProfile.currentTribe.joinDate).getTime()) / (1000 * 60 * 60 * 24))
            };
            
            // Update badge system with current data
            if (window.gamificationIntegration.badgeSystem) {
                window.gamificationIntegration.badgeSystem.updateUserData(userData);
            }
            
            console.log('Gamification data synced with tribe profile');
        } catch (error) {
            console.error('Error syncing gamification data:', error);
        }
    }

    // Initialize event listeners for NeuroTribe page elements
    initializeEventListeners() {
        // Switch Tribe button
        const switchTribeBtn = document.getElementById('switchTribeBtn');
        if (switchTribeBtn) {
            switchTribeBtn.addEventListener('click', () => this.handleSwitchTribe());
        }
        
        // Refresh Feed button
        const refreshFeedBtn = document.getElementById('refreshFeedBtn');
        if (refreshFeedBtn) {
            refreshFeedBtn.addEventListener('click', () => this.handleRefreshFeed());
        }
        
        // Share Reflection buttons
        const shareReflectionBtn = document.getElementById('shareReflectionBtn');
        const firstReflectionBtn = document.getElementById('firstReflectionBtn');
        
        if (shareReflectionBtn) {
            shareReflectionBtn.addEventListener('click', () => this.handleShareReflection());
        }
        
        if (firstReflectionBtn) {
            firstReflectionBtn.addEventListener('click', () => this.handleShareReflection());
        }

        // Listen for tribe changes
        document.addEventListener('tribeChanged', (event) => {
            this.handleTribeChanged(event.detail);
        });

        // Listen for user session changes
        document.addEventListener('userSessionChanged', (event) => {
            this.handleUserSessionChanged(event.detail.user);
        });

        // Listen for theme changes
        document.addEventListener('themeChanged', (event) => {
            this.handleThemeChanged(event.detail);
        });

        // Add event listeners for feed interactions
        this.addFeedEventListeners();

        // Add event listeners for member interactions
        this.addMemberEventListeners();
    }

    // Handle switch tribe action
    handleSwitchTribe() {
        try {
            if (!this.tribeProfile) {
                alert('Please log in to switch tribes.');
                return;
            }

            if (!this.tribeProfile.canSwitchTribe()) {
                const daysRemaining = this.tribeProfile.getDaysUntilSwitchAllowed();
                alert(`You can switch tribes in ${daysRemaining} days. Tribe switching has a 30-day cooldown.`);
                return;
            }

            // Get tribe recommendations
            const recommendations = window.tribeManager.getTribeRecommendations(this.tribeProfile.userId);
            
            // Show tribe selection modal (simplified for now)
            this.showTribeSelectionDialog(recommendations);
            
        } catch (error) {
            console.error('Error handling tribe switch:', error);
            alert('Unable to switch tribes at this time.');
        }
    }

    // Show tribe selection dialog
    showTribeSelectionDialog(recommendations) {
        const currentTribeId = this.tribeProfile.currentTribe.tribeId;
        const availableTribes = recommendations.filter(tribe => tribe.id !== currentTribeId);
        
        if (availableTribes.length === 0) {
            alert('No other tribes available.');
            return;
        }

        // Create simple selection dialog
        let message = 'Choose your new tribe:\n\n';
        availableTribes.slice(0, 3).forEach((tribe, index) => {
            message += `${index + 1}. ${tribe.name} - ${tribe.description}\n`;
            if (tribe.matchReasons.length > 0) {
                message += `   Match: ${tribe.matchReasons[0]}\n`;
            }
            message += '\n';
        });

        const choice = prompt(message + 'Enter the number of your choice (1-3):');
        const choiceIndex = parseInt(choice) - 1;
        
        if (choiceIndex >= 0 && choiceIndex < availableTribes.length) {
            const selectedTribe = availableTribes[choiceIndex];
            this.confirmTribeSwitch(selectedTribe);
        }
    }

    // Confirm tribe switch
    confirmTribeSwitch(newTribe) {
        const confirmed = confirm(
            `Switch to ${newTribe.name}?\n\n` +
            `${newTribe.description}\n\n` +
            'You won\'t be able to switch again for 30 days.'
        );

        if (confirmed) {
            try {
                window.tribeManager.switchTribe(newTribe.id);
                alert(`Welcome to the ${newTribe.name}!`);
                
                // Refresh the page data
                this.initializeTribeSystem();
                this.updateUI();
                
            } catch (error) {
                console.error('Error switching tribe:', error);
                alert('Failed to switch tribes. Please try again.');
            }
        }
    }

    // Handle refresh feed action
    handleRefreshFeed() {
        console.log('Feed refresh requested');
        
        // Add loading state
        const refreshBtn = document.getElementById('refreshFeedBtn');
        if (refreshBtn) {
            const originalContent = refreshBtn.innerHTML;
            refreshBtn.innerHTML = '<span>⏳</span>';
            refreshBtn.disabled = true;
            
            // Simulate refresh delay and update feed
            setTimeout(() => {
                this.refreshFeedData();
                refreshBtn.innerHTML = originalContent;
                refreshBtn.disabled = false;
                console.log('Feed refreshed');
            }, 1000);
        }
    }

    // Refresh feed data
    refreshFeedData() {
        // This will be expanded when feed system is implemented
        if (this.tribeProfile) {
            this.tribeProfile.updateLastEngagement();
            window.neuroTribeStorageManager.saveTribeProfile(this.tribeProfile);
        }
    }

    // Handle share reflection action (now handled by ReflectionComposer)
    async handleShareReflection() {
        // The ReflectionComposer handles this automatically via event listeners
        // This method is kept for compatibility but the composer will handle the action
        console.log('Share reflection action triggered - handled by ReflectionComposer');
    }

    // Handle tribe changed event
    handleTribeChanged(detail) {
        console.log('Tribe changed:', detail);
        this.initializeTribeSystem();
        this.updateUI();
    }

    // Handle user session changed event
    handleUserSessionChanged(user) {
        if (user) {
            this.initializeTribeSystem();
            this.updateUI();
        }
    }

    // Load initial data for the page
    loadInitialData() {
        console.log('Loading NeuroTribe data...');
        
        try {
            // Load feed items
            const feedItems = window.neuroTribeStorageManager.loadFeedItems();
            console.log(`Loaded ${feedItems.length} feed items`);
            
            // Load missions
            const missions = window.neuroTribeStorageManager.loadMissions();
            console.log(`Loaded ${missions.length} missions`);
            
            // Update stats
            if (this.tribeProfile) {
                this.updateStats();
            }
            
            // Simulate some tribe activity for demo
            if (this.currentTribe) {
                window.tribeManager.simulateTribeActivity(this.currentTribe.id);
            }
            
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    // Update stats display
    updateStats() {
        if (!this.tribeProfile) return;
        
        const stats = {
            encouragementsGiven: this.tribeProfile.communityStats.totalEncouragements,
            reflectionsShared: this.tribeProfile.communityStats.reflectionsShared,
            missionsCompleted: this.tribeProfile.communityStats.missionsCompleted,
            tribeXP: this.tribeProfile.currentTribe.tribeXP
        };
        
        const statElements = {
            'encouragements-given': stats.encouragementsGiven,
            'reflections-shared': stats.reflectionsShared,
            'missions-completed': stats.missionsCompleted,
            'tribe-xp': stats.tribeXP
        };
        
        Object.entries(statElements).forEach(([statName, value]) => {
            const element = document.querySelector(`[data-stat="${statName}"]`);
            if (element) {
                element.textContent = value;
            }
        });
    }

    // Update UI with current tribe information
    updateUI() {
        try {
            this.updateStats();
            this.updateTribeDisplay();
            this.updateMembershipLevel();
            this.updateTribeTheming();
            
        } catch (error) {
            console.error('Error updating UI:', error);
        }
    }

    // Update tribe display elements
    updateTribeDisplay() {
        if (!this.currentTribe || !this.tribeProfile) return;

        // Update tribe name
        const tribeNameElements = document.querySelectorAll('[data-tribe="name"]');
        tribeNameElements.forEach(element => {
            element.textContent = this.currentTribe.name;
        });

        // Update tribe description
        const tribeDescElements = document.querySelectorAll('[data-tribe="description"]');
        tribeDescElements.forEach(element => {
            element.textContent = this.currentTribe.description;
        });

        // Update tribe color/theme
        const tribeElements = document.querySelectorAll('[data-tribe="color"]');
        tribeElements.forEach(element => {
            element.style.background = this.currentTribe.gradient;
        });

        // Update tribe icon
        const tribeIconElements = document.querySelectorAll('[data-tribe="icon"]');
        tribeIconElements.forEach(element => {
            element.textContent = this.currentTribe.icon;
        });
    }

    // Update membership level display
    updateMembershipLevel() {
        if (!this.tribeProfile) return;

        const membershipLevel = this.tribeProfile.currentTribe.membershipLevel;
        const membershipElements = document.querySelectorAll('[data-membership="level"]');
        
        membershipElements.forEach(element => {
            element.textContent = membershipLevel.charAt(0).toUpperCase() + membershipLevel.slice(1);
        });

        // Update membership badge/indicator
        const membershipBadges = document.querySelectorAll('[data-membership="badge"]');
        membershipBadges.forEach(element => {
            element.className = `membership-badge membership-badge--${membershipLevel}`;
        });
    }

    // Update tribe theming
    updateTribeTheming() {
        if (!this.currentTribe || !window.tribeBadgeSystem) return;

        try {
            // Apply tribe theme to the page
            window.tribeBadgeSystem.applyTribeTheme(this.currentTribe);
            
            // Update tribe badge in header
            const tribeBadgeContainer = document.querySelector('[data-tribe-badge="header"]');
            if (tribeBadgeContainer) {
                window.tribeBadgeSystem.renderTribeBadge(tribeBadgeContainer, this.currentTribe, {
                    showStats: true,
                    animated: true,
                    size: 'large'
                });
            }
            
            // Update tribe stats in header
            this.updateTribeHeaderStats();
            
            // Apply tribe theming to existing elements
            const feedItems = document.querySelectorAll('.feed-item');
            feedItems.forEach(item => {
                item.classList.add('tribe-themed');
            });
            
            const missionCards = document.querySelectorAll('.mission-card');
            missionCards.forEach(card => {
                card.classList.add('tribe-themed');
            });
            
            const leaderboardItems = document.querySelectorAll('.leaderboard-item');
            leaderboardItems.forEach(item => {
                item.classList.add('tribe-themed');
            });
            
            console.log('Tribe theming updated for:', this.currentTribe.name);
            
        } catch (error) {
            console.error('Error updating tribe theming:', error);
        }
    }

    // Update tribe header stats with real data
    updateTribeHeaderStats() {
        if (!window.leaderboardSystem || !this.tribeProfile) return;

        try {
            // Get leaderboard data for member count
            const leaderboardData = window.leaderboardSystem.getLeaderboardData('tribe');
            const memberCount = leaderboardData.length;
            
            // Get current user's rank
            const userRank = window.leaderboardSystem.getCurrentUserRank('tribe') || '?';
            
            // Get tribe XP
            const tribeXP = this.tribeProfile.currentTribe.tribeXP || 0;
            
            // Update stat elements
            const memberCountElement = document.querySelector('[data-stat="member-count"]');
            if (memberCountElement) {
                memberCountElement.textContent = memberCount;
            }
            
            const userRankElement = document.querySelector('[data-stat="user-rank"]');
            if (userRankElement) {
                userRankElement.textContent = userRank;
            }
            
            const tribeXPElement = document.querySelector('[data-stat="tribe-xp"]');
            if (tribeXPElement) {
                tribeXPElement.textContent = tribeXP;
            }
            
        } catch (error) {
            console.error('Error updating tribe header stats:', error);
        }
    }

    // Get current tribe profile (public method)
    getTribeProfile() {
        return this.tribeProfile;
    }

    // Get current tribe (public method)
    getCurrentTribe() {
        return this.currentTribe;
    }

    // Show basic content immediately to prevent blank page
    showBasicContent() {
        // Create a default tribe if none exists
        if (!this.currentTribe) {
            this.currentTribe = {
                id: 'focus',
                name: 'Focus Tribe',
                color: '#2563eb',
                gradient: 'linear-gradient(135deg, #2563eb, #0891b2)',
                description: 'Concentration, deep work, and mindfulness habits',
                icon: '🎯'
            };
        }
        
        // Show default tribe badge
        this.showDefaultTribeBadge();
        
        // Show sample feed content
        this.showSampleFeedContent();
        
        // Show sample leaderboard
        this.showSampleLeaderboard();
        
        // Show sample members
        this.showSampleMembers();
        
        // Apply basic theming
        this.applyBasicTheming();
    }

    // Create default tribe profile for new users
    createDefaultTribeProfile() {
        try {
            const defaultTribe = window.tribeManager?.availableTribes?.[0] || {
                id: 'focus',
                name: 'Focus Tribe',
                color: '#2563eb',
                gradient: 'linear-gradient(135deg, #2563eb, #0891b2)',
                description: 'Concentration, deep work, and mindfulness habits',
                icon: '🎯'
            };

            this.currentTribe = defaultTribe;
            
            // Create basic tribe profile
            this.tribeProfile = {
                userId: window.userSession?.currentUser?.id || 'demo-user',
                currentTribe: {
                    tribeId: defaultTribe.id,
                    joinDate: new Date().toISOString(),
                    membershipLevel: 'member',
                    tribeXP: 25
                },
                communityStats: {
                    totalEncouragements: 0,
                    reflectionsShared: 0,
                    missionsCompleted: 0
                }
            };

            // Save to storage if available
            if (window.neuroTribeStorageManager) {
                window.neuroTribeStorageManager.saveTribeProfile(this.tribeProfile);
            }

            console.log('Created default tribe profile:', this.tribeProfile);
        } catch (error) {
            console.error('Error creating default tribe profile:', error);
        }
    }

    // Show default tribe badge
    showDefaultTribeBadge() {
        const tribeBadgeContainer = document.querySelector('[data-tribe-badge="header"]');
        console.log('Tribe badge container found:', tribeBadgeContainer);
        console.log('Current tribe:', this.currentTribe);
        
        if (!tribeBadgeContainer) {
            console.error('Tribe badge container not found');
            return;
        }
        
        if (!this.currentTribe) {
            console.error('No current tribe set');
            return;
        }

        tribeBadgeContainer.innerHTML = `
            <div class="tribe-badge tribe-badge--animated" data-tribe="${this.currentTribe.id}">
                <div class="tribe-badge__icon tribe-badge__icon--large">
                    ${this.currentTribe.icon}
                    <div class="tribe-badge__glow"></div>
                </div>
                <div class="tribe-badge__info">
                    <div class="tribe-badge__name">${this.currentTribe.name}</div>
                    <div class="tribe-badge__description">${this.currentTribe.description}</div>
                    <div class="tribe-badge__membership">
                        <span class="membership-badge membership-badge--member">Member</span>
                        <span class="membership-duration">New Member</span>
                    </div>
                </div>
            </div>
        `;
        
        console.log('Tribe badge rendered successfully');
    }

    // Show sample feed content
    showSampleFeedContent() {
        const feedContainer = document.getElementById('communityFeed');
        console.log('Feed container found:', feedContainer);
        
        if (!feedContainer) {
            console.error('Feed container not found');
            return;
        }

        const sampleFeedItems = [
            {
                id: 1,
                author: 'Alex M.',
                content: 'Just completed my morning meditation! Feeling centered and ready for the day. 🧘‍♂️',
                timestamp: '2 hours ago',
                encouragements: 5,
                type: 'reflection'
            },
            {
                id: 2,
                author: 'Sarah K.',
                content: 'Week 3 of consistent journaling complete! The habit is really starting to stick. 📝',
                timestamp: '4 hours ago',
                encouragements: 8,
                type: 'milestone'
            },
            {
                id: 3,
                author: 'Mike R.',
                content: 'Shared a focus technique that helped me get through a challenging work session today.',
                timestamp: '6 hours ago',
                encouragements: 12,
                type: 'tip'
            }
        ];

        // Remove any existing empty state
        const existingEmptyState = feedContainer.querySelector('.empty-state');
        if (existingEmptyState) {
            existingEmptyState.remove();
        }
        
        feedContainer.innerHTML = sampleFeedItems.map(item => `
            <div class="feed-item tribe-themed" data-feed-item="${item.id}">
                <div class="feed-item__header">
                    <div class="feed-item__author">
                        <div class="feed-item__avatar">${item.author.charAt(0)}</div>
                        <div class="feed-item__author-info">
                            <div class="feed-item__author-name">${item.author}</div>
                            <div class="feed-item__timestamp">${item.timestamp}</div>
                        </div>
                    </div>
                    <div class="feed-item__type feed-item__type--${item.type}">
                        ${item.type === 'reflection' ? '💭' : item.type === 'milestone' ? '🎯' : '💡'}
                    </div>
                </div>
                <div class="feed-item__content">
                    ${item.content}
                </div>
                <div class="feed-item__actions">
                    <button class="feed-action feed-action--encourage" data-action="encourage" data-item="${item.id}">
                        <span class="feed-action__icon">👏</span>
                        <span class="feed-action__count">${item.encouragements}</span>
                    </button>
                    <button class="feed-action feed-action--comment" data-action="comment" data-item="${item.id}">
                        <span class="feed-action__icon">💬</span>
                        <span class="feed-action__text">Comment</span>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Show sample leaderboard
    showSampleLeaderboard() {
        const leaderboardContainer = document.getElementById('leaderboardContainer');
        if (!leaderboardContainer) return;
        
        // Remove any existing empty state
        const existingEmptyState = leaderboardContainer.querySelector('.empty-state');
        if (existingEmptyState) {
            existingEmptyState.remove();
        }

        const sampleLeaderboard = [
            { name: 'Emma S.', xp: 1250, rank: 1, streak: 15 },
            { name: 'David L.', xp: 1180, rank: 2, streak: 12 },
            { name: 'You', xp: 850, rank: 15, streak: 3, isCurrentUser: true },
            { name: 'Lisa P.', xp: 820, rank: 16, streak: 8 },
            { name: 'Tom W.', xp: 780, rank: 17, streak: 5 }
        ];

        leaderboardContainer.innerHTML = sampleLeaderboard.map(member => `
            <div class="leaderboard-item ${member.isCurrentUser ? 'leaderboard-item--current-user' : ''}" data-rank="${member.rank}">
                <div class="leaderboard-item__rank">#${member.rank}</div>
                <div class="leaderboard-item__avatar">${member.name.charAt(0)}</div>
                <div class="leaderboard-item__info">
                    <div class="leaderboard-item__name">${member.name}</div>
                    <div class="leaderboard-item__stats">
                        <span class="leaderboard-item__xp">${member.xp} XP</span>
                        <span class="leaderboard-item__streak">${member.streak} day streak</span>
                    </div>
                </div>
                ${member.rank <= 3 ? `<div class="leaderboard-item__badge">${member.rank === 1 ? '🥇' : member.rank === 2 ? '🥈' : '🥉'}</div>` : ''}
            </div>
        `).join('');
    }

    // Show sample members
    showSampleMembers() {
        const membersPreview = document.getElementById('membersPreview');
        if (!membersPreview) return;
        
        // Remove any existing empty state
        const existingEmptyState = membersPreview.querySelector('.empty-state');
        if (existingEmptyState) {
            existingEmptyState.remove();
        }

        const sampleMembers = [
            { name: 'Alex M.', status: 'online', avatar: 'A' },
            { name: 'Sarah K.', status: 'active', avatar: 'S' },
            { name: 'Mike R.', status: 'online', avatar: 'M' },
            { name: 'Emma S.', status: 'active', avatar: 'E' },
            { name: 'David L.', status: 'online', avatar: 'D' }
        ];

        membersPreview.innerHTML = `
            <div class="members-grid">
                ${sampleMembers.map(member => `
                    <div class="member-avatar member-avatar--${member.status}" title="${member.name} - ${member.status}">
                        <div class="member-avatar__image">${member.avatar}</div>
                        <div class="member-avatar__status"></div>
                    </div>
                `).join('')}
            </div>
            <div class="members-summary">
                <span class="members-count">${sampleMembers.length} active members</span>
                <button class="btn-text" id="viewAllMembersBtn">View All</button>
            </div>
        `;
    }

    // Add event listeners for feed interactions
    addFeedEventListeners() {
        // Use event delegation for dynamically created feed items
        document.addEventListener('click', (event) => {
            if (event.target.closest('.feed-action--encourage')) {
                this.handleEncourageAction(event.target.closest('.feed-action--encourage'));
            }
            
            if (event.target.closest('.feed-action--comment')) {
                this.handleCommentAction(event.target.closest('.feed-action--comment'));
            }
        });
    }

    // Add event listeners for member interactions
    addMemberEventListeners() {
        document.addEventListener('click', (event) => {
            if (event.target.closest('#viewAllMembersBtn')) {
                this.handleViewAllMembers();
            }
        });
    }

    // Handle encourage action
    handleEncourageAction(button) {
        const itemId = button.dataset.item;
        const countElement = button.querySelector('.feed-action__count');
        
        if (countElement) {
            const currentCount = parseInt(countElement.textContent) || 0;
            countElement.textContent = currentCount + 1;
            
            // Add visual feedback
            button.style.background = '#1ed39f';
            button.style.color = 'white';
            
            // Update user stats
            if (this.tribeProfile) {
                this.tribeProfile.communityStats.totalEncouragements++;
                this.updateStats();
                
                // Save to storage
                if (window.neuroTribeStorageManager) {
                    window.neuroTribeStorageManager.saveTribeProfile(this.tribeProfile);
                }
            }
            
            console.log(`Encouraged post ${itemId}`);
        }
    }

    // Handle comment action
    handleCommentAction(button) {
        const itemId = button.dataset.item;
        
        // Simple prompt for now - could be replaced with a modal
        const comment = prompt('Add your comment:');
        
        if (comment && comment.trim()) {
            alert('Comment added! (In a real app, this would be saved to the feed)');
            console.log(`Comment added to post ${itemId}:`, comment);
        }
    }

    // Handle view all members
    handleViewAllMembers() {
        alert('Member directory coming soon! This would show all tribe members with their profiles and activity.');
        console.log('View all members requested');
    }

    // Handle theme changes
    handleThemeChanged(themeDetail) {
        console.log('Theme changed in NeuroTribe:', themeDetail);
        
        // Update NeuroTribe-specific theme variables
        this.updateNeuroTribeTheme(themeDetail.theme);
        
        // Re-apply tribe theming with new base theme
        if (this.currentTribe) {
            this.applyBasicTheming();
        }
    }

    // Update NeuroTribe theme variables
    updateNeuroTribeTheme(theme) {
        if (!theme) return;
        
        const root = document.documentElement;
        
        // Update NeuroTribe specific variables to match the global theme
        root.style.setProperty('--neurotribe-primary', theme.primary);
        root.style.setProperty('--neurotribe-secondary', theme.secondary);
        root.style.setProperty('--neurotribe-background', theme.background);
        root.style.setProperty('--neurotribe-card-bg', theme.cardBg);
        root.style.setProperty('--neurotribe-text-dark', theme.textDark);
        root.style.setProperty('--neurotribe-text-light', theme.textLight);
        
        // Update the tribe header background to blend with the theme
        const tribeHeader = document.querySelector('.tribe-header');
        if (tribeHeader && this.currentTribe) {
            // Create a gradient that blends the tribe color with the theme
            const blendedGradient = this.createBlendedGradient(this.currentTribe.gradient, theme.primary);
            tribeHeader.style.background = blendedGradient;
        }
        
        // Update feed items and other components to match theme
        this.updateComponentsTheme(theme);
    }

    // Create a blended gradient that incorporates both tribe and theme colors
    createBlendedGradient(tribeGradient, themeColor) {
        // Extract the tribe colors from the gradient
        const tribeColorMatch = tribeGradient.match(/#[a-fA-F0-9]{6}/g);
        if (tribeColorMatch && tribeColorMatch.length >= 2) {
            const tribeColor1 = tribeColorMatch[0];
            const tribeColor2 = tribeColorMatch[1];
            
            // Create a new gradient that blends tribe colors with theme
            return `linear-gradient(135deg, ${tribeColor1} 0%, ${themeColor} 50%, ${tribeColor2} 100%)`;
        }
        
        // Fallback to original tribe gradient
        return tribeGradient;
    }

    // Update components to match the new theme
    updateComponentsTheme(theme) {
        // Update feed items
        const feedItems = document.querySelectorAll('.feed-item');
        feedItems.forEach(item => {
            item.style.borderLeftColor = theme.primary;
        });
        
        // Update buttons
        const buttons = document.querySelectorAll('.btn-primary, .feed-action');
        buttons.forEach(button => {
            button.addEventListener('mouseenter', () => {
                button.style.backgroundColor = theme.primary;
            });
        });
        
        // Update stat items
        const statItems = document.querySelectorAll('.stat-item');
        statItems.forEach(item => {
            item.style.backgroundColor = theme.background;
        });
        
        // Update leaderboard items
        const leaderboardItems = document.querySelectorAll('.leaderboard-item');
        leaderboardItems.forEach(item => {
            const avatar = item.querySelector('.leaderboard-item__avatar');
            if (avatar) {
                avatar.style.backgroundColor = theme.primary;
            }
        });
        
        // Update member avatars
        const memberAvatars = document.querySelectorAll('.member-avatar__image');
        memberAvatars.forEach(avatar => {
            avatar.style.backgroundColor = theme.primary;
        });
    }

    // Apply basic theming without dependencies
    applyBasicTheming() {
        if (!this.currentTribe) return;
        
        // Get current theme from localStorage or use default
        const currentThemeName = localStorage.getItem('neurohabit_theme') || 'default';
        const currentTheme = window.globalThemes?.[currentThemeName];
        
        // Update CSS custom properties
        document.documentElement.style.setProperty('--current-tribe-primary', this.currentTribe.color);
        document.documentElement.style.setProperty('--current-tribe-gradient', this.currentTribe.gradient);
        
        // Update tribe header background with theme-aware gradient
        const tribeHeader = document.querySelector('.tribe-header');
        if (tribeHeader) {
            if (currentTheme) {
                // Create a blended gradient that incorporates the theme
                const blendedGradient = this.createBlendedGradient(this.currentTribe.gradient, currentTheme.primary);
                tribeHeader.style.background = blendedGradient;
            } else {
                tribeHeader.style.background = this.currentTribe.gradient;
            }
        }
        
        // Update NeuroTribe theme variables if theme is available
        if (currentTheme) {
            this.updateNeuroTribeTheme(currentTheme);
        }
        
        // Update header stats with default values
        const memberCountElement = document.querySelector('[data-stat="member-count"]');
        if (memberCountElement) {
            memberCountElement.textContent = '127';
        }
        
        const userRankElement = document.querySelector('[data-stat="user-rank"]');
        if (userRankElement) {
            userRankElement.textContent = '15';
        }
        
        const tribeXPElement = document.querySelector('[data-stat="tribe-xp"]');
        if (tribeXPElement) {
            tribeXPElement.textContent = '850';
        }
    }
}

// Remove any existing achievement notifications
document.addEventListener('DOMContentLoaded', function() {
    // Remove any existing achievement notifications
    const notifications = document.querySelectorAll('.achievement-notification, #achievement-notification, .badge-earned-animation, .xp-celebration-overlay');
    notifications.forEach(notification => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    });
});

// Initialize immediately when script loads
window.neuroTribeInit = new NeuroTribeInit();

document.addEventListener('DOMContentLoaded', function() {
    console.log('NeuroTribe page initialized');
    // Ensure content is shown even if already initialized
    if (window.neuroTribeInit) {
        window.neuroTribeInit.showBasicContent();
    }
});
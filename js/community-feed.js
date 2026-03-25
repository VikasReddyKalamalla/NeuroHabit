// js/community-feed.js - Community Feed System

/**
 * Community Feed Manager
 * Handles real-time feed display, lazy loading, and infinite scroll
 */
class CommunityFeedManager {
    constructor() {
        this.feedContainer = null;
        this.feedItems = [];
        this.displayedItems = [];
        this.currentPage = 0;
        this.itemsPerPage = 10;
        this.isLoading = false;
        this.hasMoreItems = true;
        this.refreshInterval = null;
        this.refreshRate = 60000; // 60 seconds
        this.lastRefreshTime = null;
        this.scrollThreshold = 200; // pixels from bottom to trigger load
        
        this.init();
    }

    // Initialize feed system
    init() {
        this.feedContainer = document.getElementById('communityFeed');
        if (!this.feedContainer) {
            console.warn('Community feed container not found');
            return;
        }

        this.setupEventListeners();
        this.loadInitialFeed();
        this.startAutoRefresh();
    }

    // Setup event listeners
    setupEventListeners() {
        // Scroll listener for infinite scroll
        this.feedContainer.addEventListener('scroll', this.handleScroll.bind(this));
        
        // Refresh button listener
        const refreshBtn = document.getElementById('refreshFeedBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', this.handleManualRefresh.bind(this));
        }

        // Listen for new content submissions
        document.addEventListener('contentSubmitted', this.handleNewContent.bind(this));
        
        // Listen for encouragement actions
        document.addEventListener('encouragementGiven', this.handleEncouragementUpdate.bind(this));
        
        // Visibility change listener to pause/resume auto-refresh
        document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
    }

    // Load initial feed data
    async loadInitialFeed() {
        this.showLoadingState();
        
        try {
            // Load feed items from storage
            this.feedItems = window.neuroTribeStorageManager.loadFeedItems();
            
            // If no items exist, generate some sample data
            if (this.feedItems.length === 0) {
                this.generateSampleFeedData();
            }
            
            // Sort by timestamp (newest first)
            this.feedItems.sort((a, b) => new Date(b.metadata.timestamp) - new Date(a.metadata.timestamp));
            
            // Load first page
            this.currentPage = 0;
            this.displayedItems = [];
            this.hasMoreItems = true;
            
            await this.loadMoreItems();
            this.lastRefreshTime = new Date();
            
        } catch (error) {
            console.error('Error loading initial feed:', error);
            this.showErrorState();
        }
    }

    // Load more items (for infinite scroll)
    async loadMoreItems() {
        if (this.isLoading || !this.hasMoreItems) return;
        
        this.isLoading = true;
        this.showLoadingIndicator();
        
        try {
            const startIndex = this.currentPage * this.itemsPerPage;
            const endIndex = startIndex + this.itemsPerPage;
            const newItems = this.feedItems.slice(startIndex, endIndex);
            
            if (newItems.length === 0) {
                this.hasMoreItems = false;
                this.hideLoadingIndicator();
                return;
            }
            
            // Filter items based on user's tribe and visibility
            const filteredItems = await this.filterFeedItems(newItems);
            
            // Add to displayed items
            this.displayedItems.push(...filteredItems);
            
            // Render new items
            await this.renderFeedItems(filteredItems);
            
            this.currentPage++;
            
            // Check if we have more items
            if (endIndex >= this.feedItems.length) {
                this.hasMoreItems = false;
            }
            
        } catch (error) {
            console.error('Error loading more items:', error);
        } finally {
            this.isLoading = false;
            this.hideLoadingIndicator();
        }
    }

    // Filter feed items based on visibility and user context
    async filterFeedItems(items) {
        const currentUser = window.userSession?.currentUser;
        const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
        
        if (!currentUser || !tribeProfile) return items;
        
        const userId = currentUser.email;
        const userTribeId = tribeProfile.currentTribe.tribeId;
        
        return items.filter(item => {
            // Check visibility permissions
            if (!item.isVisibleTo(userId, userTribeId)) return false;
            
            // Filter out flagged content (unless user is author)
            if (item.moderation.status === 'flagged' && item.authorId !== userId) return false;
            
            // Filter out removed content
            if (item.moderation.status === 'removed') return false;
            
            return true;
        });
    }

    // Render feed items to DOM
    async renderFeedItems(items) {
        const fragment = document.createDocumentFragment();
        
        for (const item of items) {
            const feedElement = await this.createFeedItemElement(item);
            fragment.appendChild(feedElement);
        }
        
        // Remove empty state if it exists
        const emptyState = this.feedContainer.querySelector('.empty-state');
        if (emptyState) {
            emptyState.remove();
        }
        
        this.feedContainer.appendChild(fragment);
        
        // Add entrance animations
        this.animateNewItems();
    }

    // Create feed item DOM element
    async createFeedItemElement(item) {
        const feedItem = document.createElement('div');
        feedItem.className = 'feed-item';
        feedItem.setAttribute('data-item-id', item.id);
        feedItem.setAttribute('data-item-type', item.type);
        
        // Get item content based on type
        const content = this.getFeedItemContent(item);
        
        feedItem.innerHTML = `
            <div class="feed-item__header">
                <div class="feed-item__author">
                    <div class="feed-item__avatar">
                        ${this.getAuthorAvatar(item.authorName)}
                    </div>
                    <div class="feed-item__author-info">
                        <span class="feed-item__author-name">${item.authorName}</span>
                        <span class="feed-item__tribe-badge" style="background: ${this.getTribeColor(item.tribeId)}">
                            ${item.tribeName}
                        </span>
                    </div>
                </div>
                <div class="feed-item__meta">
                    <span class="feed-item__timestamp" title="${new Date(item.metadata.timestamp).toLocaleString()}">
                        ${this.getRelativeTime(item.metadata.timestamp)}
                    </span>
                    <div class="feed-item__type-indicator feed-item__type-indicator--${item.type}">
                        ${this.getTypeIcon(item.type)}
                    </div>
                </div>
            </div>
            
            <div class="feed-item__content">
                ${content}
            </div>
            
            <div class="feed-item__actions">
                <button class="feed-item__action feed-item__encourage ${item.isEncouragedBy(window.userSession?.currentUser?.email) ? 'feed-item__encourage--active' : ''}" 
                        data-action="encourage" data-item-id="${item.id}">
                    <span class="feed-item__action-icon">✨</span>
                    <span class="feed-item__action-text">Encourage</span>
                    <span class="feed-item__action-count">${item.metadata.encouragements}</span>
                </button>
                
                ${item.type === 'reflection' ? `
                    <button class="feed-item__action" data-action="reply" data-item-id="${item.id}">
                        <span class="feed-item__action-icon">💬</span>
                        <span class="feed-item__action-text">Reply</span>
                    </button>
                ` : ''}
                
                <button class="feed-item__action" data-action="share" data-item-id="${item.id}">
                    <span class="feed-item__action-icon">🔗</span>
                    <span class="feed-item__action-text">Share</span>
                </button>
            </div>
        `;
        
        // Add event listeners to actions
        this.attachFeedItemListeners(feedItem, item);
        
        return feedItem;
    }

    // Get feed item content based on type
    getFeedItemContent(item) {
        switch (item.type) {
            case 'achievement':
                return this.getAchievementContent(item);
            case 'reflection':
                return this.getReflectionContent(item);
            case 'mission_update':
                return this.getMissionUpdateContent(item);
            case 'milestone':
                return this.getMilestoneContent(item);
            default:
                return this.getDefaultContent(item);
        }
    }

    // Get achievement content
    getAchievementContent(item) {
        const xpEarned = item.relatedData.xpEarned || 0;
        const streakCount = item.relatedData.streakCount || 0;
        
        return `
            <div class="feed-content feed-content--achievement">
                <div class="achievement-banner">
                    <div class="achievement-icon">🏆</div>
                    <div class="achievement-text">
                        <h4 class="achievement-title">Achievement Unlocked!</h4>
                        <p class="achievement-description">${item.content.text}</p>
                        ${streakCount > 0 ? `<div class="achievement-streak">🔥 ${streakCount} day streak!</div>` : ''}
                        ${xpEarned > 0 ? `<div class="achievement-xp">+${xpEarned} XP</div>` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    // Get reflection content
    getReflectionContent(item) {
        return `
            <div class="feed-content feed-content--reflection">
                <div class="reflection-text">
                    ${this.formatReflectionText(item.content.text)}
                </div>
                ${item.content.voiceNote ? `
                    <div class="reflection-voice">
                        <audio controls>
                            <source src="${item.content.voiceNote}" type="audio/mpeg">
                            Your browser does not support the audio element.
                        </audio>
                    </div>
                ` : ''}
                ${item.content.hashtags.length > 0 ? `
                    <div class="reflection-hashtags">
                        ${item.content.hashtags.map(tag => `<span class="hashtag">#${tag}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    // Get mission update content
    getMissionUpdateContent(item) {
        return `
            <div class="feed-content feed-content--mission">
                <div class="mission-update">
                    <div class="mission-icon">🎯</div>
                    <div class="mission-text">
                        <h4 class="mission-title">Mission Progress</h4>
                        <p class="mission-description">${item.content.text}</p>
                        ${item.relatedData.missionId ? `
                            <div class="mission-progress">
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${item.relatedData.progress || 0}%"></div>
                                </div>
                                <span class="progress-text">${item.relatedData.progress || 0}% Complete</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    // Get milestone content
    getMilestoneContent(item) {
        return `
            <div class="feed-content feed-content--milestone">
                <div class="milestone-celebration">
                    <div class="milestone-icon">🌟</div>
                    <div class="milestone-text">
                        <h4 class="milestone-title">Milestone Reached!</h4>
                        <p class="milestone-description">${item.content.text}</p>
                        ${item.relatedData.streakCount ? `
                            <div class="milestone-streak">
                                <span class="streak-flame">🔥</span>
                                <span class="streak-count">${item.relatedData.streakCount} days strong!</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    // Get default content
    getDefaultContent(item) {
        return `
            <div class="feed-content feed-content--default">
                <p class="content-text">${item.content.text}</p>
            </div>
        `;
    }

    // Format reflection text with mentions and hashtags
    formatReflectionText(text) {
        if (!text) return '';
        
        // Convert hashtags to clickable elements
        text = text.replace(/#(\w+)/g, '<span class="hashtag clickable" data-hashtag="$1">#$1</span>');
        
        // Convert mentions to clickable elements
        text = text.replace(/@(\w+)/g, '<span class="mention clickable" data-mention="$1">@$1</span>');
        
        // Convert URLs to links
        text = text.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
        
        return text;
    }

    // Get author avatar (first letter of name)
    getAuthorAvatar(authorName) {
        const initial = authorName ? authorName.charAt(0).toUpperCase() : '?';
        return `<span class="avatar-initial">${initial}</span>`;
    }

    // Get tribe color
    getTribeColor(tribeId) {
        const tribeColors = {
            'focus': '#2563eb',
            'discipline': '#7c3aed',
            'mindset': '#ea580c',
            'energy': '#16a34a',
            'growth': '#4338ca',
            'balance': '#ec4899'
        };
        return tribeColors[tribeId] || '#6b7280';
    }

    // Get type icon
    getTypeIcon(type) {
        const icons = {
            'achievement': '🏆',
            'reflection': '💭',
            'mission_update': '🎯',
            'milestone': '🌟',
            'encouragement': '✨'
        };
        return icons[type] || '📝';
    }

    // Get relative time string
    getRelativeTime(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffMs = now - time;
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return time.toLocaleDateString();
    }

    // Attach event listeners to feed item
    attachFeedItemListeners(feedElement, item) {
        // Encourage button
        const encourageBtn = feedElement.querySelector('[data-action="encourage"]');
        if (encourageBtn) {
            encourageBtn.addEventListener('click', (e) => this.handleEncourageAction(e, item));
        }
        
        // Reply button
        const replyBtn = feedElement.querySelector('[data-action="reply"]');
        if (replyBtn) {
            replyBtn.addEventListener('click', (e) => this.handleReplyAction(e, item));
        }
        
        // Share button
        const shareBtn = feedElement.querySelector('[data-action="share"]');
        if (shareBtn) {
            shareBtn.addEventListener('click', (e) => this.handleShareAction(e, item));
        }
        
        // Hashtag clicks
        const hashtags = feedElement.querySelectorAll('.hashtag.clickable');
        hashtags.forEach(hashtag => {
            hashtag.addEventListener('click', (e) => this.handleHashtagClick(e));
        });
        
        // Mention clicks
        const mentions = feedElement.querySelectorAll('.mention.clickable');
        mentions.forEach(mention => {
            mention.addEventListener('click', (e) => this.handleMentionClick(e));
        });
    }

    // Handle encourage action
    async handleEncourageAction(event, item) {
        event.preventDefault();
        
        const currentUser = window.userSession?.currentUser;
        if (!currentUser) {
            alert('Please log in to encourage others.');
            return;
        }
        
        const userId = currentUser.email;
        const button = event.currentTarget;
        
        try {
            // Toggle encouragement
            const wasEncouraged = item.isEncouragedBy(userId);
            
            if (wasEncouraged) {
                item.removeEncouragement(userId);
                button.classList.remove('feed-item__encourage--active');
            } else {
                item.addEncouragement(userId);
                button.classList.add('feed-item__encourage--active');
                
                // Award XP to both users
                this.awardEncouragementXP(userId, item.authorId);
                
                // Show encouragement animation
                this.showEncouragementAnimation(button);
            }
            
            // Update count display
            const countElement = button.querySelector('.feed-item__action-count');
            if (countElement) {
                countElement.textContent = item.metadata.encouragements;
            }
            
            // Save updated feed items
            window.neuroTribeStorageManager.saveFeedItems(this.feedItems);
            
            // Dispatch encouragement event
            document.dispatchEvent(new CustomEvent('encouragementGiven', {
                detail: {
                    itemId: item.id,
                    authorId: item.authorId,
                    encouragerId: userId,
                    action: wasEncouraged ? 'removed' : 'added'
                }
            }));
            
        } catch (error) {
            console.error('Error handling encourage action:', error);
        }
    }

    // Award XP for encouragement
    awardEncouragementXP(encouragerId, authorId) {
        try {
            const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
            
            if (tribeProfile && tribeProfile.userId === encouragerId) {
                // Award XP to encourager
                tribeProfile.addTribeXP(3);
                tribeProfile.recordEncouragementGiven();
                window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);
            }
            
            // Note: In a real system, we'd also award XP to the author
            // For now, we'll just handle the current user's XP
            
        } catch (error) {
            console.error('Error awarding encouragement XP:', error);
        }
    }

    // Show encouragement animation
    showEncouragementAnimation(button) {
        const sparkle = document.createElement('div');
        sparkle.className = 'encouragement-sparkle';
        sparkle.innerHTML = '✨';
        
        button.appendChild(sparkle);
        
        // Animate sparkle
        sparkle.style.animation = 'sparkle-float 1s ease-out forwards';
        
        setTimeout(() => {
            if (sparkle.parentNode) {
                sparkle.parentNode.removeChild(sparkle);
            }
        }, 1000);
    }

    // Handle reply action
    handleReplyAction(event, item) {
        event.preventDefault();
        
        // For now, show a simple prompt
        // In a full implementation, this would open a reply composer
        const reply = prompt('Reply to this reflection:');
        
        if (reply && reply.trim()) {
            console.log('Reply to item', item.id, ':', reply);
            // TODO: Implement reply system
            alert('Reply feature coming soon!');
        }
    }

    // Handle share action
    handleShareAction(event, item) {
        event.preventDefault();
        
        // Create shareable text
        const shareText = `Check out this ${item.type} from ${item.authorName} in the ${item.tribeName}: "${item.content.text}"`;
        
        if (navigator.share) {
            navigator.share({
                title: 'NeuroTribe Community',
                text: shareText,
                url: window.location.href
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(shareText).then(() => {
                alert('Content copied to clipboard!');
            }).catch(() => {
                alert('Unable to share content.');
            });
        }
    }

    // Handle hashtag click
    handleHashtagClick(event) {
        const hashtag = event.target.getAttribute('data-hashtag');
        console.log('Hashtag clicked:', hashtag);
        // TODO: Implement hashtag filtering
        alert(`Hashtag filtering for #${hashtag} coming soon!`);
    }

    // Handle mention click
    handleMentionClick(event) {
        const mention = event.target.getAttribute('data-mention');
        console.log('Mention clicked:', mention);
        // TODO: Implement user profile view
        alert(`User profile for @${mention} coming soon!`);
    }

    // Handle scroll for infinite loading
    handleScroll() {
        if (this.isLoading || !this.hasMoreItems) return;
        
        const scrollTop = this.feedContainer.scrollTop;
        const scrollHeight = this.feedContainer.scrollHeight;
        const clientHeight = this.feedContainer.clientHeight;
        
        // Check if we're near the bottom
        if (scrollHeight - scrollTop - clientHeight < this.scrollThreshold) {
            this.loadMoreItems();
        }
    }

    // Handle manual refresh
    async handleManualRefresh() {
        const refreshBtn = document.getElementById('refreshFeedBtn');
        
        if (refreshBtn) {
            const originalContent = refreshBtn.innerHTML;
            refreshBtn.innerHTML = '<span>⏳</span>';
            refreshBtn.disabled = true;
            
            try {
                await this.refreshFeed();
            } finally {
                refreshBtn.innerHTML = originalContent;
                refreshBtn.disabled = false;
            }
        }
    }

    // Refresh feed data
    async refreshFeed() {
        try {
            // Reload feed items from storage
            const newFeedItems = window.neuroTribeStorageManager.loadFeedItems();
            
            // Check for new items
            const newItemsCount = newFeedItems.length - this.feedItems.length;
            
            if (newItemsCount > 0) {
                this.feedItems = newFeedItems;
                
                // Sort by timestamp
                this.feedItems.sort((a, b) => new Date(b.metadata.timestamp) - new Date(a.metadata.timestamp));
                
                // Clear current display and reload
                this.feedContainer.innerHTML = '';
                this.currentPage = 0;
                this.displayedItems = [];
                this.hasMoreItems = true;
                
                await this.loadMoreItems();
                
                // Show refresh notification
                this.showRefreshNotification(newItemsCount);
            }
            
            this.lastRefreshTime = new Date();
            
        } catch (error) {
            console.error('Error refreshing feed:', error);
        }
    }

    // Show refresh notification
    showRefreshNotification(newItemsCount) {
        const notification = document.createElement('div');
        notification.className = 'feed-refresh-notification';
        notification.innerHTML = `
            <span class="refresh-icon">🔄</span>
            <span class="refresh-text">${newItemsCount} new ${newItemsCount === 1 ? 'item' : 'items'}</span>
        `;
        
        this.feedContainer.insertBefore(notification, this.feedContainer.firstChild);
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    // Handle new content submission
    handleNewContent(event) {
        const { contentId, authorId, tribeId } = event.detail;
        
        // Refresh feed to show new content
        setTimeout(() => {
            this.refreshFeed();
        }, 1000);
    }

    // Handle encouragement updates
    handleEncouragementUpdate(event) {
        const { itemId, action } = event.detail;
        
        // Update the specific item in the DOM
        const feedElement = this.feedContainer.querySelector(`[data-item-id="${itemId}"]`);
        if (feedElement) {
            const item = this.feedItems.find(item => item.id === itemId);
            if (item) {
                const countElement = feedElement.querySelector('.feed-item__action-count');
                if (countElement) {
                    countElement.textContent = item.metadata.encouragements;
                }
                
                const encourageBtn = feedElement.querySelector('[data-action="encourage"]');
                if (encourageBtn) {
                    if (action === 'added') {
                        encourageBtn.classList.add('feed-item__encourage--active');
                    } else {
                        encourageBtn.classList.remove('feed-item__encourage--active');
                    }
                }
            }
        }
    }

    // Handle visibility change (pause/resume auto-refresh)
    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAutoRefresh();
        } else {
            this.resumeAutoRefresh();
        }
    }

    // Start auto-refresh
    startAutoRefresh() {
        this.refreshInterval = setInterval(() => {
            this.refreshFeed();
        }, this.refreshRate);
    }

    // Pause auto-refresh
    pauseAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    // Resume auto-refresh
    resumeAutoRefresh() {
        if (!this.refreshInterval) {
            this.startAutoRefresh();
        }
    }

    // Show loading state
    showLoadingState() {
        this.feedContainer.innerHTML = `
            <div class="feed-loading-state">
                <div class="loading-spinner"></div>
                <p class="loading-text">Loading community feed...</p>
            </div>
        `;
    }

    // Show loading indicator
    showLoadingIndicator() {
        let indicator = this.feedContainer.querySelector('.feed-loading-indicator');
        
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'feed-loading-indicator';
            indicator.innerHTML = `
                <div class="loading-spinner loading-spinner--small"></div>
                <span class="loading-text">Loading more...</span>
            `;
            this.feedContainer.appendChild(indicator);
        }
    }

    // Hide loading indicator
    hideLoadingIndicator() {
        const indicator = this.feedContainer.querySelector('.feed-loading-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Show error state
    showErrorState() {
        this.feedContainer.innerHTML = `
            <div class="feed-error-state">
                <div class="error-icon">⚠️</div>
                <h3 class="error-title">Unable to load feed</h3>
                <p class="error-subtitle">Please check your connection and try again</p>
                <button class="btn-primary" onclick="window.communityFeedManager.loadInitialFeed()">
                    Retry
                </button>
            </div>
        `;
    }

    // Animate new items
    animateNewItems() {
        const newItems = this.feedContainer.querySelectorAll('.feed-item:not(.feed-item--animated)');
        
        newItems.forEach((item, index) => {
            item.classList.add('feed-item--animated');
            item.style.animationDelay = `${index * 0.1}s`;
            item.style.animation = 'feed-item-enter 0.5s ease-out forwards';
        });
    }

    // Generate sample feed data for demo
    generateSampleFeedData() {
        const currentUser = window.userSession?.currentUser;
        const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
        
        if (!currentUser || !tribeProfile) return;
        
        const sampleItems = [
            new CommunityFeedItem({
                type: 'achievement',
                authorId: 'demo_user_1',
                authorName: 'Alex Chen',
                tribeId: tribeProfile.currentTribe.tribeId,
                tribeName: tribeProfile.currentTribe.tribeName,
                content: {
                    text: 'Completed 7-day meditation streak!'
                },
                relatedData: {
                    streakCount: 7,
                    xpEarned: 50
                },
                metadata: {
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
                    encouragements: 5,
                    encouragedBy: ['demo_user_2', 'demo_user_3']
                }
            }),
            
            new CommunityFeedItem({
                type: 'reflection',
                authorId: 'demo_user_2',
                authorName: 'Sarah Johnson',
                tribeId: tribeProfile.currentTribe.tribeId,
                tribeName: tribeProfile.currentTribe.tribeName,
                content: {
                    text: 'Today I realized that small consistent actions really do compound over time. My morning routine has become second nature! #consistency #growth'
                },
                metadata: {
                    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
                    encouragements: 8,
                    encouragedBy: ['demo_user_1', 'demo_user_3', currentUser.email]
                }
            }),
            
            new CommunityFeedItem({
                type: 'milestone',
                authorId: 'demo_user_3',
                authorName: 'Mike Rodriguez',
                tribeId: tribeProfile.currentTribe.tribeId,
                tribeName: tribeProfile.currentTribe.tribeName,
                content: {
                    text: 'Hit my 30-day reading goal! 📚'
                },
                relatedData: {
                    streakCount: 30,
                    xpEarned: 100
                },
                metadata: {
                    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
                    encouragements: 12,
                    encouragedBy: ['demo_user_1', 'demo_user_2']
                }
            })
        ];
        
        this.feedItems = sampleItems;
        window.neuroTribeStorageManager.saveFeedItems(this.feedItems);
    }

    // Public methods
    getFeedItems() {
        return this.feedItems;
    }

    getDisplayedItems() {
        return this.displayedItems;
    }

    isAutoRefreshActive() {
        return !!this.refreshInterval;
    }

    setRefreshRate(rate) {
        this.refreshRate = rate;
        if (this.refreshInterval) {
            this.pauseAutoRefresh();
            this.startAutoRefresh();
        }
    }

    // Cleanup
    destroy() {
        this.pauseAutoRefresh();
        
        if (this.feedContainer) {
            this.feedContainer.removeEventListener('scroll', this.handleScroll);
        }
        
        document.removeEventListener('contentSubmitted', this.handleNewContent);
        document.removeEventListener('encouragementGiven', this.handleEncouragementUpdate);
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
}

// Create global instance
window.CommunityFeedManager = CommunityFeedManager;

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CommunityFeedManager;
}
// js/leaderboard-system.js - Tribe leaderboard and ranking system

class LeaderboardSystem {
    constructor() {
        this.leaderboards = {
            tribe: new Map(),
            global: new Map(),
            weekly: new Map(),
            monthly: new Map()
        };
        
        this.currentUser = null;
        this.animationQueue = [];
        this.isAnimating = false;
        this.updateInterval = null;
        
        this.init();
    }

    init() {
        // Listen for user session changes
        document.addEventListener('userSessionChanged', (event) => {
            this.currentUser = event.detail.user;
            this.refreshLeaderboards();
        });

        // Listen for tribe changes
        document.addEventListener('tribeChanged', (event) => {
            this.refreshLeaderboards();
        });

        // Listen for XP updates
        document.addEventListener('xpUpdated', (event) => {
            this.handleXPUpdate(event.detail);
        });

        // Start periodic updates
        this.startPeriodicUpdates();
    }

    // Start periodic leaderboard updates
    startPeriodicUpdates() {
        // Update every 5 minutes
        this.updateInterval = setInterval(() => {
            this.refreshLeaderboards();
        }, 5 * 60 * 1000);
    }

    // Stop periodic updates
    stopPeriodicUpdates() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    // Generate leaderboard data for a tribe
    generateTribeLeaderboard(tribeId, timeframe = 'all') {
        const leaderboardData = [];
        const baseMembers = this.generateBaseMemberData(tribeId);
        
        // Add current user if they exist
        if (this.currentUser) {
            const tribeProfile = window.tribeManager?.getCurrentTribeProfile();
            if (tribeProfile && tribeProfile.currentTribe.tribeId === tribeId) {
                const userEntry = {
                    id: this.currentUser.email,
                    name: this.currentUser.name || 'You',
                    avatar: this.generateAvatar(this.currentUser.email),
                    xp: tribeProfile.currentTribe.tribeXP || 0,
                    level: this.calculateLevel(tribeProfile.currentTribe.tribeXP || 0),
                    encouragements: tribeProfile.communityStats.totalEncouragements || 0,
                    reflections: tribeProfile.communityStats.reflectionsShared || 0,
                    missions: tribeProfile.communityStats.missionsCompleted || 0,
                    streak: this.calculateStreak(tribeProfile),
                    isCurrentUser: true,
                    membershipLevel: tribeProfile.currentTribe.membershipLevel || 'newcomer',
                    joinDate: new Date(tribeProfile.currentTribe.joinDate),
                    lastActive: new Date()
                };
                
                leaderboardData.push(userEntry);
            }
        }
        
        // Add generated members
        leaderboardData.push(...baseMembers);
        
        // Apply timeframe filtering
        const filteredData = this.applyTimeframeFilter(leaderboardData, timeframe);
        
        // Sort by XP (primary) and then by other factors
        filteredData.sort((a, b) => {
            if (b.xp !== a.xp) return b.xp - a.xp;
            if (b.encouragements !== a.encouragements) return b.encouragements - a.encouragements;
            if (b.reflections !== a.reflections) return b.reflections - a.reflections;
            return b.missions - a.missions;
        });
        
        // Add rankings and calculate changes
        filteredData.forEach((member, index) => {
            member.rank = index + 1;
            member.previousRank = this.getPreviousRank(member.id, tribeId, timeframe);
            member.rankChange = this.calculateRankChange(member.rank, member.previousRank);
        });
        
        return filteredData;
    }

    // Generate base member data for simulation
    generateBaseMemberData(tribeId) {
        const tribe = window.tribeManager?.getTribeById(tribeId);
        if (!tribe) return [];

        const memberCount = Math.floor(Math.random() * 50) + 20; // 20-70 members
        const members = [];
        
        const names = [
            'Alex Chen', 'Jordan Smith', 'Taylor Brown', 'Casey Johnson', 'Riley Davis',
            'Morgan Wilson', 'Avery Garcia', 'Quinn Martinez', 'Sage Anderson', 'River Taylor',
            'Phoenix Lee', 'Rowan Clark', 'Skylar Lewis', 'Ember Walker', 'Nova Hall',
            'Kai Allen', 'Zara Young', 'Orion King', 'Luna Wright', 'Atlas Green'
        ];
        
        for (let i = 0; i < memberCount; i++) {
            const name = names[i % names.length] + (i >= names.length ? ` ${Math.floor(i / names.length) + 1}` : '');
            const baseXP = Math.max(0, Math.floor(Math.random() * 2000) + 100);
            const joinDaysAgo = Math.floor(Math.random() * 180) + 1;
            
            members.push({
                id: `member_${tribeId}_${i}`,
                name: name,
                avatar: this.generateAvatar(`member_${tribeId}_${i}`),
                xp: baseXP,
                level: this.calculateLevel(baseXP),
                encouragements: Math.floor(Math.random() * 100) + 5,
                reflections: Math.floor(Math.random() * 50) + 2,
                missions: Math.floor(Math.random() * 20) + 1,
                streak: Math.floor(Math.random() * 30) + 1,
                isCurrentUser: false,
                membershipLevel: this.calculateMembershipLevel(joinDaysAgo, baseXP),
                joinDate: new Date(Date.now() - joinDaysAgo * 24 * 60 * 60 * 1000),
                lastActive: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
            });
        }
        
        return members;
    }

    // Generate avatar emoji based on ID
    generateAvatar(id) {
        const avatars = ['👤', '🧑', '👩', '👨', '🧑‍💼', '👩‍💼', '👨‍💼', '🧑‍🎓', '👩‍🎓', '👨‍🎓'];
        const hash = this.simpleHash(id);
        return avatars[hash % avatars.length];
    }

    // Simple hash function for consistent avatar selection
    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash);
    }

    // Calculate level from XP
    calculateLevel(xp) {
        return Math.floor(Math.sqrt(xp / 100)) + 1;
    }

    // Calculate membership level
    calculateMembershipLevel(daysAsMember, xp) {
        if (daysAsMember < 7) return 'newcomer';
        if (daysAsMember < 30 || xp < 500) return 'member';
        if (daysAsMember < 90 || xp < 1500) return 'veteran';
        return 'leader';
    }

    // Calculate streak from tribe profile
    calculateStreak(tribeProfile) {
        // Simplified streak calculation
        return Math.floor(Math.random() * 30) + 1;
    }

    // Apply timeframe filter
    applyTimeframeFilter(data, timeframe) {
        const now = new Date();
        
        switch (timeframe) {
            case 'weekly':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return data.filter(member => member.lastActive >= weekAgo);
            
            case 'monthly':
                const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                return data.filter(member => member.lastActive >= monthAgo);
            
            default:
                return data;
        }
    }

    // Get previous rank for comparison
    getPreviousRank(memberId, tribeId, timeframe) {
        const key = `${tribeId}_${timeframe}`;
        const previousLeaderboard = this.leaderboards[timeframe]?.get(key);
        
        if (previousLeaderboard) {
            const previousEntry = previousLeaderboard.find(member => member.id === memberId);
            return previousEntry ? previousEntry.rank : null;
        }
        
        return null;
    }

    // Calculate rank change
    calculateRankChange(currentRank, previousRank) {
        if (previousRank === null) return 'new';
        if (currentRank < previousRank) return 'up';
        if (currentRank > previousRank) return 'down';
        return 'same';
    }

    // Refresh all leaderboards
    refreshLeaderboards() {
        const tribeProfile = window.tribeManager?.getCurrentTribeProfile();
        if (!tribeProfile) return;

        const tribeId = tribeProfile.currentTribe.tribeId;
        
        // Update tribe leaderboard
        const tribeLeaderboard = this.generateTribeLeaderboard(tribeId);
        this.leaderboards.tribe.set(tribeId, tribeLeaderboard);
        
        // Update weekly leaderboard
        const weeklyLeaderboard = this.generateTribeLeaderboard(tribeId, 'weekly');
        this.leaderboards.weekly.set(`${tribeId}_weekly`, weeklyLeaderboard);
        
        // Update monthly leaderboard
        const monthlyLeaderboard = this.generateTribeLeaderboard(tribeId, 'monthly');
        this.leaderboards.monthly.set(`${tribeId}_monthly`, monthlyLeaderboard);
        
        // Generate cross-tribe global leaderboard
        this.generateGlobalLeaderboard();
        
        // Update UI
        this.updateLeaderboardDisplay();
    }

    // Generate global cross-tribe leaderboard
    generateGlobalLeaderboard() {
        const allTribes = window.tribeManager?.getAvailableTribes() || [];
        const globalMembers = [];
        
        allTribes.forEach(tribe => {
            const tribeMembers = this.generateBaseMemberData(tribe.id);
            tribeMembers.forEach(member => {
                member.tribeName = tribe.name;
                member.tribeIcon = tribe.icon;
                member.tribeId = tribe.id;
            });
            globalMembers.push(...tribeMembers.slice(0, 10)); // Top 10 from each tribe
        });
        
        // Add current user if available
        if (this.currentUser) {
            const tribeProfile = window.tribeManager?.getCurrentTribeProfile();
            if (tribeProfile) {
                const currentTribe = window.tribeManager?.getTribeById(tribeProfile.currentTribe.tribeId);
                if (currentTribe) {
                    const userEntry = {
                        id: this.currentUser.email,
                        name: this.currentUser.name || 'You',
                        avatar: this.generateAvatar(this.currentUser.email),
                        xp: tribeProfile.currentTribe.tribeXP || 0,
                        level: this.calculateLevel(tribeProfile.currentTribe.tribeXP || 0),
                        encouragements: tribeProfile.communityStats.totalEncouragements || 0,
                        reflections: tribeProfile.communityStats.reflectionsShared || 0,
                        missions: tribeProfile.communityStats.missionsCompleted || 0,
                        streak: this.calculateStreak(tribeProfile),
                        isCurrentUser: true,
                        membershipLevel: tribeProfile.currentTribe.membershipLevel || 'newcomer',
                        tribeName: currentTribe.name,
                        tribeIcon: currentTribe.icon,
                        tribeId: currentTribe.id,
                        joinDate: new Date(tribeProfile.currentTribe.joinDate),
                        lastActive: new Date()
                    };
                    
                    globalMembers.push(userEntry);
                }
            }
        }
        
        // Sort and rank
        globalMembers.sort((a, b) => {
            if (b.xp !== a.xp) return b.xp - a.xp;
            if (b.encouragements !== a.encouragements) return b.encouragements - a.encouragements;
            return b.reflections - a.reflections;
        });
        
        globalMembers.forEach((member, index) => {
            member.rank = index + 1;
            member.previousRank = this.getPreviousRank(member.id, 'global', 'all');
            member.rankChange = this.calculateRankChange(member.rank, member.previousRank);
        });
        
        this.leaderboards.global.set('global', globalMembers.slice(0, 50)); // Top 50 globally
    }

    // Handle XP update events
    handleXPUpdate(xpData) {
        // Refresh leaderboards when XP changes
        setTimeout(() => {
            this.refreshLeaderboards();
        }, 1000); // Small delay to allow XP to be saved
    }

    // Update leaderboard display in UI
    updateLeaderboardDisplay() {
        const leaderboardContainer = document.getElementById('leaderboardContainer');
        if (!leaderboardContainer) return;

        const tribeProfile = window.tribeManager?.getCurrentTribeProfile();
        if (!tribeProfile) return;

        const tribeId = tribeProfile.currentTribe.tribeId;
        const leaderboardData = this.leaderboards.tribe.get(tribeId);
        
        if (!leaderboardData || leaderboardData.length === 0) {
            this.showEmptyLeaderboard(leaderboardContainer);
            return;
        }

        this.renderLeaderboard(leaderboardContainer, leaderboardData.slice(0, 10), 'tribe');
    }

    // Render leaderboard in container
    renderLeaderboard(container, data, type = 'tribe') {
        const currentUserId = this.currentUser?.email;
        
        container.innerHTML = `
            <div class="leaderboard">
                <div class="leaderboard__header">
                    <div class="leaderboard__tabs">
                        <button class="leaderboard__tab ${type === 'tribe' ? 'leaderboard__tab--active' : ''}" 
                                data-type="tribe">Tribe</button>
                        <button class="leaderboard__tab ${type === 'global' ? 'leaderboard__tab--active' : ''}" 
                                data-type="global">Global</button>
                        <button class="leaderboard__tab ${type === 'weekly' ? 'leaderboard__tab--active' : ''}" 
                                data-type="weekly">Weekly</button>
                    </div>
                </div>
                <div class="leaderboard__list">
                    ${data.map((member, index) => this.renderLeaderboardItem(member, index)).join('')}
                </div>
            </div>
        `;

        // Add event listeners for tabs
        container.querySelectorAll('.leaderboard__tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabType = tab.dataset.type;
                this.switchLeaderboardTab(container, tabType);
            });
        });

        // Add animation classes
        this.animateLeaderboardEntrance(container);
    }

    // Render individual leaderboard item
    renderLeaderboardItem(member, index) {
        const rankChangeIcon = this.getRankChangeIcon(member.rankChange);
        const membershipBadge = this.getMembershipBadge(member.membershipLevel);
        const isCurrentUser = member.isCurrentUser;
        
        return `
            <div class="leaderboard-item ${isCurrentUser ? 'leaderboard-item--current-user' : ''} tribe-themed" 
                 data-member-id="${member.id}" data-rank="${member.rank}">
                <div class="leaderboard-item__rank">
                    <div class="leaderboard-rank tribe-themed">${member.rank}</div>
                    ${rankChangeIcon ? `<div class="leaderboard-rank-change leaderboard-rank-change--${member.rankChange}">${rankChangeIcon}</div>` : ''}
                </div>
                
                <div class="leaderboard-item__avatar">
                    <div class="leaderboard-avatar">${member.avatar}</div>
                    ${membershipBadge}
                </div>
                
                <div class="leaderboard-item__info">
                    <div class="leaderboard-item__name">
                        ${member.name}
                        ${member.tribeName ? `<span class="leaderboard-item__tribe">${member.tribeIcon} ${member.tribeName}</span>` : ''}
                    </div>
                    <div class="leaderboard-item__stats">
                        <span class="leaderboard-stat">
                            <span class="leaderboard-stat__icon">⚡</span>
                            <span class="leaderboard-stat__value">${member.xp}</span>
                        </span>
                        <span class="leaderboard-stat">
                            <span class="leaderboard-stat__icon">🎯</span>
                            <span class="leaderboard-stat__value">${member.missions}</span>
                        </span>
                        <span class="leaderboard-stat">
                            <span class="leaderboard-stat__icon">💬</span>
                            <span class="leaderboard-stat__value">${member.reflections}</span>
                        </span>
                    </div>
                </div>
                
                <div class="leaderboard-item__level">
                    <div class="leaderboard-level">Lv.${member.level}</div>
                </div>
            </div>
        `;
    }

    // Get rank change icon
    getRankChangeIcon(rankChange) {
        switch (rankChange) {
            case 'up': return '↗️';
            case 'down': return '↘️';
            case 'new': return '✨';
            default: return null;
        }
    }

    // Get membership badge
    getMembershipBadge(membershipLevel) {
        const badges = {
            newcomer: '🌱',
            member: '⭐',
            veteran: '🏆',
            leader: '👑'
        };
        
        return `<div class="leaderboard-membership-badge leaderboard-membership-badge--${membershipLevel}" 
                     title="${membershipLevel.charAt(0).toUpperCase() + membershipLevel.slice(1)}">
                    ${badges[membershipLevel] || '⭐'}
                </div>`;
    }

    // Switch leaderboard tab
    switchLeaderboardTab(container, type) {
        const tribeProfile = window.tribeManager?.getCurrentTribeProfile();
        if (!tribeProfile) return;

        const tribeId = tribeProfile.currentTribe.tribeId;
        let data;

        switch (type) {
            case 'global':
                data = this.leaderboards.global.get('global') || [];
                break;
            case 'weekly':
                data = this.leaderboards.weekly.get(`${tribeId}_weekly`) || [];
                break;
            default:
                data = this.leaderboards.tribe.get(tribeId) || [];
        }

        this.renderLeaderboard(container, data.slice(0, 10), type);
    }

    // Show empty leaderboard state
    showEmptyLeaderboard(container) {
        container.innerHTML = `
            <div class="empty-state empty-state--small">
                <div class="empty-state__icon">📊</div>
                <p class="empty-state__subtitle">Building leaderboard...</p>
            </div>
        `;
    }

    // Animate leaderboard entrance
    animateLeaderboardEntrance(container) {
        const items = container.querySelectorAll('.leaderboard-item');
        
        items.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                item.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, index * 100);
        });
    }

    // Get leaderboard data for external use
    getLeaderboardData(type = 'tribe', tribeId = null) {
        const tribeProfile = window.tribeManager?.getCurrentTribeProfile();
        const currentTribeId = tribeId || (tribeProfile ? tribeProfile.currentTribe.tribeId : null);
        
        switch (type) {
            case 'global':
                return this.leaderboards.global.get('global') || [];
            case 'weekly':
                return this.leaderboards.weekly.get(`${currentTribeId}_weekly`) || [];
            case 'monthly':
                return this.leaderboards.monthly.get(`${currentTribeId}_monthly`) || [];
            default:
                return this.leaderboards.tribe.get(currentTribeId) || [];
        }
    }

    // Get current user's rank
    getCurrentUserRank(type = 'tribe') {
        const data = this.getLeaderboardData(type);
        const currentUserId = this.currentUser?.email;
        
        if (!currentUserId) return null;
        
        const userEntry = data.find(member => member.id === currentUserId);
        return userEntry ? userEntry.rank : null;
    }

    // Cleanup
    destroy() {
        this.stopPeriodicUpdates();
        this.leaderboards.tribe.clear();
        this.leaderboards.global.clear();
        this.leaderboards.weekly.clear();
        this.leaderboards.monthly.clear();
    }
}

// Create global instance
window.leaderboardSystem = new LeaderboardSystem();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LeaderboardSystem;
}
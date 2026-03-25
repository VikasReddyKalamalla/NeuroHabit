// js/neurotribe-integration-tests.js - Integration Tests for NeuroTribe Community Workflows

// Integration test results tracking
let integrationTestResults = {
    passed: 0,
    failed: 0,
    total: 0,
    details: [],
    workflows: {}
};

// Test configuration
const integrationTestConfig = {
    logLevel: 'detailed',
    runOnboardingTests: true,
    runMissionWorkflowTests: true,
    runFeedUpdateTests: true,
    runCrossUserTests: true,
    simulateRealTiming: false // Set to true for real-time testing
};

// Main integration test runner
function runNeuroTribeIntegrationTests(config = integrationTestConfig) {
    console.log('🔗 Starting NeuroTribe Community Integration Tests...');
    console.log('=' .repeat(60));
    
    // Reset test results
    integrationTestResults = { 
        passed: 0, failed: 0, total: 0, details: [], workflows: {} 
    };
    
    try {
        // Ensure all systems are ready
        if (!waitForIntegrationSystems()) {
            console.warn('⚠️ Some systems not available, integration tests may be limited');
        }
        
        // Run user onboarding and tribe assignment flow tests
        if (config.runOnboardingTests) {
            console.log('\n👋 Testing User Onboarding and Tribe Assignment Flow...');
            testUserOnboardingFlow();
        }
        
        // Run mission participation and completion workflow tests
        if (config.runMissionWorkflowTests) {
            console.log('\n🎯 Testing Mission Participation and Completion Workflows...');
            testMissionWorkflows();
        }
        
        // Run real-time feed updates and cross-user interaction tests
        if (config.runFeedUpdateTests) {
            console.log('\n📡 Testing Real-time Feed Updates and Cross-user Interactions...');
            testFeedUpdateWorkflows();
        }
        
        // Run cross-user interaction scenarios
        if (config.runCrossUserTests) {
            console.log('\n👥 Testing Cross-user Interaction Scenarios...');
            testCrossUserInteractions();
        }
        
        // Print comprehensive summary
        printIntegrationTestSummary();
        
        return {
            success: integrationTestResults.failed === 0,
            results: integrationTestResults
        };
        
    } catch (error) {
        console.error('💥 Integration test runner encountered an error:', error);
        return { success: false, error: error.message, results: integrationTestResults };
    }
}

// Wait for integration systems to be ready
function waitForIntegrationSystems() {
    const systems = {
        tribeManager: !!window.tribeManager,
        aiCurator: !!window.aiCurator,
        xpSystem: !!window.XPSystem,
        storageManager: !!window.neuroTribeStorageManager,
        communityFeed: !!window.communityFeed,
        missionManager: !!window.missionManager,
        dataModels: !!(window.UserTribeProfile && window.CommunityFeedItem && window.CollaborativeMission)
    };
    
    const availableSystems = Object.values(systems).filter(Boolean).length;
    const totalSystems = Object.keys(systems).length;
    
    console.log(`📋 Integration system availability: ${availableSystems}/${totalSystems}`);
    Object.entries(systems).forEach(([name, available]) => {
        console.log(`   ${name}: ${available ? '✅' : '❌'}`);
    });
    
    return availableSystems >= Math.floor(totalSystems * 0.7); // At least 70% available
}

// Helper function to run integration test
function runIntegrationTest(testName, testFunction, workflow = 'general') {
    integrationTestResults.total++;
    
    if (!integrationTestResults.workflows[workflow]) {
        integrationTestResults.workflows[workflow] = { passed: 0, failed: 0, tests: [] };
    }
    
    try {
        const result = testFunction();
        if (result === true || (result && result.success !== false)) {
            integrationTestResults.passed++;
            integrationTestResults.workflows[workflow].passed++;
            integrationTestResults.details.push({ 
                name: testName, 
                workflow,
                status: 'PASS', 
                message: result.message || 'Integration test passed',
                duration: result.duration || 0
            });
            integrationTestResults.workflows[workflow].tests.push({ name: testName, status: 'PASS' });
            console.log(`✅ ${testName}: PASSED`);
            return true;
        } else {
            integrationTestResults.failed++;
            integrationTestResults.workflows[workflow].failed++;
            integrationTestResults.details.push({ 
                name: testName, 
                workflow,
                status: 'FAIL', 
                message: result.message || 'Integration test failed' 
            });
            integrationTestResults.workflows[workflow].tests.push({ name: testName, status: 'FAIL' });
            console.log(`❌ ${testName}: FAILED - ${result.message || 'Unknown error'}`);
            return false;
        }
    } catch (error) {
        integrationTestResults.failed++;
        integrationTestResults.workflows[workflow].failed++;
        integrationTestResults.details.push({ 
            name: testName, 
            workflow,
            status: 'ERROR', 
            message: error.message 
        });
        integrationTestResults.workflows[workflow].tests.push({ name: testName, status: 'ERROR' });
        console.error(`💥 ${testName}: ERROR - ${error.message}`);
        return false;
    }
}

// Test complete user onboarding and tribe assignment flow
function testUserOnboardingFlow() {
    // Test 1: New user profile creation and tribe assignment
    runIntegrationTest('Complete User Onboarding Flow', () => {
        const startTime = Date.now();
        
        // Simulate new user data
        const newUserData = {
            email: 'integration-test@example.com',
            name: 'Integration Test User',
            habits: [
                { name: 'Morning Meditation', category: 'mindfulness', importance: 'high' },
                { name: 'Daily Reading', category: 'learning', importance: 'medium' },
                { name: 'Exercise', category: 'fitness', importance: 'high' }
            ],
            goals: ['improve focus', 'build discipline', 'develop mindfulness'],
            preferences: { coachingMode: 'growth' }
        };
        
        // Step 1: Create user profile
        if (!window.neuroTribeStorageManager) {
            return { success: false, message: 'Storage manager not available' };
        }
        
        const userProfile = new window.UserTribeProfile({
            userId: newUserData.email
        });
        
        // Step 2: Analyze and assign tribe
        if (!window.aiCurator) {
            return { success: false, message: 'AI Curator not available for tribe assignment' };
        }
        
        const tribeAnalysis = window.aiCurator.analyzeTribeAssignment(newUserData);
        if (!tribeAnalysis.recommendedTribe) {
            return { success: false, message: 'No tribe recommendation generated' };
        }
        
        // Step 3: Apply tribe assignment
        if (!window.tribeManager) {
            return { success: false, message: 'Tribe manager not available' };
        }
        
        const tribe = window.tribeManager.getTribeById(tribeAnalysis.recommendedTribe);
        if (!tribe) {
            return { success: false, message: 'Recommended tribe not found' };
        }
        
        userProfile.currentTribe.tribeId = tribe.id;
        userProfile.currentTribe.tribeName = tribe.name;
        
        // Step 4: Save profile and verify persistence
        const saveResult = window.neuroTribeStorageManager.saveTribeProfile(userProfile);
        if (!saveResult) {
            return { success: false, message: 'Failed to save user profile' };
        }
        
        const loadedProfile = window.neuroTribeStorageManager.loadTribeProfile();
        if (!loadedProfile || loadedProfile.userId !== newUserData.email) {
            return { success: false, message: 'Profile not persisted correctly' };
        }
        
        // Step 5: Verify tribe assignment explanation
        const explanation = window.tribeManager.generateAssignmentExplanation(loadedProfile);
        if (!explanation || explanation.length < 10) {
            return { success: false, message: 'Tribe assignment explanation not generated' };
        }
        
        const duration = Date.now() - startTime;
        return { 
            success: true, 
            message: `User onboarded to ${tribe.name} in ${duration}ms`,
            duration 
        };
    }, 'onboarding');
    
    // Test 2: Tribe switching workflow with cooldown
    runIntegrationTest('Tribe Switching Workflow', () => {
        if (!window.tribeManager || !window.neuroTribeStorageManager) {
            return { success: false, message: 'Required systems not available' };
        }
        
        const profile = window.neuroTribeStorageManager.loadTribeProfile();
        if (!profile) {
            return { success: false, message: 'No user profile found for tribe switching test' };
        }
        
        const originalTribe = profile.currentTribe.tribeId;
        const availableTribes = window.tribeManager.getAvailableTribes();
        const newTribe = availableTribes.find(t => t.id !== originalTribe);
        
        if (!newTribe) {
            return { success: false, message: 'No alternative tribe available for switching' };
        }
        
        try {
            // Attempt tribe switch
            const switchResult = window.tribeManager.switchTribe(newTribe.id);
            
            // Verify switch was successful
            if (switchResult.currentTribe.tribeId !== newTribe.id) {
                return { success: false, message: 'Tribe switch did not update profile correctly' };
            }
            
            // Verify cooldown is active
            if (switchResult.canSwitchTribe()) {
                return { success: false, message: 'Cooldown period not activated after switch' };
            }
            
            // Verify tribe history was updated
            if (switchResult.tribeHistory.length === 0) {
                return { success: false, message: 'Tribe history not updated' };
            }
            
            return { 
                success: true, 
                message: `Successfully switched from ${originalTribe} to ${newTribe.id}` 
            };
            
        } catch (error) {
            // If cooldown prevents switch, that's also a valid test result
            if (error.message.includes('cooldown')) {
                return { 
                    success: true, 
                    message: 'Cooldown period correctly prevents tribe switching' 
                };
            }
            throw error;
        }
    }, 'onboarding');
    
    // Test 3: User preference synchronization
    runIntegrationTest('User Preference Synchronization', () => {
        if (!window.neuroTribeStorageManager) {
            return { success: false, message: 'Storage manager not available' };
        }
        
        const profile = window.neuroTribeStorageManager.loadTribeProfile();
        if (!profile) {
            return { success: false, message: 'No user profile found' };
        }
        
        // Update preferences
        const originalFeedFreq = profile.preferences.feedFrequency;
        const newFeedFreq = originalFeedFreq === 'normal' ? 'high' : 'normal';
        
        profile.preferences.feedFrequency = newFeedFreq;
        profile.preferences.autoJoinMissions = !profile.preferences.autoJoinMissions;
        
        // Save and reload
        window.neuroTribeStorageManager.saveTribeProfile(profile);
        const reloadedProfile = window.neuroTribeStorageManager.loadTribeProfile();
        
        // Verify preferences were synchronized
        if (reloadedProfile.preferences.feedFrequency !== newFeedFreq) {
            return { success: false, message: 'Feed frequency preference not synchronized' };
        }
        
        if (reloadedProfile.preferences.autoJoinMissions === profile.preferences.autoJoinMissions) {
            return { success: false, message: 'Auto-join missions preference not synchronized' };
        }
        
        return { success: true, message: 'User preferences synchronized correctly' };
    }, 'onboarding');
}

// Test mission participation and completion workflows end-to-end
function testMissionWorkflows() {
    // Test 1: Mission creation and participation flow
    runIntegrationTest('Mission Creation and Participation Flow', () => {
        const startTime = Date.now();
        
        // Create test mission
        const missionData = {
            title: 'Integration Test Mission',
            description: 'A test mission for integration testing',
            type: 'sprint',
            tribeId: 'focus',
            tribeName: 'Focus Tribe',
            duration: { totalDays: 7, startDate: new Date().toISOString() }
        };
        
        const mission = new window.CollaborativeMission(missionData);
        
        // Validate mission structure
        const validation = mission.validate();
        if (!validation.isValid) {
            return { success: false, message: `Mission validation failed: ${validation.errors.join(', ')}` };
        }
        
        // Add participants
        const participants = [
            { userId: 'user1', userName: 'Test User 1' },
            { userId: 'user2', userName: 'Test User 2' },
            { userId: 'user3', userName: 'Test User 3' }
        ];
        
        participants.forEach(participant => {
            const addResult = mission.addParticipant(participant.userId, participant.userName);
            if (!addResult) {
                return { success: false, message: `Failed to add participant ${participant.userName}` };
            }
        });
        
        // Verify participant count
        if (mission.participants.length !== participants.length) {
            return { success: false, message: `Expected ${participants.length} participants, got ${mission.participants.length}` };
        }
        
        // Test progress updates
        mission.updateParticipantProgress('user1', 25);
        mission.updateParticipantProgress('user2', 50);
        mission.updateParticipantProgress('user3', 75);
        
        // Verify overall progress calculation
        const expectedOverallProgress = Math.round((25 + 50 + 75) / 3);
        if (mission.progress.overallCompletion !== expectedOverallProgress) {
            return { success: false, message: `Expected overall progress ${expectedOverallProgress}%, got ${mission.progress.overallCompletion}%` };
        }
        
        // Test leaderboard update
        mission.updateLeaderboard();
        if (mission.progress.leaderboard.length !== participants.length) {
            return { success: false, message: 'Leaderboard not updated correctly' };
        }
        
        // Verify leaderboard sorting (highest progress first)
        const topParticipant = mission.progress.leaderboard[0];
        if (topParticipant.userId !== 'user3' || topParticipant.progress !== 75) {
            return { success: false, message: 'Leaderboard not sorted correctly' };
        }
        
        const duration = Date.now() - startTime;
        return { 
            success: true, 
            message: `Mission workflow completed successfully in ${duration}ms`,
            duration 
        };
    }, 'missions');
    
    // Test 2: Mission completion and reward distribution
    runIntegrationTest('Mission Completion and Reward Distribution', () => {
        if (!window.XPSystem) {
            return { success: false, message: 'XP System not available' };
        }
        
        // Create mission with participants
        const mission = new window.CollaborativeMission({
            title: 'Completion Test Mission',
            type: 'sprint',
            tribeId: 'discipline',
            rewards: { xpReward: 100, badges: ['mission_complete'] }
        });
        
        // Add participants and complete mission
        mission.addParticipant('user1', 'User 1');
        mission.addParticipant('user2', 'User 2');
        
        // Complete mission for both users
        mission.updateParticipantProgress('user1', 100);
        mission.updateParticipantProgress('user2', 100);
        
        // Verify mission is marked as completed
        if (!mission.isCompleted()) {
            return { success: false, message: 'Mission not marked as completed' };
        }
        
        // Test reward distribution
        const rewards = mission.awardCompletionRewards();
        if (rewards.length !== 2) {
            return { success: false, message: `Expected 2 reward entries, got ${rewards.length}` };
        }
        
        // Verify reward structure
        const reward = rewards[0];
        if (!reward.userId || !reward.xpAwarded || !reward.badges) {
            return { success: false, message: 'Reward structure incomplete' };
        }
        
        if (reward.xpAwarded !== 100) {
            return { success: false, message: `Expected 100 XP reward, got ${reward.xpAwarded}` };
        }
        
        return { success: true, message: 'Mission completion and reward distribution successful' };
    }, 'missions');
    
    // Test 3: Mission lifecycle management
    runIntegrationTest('Mission Lifecycle Management', () => {
        if (!window.neuroTribeStorageManager) {
            return { success: false, message: 'Storage manager not available' };
        }
        
        // Create mission with specific end date
        const endDate = new Date();
        endDate.setDate(endDate.getDate() - 1); // Yesterday (expired)
        
        const expiredMission = new window.CollaborativeMission({
            title: 'Expired Mission',
            type: 'sprint',
            tribeId: 'energy',
            duration: { 
                totalDays: 7, 
                endDate: endDate.toISOString() 
            }
        });
        
        // Test expiration detection
        if (!expiredMission.hasExpired()) {
            return { success: false, message: 'Expired mission not detected as expired' };
        }
        
        // Test days remaining calculation
        const daysRemaining = expiredMission.getDaysRemaining();
        if (daysRemaining !== 0) {
            return { success: false, message: `Expected 0 days remaining, got ${daysRemaining}` };
        }
        
        // Create active mission
        const activeMission = new window.CollaborativeMission({
            title: 'Active Mission',
            type: 'marathon',
            tribeId: 'growth',
            status: 'active'
        });
        
        // Test mission storage and retrieval
        const missions = [expiredMission, activeMission];
        const saveResult = window.neuroTribeStorageManager.saveMissions(missions);
        if (!saveResult) {
            return { success: false, message: 'Failed to save missions' };
        }
        
        const loadedMissions = window.neuroTribeStorageManager.loadMissions();
        if (loadedMissions.length !== 2) {
            return { success: false, message: `Expected 2 missions, loaded ${loadedMissions.length}` };
        }
        
        // Verify mission data integrity
        const loadedActive = loadedMissions.find(m => m.title === 'Active Mission');
        if (!loadedActive || loadedActive.status !== 'active') {
            return { success: false, message: 'Mission data not preserved correctly' };
        }
        
        return { success: true, message: 'Mission lifecycle management working correctly' };
    }, 'missions');
}

// Test real-time feed updates and cross-user interaction scenarios
function testFeedUpdateWorkflows() {
    // Test 1: Feed item creation and curation workflow
    runIntegrationTest('Feed Item Creation and Curation Workflow', () => {
        if (!window.aiCurator) {
            return { success: false, message: 'AI Curator not available' };
        }
        
        // Create test feed items
        const feedItems = [
            new window.CommunityFeedItem({
                authorId: 'user1',
                tribeId: 'focus',
                type: 'achievement',
                content: { text: 'Completed 30-day meditation streak! Feeling amazing!' }
            }),
            new window.CommunityFeedItem({
                authorId: 'user2',
                tribeId: 'focus',
                type: 'reflection',
                content: { text: 'Struggling with focus today but pushing through' }
            }),
            new window.CommunityFeedItem({
                authorId: 'user3',
                tribeId: 'focus',
                type: 'milestone',
                content: { text: 'This is terrible and I hate everything' } // Should be filtered
            })
        ];
        
        // Test content validation
        feedItems.forEach(item => {
            const validation = item.validate();
            if (!validation.isValid) {
                return { success: false, message: `Feed item validation failed: ${validation.errors.join(', ')}` };
            }
        });
        
        // Test AI curation
        const curatedItems = window.aiCurator.curateFeedContent('testUser', 'focus', feedItems);
        
        // Should filter out negative content
        if (curatedItems.length === feedItems.length) {
            return { success: false, message: 'Negative content was not filtered out' };
        }
        
        // Should have curation scores
        const hasScores = curatedItems.every(item => typeof item.curationScore === 'number');
        if (!hasScores) {
            return { success: false, message: 'Curation scores not assigned' };
        }
        
        // Should be sorted by score (highest first)
        const isSorted = curatedItems.every((item, i) => 
            i === 0 || curatedItems[i-1].curationScore >= item.curationScore
        );
        if (!isSorted) {
            return { success: false, message: 'Feed items not sorted by curation score' };
        }
        
        return { success: true, message: `Curated ${curatedItems.length} appropriate items from ${feedItems.length} total` };
    }, 'feed');
    
    // Test 2: Real-time encouragement system
    runIntegrationTest('Real-time Encouragement System', () => {
        if (!window.XPSystem) {
            return { success: false, message: 'XP System not available' };
        }
        
        // Create feed item
        const feedItem = new window.CommunityFeedItem({
            authorId: 'author123',
            tribeId: 'mindset',
            type: 'reflection',
            content: { text: 'Had a breakthrough in my gratitude practice today!' }
        });
        
        // Test encouragement workflow
        const xpSystem = new window.XPSystem();
        const initialAuthorXP = xpSystem.xpData.totalXP;
        
        // User encourages the post
        const encourageResult = feedItem.addEncouragement('encourager456');
        if (!encourageResult) {
            return { success: false, message: 'Failed to add encouragement' };
        }
        
        // Verify encouragement count
        if (feedItem.metadata.encouragements !== 1) {
            return { success: false, message: 'Encouragement count not updated' };
        }
        
        // Award XP for encouragement (both giver and receiver)
        const giverXP = xpSystem.awardCommunityXP('encourageOther');
        const receiverXP = xpSystem.awardCommunityXP('encourageOther'); // Simulating receiver XP
        
        if (giverXP.xpAwarded !== 3) {
            return { success: false, message: `Expected 3 XP for encourager, got ${giverXP.xpAwarded}` };
        }
        
        // Test duplicate encouragement prevention
        const duplicateResult = feedItem.addEncouragement('encourager456');
        if (duplicateResult) {
            return { success: false, message: 'Duplicate encouragement was allowed' };
        }
        
        // Test encouragement removal
        const removeResult = feedItem.removeEncouragement('encourager456');
        if (!removeResult) {
            return { success: false, message: 'Failed to remove encouragement' };
        }
        
        if (feedItem.metadata.encouragements !== 0) {
            return { success: false, message: 'Encouragement count not decremented' };
        }
        
        return { success: true, message: 'Encouragement system workflow completed successfully' };
    }, 'feed');
    
    // Test 3: Feed persistence and synchronization
    runIntegrationTest('Feed Persistence and Synchronization', () => {
        if (!window.neuroTribeStorageManager) {
            return { success: false, message: 'Storage manager not available' };
        }
        
        // Create multiple feed items
        const feedItems = [];
        for (let i = 1; i <= 5; i++) {
            feedItems.push(new window.CommunityFeedItem({
                authorId: `user${i}`,
                tribeId: 'balance',
                type: i % 2 === 0 ? 'achievement' : 'reflection',
                content: { text: `Test feed item ${i} content` }
            }));
        }
        
        // Save feed items
        const saveResult = window.neuroTribeStorageManager.saveFeedItems(feedItems);
        if (!saveResult) {
            return { success: false, message: 'Failed to save feed items' };
        }
        
        // Load and verify
        const loadedItems = window.neuroTribeStorageManager.loadFeedItems();
        if (loadedItems.length !== feedItems.length) {
            return { success: false, message: `Expected ${feedItems.length} items, loaded ${loadedItems.length}` };
        }
        
        // Verify data integrity
        const firstItem = loadedItems[0];
        if (!(firstItem instanceof window.CommunityFeedItem)) {
            return { success: false, message: 'Loaded items are not proper CommunityFeedItem instances' };
        }
        
        // Test feed caching
        const cacheResult = window.neuroTribeStorageManager.cacheFeedData(feedItems);
        if (!cacheResult) {
            return { success: false, message: 'Failed to cache feed data' };
        }
        
        const cachedData = window.neuroTribeStorageManager.loadCachedFeedData();
        if (!cachedData || cachedData.length !== feedItems.length) {
            return { success: false, message: 'Cached feed data not retrieved correctly' };
        }
        
        return { success: true, message: 'Feed persistence and synchronization working correctly' };
    }, 'feed');
}

// Test cross-user interaction scenarios
function testCrossUserInteractions() {
    // Test 1: Multi-user mission collaboration
    runIntegrationTest('Multi-user Mission Collaboration', () => {
        // Create collaborative mission
        const mission = new window.CollaborativeMission({
            title: 'Cross-user Collaboration Test',
            type: 'marathon',
            tribeId: 'discipline',
            requirements: { minimumParticipants: 3 }
        });
        
        // Simulate multiple users joining
        const users = [
            { id: 'collab_user1', name: 'Alice' },
            { id: 'collab_user2', name: 'Bob' },
            { id: 'collab_user3', name: 'Charlie' },
            { id: 'collab_user4', name: 'Diana' }
        ];
        
        users.forEach(user => {
            mission.addParticipant(user.id, user.name);
        });
        
        // Simulate different progress rates
        mission.updateParticipantProgress('collab_user1', 80);
        mission.updateParticipantProgress('collab_user2', 60);
        mission.updateParticipantProgress('collab_user3', 100);
        mission.updateParticipantProgress('collab_user4', 40);
        
        // Test engagement statistics
        mission.updateEngagementStats();
        
        if (mission.engagement.totalParticipants !== 4) {
            return { success: false, message: `Expected 4 participants, got ${mission.engagement.totalParticipants}` };
        }
        
        // Test completion detection (70% of users need to complete)
        const completedCount = mission.participants.filter(p => p.completed).length;
        const requiredCompletions = Math.ceil(mission.participants.length * 0.7);
        
        if (completedCount >= requiredCompletions && !mission.isCompleted()) {
            return { success: false, message: 'Mission should be marked as completed' };
        }
        
        // Test leaderboard functionality
        mission.updateLeaderboard();
        const leaderboard = mission.progress.leaderboard;
        
        // Charlie (100%) should be first
        if (leaderboard[0].userId !== 'collab_user3') {
            return { success: false, message: 'Leaderboard not sorted correctly' };
        }
        
        return { success: true, message: 'Multi-user mission collaboration working correctly' };
    }, 'cross-user');
    
    // Test 2: Cross-tribe interaction and visibility
    runIntegrationTest('Cross-tribe Interaction and Visibility', () => {
        // Create feed items from different tribes
        const focusTribeItem = new window.CommunityFeedItem({
            authorId: 'focus_user',
            tribeId: 'focus',
            tribeName: 'Focus Tribe',
            type: 'achievement',
            content: { text: 'Completed deep work session!' },
            metadata: { visibility: 'public' }
        });
        
        const disciplineTribeItem = new window.CommunityFeedItem({
            authorId: 'discipline_user',
            tribeId: 'discipline',
            tribeName: 'Discipline Tribe',
            type: 'milestone',
            content: { text: 'Hit 100-day consistency streak!' },
            metadata: { visibility: 'tribe' }
        });
        
        // Test visibility rules
        const focusUserCanSeePublic = focusTribeItem.isVisibleTo('focus_user', 'focus');
        const disciplineUserCanSeePublic = focusTribeItem.isVisibleTo('discipline_user', 'discipline');
        
        if (!focusUserCanSeePublic || !disciplineUserCanSeePublic) {
            return { success: false, message: 'Public content not visible across tribes' };
        }
        
        // Test tribe-only visibility
        const focusUserCanSeeTribeOnly = disciplineTribeItem.isVisibleTo('focus_user', 'focus');
        const disciplineUserCanSeeTribeOnly = disciplineTribeItem.isVisibleTo('discipline_user', 'discipline');
        
        if (focusUserCanSeeTribeOnly) {
            return { success: false, message: 'Tribe-only content visible to other tribes' };
        }
        
        if (!disciplineUserCanSeeTribeOnly) {
            return { success: false, message: 'Tribe-only content not visible to same tribe' };
        }
        
        // Test cross-tribe encouragements
        const crossTribeEncourage = focusTribeItem.addEncouragement('discipline_user');
        if (!crossTribeEncourage) {
            return { success: false, message: 'Cross-tribe encouragement failed' };
        }
        
        return { success: true, message: 'Cross-tribe interaction and visibility working correctly' };
    }, 'cross-user');
    
    // Test 3: Community engagement monitoring
    runIntegrationTest('Community Engagement Monitoring', () => {
        if (!window.aiCurator) {
            return { success: false, message: 'AI Curator not available' };
        }
        
        // Create user profiles with different engagement levels
        const activeUser = new window.UserTribeProfile({
            userId: 'active_user',
            lastEngagement: new Date().toISOString() // Just now
        });
        
        const inactiveUser = new window.UserTribeProfile({
            userId: 'inactive_user',
            lastEngagement: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() // 10 days ago
        });
        
        // Test engagement level detection
        const activeLevel = activeUser.getEngagementLevel();
        const inactiveLevel = inactiveUser.getEngagementLevel();
        
        if (activeLevel !== 'high') {
            return { success: false, message: `Expected high engagement for active user, got ${activeLevel}` };
        }
        
        if (inactiveLevel !== 'inactive') {
            return { success: false, message: `Expected inactive engagement for inactive user, got ${inactiveLevel}` };
        }
        
        // Test inactivity detection
        const inactivityAnalysis = window.aiCurator.detectInactivity('inactive_user');
        
        if (!inactivityAnalysis.isInactive) {
            return { success: false, message: 'Inactive user not detected as inactive' };
        }
        
        if (inactivityAnalysis.recommendations.length === 0) {
            return { success: false, message: 'No re-engagement recommendations generated' };
        }
        
        // Test re-engagement recommendations
        const hasMotivationalMessage = inactivityAnalysis.recommendations.some(r => r.type === 'motivational_message');
        if (!hasMotivationalMessage) {
            return { success: false, message: 'No motivational message in re-engagement recommendations' };
        }
        
        return { success: true, message: 'Community engagement monitoring working correctly' };
    }, 'cross-user');
}

// Print comprehensive integration test summary
function printIntegrationTestSummary() {
    console.log('\n📊 NEUROTRIBE INTEGRATION TEST SUMMARY');
    console.log('=' .repeat(60));
    console.log(`Total Tests: ${integrationTestResults.total}`);
    console.log(`Passed: ${integrationTestResults.passed}`);
    console.log(`Failed: ${integrationTestResults.failed}`);
    console.log(`Success Rate: ${Math.round((integrationTestResults.passed / integrationTestResults.total) * 100)}%`);
    
    // Workflow-specific results
    console.log('\n📋 WORKFLOW RESULTS:');
    Object.entries(integrationTestResults.workflows).forEach(([workflow, results]) => {
        const rate = results.passed + results.failed > 0 ? 
            Math.round((results.passed / (results.passed + results.failed)) * 100) : 0;
        console.log(`   ${workflow}: ${results.passed}/${results.passed + results.failed} (${rate}%)`);
    });
    
    // Performance metrics
    const testsWithDuration = integrationTestResults.details.filter(t => t.duration);
    if (testsWithDuration.length > 0) {
        const avgDuration = testsWithDuration.reduce((sum, t) => sum + t.duration, 0) / testsWithDuration.length;
        console.log(`\n⚡ PERFORMANCE METRICS:`);
        console.log(`   Average test duration: ${Math.round(avgDuration)}ms`);
        console.log(`   Total execution time: ${testsWithDuration.reduce((sum, t) => sum + t.duration, 0)}ms`);
    }
    
    if (integrationTestResults.failed > 0) {
        console.log('\n❌ Failed Tests:');
        integrationTestResults.details.filter(t => t.status !== 'PASS').forEach(test => {
            console.log(`  - ${test.name} (${test.workflow}): ${test.message}`);
        });
    }
    
    const allPassed = integrationTestResults.failed === 0;
    console.log(allPassed ? '\n🎉 All integration tests passed!' : '\n⚠️ Some integration tests failed. Check details above.');
    
    // System health recommendations
    console.log('\n💡 RECOMMENDATIONS:');
    if (integrationTestResults.failed === 0) {
        console.log('   - Excellent integration test coverage! Consider adding more edge case scenarios');
    } else {
        console.log('   - Review failed integration tests and fix underlying workflow issues');
        console.log('   - Ensure all required systems are properly initialized before testing');
    }
}

// Export integration test functions
window.runNeuroTribeIntegrationTests = runNeuroTribeIntegrationTests;
window.neuroTribeIntegrationTestResults = () => integrationTestResults;

// Auto-run integration tests in development environment
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.hostname === 'localhost' || window.location.search.includes('integration-test=true')) {
        setTimeout(() => {
            console.log('🔄 Auto-running NeuroTribe integration tests...');
            runNeuroTribeIntegrationTests();
        }, 3000); // Give more time for system initialization
    }
});
// js/neurotribe-unit-tests.js - Unit Tests for Core NeuroTribe Community Functions

// Test results tracking
let unitTestResults = {
    passed: 0,
    failed: 0,
    total: 0,
    details: []
};

// Test configuration
const testConfig = {
    logLevel: 'detailed', // 'summary' or 'detailed'
    runTribeAssignmentTests: true,
    runXPCalculationTests: true,
    runContentFilteringTests: true,
    runDataModelTests: true
};

// Main unit test runner
function runNeuroTribeUnitTests(config = testConfig) {
    console.log('🧪 Starting NeuroTribe Community Unit Tests...');
    console.log('=' .repeat(60));
    
    // Reset test results
    unitTestResults = { passed: 0, failed: 0, total: 0, details: [] };
    
    try {
        // Wait for systems to be ready
        if (!waitForNeuroTribeSystems()) {
            console.warn('⚠️ Some systems not available, running tests with available components');
        }
        
        // Run tribe assignment algorithm tests
        if (config.runTribeAssignmentTests) {
            console.log('\n🎯 Testing Tribe Assignment Algorithms...');
            testTribeAssignmentAlgorithms();
        }
        
        // Run XP calculation tests
        if (config.runXPCalculationTests) {
            console.log('\n⚡ Testing XP Calculation Logic...');
            testXPCalculationLogic();
        }
        
        // Run content filtering tests
        if (config.runContentFilteringTests) {
            console.log('\n🔍 Testing Content Filtering and AI Curation...');
            testContentFilteringAndCuration();
        }
        
        // Run data model tests
        if (config.runDataModelTests) {
            console.log('\n📊 Testing Data Models...');
            testDataModels();
        }
        
        // Print summary
        printTestSummary();
        
        return {
            success: unitTestResults.failed === 0,
            results: unitTestResults
        };
        
    } catch (error) {
        console.error('💥 Unit test runner encountered an error:', error);
        return { success: false, error: error.message, results: unitTestResults };
    }
}

// Wait for NeuroTribe systems to be ready
function waitForNeuroTribeSystems() {
    const systems = {
        tribeManager: !!window.tribeManager,
        aiCurator: !!window.aiCurator,
        xpSystem: !!window.XPSystem,
        storageManager: !!window.neuroTribeStorageManager,
        dataModels: !!(window.UserTribeProfile && window.CommunityFeedItem && window.CollaborativeMission)
    };
    
    const availableSystems = Object.values(systems).filter(Boolean).length;
    const totalSystems = Object.keys(systems).length;
    
    console.log(`📋 System availability: ${availableSystems}/${totalSystems}`);
    Object.entries(systems).forEach(([name, available]) => {
        console.log(`   ${name}: ${available ? '✅' : '❌'}`);
    });
    
    return availableSystems === totalSystems;
}

// Helper function to run individual test
function runTest(testName, testFunction) {
    unitTestResults.total++;
    try {
        const result = testFunction();
        if (result === true || (result && result.success !== false)) {
            unitTestResults.passed++;
            unitTestResults.details.push({ 
                name: testName, 
                status: 'PASS', 
                message: result.message || 'Test passed' 
            });
            console.log(`✅ ${testName}: PASSED`);
            return true;
        } else {
            unitTestResults.failed++;
            unitTestResults.details.push({ 
                name: testName, 
                status: 'FAIL', 
                message: result.message || 'Test failed' 
            });
            console.log(`❌ ${testName}: FAILED - ${result.message || 'Unknown error'}`);
            return false;
        }
    } catch (error) {
        unitTestResults.failed++;
        unitTestResults.details.push({ 
            name: testName, 
            status: 'ERROR', 
            message: error.message 
        });
        console.error(`💥 ${testName}: ERROR - ${error.message}`);
        return false;
    }
}

// Test tribe assignment algorithms with various user profile scenarios
function testTribeAssignmentAlgorithms() {
    if (!window.tribeManager || !window.aiCurator) {
        console.warn('⚠️ Tribe management systems not available, skipping tests');
        return;
    }
    
    // Test 1: Focus-oriented user profile
    runTest('Tribe Assignment - Focus User', () => {
        const focusUserProfile = {
            habits: [
                { name: 'Morning Meditation', category: 'mindfulness', importance: 'high' },
                { name: 'Deep Work Sessions', category: 'productivity', importance: 'high' },
                { name: 'Reading', category: 'learning', importance: 'medium' }
            ],
            goals: ['improve concentration', 'develop mindfulness', 'focus better'],
            preferences: { coachingMode: 'growth' }
        };
        
        const analysis = window.aiCurator.analyzeTribeAssignment(focusUserProfile);
        
        if (!analysis.recommendedTribe) {
            return { success: false, message: 'No tribe recommendation returned' };
        }
        
        if (analysis.recommendedTribe !== 'focus' && analysis.recommendedTribe !== 'growth') {
            return { success: false, message: `Expected focus or growth tribe, got ${analysis.recommendedTribe}` };
        }
        
        if (analysis.confidence < 0.3) {
            return { success: false, message: `Low confidence score: ${analysis.confidence}` };
        }
        
        return { success: true, message: `Assigned to ${analysis.recommendedTribe} with ${Math.round(analysis.confidence * 100)}% confidence` };
    });
    
    // Test 2: Discipline-oriented user profile
    runTest('Tribe Assignment - Discipline User', () => {
        const disciplineUserProfile = {
            habits: [
                { name: 'Daily Exercise', category: 'fitness', importance: 'high' },
                { name: 'Consistent Sleep Schedule', category: 'routine', importance: 'high' },
                { name: 'Time Blocking', category: 'productivity', importance: 'medium' }
            ],
            goals: ['build consistency', 'develop self-control', 'create structure'],
            preferences: { coachingMode: 'discipline' }
        };
        
        const analysis = window.aiCurator.analyzeTribeAssignment(disciplineUserProfile);
        
        if (analysis.recommendedTribe !== 'discipline' && analysis.recommendedTribe !== 'energy') {
            return { success: false, message: `Expected discipline or energy tribe, got ${analysis.recommendedTribe}` };
        }
        
        return { success: true, message: `Correctly assigned to ${analysis.recommendedTribe}` };
    });
    
    // Test 3: Mixed profile with multiple strong indicators
    runTest('Tribe Assignment - Mixed Profile', () => {
        const mixedUserProfile = {
            habits: [
                { name: 'Gratitude Journal', category: 'mental-health', importance: 'high' },
                { name: 'Learning Spanish', category: 'learning', importance: 'medium' },
                { name: 'Yoga', category: 'fitness', importance: 'medium' }
            ],
            goals: ['positive mindset', 'personal growth', 'mental wellness'],
            preferences: { coachingMode: 'balanced' }
        };
        
        const analysis = window.aiCurator.analyzeTribeAssignment(mixedUserProfile);
        
        if (!analysis.recommendedTribe) {
            return { success: false, message: 'No tribe recommendation for mixed profile' };
        }
        
        // Should recommend mindset or growth based on the profile
        const validTribes = ['mindset', 'growth', 'balance'];
        if (!validTribes.includes(analysis.recommendedTribe)) {
            return { success: false, message: `Unexpected tribe for mixed profile: ${analysis.recommendedTribe}` };
        }
        
        return { success: true, message: `Mixed profile assigned to ${analysis.recommendedTribe}` };
    });
    
    // Test 4: Empty/minimal profile handling
    runTest('Tribe Assignment - Minimal Profile', () => {
        const minimalProfile = {
            habits: [],
            goals: [],
            preferences: {}
        };
        
        const analysis = window.aiCurator.analyzeTribeAssignment(minimalProfile);
        
        if (!analysis.recommendedTribe) {
            return { success: false, message: 'No fallback tribe for minimal profile' };
        }
        
        // Should have low confidence for minimal profile
        if (analysis.confidence > 0.6) {
            return { success: false, message: `Confidence too high for minimal profile: ${analysis.confidence}` };
        }
        
        return { success: true, message: `Minimal profile handled with fallback to ${analysis.recommendedTribe}` };
    });
    
    // Test 5: Alternative tribe suggestions
    runTest('Tribe Assignment - Alternative Suggestions', () => {
        const userProfile = {
            habits: [
                { name: 'Morning Run', category: 'fitness', importance: 'high' },
                { name: 'Meal Prep', category: 'nutrition', importance: 'medium' }
            ],
            goals: ['get fit', 'improve health'],
            preferences: { coachingMode: 'energy' }
        };
        
        const analysis = window.aiCurator.analyzeTribeAssignment(userProfile);
        
        if (!analysis.alternativeTribes || analysis.alternativeTribes.length === 0) {
            return { success: false, message: 'No alternative tribe suggestions provided' };
        }
        
        if (analysis.alternativeTribes.length > 3) {
            return { success: false, message: `Too many alternatives: ${analysis.alternativeTribes.length}` };
        }
        
        return { success: true, message: `Provided ${analysis.alternativeTribes.length} alternative suggestions` };
    });
}

// Test XP calculation logic for different community actions and edge cases
function testXPCalculationLogic() {
    if (!window.XPSystem) {
        console.warn('⚠️ XP System not available, skipping tests');
        return;
    }
    
    // Create test XP system instance
    const xpSystem = new window.XPSystem();
    
    // Test 1: Personal action XP calculation
    runTest('XP Calculation - Personal Actions', () => {
        const initialXP = xpSystem.xpData.totalXP;
        
        // Test habit completion
        const result1 = xpSystem.awardPersonalXP('habitCompletion', { streakDays: 5 });
        const expectedXP1 = 5 + (5 * 2); // base + streak bonus
        
        if (result1.xpAwarded !== expectedXP1) {
            return { success: false, message: `Expected ${expectedXP1} XP, got ${result1.xpAwarded}` };
        }
        
        // Test streak milestone
        const result2 = xpSystem.awardPersonalXP('streakMilestone', { streakDays: 7 });
        const expectedXP2 = 20; // 7-day milestone
        
        if (result2.xpAwarded !== expectedXP2) {
            return { success: false, message: `Expected ${expectedXP2} XP for milestone, got ${result2.xpAwarded}` };
        }
        
        return { success: true, message: 'Personal action XP calculations correct' };
    });
    
    // Test 2: Community action XP calculation
    runTest('XP Calculation - Community Actions', () => {
        // Test encourage other
        const result1 = xpSystem.awardCommunityXP('encourageOther');
        if (result1.xpAwarded !== 3) {
            return { success: false, message: `Expected 3 XP for encouragement, got ${result1.xpAwarded}` };
        }
        
        // Test share reflection
        const result2 = xpSystem.awardCommunityXP('shareReflection');
        if (result2.xpAwarded !== 10) {
            return { success: false, message: `Expected 10 XP for reflection, got ${result2.xpAwarded}` };
        }
        
        // Test mission completion with different types
        const sprintResult = xpSystem.awardCommunityXP('missionCompletion', { missionType: 'sprint' });
        if (sprintResult.xpAwarded !== 50) {
            return { success: false, message: `Expected 50 XP for sprint mission, got ${sprintResult.xpAwarded}` };
        }
        
        const marathonResult = xpSystem.awardCommunityXP('missionCompletion', { missionType: 'marathon' });
        if (marathonResult.xpAwarded !== 100) {
            return { success: false, message: `Expected 100 XP for marathon mission, got ${marathonResult.xpAwarded}` };
        }
        
        return { success: true, message: 'Community action XP calculations correct' };
    });
    
    // Test 3: Leadership action XP calculation
    runTest('XP Calculation - Leadership Actions', () => {
        const helpResult = xpSystem.awardLeadershipXP('helpInactiveMember');
        if (helpResult.xpAwarded !== 15) {
            return { success: false, message: `Expected 15 XP for helping member, got ${helpResult.xpAwarded}` };
        }
        
        const mentorResult = xpSystem.awardLeadershipXP('mentorNewcomer');
        if (mentorResult.xpAwarded !== 30) {
            return { success: false, message: `Expected 30 XP for mentoring, got ${mentorResult.xpAwarded}` };
        }
        
        return { success: true, message: 'Leadership action XP calculations correct' };
    });
    
    // Test 4: Level progression calculation
    runTest('XP Calculation - Level Progression', () => {
        // Reset XP for clean test
        xpSystem.resetXPData();
        
        const initialLevel = xpSystem.getCurrentLevel();
        if (initialLevel !== 1) {
            return { success: false, message: `Expected initial level 1, got ${initialLevel}` };
        }
        
        // Add enough XP to trigger level up
        const levelUpResult = xpSystem.addXP(150, 'test');
        
        if (!levelUpResult.levelUp) {
            return { success: false, message: 'Level up not detected' };
        }
        
        if (levelUpResult.newLevel <= levelUpResult.previousLevel) {
            return { success: false, message: 'Level did not increase properly' };
        }
        
        return { success: true, message: `Level progression from ${levelUpResult.previousLevel} to ${levelUpResult.newLevel}` };
    });
    
    // Test 5: Edge cases and error handling
    runTest('XP Calculation - Edge Cases', () => {
        // Test negative XP (should not be awarded)
        const negativeResult = xpSystem.addXP(-10, 'test');
        if (negativeResult.xpAwarded !== 0) {
            return { success: false, message: 'Negative XP was awarded' };
        }
        
        // Test zero XP
        const zeroResult = xpSystem.addXP(0, 'test');
        if (zeroResult.xpAwarded !== 0) {
            return { success: false, message: 'Zero XP handling incorrect' };
        }
        
        // Test invalid action type
        const invalidResult = xpSystem.awardPersonalXP('invalidAction');
        if (invalidResult !== 0) {
            return { success: false, message: 'Invalid action should return 0 XP' };
        }
        
        return { success: true, message: 'Edge cases handled correctly' };
    });
    
    // Test 6: XP history tracking
    runTest('XP Calculation - History Tracking', () => {
        const initialHistoryLength = xpSystem.xpData.xpHistory.length;
        
        xpSystem.addXP(25, 'testAction', { detail: 'test' });
        
        if (xpSystem.xpData.xpHistory.length !== initialHistoryLength + 1) {
            return { success: false, message: 'XP history not updated' };
        }
        
        const lastEntry = xpSystem.xpData.xpHistory[xpSystem.xpData.xpHistory.length - 1];
        if (lastEntry.action !== 'testAction' || lastEntry.amount !== 25) {
            return { success: false, message: 'XP history entry incorrect' };
        }
        
        return { success: true, message: 'XP history tracking works correctly' };
    });
}

// Test content filtering and AI curation functions with sample data
function testContentFilteringAndCuration() {
    if (!window.aiCurator) {
        console.warn('⚠️ AI Curator not available, skipping tests');
        return;
    }
    
    // Test 1: Sentiment analysis
    runTest('Content Filtering - Sentiment Analysis', () => {
        const positiveText = "I'm so excited about my progress! This is amazing and I feel fantastic!";
        const negativeText = "This is terrible and I hate everything. I'm worthless and stupid.";
        const neutralText = "I completed my daily habit today. It was okay.";
        
        const positiveSentiment = window.aiCurator.analyzeSentiment(positiveText);
        const negativeSentiment = window.aiCurator.analyzeSentiment(negativeText);
        const neutralSentiment = window.aiCurator.analyzeSentiment(neutralText);
        
        if (positiveSentiment.sentiment !== 'positive') {
            return { success: false, message: `Expected positive sentiment, got ${positiveSentiment.sentiment}` };
        }
        
        if (negativeSentiment.sentiment !== 'negative') {
            return { success: false, message: `Expected negative sentiment, got ${negativeSentiment.sentiment}` };
        }
        
        if (neutralSentiment.sentiment !== 'neutral') {
            return { success: false, message: `Expected neutral sentiment, got ${neutralSentiment.sentiment}` };
        }
        
        return { success: true, message: 'Sentiment analysis working correctly' };
    });
    
    // Test 2: Content appropriateness filtering
    runTest('Content Filtering - Appropriateness Check', () => {
        const appropriateContent = {
            content: { text: "Great progress on my meditation habit today! Feeling peaceful and focused." }
        };
        
        const inappropriateContent = {
            content: { text: "I hate this stupid app. It's worthless and I want to give up forever." }
        };
        
        const isAppropriate = window.aiCurator.isContentAppropriate(appropriateContent);
        const isInappropriate = window.aiCurator.isContentAppropriate(inappropriateContent);
        
        if (!isAppropriate) {
            return { success: false, message: 'Appropriate content was filtered out' };
        }
        
        if (isInappropriate) {
            return { success: false, message: 'Inappropriate content was not filtered' };
        }
        
        return { success: true, message: 'Content appropriateness filtering works correctly' };
    });
    
    // Test 3: Content validation
    runTest('Content Filtering - Content Validation', () => {
        const validContent = {
            text: "Just completed my morning run! Feeling energized and ready for the day. 💪"
        };
        
        const invalidContent = {
            text: "a".repeat(300) // Exceeds 280 character limit
        };
        
        const validResult = window.aiCurator.validateContent(validContent);
        const invalidResult = window.aiCurator.validateContent(invalidContent);
        
        if (!validResult.approved) {
            return { success: false, message: 'Valid content was not approved' };
        }
        
        if (invalidResult.approved) {
            return { success: false, message: 'Invalid content was approved' };
        }
        
        if (invalidResult.issues.length === 0) {
            return { success: false, message: 'No issues reported for invalid content' };
        }
        
        return { success: true, message: 'Content validation works correctly' };
    });
    
    // Test 4: Feed content curation
    runTest('Content Filtering - Feed Curation', () => {
        const sampleFeedItems = [
            {
                id: 'item1',
                type: 'achievement',
                content: { text: 'Completed 30-day meditation streak!' },
                metadata: { aiCurationScore: 0.8, encouragements: 5, timestamp: new Date().toISOString() },
                getAgeInHours: () => 2
            },
            {
                id: 'item2',
                type: 'reflection',
                content: { text: 'Struggling today but pushing through' },
                metadata: { aiCurationScore: 0.6, encouragements: 2, timestamp: new Date().toISOString() },
                getAgeInHours: () => 24
            },
            {
                id: 'item3',
                type: 'milestone',
                content: { text: 'This is terrible and I hate everything' },
                metadata: { aiCurationScore: 0.2, encouragements: 0, timestamp: new Date().toISOString() },
                getAgeInHours: () => 1
            }
        ];
        
        const curatedItems = window.aiCurator.curateFeedContent('testUser', 'focus', sampleFeedItems);
        
        if (curatedItems.length === 0) {
            return { success: false, message: 'No items returned from curation' };
        }
        
        // Should filter out negative content (item3)
        const negativeItem = curatedItems.find(item => item.id === 'item3');
        if (negativeItem) {
            return { success: false, message: 'Negative content was not filtered out' };
        }
        
        // Should prioritize higher scoring content
        if (curatedItems.length > 1) {
            const scores = curatedItems.map(item => item.curationScore);
            const isSorted = scores.every((score, i) => i === 0 || scores[i-1] >= score);
            if (!isSorted) {
                return { success: false, message: 'Content not sorted by curation score' };
            }
        }
        
        return { success: true, message: `Curated ${curatedItems.length} appropriate items` };
    });
    
    // Test 5: Spam detection
    runTest('Content Filtering - Spam Detection', () => {
        const spamTexts = [
            "AAAAAAAA", // Repeated characters
            "CHECK OUT THIS AMAZING WEBSITE!!!", // Excessive caps and exclamation
            "buy buy buy now now now", // Repeated words
            "Visit www.spam.com for amazing deals" // URL
        ];
        
        const legitimateText = "Great progress on my habits today!";
        
        const spamResults = spamTexts.map(text => window.aiCurator.detectSpamPatterns(text));
        const legitimateResult = window.aiCurator.detectSpamPatterns(legitimateText);
        
        const spamDetected = spamResults.filter(result => result).length;
        if (spamDetected < spamTexts.length * 0.5) { // At least 50% should be detected
            return { success: false, message: `Only ${spamDetected}/${spamTexts.length} spam patterns detected` };
        }
        
        if (legitimateResult) {
            return { success: false, message: 'Legitimate text was flagged as spam' };
        }
        
        return { success: true, message: `Detected ${spamDetected}/${spamTexts.length} spam patterns correctly` };
    });
}

// Test data models validation and functionality
function testDataModels() {
    if (!window.UserTribeProfile || !window.CommunityFeedItem || !window.CollaborativeMission) {
        console.warn('⚠️ Data models not available, skipping tests');
        return;
    }
    
    // Test 1: UserTribeProfile validation
    runTest('Data Models - UserTribeProfile Validation', () => {
        const validProfileData = {
            userId: 'test@example.com',
            currentTribe: {
                tribeId: 'focus',
                tribeName: 'Focus Tribe',
                membershipLevel: 'member'
            }
        };
        
        const profile = new window.UserTribeProfile(validProfileData);
        const validation = profile.validate();
        
        if (!validation.isValid) {
            return { success: false, message: `Valid profile failed validation: ${validation.errors.join(', ')}` };
        }
        
        // Test invalid profile
        const invalidProfile = new window.UserTribeProfile({
            userId: null, // Invalid
            currentTribe: { membershipLevel: 'invalid' } // Invalid level
        });
        
        const invalidValidation = invalidProfile.validate();
        if (invalidValidation.isValid) {
            return { success: false, message: 'Invalid profile passed validation' };
        }
        
        return { success: true, message: 'UserTribeProfile validation works correctly' };
    });
    
    // Test 2: CommunityFeedItem functionality
    runTest('Data Models - CommunityFeedItem Functionality', () => {
        const feedItemData = {
            authorId: 'user123',
            tribeId: 'focus',
            content: { text: 'Great progress today!' },
            type: 'reflection'
        };
        
        const feedItem = new window.CommunityFeedItem(feedItemData);
        
        // Test encouragement functionality
        const encourageResult = feedItem.addEncouragement('user456');
        if (!encourageResult) {
            return { success: false, message: 'Failed to add encouragement' };
        }
        
        if (feedItem.metadata.encouragements !== 1) {
            return { success: false, message: 'Encouragement count not updated' };
        }
        
        // Test duplicate encouragement prevention
        const duplicateResult = feedItem.addEncouragement('user456');
        if (duplicateResult) {
            return { success: false, message: 'Duplicate encouragement was allowed' };
        }
        
        // Test visibility check
        const isVisible = feedItem.isVisibleTo('user456', 'focus');
        if (!isVisible) {
            return { success: false, message: 'Feed item not visible to tribe member' };
        }
        
        return { success: true, message: 'CommunityFeedItem functionality works correctly' };
    });
    
    // Test 3: CollaborativeMission management
    runTest('Data Models - CollaborativeMission Management', () => {
        const missionData = {
            title: 'Test Mission',
            description: 'A test collaborative mission',
            tribeId: 'focus',
            type: 'sprint',
            duration: { totalDays: 7 }
        };
        
        const mission = new window.CollaborativeMission(missionData);
        
        // Test participant management
        const addResult = mission.addParticipant('user123', 'Test User');
        if (!addResult) {
            return { success: false, message: 'Failed to add participant' };
        }
        
        if (mission.participants.length !== 1) {
            return { success: false, message: 'Participant count incorrect' };
        }
        
        // Test progress tracking
        const progressResult = mission.updateParticipantProgress('user123', 50);
        if (!progressResult) {
            return { success: false, message: 'Failed to update participant progress' };
        }
        
        const participant = mission.getParticipant('user123');
        if (participant.progress !== 50) {
            return { success: false, message: 'Progress not updated correctly' };
        }
        
        // Test completion detection
        mission.updateParticipantProgress('user123', 100);
        const completedParticipant = mission.getParticipant('user123');
        if (!completedParticipant.completed) {
            return { success: false, message: 'Mission completion not detected' };
        }
        
        return { success: true, message: 'CollaborativeMission management works correctly' };
    });
    
    // Test 4: Data serialization and deserialization
    runTest('Data Models - Serialization/Deserialization', () => {
        const originalProfile = new window.UserTribeProfile({
            userId: 'test@example.com',
            currentTribe: { tribeId: 'focus', tribeName: 'Focus Tribe' }
        });
        
        // Test JSON conversion
        const jsonData = originalProfile.toJSON();
        const restoredProfile = window.UserTribeProfile.fromJSON(jsonData);
        
        if (restoredProfile.userId !== originalProfile.userId) {
            return { success: false, message: 'User ID not preserved in serialization' };
        }
        
        if (restoredProfile.currentTribe.tribeId !== originalProfile.currentTribe.tribeId) {
            return { success: false, message: 'Tribe ID not preserved in serialization' };
        }
        
        // Test with complex data
        originalProfile.addTribeXP(100);
        originalProfile.recordEncouragementGiven();
        
        const complexJsonData = originalProfile.toJSON();
        const restoredComplexProfile = window.UserTribeProfile.fromJSON(complexJsonData);
        
        if (restoredComplexProfile.currentTribe.tribeXP !== 100) {
            return { success: false, message: 'XP not preserved in serialization' };
        }
        
        return { success: true, message: 'Serialization/deserialization works correctly' };
    });
    
    // Test 5: Storage manager integration
    runTest('Data Models - Storage Manager Integration', () => {
        if (!window.neuroTribeStorageManager) {
            return { success: false, message: 'Storage manager not available' };
        }
        
        const testProfile = new window.UserTribeProfile({
            userId: 'storage-test@example.com',
            currentTribe: { tribeId: 'discipline', tribeName: 'Discipline Tribe' }
        });
        
        // Test save and load
        const saveResult = window.neuroTribeStorageManager.saveTribeProfile(testProfile);
        if (!saveResult) {
            return { success: false, message: 'Failed to save profile to storage' };
        }
        
        const loadedProfile = window.neuroTribeStorageManager.loadTribeProfile();
        if (!loadedProfile || loadedProfile.userId !== testProfile.userId) {
            return { success: false, message: 'Failed to load profile from storage' };
        }
        
        return { success: true, message: 'Storage manager integration works correctly' };
    });
}

// Print comprehensive test summary
function printTestSummary() {
    console.log('\n📊 NEUROTRIBE UNIT TEST SUMMARY');
    console.log('=' .repeat(60));
    console.log(`Total Tests: ${unitTestResults.total}`);
    console.log(`Passed: ${unitTestResults.passed}`);
    console.log(`Failed: ${unitTestResults.failed}`);
    console.log(`Success Rate: ${Math.round((unitTestResults.passed / unitTestResults.total) * 100)}%`);
    
    if (unitTestResults.failed > 0) {
        console.log('\n❌ Failed Tests:');
        unitTestResults.details.filter(t => t.status !== 'PASS').forEach(test => {
            console.log(`  - ${test.name}: ${test.message}`);
        });
    }
    
    const allPassed = unitTestResults.failed === 0;
    console.log(allPassed ? '\n🎉 All unit tests passed!' : '\n⚠️ Some tests failed. Check details above.');
}

// Export test functions
window.runNeuroTribeUnitTests = runNeuroTribeUnitTests;
window.neuroTribeUnitTestResults = () => unitTestResults;

// Auto-run tests in development environment
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.hostname === 'localhost' || window.location.search.includes('test=true')) {
        setTimeout(() => {
            console.log('🔄 Auto-running NeuroTribe unit tests...');
            runNeuroTribeUnitTests();
        }, 2000);
    }
});
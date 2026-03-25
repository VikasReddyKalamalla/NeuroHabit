// js/quest-engine-test.js - Comprehensive Quest Engine Testing Suite

// Test results tracking
let testResults = {
    passed: 0,
    failed: 0,
    total: 0,
    details: []
};

// Test function to verify quest engine works correctly
function testQuestEngine() {
    console.log('🧪 Starting Comprehensive Quest Engine Tests...');
    
    // Reset test results
    testResults = { passed: 0, failed: 0, total: 0, details: [] };
    
    // Wait for quest engine to be ready
    if (!window.questEngine) {
        console.log('⏳ Waiting for Quest Engine to initialize...');
        document.addEventListener('questEngineReady', () => {
            runQuestEngineTests();
        });
        return;
    }
    
    runQuestEngineTests();
}

// Helper function to run individual test
function runTest(testName, testFunction) {
    testResults.total++;
    try {
        const result = testFunction();
        if (result === true || (result && result.success !== false)) {
            testResults.passed++;
            testResults.details.push({ name: testName, status: 'PASS', message: result.message || 'Test passed' });
            console.log(`✅ ${testName}: PASSED`);
            return true;
        } else {
            testResults.failed++;
            testResults.details.push({ name: testName, status: 'FAIL', message: result.message || 'Test failed' });
            console.log(`❌ ${testName}: FAILED - ${result.message || 'Unknown error'}`);
            return false;
        }
    } catch (error) {
        testResults.failed++;
        testResults.details.push({ name: testName, status: 'ERROR', message: error.message });
        console.error(`💥 ${testName}: ERROR - ${error.message}`);
        return false;
    }
}

function runQuestEngineTests() {
    console.log('🚀 Running comprehensive Quest Engine test suite...');
    
    const questEngine = window.questEngine;
    
    // Create sample habits for testing
    const sampleHabits = [
        {
            id: 'test_habit_1',
            title: 'Morning Meditation',
            category: 'mindfulness',
            difficulty: 'easy',
            frequencyCount: 1,
            frequencyPeriod: 'daily',
            description: 'Start the day with 10 minutes of meditation'
        },
        {
            id: 'test_habit_2',
            title: 'Read for 30 minutes',
            category: 'learning',
            difficulty: 'medium',
            frequencyCount: 1,
            frequencyPeriod: 'daily',
            description: 'Read books to expand knowledge'
        },
        {
            id: 'test_habit_3',
            title: 'Exercise',
            category: 'health',
            difficulty: 'hard',
            frequencyCount: 3,
            frequencyPeriod: 'weekly',
            description: 'Stay physically active'
        }
    ];

    // Test 1: Quest Generation
    runTest('Quest Generation from Habits', () => {
        const initialQuestCount = questEngine.quests.length;
        const newQuests = questEngine.generateQuestsFromHabits(sampleHabits);
        
        if (newQuests.length !== sampleHabits.length) {
            return { success: false, message: `Expected ${sampleHabits.length} quests, got ${newQuests.length}` };
        }
        
        return { success: true, message: `Generated ${newQuests.length} quests successfully` };
    });

    // Test 2: Quest Structure Validation
    runTest('Quest Structure Validation', () => {
        const activeQuests = questEngine.getActiveQuests();
        if (activeQuests.length === 0) {
            return { success: false, message: 'No active quests found for validation' };
        }
        
        const quest = activeQuests[0];
        const requiredFields = ['id', 'title', 'storyline', 'category', 'zone', 'objective', 'difficulty', 'rewards', 'status'];
        
        for (const field of requiredFields) {
            if (!quest.hasOwnProperty(field)) {
                return { success: false, message: `Missing required field: ${field}` };
            }
        }
        
        // Validate objective structure
        if (!quest.objective.type || !quest.objective.target || quest.objective.current === undefined) {
            return { success: false, message: 'Invalid objective structure' };
        }
        
        return { success: true, message: 'Quest structure is valid' };
    });

    // Test 3: Zone Assignment
    runTest('Quest Zone Assignment', () => {
        const activeQuests = questEngine.getActiveQuests();
        const expectedZones = {
            'mindfulness': 'Mindset Gardens',
            'learning': 'Focus Valley',
            'health': 'Discipline Realm'
        };
        
        for (const quest of activeQuests) {
            const expectedZone = expectedZones[quest.category];
            if (expectedZone && quest.zone !== expectedZone) {
                return { success: false, message: `Wrong zone assignment: ${quest.category} -> ${quest.zone}, expected ${expectedZone}` };
            }
        }
        
        return { success: true, message: 'Zone assignments are correct' };
    });

    // Test 4: Progress Tracking
    runTest('Quest Progress Tracking', () => {
        const activeQuests = questEngine.getActiveQuests();
        if (activeQuests.length === 0) {
            return { success: false, message: 'No active quests for progress testing' };
        }
        
        const quest = activeQuests[0];
        const initialProgress = quest.objective.current;
        const newProgress = Math.min(initialProgress + 1, quest.objective.target);
        
        const updatedQuest = questEngine.updateQuestProgress(quest.id, { current: newProgress });
        
        if (updatedQuest.objective.current !== newProgress) {
            return { success: false, message: `Progress not updated correctly: expected ${newProgress}, got ${updatedQuest.objective.current}` };
        }
        
        return { success: true, message: `Progress updated from ${initialProgress} to ${newProgress}` };
    });

    // Test 5: Quest Completion
    runTest('Quest Completion Logic', () => {
        const activeQuests = questEngine.getActiveQuests();
        if (activeQuests.length === 0) {
            return { success: false, message: 'No active quests for completion testing' };
        }
        
        const quest = activeQuests[0];
        const target = quest.objective.target;
        
        // Complete the quest
        const completedQuest = questEngine.updateQuestProgress(quest.id, { current: target });
        
        if (completedQuest.status !== 'completed') {
            return { success: false, message: `Quest not marked as completed: status is ${completedQuest.status}` };
        }
        
        if (!completedQuest.completedAt) {
            return { success: false, message: 'Quest completion timestamp not set' };
        }
        
        return { success: true, message: 'Quest completion logic works correctly' };
    });

    // Test 6: Difficulty Calculation
    runTest('Difficulty Calculation', () => {
        const difficulties = ['easy', 'normal', 'hard'];
        let validDifficulties = 0;
        
        sampleHabits.forEach(habit => {
            const difficulty = questEngine.calculateQuestDifficulty(habit);
            if (difficulties.includes(difficulty)) {
                validDifficulties++;
            }
        });
        
        if (validDifficulties !== sampleHabits.length) {
            return { success: false, message: `Invalid difficulties calculated: ${validDifficulties}/${sampleHabits.length}` };
        }
        
        return { success: true, message: 'All difficulty calculations are valid' };
    });

    // Test 7: Quest Profile Management
    runTest('Quest Profile Management', () => {
        const profile = questEngine.getQuestProfile();
        
        if (!profile) {
            return { success: false, message: 'Quest profile not found' };
        }
        
        const requiredProfileFields = ['userId', 'totalXP', 'questLevel', 'activeQuests', 'completedQuests'];
        for (const field of requiredProfileFields) {
            if (!profile.hasOwnProperty(field)) {
                return { success: false, message: `Missing profile field: ${field}` };
            }
        }
        
        return { success: true, message: 'Quest profile structure is valid' };
    });

    // Test 8: Quest Statistics
    runTest('Quest Statistics Calculation', () => {
        const stats = questEngine.getQuestStatistics();
        
        if (!stats) {
            return { success: false, message: 'Quest statistics not available' };
        }
        
        const requiredStats = ['activeQuestsCount', 'completedQuestsCount', 'totalQuests', 'completionRate'];
        for (const stat of requiredStats) {
            if (stats[stat] === undefined) {
                return { success: false, message: `Missing statistic: ${stat}` };
            }
        }
        
        // Validate completion rate calculation
        if (stats.totalQuests > 0) {
            const expectedRate = Math.round((stats.completedQuestsCount / stats.totalQuests) * 100);
            if (stats.completionRate !== expectedRate) {
                return { success: false, message: `Incorrect completion rate: expected ${expectedRate}, got ${stats.completionRate}` };
            }
        }
        
        return { success: true, message: 'Quest statistics are calculated correctly' };
    });

    // Test 9: Quest Search and Filtering
    runTest('Quest Search and Filtering', () => {
        const allQuests = questEngine.quests;
        if (allQuests.length === 0) {
            return { success: false, message: 'No quests available for search testing' };
        }
        
        // Test search by title
        const firstQuest = allQuests[0];
        const searchTerm = firstQuest.title.split(' ')[0].toLowerCase();
        const searchResults = questEngine.searchQuests(searchTerm);
        
        if (searchResults.length === 0) {
            return { success: false, message: `Search for "${searchTerm}" returned no results` };
        }
        
        // Test filter by difficulty
        const hardQuests = questEngine.getQuestsByDifficulty('hard');
        const actualHardQuests = allQuests.filter(q => q.difficulty === 'hard');
        
        if (hardQuests.length !== actualHardQuests.length) {
            return { success: false, message: `Difficulty filter mismatch: expected ${actualHardQuests.length}, got ${hardQuests.length}` };
        }
        
        return { success: true, message: 'Search and filtering work correctly' };
    });

    // Test 10: Error Handling
    runTest('Error Handling', () => {
        try {
            // Test invalid quest ID
            questEngine.updateQuestProgress('invalid_id', { current: 1 });
            return { success: false, message: 'Should have thrown error for invalid quest ID' };
        } catch (error) {
            // Expected error
        }
        
        try {
            // Test invalid progress data
            const activeQuests = questEngine.getActiveQuests();
            if (activeQuests.length > 0) {
                questEngine.updateQuestProgress(activeQuests[0].id, { current: -1 });
                return { success: false, message: 'Should have thrown error for negative progress' };
            }
        } catch (error) {
            // Expected error
        }
        
        return { success: true, message: 'Error handling works correctly' };
    });

    // Print test summary
    console.log('\n📊 Test Summary:');
    console.log(`Total Tests: ${testResults.total}`);
    console.log(`Passed: ${testResults.passed}`);
    console.log(`Failed: ${testResults.failed}`);
    console.log(`Success Rate: ${Math.round((testResults.passed / testResults.total) * 100)}%`);
    
    if (testResults.failed > 0) {
        console.log('\n❌ Failed Tests:');
        testResults.details.filter(t => t.status !== 'PASS').forEach(test => {
            console.log(`  - ${test.name}: ${test.message}`);
        });
    }
    
    const allPassed = testResults.failed === 0;
    console.log(allPassed ? '\n🎉 All Quest Engine tests passed!' : '\n⚠️ Some tests failed. Check details above.');
    
    return {
        success: allPassed,
        results: testResults,
        questsGenerated: questEngine.getActiveQuests().length,
        profile: questEngine.getQuestProfile()
    };
}

// Auto-run tests when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(testQuestEngine, 1000); // Give time for initialization
});

// Export test function
window.testQuestEngine = testQuestEngine;
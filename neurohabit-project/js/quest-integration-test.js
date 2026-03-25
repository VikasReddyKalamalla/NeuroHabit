// js/quest-integration-test.js - Integration Tests for Quest System

// Test results tracking
let integrationTestResults = {
    passed: 0,
    failed: 0,
    total: 0,
    details: []
};

// Helper function to run individual integration test
function runIntegrationTest(testName, testFunction) {
    integrationTestResults.total++;
    try {
        const result = testFunction();
        if (result === true || (result && result.success !== false)) {
            integrationTestResults.passed++;
            integrationTestResults.details.push({ name: testName, status: 'PASS', message: result.message || 'Test passed' });
            console.log(`✅ ${testName}: PASSED`);
            return true;
        } else {
            integrationTestResults.failed++;
            integrationTestResults.details.push({ name: testName, status: 'FAIL', message: result.message || 'Test failed' });
            console.log(`❌ ${testName}: FAILED - ${result.message || 'Unknown error'}`);
            return false;
        }
    } catch (error) {
        integrationTestResults.failed++;
        integrationTestResults.details.push({ name: testName, status: 'ERROR', message: error.message });
        console.error(`💥 ${testName}: ERROR - ${error.message}`);
        return false;
    }
}

// Main integration test function
function testQuestIntegration() {
    console.log('🧪 Starting Quest System Integration Tests...');
    
    // Reset test results
    integrationTestResults = { passed: 0, failed: 0, total: 0, details: [] };
    
    // Wait for all systems to be ready
    if (!window.questEngine || !window.rewardSystem || !window.userSession) {
        console.log('⏳ Waiting for systems to initialize...');
        setTimeout(() => {
            if (window.questEngine && window.rewardSystem && window.userSession) {
                runQuestIntegrationTests();
            } else {
                console.error('❌ Required systems not available after timeout');
                console.log('Available systems:', {
                    questEngine: !!window.questEngine,
                    rewardSystem: !!window.rewardSystem,
                    userSession: !!window.userSession
                });
            }
        }, 2000);
        return;
    }
    
    runQuestIntegrationTests();
}

function runQuestIntegrationTests() {
    console.log('🚀 Running Quest Integration test suite...');
    
    // Mock habit data for integration testing
    const mockHabits = [
        {
            id: 'integration_habit_1',
            title: 'Morning Meditation',
            category: 'mindfulness',
            difficulty: 'easy',
            frequencyCount: 1,
            frequencyPeriod: 'daily',
            completionHistory: [
                new Date().toISOString(),
                new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
            ]
        },
        {
            id: 'integration_habit_2',
            title: 'Daily Exercise',
            category: 'health',
            difficulty: 'normal',
            frequencyCount: 1,
            frequencyPeriod: 'daily',
            completionHistory: [
                new Date().toISOString()
            ]
        }
    ];

    // Test 1: Habit to Quest Conversion
    runIntegrationTest('Habit to Quest Conversion', () => {
        const initialQuestCount = window.questEngine.quests.length;
        const newQuests = window.questEngine.generateQuestsFromHabits(mockHabits);
        
        if (newQuests.length !== mockHabits.length) {
            return { success: false, message: `Expected ${mockHabits.length} quests, got ${newQuests.length}` };
        }
        
        // Verify quest data matches habit data
        for (let i = 0; i < newQuests.length; i++) {
            const quest = newQuests[i];
            const habit = mockHabits[i];
            
            if (quest.habitId !== habit.id) {
                return { success: false, message: `Quest habitId mismatch: expected ${habit.id}, got ${quest.habitId}` };
            }
            
            if (quest.category !== habit.category) {
                return { success: false, message: `Quest category mismatch: expected ${habit.category}, got ${quest.category}` };
            }
        }
        
        return { success: true, message: `Successfully converted ${mockHabits.length} habits to quests` };
    });

    // Test 2: Quest Progress Synchronization
    runIntegrationTest('Quest Progress Synchronization', () => {
        const activeQuests = window.questEngine.getActiveQuests();
        if (activeQuests.length === 0) {
            return { success: false, message: 'No active quests for synchronization testing' };
        }
        
        // Simulate habit completion
        const quest = activeQuests[0];
        const habit = mockHabits.find(h => h.id === quest.habitId);
        
        if (!habit) {
            return { success: false, message: 'Could not find corresponding habit for quest' };
        }
        
        // Add new completion to habit
        habit.completionHistory.push(new Date().toISOString());
        
        // Sync with quest system
        const syncedQuests = window.questEngine.syncWithHabits(mockHabits);
        const updatedQuest = syncedQuests.find(q => q.id === quest.id);
        
        if (!updatedQuest) {
            return { success: false, message: 'Quest not found after synchronization' };
        }
        
        // Verify progress was updated
        const expectedProgress = window.questEngine.calculateHabitProgress(habit, quest);
        if (updatedQuest.objective.current !== expectedProgress.current) {
            return { success: false, message: `Progress sync failed: expected ${expectedProgress.current}, got ${updatedQuest.objective.current}` };
        }
        
        return { success: true, message: 'Quest progress synchronization works correctly' };
    });

    // Test 3: Reward System Integration
    runIntegrationTest('Reward System Integration', () => {
        const activeQuests = window.questEngine.getActiveQuests();
        if (activeQuests.length === 0) {
            return { success: false, message: 'No active quests for reward testing' };
        }
        
        const quest = activeQuests[0];
        const initialProfile = window.questEngine.getQuestProfile();
        const initialXP = initialProfile.totalXP || 0;
        
        // Complete the quest
        const completedQuest = window.questEngine.updateQuestProgress(quest.id, { 
            current: quest.objective.target 
        });
        
        if (completedQuest.status !== 'completed') {
            return { success: false, message: 'Quest not marked as completed' };
        }
        
        // Wait for reward system to process
        return new Promise((resolve) => {
            setTimeout(() => {
                const updatedProfile = window.questEngine.getQuestProfile();
                const newXP = updatedProfile.totalXP || 0;
                
                if (newXP <= initialXP) {
                    resolve({ success: false, message: `XP not increased: ${initialXP} -> ${newXP}` });
                } else {
                    resolve({ success: true, message: `XP increased from ${initialXP} to ${newXP}` });
                }
            }, 500);
        });
    });

    // Test 4: User Session Integration
    runIntegrationTest('User Session Integration', () => {
        const profile = window.questEngine.getQuestProfile();
        
        if (!profile) {
            return { success: false, message: 'Quest profile not available' };
        }
        
        // Verify user session data is being used
        const currentUser = window.userSession?.currentUser;
        if (currentUser && profile.userId !== currentUser.email) {
            return { success: false, message: `Profile userId mismatch: expected ${currentUser.email}, got ${profile.userId}` };
        }
        
        // Test profile persistence
        const originalXP = profile.totalXP;
        profile.totalXP = originalXP + 100;
        
        window.questEngine.saveQuestProfile();
        
        // Reload profile
        window.questEngine.loadQuestProfile();
        const reloadedProfile = window.questEngine.getQuestProfile();
        
        if (reloadedProfile.totalXP !== originalXP + 100) {
            return { success: false, message: 'Profile data not persisted correctly' };
        }
        
        // Restore original value
        profile.totalXP = originalXP;
        window.questEngine.saveQuestProfile();
        
        return { success: true, message: 'User session integration works correctly' };
    });

    // Test 5: Analytics Integration
    runIntegrationTest('Analytics Integration', () => {
        const stats = window.questEngine.getQuestStatistics();
        
        if (!stats) {
            return { success: false, message: 'Quest statistics not available' };
        }
        
        // Verify analytics data structure
        const requiredAnalytics = [
            'activeQuestsCount',
            'completedQuestsCount',
            'totalQuests',
            'completionRate'
        ];
        
        for (const field of requiredAnalytics) {
            if (stats[field] === undefined) {
                return { success: false, message: `Missing analytics field: ${field}` };
            }
        }
        
        // Test analytics calculations
        const activeQuests = window.questEngine.getActiveQuests();
        const completedQuests = window.questEngine.getCompletedQuests();
        
        if (stats.activeQuestsCount !== activeQuests.length) {
            return { success: false, message: `Active quests count mismatch: expected ${activeQuests.length}, got ${stats.activeQuestsCount}` };
        }
        
        if (stats.completedQuestsCount !== completedQuests.length) {
            return { success: false, message: `Completed quests count mismatch: expected ${completedQuests.length}, got ${stats.completedQuestsCount}` };
        }
        
        return { success: true, message: 'Analytics integration works correctly' };
    });

    // Test 6: Event System Integration
    runIntegrationTest('Event System Integration', () => {
        let questCompletedEventFired = false;
        let rewardEventFired = false;
        
        // Set up event listeners
        const questCompletedListener = (event) => {
            questCompletedEventFired = true;
            console.log('Quest completed event received:', event.detail);
        };
        
        const rewardListener = (event) => {
            rewardEventFired = true;
            console.log('Reward event received:', event.detail);
        };
        
        document.addEventListener('questCompleted', questCompletedListener, { once: true });
        document.addEventListener('rewardAwarded', rewardListener, { once: true });
        
        // Create and complete a quest
        const testHabit = {
            id: 'event_test_habit',
            title: 'Event Test Habit',
            category: 'productivity',
            difficulty: 'easy',
            frequencyCount: 1,
            frequencyPeriod: 'daily'
        };
        
        const newQuests = window.questEngine.generateQuestsFromHabits([testHabit]);
        if (newQuests.length === 0) {
            return { success: false, message: 'Could not create test quest for event testing' };
        }
        
        const testQuest = newQuests[0];
        
        // Complete the quest
        window.questEngine.updateQuestProgress(testQuest.id, { current: testQuest.objective.target });
        
        // Wait for events to fire
        return new Promise((resolve) => {
            setTimeout(() => {
                if (!questCompletedEventFired) {
                    resolve({ success: false, message: 'Quest completed event not fired' });
                } else {
                    resolve({ success: true, message: 'Event system integration works correctly' });
                }
            }, 1000);
        });
    });

    // Test 7: Data Persistence Integration
    runIntegrationTest('Data Persistence Integration', () => {
        const originalQuests = window.questEngine.quests.slice();
        const originalProfile = { ...window.questEngine.getQuestProfile() };
        
        // Create a new quest
        const testHabit = {
            id: 'persistence_test_habit',
            title: 'Persistence Test',
            category: 'health',
            difficulty: 'normal',
            frequencyCount: 1,
            frequencyPeriod: 'daily'
        };
        
        const newQuests = window.questEngine.generateQuestsFromHabits([testHabit]);
        if (newQuests.length === 0) {
            return { success: false, message: 'Could not create test quest for persistence testing' };
        }
        
        const testQuest = newQuests[0];
        
        // Save data
        window.questEngine.saveQuests();
        window.questEngine.saveQuestProfile();
        
        // Clear in-memory data
        window.questEngine.quests = [];
        window.questEngine.questProfile = null;
        
        // Reload data
        window.questEngine.loadQuests();
        window.questEngine.loadQuestProfile();
        
        // Verify data was restored
        const restoredQuest = window.questEngine.quests.find(q => q.id === testQuest.id);
        if (!restoredQuest) {
            return { success: false, message: 'Quest data not persisted correctly' };
        }
        
        const restoredProfile = window.questEngine.getQuestProfile();
        if (!restoredProfile || restoredProfile.userId !== originalProfile.userId) {
            return { success: false, message: 'Profile data not persisted correctly' };
        }
        
        return { success: true, message: 'Data persistence integration works correctly' };
    });

    // Wait for any async tests to complete
    setTimeout(() => {
        // Print test summary
        console.log('\n📊 Integration Test Summary:');
        console.log(`Total Tests: ${integrationTestResults.total}`);
        console.log(`Passed: ${integrationTestResults.passed}`);
        console.log(`Failed: ${integrationTestResults.failed}`);
        console.log(`Success Rate: ${Math.round((integrationTestResults.passed / integrationTestResults.total) * 100)}%`);
        
        if (integrationTestResults.failed > 0) {
            console.log('\n❌ Failed Tests:');
            integrationTestResults.details.filter(t => t.status !== 'PASS').forEach(test => {
                console.log(`  - ${test.name}: ${test.message}`);
            });
        }
        
        const allPassed = integrationTestResults.failed === 0;
        console.log(allPassed ? '\n🎉 All integration tests passed!' : '\n⚠️ Some integration tests failed. Check details above.');
    }, 3000);
    
    return {
        success: integrationTestResults.failed === 0,
        results: integrationTestResults
    };
}

// Auto-run tests when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(testQuestIntegration, 2000); // Give time for all systems to initialize
});

// Export test function
window.testQuestIntegration = testQuestIntegration;
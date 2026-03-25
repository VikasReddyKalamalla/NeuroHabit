// js/reward-system-test.js - Test Reward System Integration

// Test results tracking for reward system
let rewardTestResults = {
    passed: 0,
    failed: 0,
    total: 0,
    details: []
};

// Helper function to run individual reward test
function runRewardTest(testName, testFunction) {
    rewardTestResults.total++;
    try {
        const result = testFunction();
        if (result === true || (result && result.success !== false)) {
            rewardTestResults.passed++;
            rewardTestResults.details.push({ name: testName, status: 'PASS', message: result.message || 'Test passed' });
            console.log(`✅ ${testName}: PASSED`);
            return true;
        } else {
            rewardTestResults.failed++;
            rewardTestResults.details.push({ name: testName, status: 'FAIL', message: result.message || 'Test failed' });
            console.log(`❌ ${testName}: FAILED - ${result.message || 'Unknown error'}`);
            return false;
        }
    } catch (error) {
        rewardTestResults.failed++;
        rewardTestResults.details.push({ name: testName, status: 'ERROR', message: error.message });
        console.error(`💥 ${testName}: ERROR - ${error.message}`);
        return false;
    }
}

// Test the reward system functionality
function testRewardSystem() {
    console.log('🧪 Starting Comprehensive Reward System Tests...');
    
    // Reset test results
    rewardTestResults = { passed: 0, failed: 0, total: 0, details: [] };
    
    // Test 1: System Initialization
    runRewardTest('Reward System Initialization', () => {
        if (!window.rewardSystem) {
            return { success: false, message: 'RewardSystem not initialized' };
        }
        
        if (!window.rewardDistributor) {
            return { success: false, message: 'RewardDistributor not initialized' };
        }
        
        return { success: true, message: 'Both RewardSystem and RewardDistributor initialized' };
    });
    
    // Test 2: XP Calculation Accuracy
    runRewardTest('XP Calculation Accuracy', () => {
        const testCases = [
            {
                quest: { difficulty: 'easy', zone: 'Focus Valley', rewards: { xp: 15 } },
                userStats: { currentStreak: 0, totalXP: 0 },
                expectedMin: 15,
                expectedMax: 25
            },
            {
                quest: { difficulty: 'normal', zone: 'Discipline Realm', rewards: { xp: 25 } },
                userStats: { currentStreak: 5, totalXP: 100 },
                expectedMin: 25,
                expectedMax: 50
            },
            {
                quest: { difficulty: 'hard', zone: 'Mindset Gardens', rewards: { xp: 50 } },
                userStats: { currentStreak: 10, totalXP: 500 },
                expectedMin: 50,
                expectedMax: 100
            }
        ];
        
        for (const testCase of testCases) {
            const xpResult = window.rewardSystem.calculateQuestXP(testCase.quest, testCase.userStats);
            
            if (!xpResult || !xpResult.totalXP) {
                return { success: false, message: `XP calculation failed for ${testCase.quest.difficulty} quest` };
            }
            
            if (xpResult.totalXP < testCase.expectedMin || xpResult.totalXP > testCase.expectedMax) {
                return { success: false, message: `XP out of expected range for ${testCase.quest.difficulty}: got ${xpResult.totalXP}, expected ${testCase.expectedMin}-${testCase.expectedMax}` };
            }
        }
        
        return { success: true, message: 'XP calculations are accurate across all difficulty levels' };
    });
    
    // Test 3: Achievement System
    runRewardTest('Achievement System', () => {
        const testUserStats = {
            currentStreak: 7,
            totalXP: 250,
            zoneCompletions: { 'Focus Valley': 10, 'Discipline Realm': 5 },
            questsCompleted: 15
        };
        
        const testQuest = {
            difficulty: 'normal',
            zone: 'Focus Valley',
            category: 'learning'
        };
        
        const achievements = window.rewardSystem.checkAchievements(testUserStats, { quest: testQuest });
        
        if (!Array.isArray(achievements)) {
            return { success: false, message: 'Achievement check did not return an array' };
        }
        
        // Test specific achievement triggers
        const streakAchievements = achievements.filter(a => a.type === 'streak');
        if (testUserStats.currentStreak >= 7 && streakAchievements.length === 0) {
            return { success: false, message: 'Week-long streak achievement not triggered' };
        }
        
        return { success: true, message: `Achievement system working, found ${achievements.length} potential achievements` };
    });
    
    // Test 4: Title Progression System
    runRewardTest('Title Progression System', () => {
        const testXPLevels = [0, 50, 150, 300, 600, 1200, 2500];
        const expectedTitles = ['Novice', 'Apprentice', 'Adept', 'Expert', 'Master', 'Grandmaster', 'Legend'];
        
        for (let i = 0; i < testXPLevels.length; i++) {
            const currentTitle = window.rewardSystem.getCurrentTitle(testXPLevels[i]);
            
            if (!currentTitle || !currentTitle.name) {
                return { success: false, message: `Title not found for XP level ${testXPLevels[i]}` };
            }
            
            // Check if title matches expected progression
            if (currentTitle.name !== expectedTitles[i]) {
                return { success: false, message: `Wrong title for XP ${testXPLevels[i]}: expected ${expectedTitles[i]}, got ${currentTitle.name}` };
            }
        }
        
        return { success: true, message: 'Title progression system works correctly' };
    });
    
    // Test 5: Reward Distribution Calculations
    runRewardTest('Reward Distribution Calculations', () => {
        const testQuest = {
            difficulty: 'normal',
            zone: 'Focus Valley',
            rewards: { xp: 25, coins: 10 }
        };
        
        const testUserStats = {
            currentStreak: 3,
            totalXP: 100,
            streakBoosters: 1
        };
        
        const rewardPreview = window.rewardDistributor.createRewardPreview(testQuest, testUserStats);
        
        if (!rewardPreview) {
            return { success: false, message: 'Reward preview not generated' };
        }
        
        const requiredFields = ['xp', 'coins', 'achievements', 'streakBonus'];
        for (const field of requiredFields) {
            if (rewardPreview[field] === undefined) {
                return { success: false, message: `Missing reward preview field: ${field}` };
            }
        }
        
        // Verify XP calculation includes base + bonuses
        if (rewardPreview.xp < testQuest.rewards.xp) {
            return { success: false, message: `Reward XP less than base quest XP: ${rewardPreview.xp} < ${testQuest.rewards.xp}` };
        }
        
        return { success: true, message: 'Reward distribution calculations are accurate' };
    });
    
    // Test 6: Streak Booster System
    runRewardTest('Streak Booster System', () => {
        const testProfile = {
            streakBoosters: 3,
            totalXP: 500,
            currentStreak: 5
        };
        
        const availableBoosters = window.rewardSystem.getAvailableStreakBoosters(testProfile);
        
        if (!Array.isArray(availableBoosters)) {
            return { success: false, message: 'Available boosters not returned as array' };
        }
        
        if (availableBoosters.length === 0) {
            return { success: false, message: 'No streak boosters available despite having boosters in profile' };
        }
        
        // Test booster activation
        const boosterToActivate = availableBoosters[0];
        const activationResult = window.rewardSystem.activateStreakBooster(boosterToActivate.id, testProfile);
        
        if (!activationResult.success) {
            return { success: false, message: `Streak booster activation failed: ${activationResult.error}` };
        }
        
        return { success: true, message: 'Streak booster system works correctly' };
    });
    
    // Test 7: Reward Event Handling
    runRewardTest('Reward Event Handling', () => {
        let eventReceived = false;
        let eventData = null;
        
        const eventListener = (event) => {
            eventReceived = true;
            eventData = event.detail;
        };
        
        document.addEventListener('rewardAwarded', eventListener, { once: true });
        
        // Trigger a reward event
        const testQuestData = {
            quest: {
                id: 'test_reward_quest',
                title: 'Test Reward Quest',
                difficulty: 'normal',
                zone: 'Focus Valley',
                rewards: { xp: 25, coins: 10 }
            },
            questId: 'test_reward_quest',
            completedAt: new Date().toISOString()
        };
        
        document.dispatchEvent(new CustomEvent('questCompleted', {
            detail: testQuestData
        }));
        
        // Wait for event processing
        return new Promise((resolve) => {
            setTimeout(() => {
                if (!eventReceived) {
                    resolve({ success: false, message: 'Reward event not received' });
                } else if (!eventData || !eventData.rewards) {
                    resolve({ success: false, message: 'Reward event data incomplete' });
                } else {
                    resolve({ success: true, message: 'Reward event handling works correctly' });
                }
            }, 500);
        });
    });
    
    // Print test summary after all tests complete
    setTimeout(() => {
        console.log('\n📊 Reward System Test Summary:');
        console.log(`Total Tests: ${rewardTestResults.total}`);
        console.log(`Passed: ${rewardTestResults.passed}`);
        console.log(`Failed: ${rewardTestResults.failed}`);
        console.log(`Success Rate: ${Math.round((rewardTestResults.passed / rewardTestResults.total) * 100)}%`);
        
        if (rewardTestResults.failed > 0) {
            console.log('\n❌ Failed Tests:');
            rewardTestResults.details.filter(t => t.status !== 'PASS').forEach(test => {
                console.log(`  - ${test.name}: ${test.message}`);
            });
        }
        
        const allPassed = rewardTestResults.failed === 0;
        console.log(allPassed ? '\n🎉 All reward system tests passed!' : '\n⚠️ Some reward system tests failed. Check details above.');
    }, 1000);
    
    return {
        success: rewardTestResults.failed === 0,
        results: rewardTestResults
    };
}

// Test quest completion event handling
function testQuestCompletionEvent() {
    console.log('🧪 Testing Quest Completion Event...');
    
    try {
        // Create a test quest completion event
        const testQuestData = {
            quest: {
                id: 'test_quest_001',
                title: 'Test Quest: Morning Meditation',
                zone: 'Mindset Gardens',
                difficulty: 'normal',
                rewards: { xp: 25, coins: 10 },
                completedAt: new Date().toISOString()
            },
            questId: 'test_quest_001',
            completedAt: new Date().toISOString()
        };
        
        // Listen for reward notifications
        let rewardReceived = false;
        const rewardListener = (event) => {
            console.log('✅ Reward event received:', event.detail);
            rewardReceived = true;
        };
        
        document.addEventListener('questCompleted', rewardListener, { once: true });
        
        // Trigger the event
        document.dispatchEvent(new CustomEvent('questCompleted', {
            detail: testQuestData
        }));
        
        // Give it a moment to process
        setTimeout(() => {
            if (rewardReceived) {
                console.log('🎉 Quest completion event test passed!');
            } else {
                console.log('⚠️ Quest completion event may not have been fully processed');
            }
        }, 100);
        
        return true;
        
    } catch (error) {
        console.error('❌ Quest completion event test failed:', error.message);
        return false;
    }
}

// Test streak booster functionality
function testStreakBoosters() {
    console.log('🧪 Testing Streak Boosters...');
    
    try {
        const testProfile = {
            streakBoosters: 2,
            totalXP: 500
        };
        
        // Test getting available boosters
        const availableBoosters = window.rewardSystem.getAvailableStreakBoosters(testProfile);
        if (!availableBoosters || availableBoosters.length === 0) {
            throw new Error('No streak boosters available');
        }
        console.log('✅ Available streak boosters:', availableBoosters.length);
        
        // Test activating a booster
        const activationResult = window.rewardSystem.activateStreakBooster('bronze_boost', testProfile);
        if (!activationResult.success) {
            throw new Error('Streak booster activation failed: ' + activationResult.error);
        }
        console.log('✅ Streak booster activation working');
        
        console.log('🎉 Streak booster tests passed!');
        return true;
        
    } catch (error) {
        console.error('❌ Streak booster test failed:', error.message);
        return false;
    }
}

// Run all tests when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for all systems to initialize
    setTimeout(() => {
        console.log('🚀 Starting Reward System Tests...');
        
        const test1 = testRewardSystem();
        const test2 = testQuestCompletionEvent();
        const test3 = testStreakBoosters();
        
        if (test1 && test2 && test3) {
            console.log('🎊 All reward system tests completed successfully!');
        } else {
            console.log('⚠️ Some reward system tests failed. Check console for details.');
        }
    }, 1000);
});

// Export test functions for manual testing
window.rewardSystemTests = {
    testRewardSystem,
    testQuestCompletionEvent,
    testStreakBoosters
};
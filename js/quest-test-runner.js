// js/quest-test-runner.js - Comprehensive Quest System Test Runner

// Global test results
let globalTestResults = {
    questEngine: null,
    aiStoryTeller: null,
    rewardSystem: null,
    integration: null,
    overall: {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        successRate: 0
    }
};

// Test runner configuration
const testConfig = {
    runQuestEngineTests: true,
    runAIStorytellerTests: true,
    runRewardSystemTests: true,
    runIntegrationTests: true,
    generateReport: true,
    logLevel: 'detailed' // 'summary' or 'detailed'
};

// Main test runner function
async function runAllQuestTests(config = testConfig) {
    console.log('🚀 Starting Comprehensive Quest System Test Suite');
    console.log('=' .repeat(60));
    
    const startTime = Date.now();
    
    // Reset global results
    globalTestResults = {
        questEngine: null,
        aiStoryTeller: null,
        rewardSystem: null,
        integration: null,
        overall: { totalTests: 0, passedTests: 0, failedTests: 0, successRate: 0 }
    };
    
    try {
        // Wait for all systems to be ready
        await waitForSystems();
        
        // Run Quest Engine Tests
        if (config.runQuestEngineTests && window.testQuestEngine) {
            console.log('\n🔧 Running Quest Engine Tests...');
            globalTestResults.questEngine = await runTestSuite('Quest Engine', window.testQuestEngine);
        }
        
        // Run AI Storyteller Tests
        if (config.runAIStorytellerTests && window.testAIStoryTeller) {
            console.log('\n🎭 Running AI Storyteller Tests...');
            globalTestResults.aiStoryTeller = await runTestSuite('AI Storyteller', window.testAIStoryTeller);
        }
        
        // Run Reward System Tests
        if (config.runRewardSystemTests && window.testRewardSystem) {
            console.log('\n🏆 Running Reward System Tests...');
            globalTestResults.rewardSystem = await runTestSuite('Reward System', window.testRewardSystem);
        }
        
        // Run Integration Tests
        if (config.runIntegrationTests && window.testQuestIntegration) {
            console.log('\n🔗 Running Integration Tests...');
            globalTestResults.integration = await runTestSuite('Integration', window.testQuestIntegration);
        }
        
        // Calculate overall results
        calculateOverallResults();
        
        // Generate test report
        if (config.generateReport) {
            generateTestReport();
        }
        
        const endTime = Date.now();
        const duration = ((endTime - startTime) / 1000).toFixed(2);
        
        console.log(`\n⏱️ Total test execution time: ${duration} seconds`);
        console.log('=' .repeat(60));
        
        return globalTestResults;
        
    } catch (error) {
        console.error('💥 Test runner encountered an error:', error);
        return { error: error.message, results: globalTestResults };
    }
}

// Wait for all required systems to be ready
function waitForSystems() {
    return new Promise((resolve, reject) => {
        const maxWaitTime = 10000; // 10 seconds
        const checkInterval = 100; // 100ms
        let waitTime = 0;
        
        const checkSystems = () => {
            const systemsReady = {
                questEngine: !!window.questEngine,
                aiStoryTeller: !!window.aiStoryTeller,
                rewardSystem: !!window.rewardSystem,
                userSession: !!window.userSession
            };
            
            const allReady = Object.values(systemsReady).every(ready => ready);
            
            if (allReady) {
                console.log('✅ All systems ready for testing');
                resolve();
            } else if (waitTime >= maxWaitTime) {
                console.warn('⚠️ Timeout waiting for systems. Available systems:', systemsReady);
                resolve(); // Continue with available systems
            } else {
                waitTime += checkInterval;
                setTimeout(checkSystems, checkInterval);
            }
        };
        
        checkSystems();
    });
}

// Run individual test suite
async function runTestSuite(suiteName, testFunction) {
    try {
        console.log(`\n📋 ${suiteName} Test Suite Starting...`);
        
        const result = await Promise.resolve(testFunction());
        
        if (result && result.results) {
            console.log(`✅ ${suiteName} Tests Completed: ${result.results.passed}/${result.results.total} passed`);
            return result;
        } else {
            console.log(`✅ ${suiteName} Tests Completed: ${result.success ? 'SUCCESS' : 'FAILED'}`);
            return result;
        }
        
    } catch (error) {
        console.error(`❌ ${suiteName} Test Suite Error:`, error);
        return { success: false, error: error.message };
    }
}

// Calculate overall test results
function calculateOverallResults() {
    const suites = [
        globalTestResults.questEngine,
        globalTestResults.aiStoryTeller,
        globalTestResults.rewardSystem,
        globalTestResults.integration
    ].filter(suite => suite !== null);
    
    let totalTests = 0;
    let passedTests = 0;
    let failedTests = 0;
    
    suites.forEach(suite => {
        if (suite && suite.results) {
            totalTests += suite.results.total || 0;
            passedTests += suite.results.passed || 0;
            failedTests += suite.results.failed || 0;
        }
    });
    
    globalTestResults.overall = {
        totalTests,
        passedTests,
        failedTests,
        successRate: totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0
    };
}

// Generate comprehensive test report
function generateTestReport() {
    console.log('\n📊 COMPREHENSIVE TEST REPORT');
    console.log('=' .repeat(60));
    
    // Overall Summary
    const overall = globalTestResults.overall;
    console.log(`\n🎯 OVERALL RESULTS:`);
    console.log(`   Total Tests: ${overall.totalTests}`);
    console.log(`   Passed: ${overall.passedTests}`);
    console.log(`   Failed: ${overall.failedTests}`);
    console.log(`   Success Rate: ${overall.successRate}%`);
    
    // Individual Suite Results
    const suites = [
        { name: 'Quest Engine', results: globalTestResults.questEngine },
        { name: 'AI Storyteller', results: globalTestResults.aiStoryTeller },
        { name: 'Reward System', results: globalTestResults.rewardSystem },
        { name: 'Integration', results: globalTestResults.integration }
    ];
    
    console.log(`\n📋 INDIVIDUAL SUITE RESULTS:`);
    
    suites.forEach(suite => {
        if (suite.results) {
            const results = suite.results.results || suite.results;
            const passed = results.passed || 0;
            const total = results.total || 0;
            const rate = total > 0 ? Math.round((passed / total) * 100) : 0;
            
            console.log(`   ${suite.name}: ${passed}/${total} (${rate}%)`);
            
            // Show failed tests if any
            if (results.details) {
                const failedTests = results.details.filter(test => test.status !== 'PASS');
                if (failedTests.length > 0) {
                    console.log(`     Failed tests:`);
                    failedTests.forEach(test => {
                        console.log(`       - ${test.name}: ${test.message}`);
                    });
                }
            }
        } else {
            console.log(`   ${suite.name}: Not run`);
        }
    });
    
    // Performance Metrics
    console.log(`\n⚡ PERFORMANCE METRICS:`);
    if (globalTestResults.questEngine && globalTestResults.questEngine.questsGenerated !== undefined) {
        console.log(`   Quests Generated: ${globalTestResults.questEngine.questsGenerated}`);
    }
    
    // System Health Check
    console.log(`\n🏥 SYSTEM HEALTH CHECK:`);
    const systemHealth = {
        'Quest Engine': !!window.questEngine,
        'AI Storyteller': !!window.aiStoryTeller,
        'Reward System': !!window.rewardSystem,
        'User Session': !!window.userSession,
        'Quest Storage': !!window.questStorageManager
    };
    
    Object.entries(systemHealth).forEach(([system, healthy]) => {
        console.log(`   ${system}: ${healthy ? '✅ Healthy' : '❌ Not Available'}`);
    });
    
    // Recommendations
    console.log(`\n💡 RECOMMENDATIONS:`);
    
    if (overall.successRate < 100) {
        console.log(`   - Review failed tests and fix underlying issues`);
    }
    
    if (overall.successRate >= 95) {
        console.log(`   - Excellent test coverage! Consider adding edge case tests`);
    } else if (overall.successRate >= 80) {
        console.log(`   - Good test coverage. Focus on fixing failing tests`);
    } else {
        console.log(`   - Test coverage needs improvement. Review system implementations`);
    }
    
    if (!window.aiStoryTeller) {
        console.log(`   - AI Storyteller not available - some features may not work`);
    }
    
    console.log('=' .repeat(60));
}

// Utility function to run specific test category
function runSpecificTests(category) {
    const testFunctions = {
        'quest-engine': window.testQuestEngine,
        'ai-storyteller': window.testAIStoryTeller,
        'reward-system': window.testRewardSystem,
        'integration': window.testQuestIntegration
    };
    
    const testFunction = testFunctions[category];
    if (testFunction) {
        console.log(`🧪 Running ${category} tests...`);
        return testFunction();
    } else {
        console.error(`❌ Unknown test category: ${category}`);
        return { success: false, error: 'Unknown test category' };
    }
}

// Utility function to validate quest system requirements
function validateQuestSystemRequirements() {
    console.log('🔍 Validating Quest System Requirements...');
    
    const requirements = [
        {
            name: 'Quest Generation',
            check: () => window.questEngine && typeof window.questEngine.generateQuestsFromHabits === 'function'
        },
        {
            name: 'Progress Tracking',
            check: () => window.questEngine && typeof window.questEngine.updateQuestProgress === 'function'
        },
        {
            name: 'AI Storytelling',
            check: () => window.aiStoryTeller && typeof window.aiStoryTeller.generateStoryline === 'function'
        },
        {
            name: 'Reward Distribution',
            check: () => window.rewardSystem && typeof window.rewardSystem.calculateQuestXP === 'function'
        },
        {
            name: 'Data Persistence',
            check: () => window.questEngine && typeof window.questEngine.saveQuests === 'function'
        }
    ];
    
    const results = requirements.map(req => ({
        name: req.name,
        satisfied: req.check()
    }));
    
    console.log('\n📋 Requirements Validation:');
    results.forEach(result => {
        console.log(`   ${result.name}: ${result.satisfied ? '✅ Satisfied' : '❌ Not Satisfied'}`);
    });
    
    const allSatisfied = results.every(r => r.satisfied);
    console.log(`\n${allSatisfied ? '🎉 All requirements satisfied!' : '⚠️ Some requirements not satisfied'}`);
    
    return { allSatisfied, results };
}

// Auto-run tests when page loads (with delay for system initialization)
document.addEventListener('DOMContentLoaded', () => {
    // Don't auto-run in production, only in development/testing
    if (window.location.hostname === 'localhost' || window.location.search.includes('test=true')) {
        setTimeout(() => {
            console.log('🔄 Auto-running quest system tests...');
            runAllQuestTests();
        }, 3000); // Give systems time to initialize
    }
});

// Export functions for manual testing
window.questTestRunner = {
    runAllTests: runAllQuestTests,
    runSpecificTests: runSpecificTests,
    validateRequirements: validateQuestSystemRequirements,
    getResults: () => globalTestResults
};
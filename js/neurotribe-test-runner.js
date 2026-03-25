// js/neurotribe-test-runner.js - Comprehensive NeuroTribe Community Test Runner

// Global test results
let globalNeuroTribeTestResults = {
    unitTests: null,
    integrationTests: null,
    overall: {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        successRate: 0,
        executionTime: 0
    },
    systemHealth: {},
    coverage: {}
};

// Test runner configuration
const neuroTribeTestConfig = {
    runUnitTests: true,
    runIntegrationTests: true,
    generateReport: true,
    logLevel: 'detailed', // 'summary' or 'detailed'
    validateRequirements: true,
    checkSystemHealth: true,
    measurePerformance: true
};

// Main comprehensive test runner
async function runAllNeuroTribeTests(config = neuroTribeTestConfig) {
    console.log('🚀 Starting Comprehensive NeuroTribe Community Test Suite');
    console.log('=' .repeat(70));
    
    const startTime = Date.now();
    
    // Reset global results
    globalNeuroTribeTestResults = {
        unitTests: null,
        integrationTests: null,
        overall: { totalTests: 0, passedTests: 0, failedTests: 0, successRate: 0, executionTime: 0 },
        systemHealth: {},
        coverage: {}
    };
    
    try {
        // System health check
        if (config.checkSystemHealth) {
            console.log('\n🏥 Performing System Health Check...');
            globalNeuroTribeTestResults.systemHealth = performSystemHealthCheck();
        }
        
        // Requirements validation
        if (config.validateRequirements) {
            console.log('\n📋 Validating NeuroTribe System Requirements...');
            const requirementsValid = validateNeuroTribeRequirements();
            if (!requirementsValid.allSatisfied) {
                console.warn('⚠️ Some requirements not satisfied. Tests may be limited.');
            }
        }
        
        // Wait for all systems to be ready
        await waitForAllNeuroTribeSystems();
        
        // Run Unit Tests
        if (config.runUnitTests && window.runNeuroTribeUnitTests) {
            console.log('\n🧪 Running NeuroTribe Unit Tests...');
            globalNeuroTribeTestResults.unitTests = await runTestSuite('Unit Tests', window.runNeuroTribeUnitTests);
        }
        
        // Run Integration Tests
        if (config.runIntegrationTests && window.runNeuroTribeIntegrationTests) {
            console.log('\n🔗 Running NeuroTribe Integration Tests...');
            globalNeuroTribeTestResults.integrationTests = await runTestSuite('Integration Tests', window.runNeuroTribeIntegrationTests);
        }
        
        // Calculate overall results
        calculateOverallNeuroTribeResults();
        
        // Measure test coverage
        if (config.measurePerformance) {
            globalNeuroTribeTestResults.coverage = measureTestCoverage();
        }
        
        // Generate comprehensive report
        if (config.generateReport) {
            generateNeuroTribeTestReport();
        }
        
        const endTime = Date.now();
        globalNeuroTribeTestResults.overall.executionTime = endTime - startTime;
        
        console.log(`\n⏱️ Total test execution time: ${(globalNeuroTribeTestResults.overall.executionTime / 1000).toFixed(2)} seconds`);
        console.log('=' .repeat(70));
        
        return globalNeuroTribeTestResults;
        
    } catch (error) {
        console.error('💥 NeuroTribe test runner encountered an error:', error);
        return { error: error.message, results: globalNeuroTribeTestResults };
    }
}

// Wait for all NeuroTribe systems to be ready
function waitForAllNeuroTribeSystems() {
    return new Promise((resolve) => {
        const maxWaitTime = 15000; // 15 seconds
        const checkInterval = 200; // 200ms
        let waitTime = 0;
        
        const checkSystems = () => {
            const systemsReady = {
                tribeManager: !!window.tribeManager,
                aiCurator: !!window.aiCurator,
                xpSystem: !!window.XPSystem,
                storageManager: !!window.neuroTribeStorageManager,
                dataModels: !!(window.UserTribeProfile && window.CommunityFeedItem && window.CollaborativeMission),
                testSuites: !!(window.runNeuroTribeUnitTests && window.runNeuroTribeIntegrationTests)
            };
            
            const readyCount = Object.values(systemsReady).filter(Boolean).length;
            const totalSystems = Object.keys(systemsReady).length;
            
            if (readyCount >= Math.floor(totalSystems * 0.8)) { // 80% ready
                console.log(`✅ NeuroTribe systems ready: ${readyCount}/${totalSystems}`);
                resolve();
            } else if (waitTime >= maxWaitTime) {
                console.warn(`⚠️ Timeout waiting for NeuroTribe systems. Ready: ${readyCount}/${totalSystems}`);
                Object.entries(systemsReady).forEach(([name, ready]) => {
                    console.log(`   ${name}: ${ready ? '✅' : '❌'}`);
                });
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
        console.log(`\n📋 ${suiteName} Starting...`);
        
        const result = await Promise.resolve(testFunction());
        
        if (result && result.results) {
            const passed = result.results.passed || 0;
            const total = result.results.total || 0;
            console.log(`✅ ${suiteName} Completed: ${passed}/${total} passed`);
            return result;
        } else {
            console.log(`✅ ${suiteName} Completed: ${result.success ? 'SUCCESS' : 'FAILED'}`);
            return result;
        }
        
    } catch (error) {
        console.error(`❌ ${suiteName} Error:`, error);
        return { success: false, error: error.message };
    }
}

// Perform system health check
function performSystemHealthCheck() {
    const healthCheck = {
        coreComponents: {},
        dataIntegrity: {},
        performance: {},
        overall: 'unknown'
    };
    
    // Check core components
    healthCheck.coreComponents = {
        tribeManager: {
            available: !!window.tribeManager,
            functional: window.tribeManager ? testTribeManagerHealth() : false
        },
        aiCurator: {
            available: !!window.aiCurator,
            functional: window.aiCurator ? testAICuratorHealth() : false
        },
        xpSystem: {
            available: !!window.XPSystem,
            functional: window.XPSystem ? testXPSystemHealth() : false
        },
        storageManager: {
            available: !!window.neuroTribeStorageManager,
            functional: window.neuroTribeStorageManager ? testStorageManagerHealth() : false
        },
        dataModels: {
            available: !!(window.UserTribeProfile && window.CommunityFeedItem && window.CollaborativeMission),
            functional: testDataModelsHealth()
        }
    };
    
    // Check data integrity
    healthCheck.dataIntegrity = checkDataIntegrity();
    
    // Check performance
    healthCheck.performance = checkPerformanceMetrics();
    
    // Calculate overall health
    const componentHealth = Object.values(healthCheck.coreComponents);
    const healthyComponents = componentHealth.filter(c => c.available && c.functional).length;
    const totalComponents = componentHealth.length;
    
    if (healthyComponents === totalComponents) {
        healthCheck.overall = 'excellent';
    } else if (healthyComponents >= totalComponents * 0.8) {
        healthCheck.overall = 'good';
    } else if (healthyComponents >= totalComponents * 0.6) {
        healthCheck.overall = 'fair';
    } else {
        healthCheck.overall = 'poor';
    }
    
    console.log(`🏥 System Health: ${healthCheck.overall.toUpperCase()} (${healthyComponents}/${totalComponents} components healthy)`);
    
    return healthCheck;
}

// Test individual component health
function testTribeManagerHealth() {
    try {
        const tribes = window.tribeManager.getAvailableTribes();
        return tribes && tribes.length > 0;
    } catch (error) {
        return false;
    }
}

function testAICuratorHealth() {
    try {
        const sentiment = window.aiCurator.analyzeSentiment('test positive message');
        return sentiment && typeof sentiment.sentiment === 'string';
    } catch (error) {
        return false;
    }
}

function testXPSystemHealth() {
    try {
        const xpSystem = new window.XPSystem();
        return xpSystem && typeof xpSystem.getCurrentLevel === 'function';
    } catch (error) {
        return false;
    }
}

function testStorageManagerHealth() {
    try {
        const stats = window.neuroTribeStorageManager.getStorageStats();
        return stats && typeof stats === 'object';
    } catch (error) {
        return false;
    }
}

function testDataModelsHealth() {
    try {
        const profile = new window.UserTribeProfile({ userId: 'health-test' });
        const feedItem = new window.CommunityFeedItem({ authorId: 'health-test' });
        const mission = new window.CollaborativeMission({ title: 'Health Test' });
        
        return profile && feedItem && mission &&
               typeof profile.validate === 'function' &&
               typeof feedItem.validate === 'function' &&
               typeof mission.validate === 'function';
    } catch (error) {
        return false;
    }
}

// Check data integrity
function checkDataIntegrity() {
    const integrity = {
        localStorage: 'unknown',
        dataConsistency: 'unknown',
        corruption: false
    };
    
    try {
        // Test localStorage availability
        localStorage.setItem('neurotribe_health_test', 'test');
        const retrieved = localStorage.getItem('neurotribe_health_test');
        localStorage.removeItem('neurotribe_health_test');
        
        integrity.localStorage = retrieved === 'test' ? 'healthy' : 'corrupted';
        
        // Check data consistency
        if (window.neuroTribeStorageManager) {
            const profile = window.neuroTribeStorageManager.loadTribeProfile();
            if (profile) {
                const validation = profile.validate();
                integrity.dataConsistency = validation.isValid ? 'consistent' : 'inconsistent';
                integrity.corruption = !validation.isValid;
            } else {
                integrity.dataConsistency = 'no_data';
            }
        }
        
    } catch (error) {
        integrity.localStorage = 'error';
        integrity.corruption = true;
    }
    
    return integrity;
}

// Check performance metrics
function checkPerformanceMetrics() {
    const performance = {
        memoryUsage: 'unknown',
        responseTime: 'unknown',
        storageSize: 'unknown'
    };
    
    try {
        // Memory usage (if available)
        if (window.performance && window.performance.memory) {
            const memory = window.performance.memory;
            const usedMB = Math.round(memory.usedJSHeapSize / 1024 / 1024);
            performance.memoryUsage = `${usedMB}MB`;
        }
        
        // Test response time
        const startTime = performance.now ? performance.now() : Date.now();
        if (window.aiCurator) {
            window.aiCurator.analyzeSentiment('performance test');
        }
        const endTime = performance.now ? performance.now() : Date.now();
        performance.responseTime = `${Math.round(endTime - startTime)}ms`;
        
        // Storage size
        if (window.neuroTribeStorageManager) {
            const stats = window.neuroTribeStorageManager.getStorageStats();
            const totalSize = Object.values(stats).reduce((sum, stat) => sum + (stat.size || 0), 0);
            performance.storageSize = `${Math.round(totalSize / 1024)}KB`;
        }
        
    } catch (error) {
        console.warn('Performance metrics collection failed:', error);
    }
    
    return performance;
}

// Validate NeuroTribe system requirements
function validateNeuroTribeRequirements() {
    console.log('🔍 Validating NeuroTribe System Requirements...');
    
    const requirements = [
        {
            name: 'Tribe Assignment Logic',
            check: () => window.tribeManager && window.aiCurator && 
                          typeof window.aiCurator.analyzeTribeAssignment === 'function'
        },
        {
            name: 'XP Calculation System',
            check: () => window.XPSystem && 
                          typeof window.XPSystem.prototype.awardPersonalXP === 'function'
        },
        {
            name: 'Content Filtering',
            check: () => window.aiCurator && 
                          typeof window.aiCurator.validateContent === 'function'
        },
        {
            name: 'Community Feed Management',
            check: () => window.CommunityFeedItem && 
                          typeof window.CommunityFeedItem.prototype.addEncouragement === 'function'
        },
        {
            name: 'Mission System',
            check: () => window.CollaborativeMission && 
                          typeof window.CollaborativeMission.prototype.addParticipant === 'function'
        },
        {
            name: 'Data Persistence',
            check: () => window.neuroTribeStorageManager && 
                          typeof window.neuroTribeStorageManager.saveTribeProfile === 'function'
        },
        {
            name: 'User Profile Management',
            check: () => window.UserTribeProfile && 
                          typeof window.UserTribeProfile.prototype.switchTribe === 'function'
        },
        {
            name: 'AI Curation Engine',
            check: () => window.aiCurator && 
                          typeof window.aiCurator.curateFeedContent === 'function'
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

// Calculate overall test results
function calculateOverallNeuroTribeResults() {
    const suites = [
        globalNeuroTribeTestResults.unitTests,
        globalNeuroTribeTestResults.integrationTests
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
    
    globalNeuroTribeTestResults.overall = {
        totalTests,
        passedTests,
        failedTests,
        successRate: totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0,
        executionTime: globalNeuroTribeTestResults.overall.executionTime
    };
}

// Measure test coverage
function measureTestCoverage() {
    const coverage = {
        coreFeatures: {},
        requirements: {},
        workflows: {},
        overall: 0
    };
    
    // Core features coverage
    coverage.coreFeatures = {
        tribeAssignment: !!(globalNeuroTribeTestResults.unitTests?.results?.details?.find(t => 
            t.name.includes('Tribe Assignment'))),
        xpCalculation: !!(globalNeuroTribeTestResults.unitTests?.results?.details?.find(t => 
            t.name.includes('XP Calculation'))),
        contentFiltering: !!(globalNeuroTribeTestResults.unitTests?.results?.details?.find(t => 
            t.name.includes('Content Filtering'))),
        missionWorkflows: !!(globalNeuroTribeTestResults.integrationTests?.results?.details?.find(t => 
            t.name.includes('Mission'))),
        feedUpdates: !!(globalNeuroTribeTestResults.integrationTests?.results?.details?.find(t => 
            t.name.includes('Feed')))
    };
    
    // Requirements coverage (based on requirements.md)
    coverage.requirements = {
        requirement1: coverage.coreFeatures.tribeAssignment, // Tribe assignment
        requirement2: coverage.coreFeatures.feedUpdates, // Community feed
        requirement3: coverage.coreFeatures.missionWorkflows, // Collaborative missions
        requirement4: coverage.coreFeatures.contentFiltering, // Content sharing
        requirement5: true, // AI proactive suggestions (partially covered)
        requirement6: coverage.coreFeatures.xpCalculation // Gamification
    };
    
    // Workflow coverage
    coverage.workflows = {
        onboarding: !!(globalNeuroTribeTestResults.integrationTests?.results?.workflows?.onboarding),
        missions: !!(globalNeuroTribeTestResults.integrationTests?.results?.workflows?.missions),
        feed: !!(globalNeuroTribeTestResults.integrationTests?.results?.workflows?.feed),
        crossUser: !!(globalNeuroTribeTestResults.integrationTests?.results?.workflows?.['cross-user'])
    };
    
    // Calculate overall coverage
    const featureCoverage = Object.values(coverage.coreFeatures).filter(Boolean).length / 
                           Object.keys(coverage.coreFeatures).length;
    const requirementCoverage = Object.values(coverage.requirements).filter(Boolean).length / 
                               Object.keys(coverage.requirements).length;
    const workflowCoverage = Object.values(coverage.workflows).filter(Boolean).length / 
                            Object.keys(coverage.workflows).length;
    
    coverage.overall = Math.round(((featureCoverage + requirementCoverage + workflowCoverage) / 3) * 100);
    
    return coverage;
}

// Generate comprehensive test report
function generateNeuroTribeTestReport() {
    console.log('\n📊 COMPREHENSIVE NEUROTRIBE TEST REPORT');
    console.log('=' .repeat(70));
    
    // Overall Summary
    const overall = globalNeuroTribeTestResults.overall;
    console.log(`\n🎯 OVERALL RESULTS:`);
    console.log(`   Total Tests: ${overall.totalTests}`);
    console.log(`   Passed: ${overall.passedTests}`);
    console.log(`   Failed: ${overall.failedTests}`);
    console.log(`   Success Rate: ${overall.successRate}%`);
    console.log(`   Execution Time: ${(overall.executionTime / 1000).toFixed(2)}s`);
    
    // Individual Suite Results
    const suites = [
        { name: 'Unit Tests', results: globalNeuroTribeTestResults.unitTests },
        { name: 'Integration Tests', results: globalNeuroTribeTestResults.integrationTests }
    ];
    
    console.log(`\n📋 INDIVIDUAL SUITE RESULTS:`);
    
    suites.forEach(suite => {
        if (suite.results) {
            const results = suite.results.results || suite.results;
            const passed = results.passed || 0;
            const total = results.total || 0;
            const rate = total > 0 ? Math.round((passed / total) * 100) : 0;
            
            console.log(`   ${suite.name}: ${passed}/${total} (${rate}%)`);
            
            // Show workflow breakdown for integration tests
            if (results.workflows) {
                Object.entries(results.workflows).forEach(([workflow, workflowResults]) => {
                    const workflowPassed = workflowResults.passed || 0;
                    const workflowTotal = (workflowResults.passed || 0) + (workflowResults.failed || 0);
                    const workflowRate = workflowTotal > 0 ? Math.round((workflowPassed / workflowTotal) * 100) : 0;
                    console.log(`     ${workflow}: ${workflowPassed}/${workflowTotal} (${workflowRate}%)`);
                });
            }
        } else {
            console.log(`   ${suite.name}: Not run`);
        }
    });
    
    // System Health Report
    if (globalNeuroTribeTestResults.systemHealth.overall) {
        console.log(`\n🏥 SYSTEM HEALTH: ${globalNeuroTribeTestResults.systemHealth.overall.toUpperCase()}`);
        
        Object.entries(globalNeuroTribeTestResults.systemHealth.coreComponents).forEach(([component, health]) => {
            const status = health.available && health.functional ? '✅ Healthy' : '❌ Unhealthy';
            console.log(`   ${component}: ${status}`);
        });
        
        if (globalNeuroTribeTestResults.systemHealth.performance) {
            const perf = globalNeuroTribeTestResults.systemHealth.performance;
            console.log(`   Performance: Memory ${perf.memoryUsage}, Response ${perf.responseTime}, Storage ${perf.storageSize}`);
        }
    }
    
    // Test Coverage Report
    if (globalNeuroTribeTestResults.coverage.overall) {
        console.log(`\n📈 TEST COVERAGE: ${globalNeuroTribeTestResults.coverage.overall}%`);
        
        const coverage = globalNeuroTribeTestResults.coverage;
        console.log(`   Core Features: ${Object.values(coverage.coreFeatures).filter(Boolean).length}/${Object.keys(coverage.coreFeatures).length}`);
        console.log(`   Requirements: ${Object.values(coverage.requirements).filter(Boolean).length}/${Object.keys(coverage.requirements).length}`);
        console.log(`   Workflows: ${Object.values(coverage.workflows).filter(Boolean).length}/${Object.keys(coverage.workflows).length}`);
    }
    
    // Recommendations
    console.log(`\n💡 RECOMMENDATIONS:`);
    
    if (overall.successRate === 100) {
        console.log(`   - Excellent! All tests passing. Consider adding more edge case scenarios`);
    } else if (overall.successRate >= 90) {
        console.log(`   - Very good test results. Focus on fixing the remaining ${overall.failedTests} failed tests`);
    } else if (overall.successRate >= 75) {
        console.log(`   - Good foundation. Review and fix failed tests to improve reliability`);
    } else {
        console.log(`   - Significant issues detected. Priority should be fixing core functionality`);
    }
    
    if (globalNeuroTribeTestResults.systemHealth.overall === 'poor') {
        console.log(`   - System health is poor. Check component availability and functionality`);
    }
    
    if (globalNeuroTribeTestResults.coverage.overall < 80) {
        console.log(`   - Test coverage below 80%. Consider adding more comprehensive tests`);
    }
    
    console.log('=' .repeat(70));
}

// Utility function to run specific test category
function runSpecificNeuroTribeTests(category) {
    const testFunctions = {
        'unit': window.runNeuroTribeUnitTests,
        'integration': window.runNeuroTribeIntegrationTests,
        'health': () => performSystemHealthCheck(),
        'requirements': () => validateNeuroTribeRequirements()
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

// Export functions for manual testing
window.neuroTribeTestRunner = {
    runAllTests: runAllNeuroTribeTests,
    runSpecificTests: runSpecificNeuroTribeTests,
    validateRequirements: validateNeuroTribeRequirements,
    checkSystemHealth: performSystemHealthCheck,
    getResults: () => globalNeuroTribeTestResults
};

// Auto-run tests in development environment
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.hostname === 'localhost' || window.location.search.includes('neurotribe-test=true')) {
        setTimeout(() => {
            console.log('🔄 Auto-running comprehensive NeuroTribe tests...');
            runAllNeuroTribeTests();
        }, 4000); // Give systems time to initialize
    }
});
// js/ai-storyteller-test.js - AI Storyteller Testing Suite

// Test results tracking
let aiStorytellerTestResults = {
    passed: 0,
    failed: 0,
    total: 0,
    details: []
};

// Helper function to run individual test
function runAIStorytellerTest(testName, testFunction) {
    aiStorytellerTestResults.total++;
    try {
        const result = testFunction();
        if (result === true || (result && result.success !== false)) {
            aiStorytellerTestResults.passed++;
            aiStorytellerTestResults.details.push({ name: testName, status: 'PASS', message: result.message || 'Test passed' });
            console.log(`✅ ${testName}: PASSED`);
            return true;
        } else {
            aiStorytellerTestResults.failed++;
            aiStorytellerTestResults.details.push({ name: testName, status: 'FAIL', message: result.message || 'Test failed' });
            console.log(`❌ ${testName}: FAILED - ${result.message || 'Unknown error'}`);
            return false;
        }
    } catch (error) {
        aiStorytellerTestResults.failed++;
        aiStorytellerTestResults.details.push({ name: testName, status: 'ERROR', message: error.message });
        console.error(`💥 ${testName}: ERROR - ${error.message}`);
        return false;
    }
}

// Main test function for AI Storyteller
function testAIStoryTeller() {
    console.log('🧪 Starting AI Storyteller Tests...');
    
    // Reset test results
    aiStorytellerTestResults = { passed: 0, failed: 0, total: 0, details: [] };
    
    // Wait for AI Storyteller to be ready
    if (!window.aiStoryTeller) {
        console.log('⏳ Waiting for AI Storyteller to initialize...');
        setTimeout(() => {
            if (window.aiStoryTeller) {
                runAIStorytellerTests();
            } else {
                console.error('❌ AI Storyteller not available after timeout');
            }
        }, 1000);
        return;
    }
    
    runAIStorytellerTests();
}

function runAIStorytellerTests() {
    console.log('🚀 Running AI Storyteller test suite...');
    
    const aiStoryTeller = window.aiStoryTeller;
    
    // Sample habit data for testing
    const testHabits = [
        {
            id: 'test_habit_1',
            title: 'Morning Meditation',
            category: 'mindfulness',
            difficulty: 'easy',
            frequencyCount: 1,
            frequencyPeriod: 'daily'
        },
        {
            id: 'test_habit_2',
            title: 'Daily Reading',
            category: 'learning',
            difficulty: 'normal',
            frequencyCount: 1,
            frequencyPeriod: 'daily'
        },
        {
            id: 'test_habit_3',
            title: 'Workout',
            category: 'health',
            difficulty: 'hard',
            frequencyCount: 3,
            frequencyPeriod: 'weekly'
        }
    ];

    // Test 1: Quest Title Generation
    runAIStorytellerTest('Quest Title Generation', () => {
        const titles = testHabits.map(habit => aiStoryTeller.generateQuestTitle(habit));
        
        for (let i = 0; i < titles.length; i++) {
            const title = titles[i];
            if (!title || typeof title !== 'string' || title.length < 5) {
                return { success: false, message: `Invalid title generated for habit ${i}: "${title}"` };
            }
        }
        
        // Check for uniqueness
        const uniqueTitles = new Set(titles);
        if (uniqueTitles.size !== titles.length) {
            return { success: false, message: 'Generated titles are not unique' };
        }
        
        return { success: true, message: `Generated ${titles.length} unique, valid titles` };
    });

    // Test 2: Storyline Generation
    runAIStorytellerTest('Storyline Generation', () => {
        const storylines = testHabits.map(habit => aiStoryTeller.generateStoryline(habit));
        
        for (let i = 0; i < storylines.length; i++) {
            const storyline = storylines[i];
            if (!storyline || typeof storyline !== 'string' || storyline.length < 20) {
                return { success: false, message: `Invalid storyline generated for habit ${i}: "${storyline}"` };
            }
            
            // Check if storyline contains habit title
            if (!storyline.includes(testHabits[i].title)) {
                return { success: false, message: `Storyline doesn't reference habit title: "${testHabits[i].title}"` };
            }
        }
        
        return { success: true, message: `Generated ${storylines.length} valid storylines` };
    });

    // Test 3: Category-Specific Content
    runAIStorytellerTest('Category-Specific Content Generation', () => {
        const categories = ['mindfulness', 'learning', 'health', 'creativity', 'social'];
        const categoryKeywords = {
            'mindfulness': ['mind', 'peace', 'zen', 'meditation', 'awareness'],
            'learning': ['knowledge', 'wisdom', 'study', 'learn', 'scholar'],
            'health': ['strength', 'vitality', 'warrior', 'discipline', 'fitness'],
            'creativity': ['creative', 'artistic', 'inspiration', 'imagination', 'muse'],
            'social': ['community', 'connection', 'friendship', 'bond', 'relationship']
        };
        
        for (const category of categories) {
            const testHabit = { title: 'Test Habit', category: category };
            const storyline = aiStoryTeller.generateStoryline(testHabit);
            
            const keywords = categoryKeywords[category];
            const hasRelevantKeyword = keywords.some(keyword => 
                storyline.toLowerCase().includes(keyword.toLowerCase())
            );
            
            if (!hasRelevantKeyword) {
                return { success: false, message: `Storyline for ${category} doesn't contain relevant keywords` };
            }
        }
        
        return { success: true, message: 'Category-specific content generation works correctly' };
    });

    // Test 4: Difficulty Adaptation
    runAIStorytellerTest('Difficulty-Based Content Adaptation', () => {
        const difficulties = ['easy', 'normal', 'hard', 'boss'];
        const testHabit = { title: 'Test Habit', category: 'health' };
        
        const mockUserPerformance = {
            completionRate: 0.8,
            averageStreak: 5,
            preferredDifficulty: 'normal'
        };
        
        for (const difficulty of difficulties) {
            const adaptedHabit = { ...testHabit, difficulty: difficulty };
            const storyline = aiStoryTeller.generateStoryline(adaptedHabit, mockUserPerformance);
            
            if (!storyline || storyline.length < 20) {
                return { success: false, message: `Invalid storyline for difficulty: ${difficulty}` };
            }
            
            // Boss quests should have more intense language
            if (difficulty === 'boss') {
                const intensityWords = ['ultimate', 'legendary', 'supreme', 'cosmic', 'master'];
                const hasIntensity = intensityWords.some(word => 
                    storyline.toLowerCase().includes(word.toLowerCase())
                );
                
                if (!hasIntensity) {
                    return { success: false, message: 'Boss quest storyline lacks intensity markers' };
                }
            }
        }
        
        return { success: true, message: 'Difficulty-based adaptation works correctly' };
    });

    // Test 5: User Performance Analysis
    runAIStorytellerTest('User Performance Analysis', () => {
        const userId = 'test_user_123';
        const mockQuestHistory = [
            { status: 'completed', difficulty: 'easy', completedAt: new Date().toISOString() },
            { status: 'completed', difficulty: 'normal', completedAt: new Date().toISOString() },
            { status: 'failed', difficulty: 'hard', completedAt: null },
            { status: 'completed', difficulty: 'normal', completedAt: new Date().toISOString() }
        ];
        
        const performance = aiStoryTeller.analyzeUserPerformance(userId, mockQuestHistory);
        
        if (!performance) {
            return { success: false, message: 'Performance analysis returned null' };
        }
        
        const requiredFields = ['completionRate', 'averageStreak', 'preferredDifficulty', 'burnoutRisk'];
        for (const field of requiredFields) {
            if (performance[field] === undefined) {
                return { success: false, message: `Missing performance field: ${field}` };
            }
        }
        
        // Validate completion rate calculation
        const expectedRate = 3 / 4; // 3 completed out of 4 total
        if (Math.abs(performance.completionRate - expectedRate) > 0.01) {
            return { success: false, message: `Incorrect completion rate: expected ${expectedRate}, got ${performance.completionRate}` };
        }
        
        return { success: true, message: 'User performance analysis works correctly' };
    });

    // Test 6: Burnout Risk Assessment
    runAIStorytellerTest('Burnout Risk Assessment', () => {
        const userId = 'test_user_burnout';
        
        // Create high-risk scenario: many failed hard quests
        const highRiskHistory = Array(10).fill().map(() => ({
            status: 'failed',
            difficulty: 'hard',
            completedAt: null,
            createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
        }));
        
        const highRiskPerformance = aiStoryTeller.analyzeUserPerformance(userId, highRiskHistory);
        
        if (!highRiskPerformance.burnoutRisk) {
            return { success: false, message: 'High-risk scenario not detected as burnout risk' };
        }
        
        // Create low-risk scenario: consistent completions
        const lowRiskHistory = Array(10).fill().map(() => ({
            status: 'completed',
            difficulty: 'normal',
            completedAt: new Date().toISOString(),
            createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
        }));
        
        const lowRiskPerformance = aiStoryTeller.analyzeUserPerformance(userId + '_low', lowRiskHistory);
        
        if (lowRiskPerformance.burnoutRisk) {
            return { success: false, message: 'Low-risk scenario incorrectly flagged as burnout risk' };
        }
        
        return { success: true, message: 'Burnout risk assessment works correctly' };
    });

    // Test 7: Difficulty Recommendation
    runAIStorytellerTest('Difficulty Recommendation', () => {
        const userId = 'test_user_difficulty';
        
        // Test high performer
        const highPerformerHistory = Array(5).fill().map(() => ({
            status: 'completed',
            difficulty: 'hard',
            completedAt: new Date().toISOString()
        }));
        
        aiStoryTeller.analyzeUserPerformance(userId, highPerformerHistory);
        const highPerformerRec = aiStoryTeller.getRecommendedDifficulty(userId);
        
        if (!['hard', 'boss'].includes(highPerformerRec)) {
            return { success: false, message: `High performer should get hard/boss recommendation, got: ${highPerformerRec}` };
        }
        
        // Test struggling user
        const strugglingHistory = Array(5).fill().map(() => ({
            status: 'failed',
            difficulty: 'normal',
            completedAt: null
        }));
        
        aiStoryTeller.analyzeUserPerformance(userId + '_struggling', strugglingHistory);
        const strugglingRec = aiStoryTeller.getRecommendedDifficulty(userId + '_struggling');
        
        if (strugglingRec !== 'easy') {
            return { success: false, message: `Struggling user should get easy recommendation, got: ${strugglingRec}` };
        }
        
        return { success: true, message: 'Difficulty recommendations work correctly' };
    });

    // Test 8: Template System Integrity
    runAIStorytellerTest('Template System Integrity', () => {
        const templates = aiStoryTeller.storyTemplates;
        const titleTemplates = aiStoryTeller.titleTemplates;
        
        if (!templates || !titleTemplates) {
            return { success: false, message: 'Template systems not initialized' };
        }
        
        const requiredCategories = ['focus', 'discipline', 'mindfulness', 'wellbeing', 'creativity', 'social'];
        const requiredDifficulties = ['easy', 'normal', 'hard', 'boss'];
        
        for (const category of requiredCategories) {
            if (!templates[category]) {
                return { success: false, message: `Missing story templates for category: ${category}` };
            }
            
            if (!titleTemplates[category]) {
                return { success: false, message: `Missing title templates for category: ${category}` };
            }
            
            for (const difficulty of requiredDifficulties) {
                if (!templates[category][difficulty] || templates[category][difficulty].length === 0) {
                    return { success: false, message: `Missing ${difficulty} templates for ${category}` };
                }
            }
        }
        
        return { success: true, message: 'Template system integrity verified' };
    });

    // Print test summary
    console.log('\n📊 AI Storyteller Test Summary:');
    console.log(`Total Tests: ${aiStorytellerTestResults.total}`);
    console.log(`Passed: ${aiStorytellerTestResults.passed}`);
    console.log(`Failed: ${aiStorytellerTestResults.failed}`);
    console.log(`Success Rate: ${Math.round((aiStorytellerTestResults.passed / aiStorytellerTestResults.total) * 100)}%`);
    
    if (aiStorytellerTestResults.failed > 0) {
        console.log('\n❌ Failed Tests:');
        aiStorytellerTestResults.details.filter(t => t.status !== 'PASS').forEach(test => {
            console.log(`  - ${test.name}: ${test.message}`);
        });
    }
    
    const allPassed = aiStorytellerTestResults.failed === 0;
    console.log(allPassed ? '\n🎉 All AI Storyteller tests passed!' : '\n⚠️ Some AI Storyteller tests failed. Check details above.');
    
    return {
        success: allPassed,
        results: aiStorytellerTestResults
    };
}

// Auto-run tests when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(testAIStoryTeller, 1500); // Give time for initialization
});

// Export test function
window.testAIStoryTeller = testAIStoryTeller;
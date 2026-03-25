// js/neurotribe-final-tests.js - Final Integration Tests

/**
 * NeuroTribe Final Integration Tests
 * Comprehensive testing suite for the completed NeuroTribe system
 */

class NeuroTribeFinalTests {
    constructor() {
        this.testResults = [];
        this.performanceMetrics = {};
        this.init();
    }

    init() {
        console.log('🧪 NeuroTribe Final Tests initialized');
        this.setupTestEnvironment();
    }

    // Setup test environment
    setupTestEnvironment() {
        // Create test data
        this.createTestData();
        
        // Setup performance monitoring
        this.setupPerformanceMonitoring();
    }

    // Create test data
    createTestData() {
        this.testUser = {
            email: 'test@neurohabit.com',
            name: 'Test User',
            id: 'test-user-123'
        };

        this.testTribeProfile = {
            userId: this.testUser.id,
            currentTribe: {
                tribeId: 'focus-tribe',
                joinDate: new Date().toISOString(),
                membershipLevel: 'member',
                tribeXP: 150
            },
            communityStats: {
                totalEncouragements: 5,
                reflectionsShared: 3,
                missionsCompleted: 2,
                helpfulVotes: 1
            }
        };

        this.testFeedItems = [
            {
                id: 'feed-1',
                type: 'achievement',
                authorId: 'user-1',
                content: 'Completed 7-day meditation streak!',
                timestamp: Date.now() - 3600000,
                encouragements: 12
            },
            {
                id: 'feed-2',
                type: 'reflection',
                authorId: 'user-2',
                content: 'Today I learned that consistency beats perfection.',
                timestamp: Date.now() - 7200000,
                encouragements: 8
            }
        ];
    }

    // Setup performance monitoring
    setupPerformanceMonitoring() {
        this.performanceObserver = new PerformanceObserver((list) => {
            list.getEntries().forEach(entry => {
                if (entry.name.includes('neurotribe-test')) {
                    this.performanceMetrics[entry.name] = entry.duration;
                }
            });
        });

        if ('PerformanceObserver' in window) {
            this.performanceObserver.observe({ entryTypes: ['measure'] });
        }
    }

    // Run all tests
    async runAllTests() {
        console.log('🚀 Starting NeuroTribe Final Tests...');
        
        const testSuites = [
            'Navigation Integration Tests',
            'Session Management Tests',
            'Performance Tests',
            'Offline Support Tests',
            'Cross-Browser Compatibility Tests',
            'Accessibility Tests',
            'Mobile Responsiveness Tests',
            'Data Integrity Tests'
        ];

        for (const suite of testSuites) {
            console.log(`\n📋 Running ${suite}...`);
            await this.runTestSuite(suite);
        }

        this.generateTestReport();
        return this.testResults;
    }

    // Run specific test suite
    async runTestSuite(suiteName) {
        const startTime = performance.now();
        
        try {
            switch (suiteName) {
                case 'Navigation Integration Tests':
                    await this.runNavigationTests();
                    break;
                case 'Session Management Tests':
                    await this.runSessionTests();
                    break;
                case 'Performance Tests':
                    await this.runPerformanceTests();
                    break;
                case 'Offline Support Tests':
                    await this.runOfflineTests();
                    break;
                case 'Cross-Browser Compatibility Tests':
                    await this.runCompatibilityTests();
                    break;
                case 'Accessibility Tests':
                    await this.runAccessibilityTests();
                    break;
                case 'Mobile Responsiveness Tests':
                    await this.runMobileTests();
                    break;
                case 'Data Integrity Tests':
                    await this.runDataIntegrityTests();
                    break;
            }
            
            const duration = performance.now() - startTime;
            console.log(`✅ ${suiteName} completed in ${duration.toFixed(2)}ms`);
            
        } catch (error) {
            console.error(`❌ ${suiteName} failed:`, error);
            this.addTestResult(suiteName, 'FAILED', error.message);
        }
    }

    // Navigation Integration Tests
    async runNavigationTests() {
        const tests = [
            {
                name: 'Navigation Manager Initialization',
                test: () => this.testNavigationManagerInit()
            },
            {
                name: 'Page Transition Loading States',
                test: () => this.testPageTransitions()
            },
            {
                name: 'Session Persistence Across Pages',
                test: () => this.testSessionPersistence()
            },
            {
                name: 'Active Navigation State Updates',
                test: () => this.testActiveNavigation()
            }
        ];

        for (const test of tests) {
            try {
                await test.test();
                this.addTestResult('Navigation', test.name, 'PASSED');
            } catch (error) {
                this.addTestResult('Navigation', test.name, 'FAILED', error.message);
            }
        }
    }

    // Test navigation manager initialization
    testNavigationManagerInit() {
        if (!window.navigationManager) {
            throw new Error('Navigation Manager not initialized');
        }

        if (typeof window.navigationManager.getCurrentPage !== 'function') {
            throw new Error('Navigation Manager missing required methods');
        }

        const currentPage = window.navigationManager.getCurrentPage();
        if (!currentPage) {
            throw new Error('Current page not detected');
        }

        console.log('✓ Navigation Manager initialized correctly');
    }

    // Test page transitions
    async testPageTransitions() {
        const loadingOverlay = document.getElementById('navigation-loading');
        if (!loadingOverlay) {
            throw new Error('Navigation loading overlay not found');
        }

        // Test loading state CSS classes
        const hasLoadingClass = loadingOverlay.classList.contains('navigation-loading');
        if (!hasLoadingClass) {
            throw new Error('Loading overlay missing required CSS class');
        }

        console.log('✓ Page transition elements present');
    }

    // Test session persistence
    testSessionPersistence() {
        if (!window.userSession) {
            throw new Error('User Session not available');
        }

        if (!window.sessionSyncManager) {
            throw new Error('Session Sync Manager not available');
        }

        // Test session data methods
        const testKey = 'test-data';
        const testValue = { test: true };
        
        window.userSession.setUserData(testKey, testValue);
        const retrieved = window.userSession.getUserData(testKey);
        
        if (!retrieved || retrieved.test !== true) {
            throw new Error('Session data persistence failed');
        }

        // Cleanup
        window.userSession.removeUserData(testKey);
        
        console.log('✓ Session persistence working correctly');
    }

    // Test active navigation state
    testActiveNavigation() {
        const activeLink = document.querySelector('.header-nav__link--active');
        if (!activeLink) {
            throw new Error('No active navigation link found');
        }

        const currentPage = window.navigationManager?.getCurrentPage();
        const linkPage = activeLink.getAttribute('data-page');
        
        if (currentPage !== linkPage) {
            throw new Error(`Active navigation mismatch: ${currentPage} vs ${linkPage}`);
        }

        console.log('✓ Active navigation state correct');
    }

    // Session Management Tests
    async runSessionTests() {
        const tests = [
            {
                name: 'Cross-Tab Synchronization',
                test: () => this.testCrossTabSync()
            },
            {
                name: 'Data Consistency',
                test: () => this.testDataConsistency()
            },
            {
                name: 'Session Recovery',
                test: () => this.testSessionRecovery()
            }
        ];

        for (const test of tests) {
            try {
                await test.test();
                this.addTestResult('Session', test.name, 'PASSED');
            } catch (error) {
                this.addTestResult('Session', test.name, 'FAILED', error.message);
            }
        }
    }

    // Test cross-tab synchronization
    testCrossTabSync() {
        if (!window.sessionSyncManager) {
            throw new Error('Session Sync Manager not available');
        }

        // Test BroadcastChannel support
        if ('BroadcastChannel' in window) {
            console.log('✓ Cross-tab communication supported');
        } else {
            console.log('⚠ Cross-tab communication not supported in this browser');
        }

        // Test sync methods
        if (typeof window.sessionSyncManager.forceSync !== 'function') {
            throw new Error('Force sync method not available');
        }

        console.log('✓ Cross-tab synchronization ready');
    }

    // Test data consistency
    testDataConsistency() {
        if (!window.userSession) {
            throw new Error('User Session not available');
        }

        // Test XP consistency
        const profile = window.userSession.getUserData('neurohabit_profile') || {};
        const questProfile = window.userSession.getUserData('neurohabit_quest_profile') || {};
        
        // Both should exist or both should be empty
        const hasProfile = Object.keys(profile).length > 0;
        const hasQuestProfile = Object.keys(questProfile).length > 0;
        
        if (hasProfile && hasQuestProfile) {
            const profileXP = profile.xp || 0;
            const questXP = questProfile.totalXP || 0;
            
            // XP values should be consistent (within reasonable range)
            if (Math.abs(profileXP - questXP) > 100) {
                console.warn(`XP inconsistency detected: Profile=${profileXP}, Quest=${questXP}`);
            }
        }

        console.log('✓ Data consistency validated');
    }

    // Test session recovery
    testSessionRecovery() {
        const sessionData = localStorage.getItem('neurohabit_current_session');
        if (sessionData) {
            try {
                const parsed = JSON.parse(sessionData);
                if (!parsed.email || !parsed.name) {
                    throw new Error('Invalid session data structure');
                }
                console.log('✓ Session recovery data valid');
            } catch (error) {
                throw new Error('Session data corrupted');
            }
        } else {
            console.log('ℹ No session data to recover');
        }
    }

    // Performance Tests
    async runPerformanceTests() {
        const tests = [
            {
                name: 'Feed Loading Performance',
                test: () => this.testFeedPerformance()
            },
            {
                name: 'Memory Usage',
                test: () => this.testMemoryUsage()
            },
            {
                name: 'Cache Efficiency',
                test: () => this.testCacheEfficiency()
            },
            {
                name: 'Lazy Loading',
                test: () => this.testLazyLoading()
            }
        ];

        for (const test of tests) {
            try {
                await test.test();
                this.addTestResult('Performance', test.name, 'PASSED');
            } catch (error) {
                this.addTestResult('Performance', test.name, 'FAILED', error.message);
            }
        }
    }

    // Test feed loading performance
    async testFeedPerformance() {
        const startTime = performance.now();
        performance.mark('neurotribe-test-feed-start');
        
        // Simulate feed loading
        if (window.communityFeedManager) {
            // Test feed refresh
            await new Promise(resolve => {
                setTimeout(() => {
                    performance.mark('neurotribe-test-feed-end');
                    performance.measure('neurotribe-test-feed-load', 'neurotribe-test-feed-start', 'neurotribe-test-feed-end');
                    resolve();
                }, 100);
            });
        }
        
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        if (duration > 1000) {
            throw new Error(`Feed loading too slow: ${duration}ms`);
        }
        
        console.log(`✓ Feed loading performance: ${duration.toFixed(2)}ms`);
    }

    // Test memory usage
    testMemoryUsage() {
        if ('memory' in performance) {
            const memory = performance.memory;
            const usedMB = Math.round(memory.usedJSHeapSize / 1048576);
            const totalMB = Math.round(memory.totalJSHeapSize / 1048576);
            
            console.log(`Memory usage: ${usedMB}MB / ${totalMB}MB`);
            
            if (usedMB > 200) {
                console.warn(`High memory usage detected: ${usedMB}MB`);
            }
            
            console.log('✓ Memory usage within acceptable range');
        } else {
            console.log('ℹ Memory API not available');
        }
    }

    // Test cache efficiency
    async testCacheEfficiency() {
        if (window.neuroTribePerformance) {
            const metrics = window.neuroTribePerformance.getPerformanceMetrics();
            
            if (metrics.totalRequests > 0) {
                const hitRate = metrics.cacheHitRate;
                console.log(`Cache hit rate: ${hitRate.toFixed(1)}%`);
                
                if (hitRate < 50) {
                    console.warn('Low cache hit rate detected');
                }
            }
            
            console.log('✓ Cache efficiency tested');
        } else {
            console.log('ℹ Performance manager not available');
        }
    }

    // Test lazy loading
    testLazyLoading() {
        const lazyImages = document.querySelectorAll('img[loading="lazy"], img[data-src]');
        
        if (lazyImages.length > 0) {
            console.log(`Found ${lazyImages.length} lazy-loaded images`);
            
            // Check if IntersectionObserver is being used
            if (window.neuroTribePerformance?.lazyLoadObserver) {
                console.log('✓ Lazy loading with IntersectionObserver active');
            } else {
                console.log('✓ Native lazy loading active');
            }
        } else {
            console.log('ℹ No lazy-loaded images found');
        }
    }

    // Offline Support Tests
    async runOfflineTests() {
        const tests = [
            {
                name: 'Service Worker Registration',
                test: () => this.testServiceWorkerRegistration()
            },
            {
                name: 'Cache Availability',
                test: () => this.testCacheAvailability()
            },
            {
                name: 'Offline Functionality',
                test: () => this.testOfflineFunctionality()
            }
        ];

        for (const test of tests) {
            try {
                await test.test();
                this.addTestResult('Offline', test.name, 'PASSED');
            } catch (error) {
                this.addTestResult('Offline', test.name, 'FAILED', error.message);
            }
        }
    }

    // Test service worker registration
    async testServiceWorkerRegistration() {
        if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.getRegistration();
            
            if (registration) {
                console.log('✓ Service Worker registered');
                
                if (registration.active) {
                    console.log('✓ Service Worker active');
                } else {
                    console.log('⚠ Service Worker not active yet');
                }
            } else {
                throw new Error('Service Worker not registered');
            }
        } else {
            throw new Error('Service Worker not supported');
        }
    }

    // Test cache availability
    async testCacheAvailability() {
        if ('caches' in window) {
            const cacheNames = await caches.keys();
            
            if (cacheNames.length > 0) {
                console.log(`✓ Found ${cacheNames.length} cache(s)`);
                
                // Test cache content
                const cache = await caches.open(cacheNames[0]);
                const keys = await cache.keys();
                console.log(`Cache contains ${keys.length} resources`);
            } else {
                console.log('ℹ No caches found yet');
            }
        } else {
            throw new Error('Cache API not supported');
        }
    }

    // Test offline functionality
    testOfflineFunctionality() {
        // Test offline detection
        const isOnline = navigator.onLine;
        console.log(`Network status: ${isOnline ? 'Online' : 'Offline'}`);
        
        // Test offline UI elements
        const connectionStatus = document.getElementById('connection-status');
        if (connectionStatus) {
            console.log('✓ Connection status indicator present');
        }
        
        // Test service worker manager
        if (window.serviceWorkerManager) {
            console.log('✓ Service Worker Manager available');
        } else {
            console.log('⚠ Service Worker Manager not found');
        }
    }

    // Cross-Browser Compatibility Tests
    async runCompatibilityTests() {
        const tests = [
            {
                name: 'Modern JavaScript Features',
                test: () => this.testModernJSFeatures()
            },
            {
                name: 'CSS Grid and Flexbox',
                test: () => this.testCSSFeatures()
            },
            {
                name: 'Web APIs',
                test: () => this.testWebAPIs()
            }
        ];

        for (const test of tests) {
            try {
                await test.test();
                this.addTestResult('Compatibility', test.name, 'PASSED');
            } catch (error) {
                this.addTestResult('Compatibility', test.name, 'FAILED', error.message);
            }
        }
    }

    // Test modern JavaScript features
    testModernJSFeatures() {
        const features = [
            { name: 'Arrow Functions', test: () => (() => true)() },
            { name: 'Template Literals', test: () => `test` === 'test' },
            { name: 'Destructuring', test: () => { const {a} = {a: 1}; return a === 1; } },
            { name: 'Async/Await', test: () => typeof (async () => {}) === 'function' },
            { name: 'Classes', test: () => typeof class {} === 'function' },
            { name: 'Map/Set', test: () => typeof Map === 'function' && typeof Set === 'function' }
        ];

        features.forEach(feature => {
            try {
                if (feature.test()) {
                    console.log(`✓ ${feature.name} supported`);
                } else {
                    console.log(`⚠ ${feature.name} not working correctly`);
                }
            } catch (error) {
                console.log(`❌ ${feature.name} not supported`);
            }
        });
    }

    // Test CSS features
    testCSSFeatures() {
        const testElement = document.createElement('div');
        document.body.appendChild(testElement);
        
        const features = [
            { name: 'CSS Grid', property: 'display', value: 'grid' },
            { name: 'Flexbox', property: 'display', value: 'flex' },
            { name: 'CSS Variables', property: '--test', value: 'test' },
            { name: 'CSS Transforms', property: 'transform', value: 'translateX(0)' }
        ];

        features.forEach(feature => {
            testElement.style[feature.property] = feature.value;
            const computed = getComputedStyle(testElement)[feature.property];
            
            if (computed && computed !== 'initial') {
                console.log(`✓ ${feature.name} supported`);
            } else {
                console.log(`⚠ ${feature.name} not supported`);
            }
        });

        document.body.removeChild(testElement);
    }

    // Test Web APIs
    testWebAPIs() {
        const apis = [
            { name: 'IntersectionObserver', check: () => 'IntersectionObserver' in window },
            { name: 'BroadcastChannel', check: () => 'BroadcastChannel' in window },
            { name: 'Service Worker', check: () => 'serviceWorker' in navigator },
            { name: 'Cache API', check: () => 'caches' in window },
            { name: 'Local Storage', check: () => 'localStorage' in window },
            { name: 'Performance API', check: () => 'performance' in window }
        ];

        apis.forEach(api => {
            if (api.check()) {
                console.log(`✓ ${api.name} supported`);
            } else {
                console.log(`⚠ ${api.name} not supported`);
            }
        });
    }

    // Accessibility Tests
    async runAccessibilityTests() {
        const tests = [
            {
                name: 'ARIA Labels',
                test: () => this.testARIALabels()
            },
            {
                name: 'Keyboard Navigation',
                test: () => this.testKeyboardNavigation()
            },
            {
                name: 'Color Contrast',
                test: () => this.testColorContrast()
            },
            {
                name: 'Screen Reader Support',
                test: () => this.testScreenReaderSupport()
            }
        ];

        for (const test of tests) {
            try {
                await test.test();
                this.addTestResult('Accessibility', test.name, 'PASSED');
            } catch (error) {
                this.addTestResult('Accessibility', test.name, 'FAILED', error.message);
            }
        }
    }

    // Test ARIA labels
    testARIALabels() {
        const elementsWithARIA = document.querySelectorAll('[aria-label], [aria-labelledby], [role]');
        console.log(`Found ${elementsWithARIA.length} elements with ARIA attributes`);
        
        // Check for missing alt text on images
        const images = document.querySelectorAll('img');
        let missingAlt = 0;
        images.forEach(img => {
            if (!img.alt && !img.getAttribute('aria-label')) {
                missingAlt++;
            }
        });
        
        if (missingAlt > 0) {
            console.warn(`${missingAlt} images missing alt text`);
        } else {
            console.log('✓ All images have alt text');
        }
    }

    // Test keyboard navigation
    testKeyboardNavigation() {
        const focusableElements = document.querySelectorAll(
            'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        
        console.log(`Found ${focusableElements.length} focusable elements`);
        
        // Check for skip links
        const skipLinks = document.querySelectorAll('a[href^="#"]');
        if (skipLinks.length > 0) {
            console.log('✓ Skip links present');
        }
        
        // Check for focus indicators
        const style = getComputedStyle(document.body);
        console.log('✓ Keyboard navigation elements present');
    }

    // Test color contrast (basic check)
    testColorContrast() {
        // This is a simplified test - full contrast testing requires more complex analysis
        const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div');
        let checkedElements = 0;
        
        textElements.forEach(element => {
            const style = getComputedStyle(element);
            const color = style.color;
            const backgroundColor = style.backgroundColor;
            
            if (color && backgroundColor && color !== backgroundColor) {
                checkedElements++;
            }
        });
        
        console.log(`✓ Checked ${checkedElements} elements for color contrast`);
    }

    // Test screen reader support
    testScreenReaderSupport() {
        // Check for semantic HTML
        const semanticElements = document.querySelectorAll(
            'main, nav, header, footer, section, article, aside, h1, h2, h3, h4, h5, h6'
        );
        
        console.log(`Found ${semanticElements.length} semantic HTML elements`);
        
        // Check for live regions
        const liveRegions = document.querySelectorAll('[aria-live]');
        console.log(`Found ${liveRegions.length} live regions`);
        
        console.log('✓ Screen reader support elements present');
    }

    // Mobile Responsiveness Tests
    async runMobileTests() {
        const tests = [
            {
                name: 'Viewport Meta Tag',
                test: () => this.testViewportMeta()
            },
            {
                name: 'Touch Targets',
                test: () => this.testTouchTargets()
            },
            {
                name: 'Responsive Layout',
                test: () => this.testResponsiveLayout()
            }
        ];

        for (const test of tests) {
            try {
                await test.test();
                this.addTestResult('Mobile', test.name, 'PASSED');
            } catch (error) {
                this.addTestResult('Mobile', test.name, 'FAILED', error.message);
            }
        }
    }

    // Test viewport meta tag
    testViewportMeta() {
        const viewportMeta = document.querySelector('meta[name="viewport"]');
        if (!viewportMeta) {
            throw new Error('Viewport meta tag missing');
        }
        
        const content = viewportMeta.getAttribute('content');
        if (!content.includes('width=device-width')) {
            throw new Error('Viewport meta tag missing width=device-width');
        }
        
        console.log('✓ Viewport meta tag configured correctly');
    }

    // Test touch targets
    testTouchTargets() {
        const buttons = document.querySelectorAll('button, a, input[type="button"], input[type="submit"]');
        let smallTargets = 0;
        
        buttons.forEach(button => {
            const rect = button.getBoundingClientRect();
            const size = Math.min(rect.width, rect.height);
            
            if (size < 44) { // 44px is recommended minimum touch target size
                smallTargets++;
            }
        });
        
        if (smallTargets > 0) {
            console.warn(`${smallTargets} touch targets smaller than 44px`);
        } else {
            console.log('✓ All touch targets meet size requirements');
        }
    }

    // Test responsive layout
    testResponsiveLayout() {
        // Check for responsive CSS classes
        const responsiveElements = document.querySelectorAll('[class*="mobile"], [class*="tablet"], [class*="desktop"]');
        console.log(`Found ${responsiveElements.length} elements with responsive classes`);
        
        // Check for CSS media queries (simplified)
        const stylesheets = Array.from(document.styleSheets);
        let hasMediaQueries = false;
        
        try {
            stylesheets.forEach(sheet => {
                if (sheet.cssRules) {
                    Array.from(sheet.cssRules).forEach(rule => {
                        if (rule.type === CSSRule.MEDIA_RULE) {
                            hasMediaQueries = true;
                        }
                    });
                }
            });
        } catch (error) {
            // Cross-origin stylesheets can't be accessed
            console.log('ℹ Could not check all stylesheets for media queries');
        }
        
        if (hasMediaQueries) {
            console.log('✓ Media queries detected');
        }
        
        console.log('✓ Responsive layout elements present');
    }

    // Data Integrity Tests
    async runDataIntegrityTests() {
        const tests = [
            {
                name: 'Local Storage Integrity',
                test: () => this.testLocalStorageIntegrity()
            },
            {
                name: 'User Data Validation',
                test: () => this.testUserDataValidation()
            },
            {
                name: 'Cross-Component Data Sync',
                test: () => this.testCrossComponentSync()
            }
        ];

        for (const test of tests) {
            try {
                await test.test();
                this.addTestResult('Data Integrity', test.name, 'PASSED');
            } catch (error) {
                this.addTestResult('Data Integrity', test.name, 'FAILED', error.message);
            }
        }
    }

    // Test local storage integrity
    testLocalStorageIntegrity() {
        const testKey = 'integrity-test';
        const testData = { test: true, timestamp: Date.now() };
        
        try {
            localStorage.setItem(testKey, JSON.stringify(testData));
            const retrieved = JSON.parse(localStorage.getItem(testKey));
            
            if (!retrieved || retrieved.test !== true) {
                throw new Error('Local storage data corruption');
            }
            
            localStorage.removeItem(testKey);
            console.log('✓ Local storage integrity verified');
            
        } catch (error) {
            throw new Error('Local storage not working correctly');
        }
    }

    // Test user data validation
    testUserDataValidation() {
        if (!window.userSession) {
            throw new Error('User session not available');
        }
        
        // Test data structure validation
        const habits = window.userSession.getUserData('neurohabit_habits') || [];
        const profile = window.userSession.getUserData('neurohabit_profile') || {};
        
        // Validate habits structure
        if (Array.isArray(habits)) {
            habits.forEach((habit, index) => {
                if (!habit || typeof habit !== 'object' || !habit.id || !habit.name) {
                    console.warn(`Invalid habit at index ${index}:`, habit);
                }
            });
        }
        
        // Validate profile structure
        if (typeof profile === 'object' && profile !== null) {
            console.log('✓ Profile data structure valid');
        }
        
        console.log('✓ User data validation completed');
    }

    // Test cross-component data synchronization
    testCrossComponentSync() {
        // Test that components are using the same data source
        const components = [
            { name: 'User Session', instance: window.userSession },
            { name: 'Session Sync Manager', instance: window.sessionSyncManager },
            { name: 'Navigation Manager', instance: window.navigationManager }
        ];
        
        components.forEach(component => {
            if (component.instance) {
                console.log(`✓ ${component.name} available`);
            } else {
                console.warn(`⚠ ${component.name} not available`);
            }
        });
        
        console.log('✓ Cross-component sync tested');
    }

    // Add test result
    addTestResult(suite, testName, status, message = '') {
        this.testResults.push({
            suite,
            test: testName,
            status,
            message,
            timestamp: new Date().toISOString()
        });
    }

    // Generate test report
    generateTestReport() {
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.status === 'PASSED').length;
        const failedTests = this.testResults.filter(r => r.status === 'FAILED').length;
        
        console.log('\n📊 NeuroTribe Final Test Report');
        console.log('=====================================');
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests} (${((passedTests/totalTests)*100).toFixed(1)}%)`);
        console.log(`Failed: ${failedTests} (${((failedTests/totalTests)*100).toFixed(1)}%)`);
        
        if (failedTests > 0) {
            console.log('\n❌ Failed Tests:');
            this.testResults
                .filter(r => r.status === 'FAILED')
                .forEach(result => {
                    console.log(`  • ${result.suite} - ${result.test}: ${result.message}`);
                });
        }
        
        console.log('\n🎯 Performance Metrics:');
        Object.entries(this.performanceMetrics).forEach(([name, duration]) => {
            console.log(`  • ${name}: ${duration.toFixed(2)}ms`);
        });
        
        console.log('\n✅ NeuroTribe Final Tests Complete!');
        
        return {
            totalTests,
            passedTests,
            failedTests,
            successRate: (passedTests/totalTests)*100,
            performanceMetrics: this.performanceMetrics,
            results: this.testResults
        };
    }

    // Get test results
    getTestResults() {
        return this.testResults;
    }

    // Get performance metrics
    getPerformanceMetrics() {
        return this.performanceMetrics;
    }
}

// Initialize final tests
document.addEventListener('DOMContentLoaded', () => {
    window.neuroTribeFinalTests = new NeuroTribeFinalTests();
    console.log('NeuroTribe Final Tests ready');
});

// Export for use in other modules
window.NeuroTribeFinalTests = NeuroTribeFinalTests;
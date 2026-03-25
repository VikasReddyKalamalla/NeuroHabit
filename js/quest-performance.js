// js/quest-performance.js - Quest System Performance Optimization and Monitoring

class QuestPerformanceMonitor {
    constructor() {
        this.isMonitoring = false;
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 60;
        this.performanceMode = 'auto'; // 'auto', 'high', 'balanced', 'performance'
        this.deviceCapabilities = null;
        this.monitorElement = null;
        
        this.init();
    }

    init() {
        this.detectDeviceCapabilities();
        this.setOptimalPerformanceMode();
        this.createPerformanceMonitor();
        this.optimizeAnimations();
        
        // Start monitoring if in development mode
        if (this.isDevelopmentMode()) {
            this.startMonitoring();
        }
    }

    // Detect device capabilities for performance optimization
    detectDeviceCapabilities() {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        
        this.deviceCapabilities = {
            // Hardware acceleration support
            hardwareAcceleration: !!gl,
            
            // Memory estimation (rough)
            memoryEstimate: navigator.deviceMemory || 4,
            
            // CPU cores
            cpuCores: navigator.hardwareConcurrency || 4,
            
            // Screen size (affects rendering load)
            screenSize: window.screen.width * window.screen.height,
            
            // Touch device (mobile optimization)
            isTouchDevice: 'ontouchstart' in window,
            
            // Reduced motion preference
            prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            
            // Connection speed (affects loading)
            connectionSpeed: navigator.connection ? navigator.connection.effectiveType : 'unknown'
        };
        
        console.log('Device capabilities detected:', this.deviceCapabilities);
    }

    // Set optimal performance mode based on device capabilities
    setOptimalPerformanceMode() {
        const caps = this.deviceCapabilities;
        
        if (caps.prefersReducedMotion) {
            this.performanceMode = 'performance';
        } else if (caps.memoryEstimate < 4 || caps.cpuCores < 4 || caps.isTouchDevice) {
            this.performanceMode = 'balanced';
        } else if (caps.hardwareAcceleration && caps.memoryEstimate >= 8) {
            this.performanceMode = 'high';
        } else {
            this.performanceMode = 'balanced';
        }
        
        console.log(`Performance mode set to: ${this.performanceMode}`);
        this.applyPerformanceMode();
    }

    // Apply performance mode settings
    applyPerformanceMode() {
        const body = document.body;
        
        // Remove existing performance classes
        body.classList.remove('quest-mode--high', 'quest-mode--balanced', 'quest-mode--performance');
        
        // Apply new performance class
        body.classList.add(`quest-mode--${this.performanceMode}`);
        
        // Configure animation settings based on performance mode
        const animationConfig = this.getAnimationConfig();
        this.configureAnimations(animationConfig);
    }

    // Get animation configuration for current performance mode
    getAnimationConfig() {
        const configs = {
            high: {
                enableParticles: true,
                enableGlow: true,
                enableComplexAnimations: true,
                maxParticles: 50,
                animationDuration: 1,
                enableBlur: true
            },
            balanced: {
                enableParticles: true,
                enableGlow: true,
                enableComplexAnimations: false,
                maxParticles: 20,
                animationDuration: 0.5,
                enableBlur: false
            },
            performance: {
                enableParticles: false,
                enableGlow: false,
                enableComplexAnimations: false,
                maxParticles: 0,
                animationDuration: 0.2,
                enableBlur: false
            }
        };
        
        return configs[this.performanceMode] || configs.balanced;
    }

    // Configure animations based on performance settings
    configureAnimations(config) {
        // Store config globally for other components to use
        window.questAnimationConfig = config;
        
        // Apply CSS custom properties for animation durations
        document.documentElement.style.setProperty('--quest-animation-duration', `${config.animationDuration}s`);
        document.documentElement.style.setProperty('--quest-max-particles', config.maxParticles);
        
        // Disable expensive effects if needed
        if (!config.enableBlur) {
            document.documentElement.style.setProperty('--quest-blur-filter', 'none');
        }
    }

    // Create performance monitor UI
    createPerformanceMonitor() {
        this.monitorElement = document.createElement('div');
        this.monitorElement.className = 'performance-monitor';
        this.monitorElement.innerHTML = `
            <div class="performance-monitor__fps">FPS: <span id="fps-counter">60</span></div>
            <div class="performance-monitor__mode">Mode: ${this.performanceMode}</div>
            <div class="performance-monitor__memory">Memory: <span id="memory-counter">-</span>MB</div>
        `;
        document.body.appendChild(this.monitorElement);
    }

    // Start performance monitoring
    startMonitoring() {
        if (this.isMonitoring) return;
        
        this.isMonitoring = true;
        this.monitorElement.classList.add('performance-monitor--visible');
        this.monitorFrame();
        
        console.log('Performance monitoring started');
    }

    // Stop performance monitoring
    stopMonitoring() {
        this.isMonitoring = false;
        this.monitorElement.classList.remove('performance-monitor--visible');
        
        console.log('Performance monitoring stopped');
    }

    // Monitor frame rate and performance
    monitorFrame() {
        if (!this.isMonitoring) return;
        
        const currentTime = performance.now();
        this.frameCount++;
        
        // Calculate FPS every second
        if (currentTime - this.lastTime >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            // Update UI
            this.updateMonitorUI();
            
            // Auto-adjust performance mode if FPS drops
            this.autoAdjustPerformance();
        }
        
        requestAnimationFrame(() => this.monitorFrame());
    }

    // Update performance monitor UI
    updateMonitorUI() {
        const fpsElement = document.getElementById('fps-counter');
        const memoryElement = document.getElementById('memory-counter');
        
        if (fpsElement) {
            fpsElement.textContent = this.fps;
            fpsElement.className = this.getFPSClass();
        }
        
        if (memoryElement && performance.memory) {
            const memoryMB = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024);
            memoryElement.textContent = memoryMB;
        }
    }

    // Get CSS class based on FPS performance
    getFPSClass() {
        if (this.fps >= 55) return 'performance-monitor__fps';
        if (this.fps >= 30) return 'performance-monitor__fps--warning';
        return 'performance-monitor__fps--critical';
    }

    // Auto-adjust performance mode based on FPS
    autoAdjustPerformance() {
        if (this.fps < 30 && this.performanceMode !== 'performance') {
            console.warn('Low FPS detected, switching to performance mode');
            this.performanceMode = 'performance';
            this.applyPerformanceMode();
        } else if (this.fps < 45 && this.performanceMode === 'high') {
            console.warn('Moderate FPS drop, switching to balanced mode');
            this.performanceMode = 'balanced';
            this.applyPerformanceMode();
        }
    }

    // Optimize animations for better performance
    optimizeAnimations() {
        // Debounce animation triggers
        this.debouncedAnimations = new Map();
        
        // Optimize scroll performance
        this.optimizeScrollPerformance();
        
        // Optimize resize performance
        this.optimizeResizePerformance();
        
        // Preload critical animations
        this.preloadCriticalAnimations();
    }

    // Optimize scroll performance
    optimizeScrollPerformance() {
        let scrollTimeout;
        
        window.addEventListener('scroll', () => {
            // Pause non-critical animations during scroll
            document.body.classList.add('scrolling');
            
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                document.body.classList.remove('scrolling');
            }, 150);
        }, { passive: true });
    }

    // Optimize resize performance
    optimizeResizePerformance() {
        let resizeTimeout;
        
        window.addEventListener('resize', () => {
            // Pause animations during resize
            document.body.classList.add('resizing');
            
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                document.body.classList.remove('resizing');
                // Recalculate performance mode after resize
                this.detectDeviceCapabilities();
                this.setOptimalPerformanceMode();
            }, 250);
        });
    }

    // Preload critical animations
    preloadCriticalAnimations() {
        // Create invisible elements to trigger CSS parsing
        const preloadContainer = document.createElement('div');
        preloadContainer.style.cssText = 'position: absolute; top: -9999px; left: -9999px; opacity: 0;';
        
        const criticalClasses = [
            'quest-card--completing',
            'quest-card--hovered',
            'quest-modal--visible'
        ];
        
        criticalClasses.forEach(className => {
            const element = document.createElement('div');
            element.className = className;
            preloadContainer.appendChild(element);
        });
        
        document.body.appendChild(preloadContainer);
        
        // Remove after a short delay
        setTimeout(() => {
            document.body.removeChild(preloadContainer);
        }, 100);
    }

    // Debounce animation function
    debounceAnimation(key, callback, delay = 16) {
        if (this.debouncedAnimations.has(key)) {
            cancelAnimationFrame(this.debouncedAnimations.get(key));
        }
        
        const animationId = requestAnimationFrame(() => {
            setTimeout(callback, delay);
            this.debouncedAnimations.delete(key);
        });
        
        this.debouncedAnimations.set(key, animationId);
    }

    // Check if in development mode
    isDevelopmentMode() {
        return window.location.hostname === 'localhost' || 
               window.location.search.includes('debug=true') ||
               localStorage.getItem('quest-debug') === 'true';
    }

    // Public API methods
    setPerformanceMode(mode) {
        if (['high', 'balanced', 'performance'].includes(mode)) {
            this.performanceMode = mode;
            this.applyPerformanceMode();
            console.log(`Performance mode manually set to: ${mode}`);
        }
    }

    getPerformanceStats() {
        return {
            fps: this.fps,
            performanceMode: this.performanceMode,
            deviceCapabilities: this.deviceCapabilities,
            memoryUsage: performance.memory ? {
                used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
                total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
                limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
            } : null
        };
    }

    // Optimize quest card rendering
    optimizeQuestCardRendering() {
        const questCards = document.querySelectorAll('.quest-card');
        
        questCards.forEach(card => {
            // Use intersection observer for lazy animation loading
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('quest-card--visible');
                        } else {
                            entry.target.classList.remove('quest-card--visible');
                        }
                    });
                }, { threshold: 0.1 });
                
                observer.observe(card);
            }
        });
    }

    // Test animation performance
    testAnimationPerformance() {
        console.log('Testing animation performance...');
        
        const testElement = document.createElement('div');
        testElement.className = 'quest-card quest-card--completing';
        testElement.style.cssText = 'position: absolute; top: -9999px; left: -9999px;';
        document.body.appendChild(testElement);
        
        const startTime = performance.now();
        let frameCount = 0;
        
        const testFrame = () => {
            frameCount++;
            const elapsed = performance.now() - startTime;
            
            if (elapsed < 2000) { // Test for 2 seconds
                requestAnimationFrame(testFrame);
            } else {
                const avgFPS = Math.round((frameCount * 1000) / elapsed);
                console.log(`Animation test completed. Average FPS: ${avgFPS}`);
                document.body.removeChild(testElement);
                
                // Adjust performance mode based on test results
                if (avgFPS < 30) {
                    this.setPerformanceMode('performance');
                } else if (avgFPS < 45) {
                    this.setPerformanceMode('balanced');
                }
            }
        };
        
        requestAnimationFrame(testFrame);
    }
}

// Initialize performance monitor
const questPerformanceMonitor = new QuestPerformanceMonitor();

// Export for global access
window.questPerformanceMonitor = questPerformanceMonitor;

// Performance utilities for other components
window.questPerformanceUtils = {
    // Throttle function for performance-critical operations
    throttle: (func, limit) => {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Debounce function for performance-critical operations
    debounce: (func, wait, immediate) => {
        let timeout;
        return function() {
            const context = this, args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    },
    
    // Check if animations should be enabled
    shouldEnableAnimations: () => {
        const config = window.questAnimationConfig || {};
        return !document.body.classList.contains('quest-mode--performance') && 
               !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    },
    
    // Get optimal particle count
    getOptimalParticleCount: () => {
        const config = window.questAnimationConfig || { maxParticles: 20 };
        return config.maxParticles;
    }
};

console.log('Quest Performance Monitor initialized');
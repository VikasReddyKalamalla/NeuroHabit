// js/neurotribe-performance.js - NeuroTribe Performance Optimization

/**
 * NeuroTribe Performance Manager
 * Optimizes feed loading, caching, and overall performance
 */

class NeuroTribePerformance {
    constructor() {
        this.feedCache = new Map();
        this.imageCache = new Map();
        this.lazyLoadObserver = null;
        this.intersectionObserver = null;
        this.performanceMetrics = {
            feedLoadTime: 0,
            cacheHitRate: 0,
            totalRequests: 0,
            cachedRequests: 0
        };
        this.init();
    }

    init() {
        this.setupLazyLoading();
        this.setupIntersectionObserver();
        this.setupCaching();
        this.setupPerformanceMonitoring();
        this.optimizeExistingContent();
    }

    // Setup lazy loading for feed items and images
    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            this.lazyLoadObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadFeedItem(entry.target);
                        this.lazyLoadObserver.unobserve(entry.target);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.1
            });

            console.log('Lazy loading initialized');
        }
    }

    // Setup intersection observer for performance tracking
    setupIntersectionObserver() {
        if ('IntersectionObserver' in window) {
            this.intersectionObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.trackViewability(entry.target);
                    }
                });
            }, {
                threshold: 0.5
            });
        }
    }

    // Setup intelligent caching system
    setupCaching() {
        // Cache feed data with expiration
        this.feedCacheExpiry = 5 * 60 * 1000; // 5 minutes
        
        // Cache user avatars and images
        this.imageCacheExpiry = 30 * 60 * 1000; // 30 minutes
        
        // Setup cache cleanup interval
        setInterval(() => {
            this.cleanupExpiredCache();
        }, 60000); // Clean every minute

        console.log('Caching system initialized');
    }

    // Setup performance monitoring
    setupPerformanceMonitoring() {
        // Monitor feed loading performance
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                list.getEntries().forEach(entry => {
                    if (entry.name.includes('neurotribe') || entry.name.includes('community')) {
                        this.recordPerformanceMetric(entry);
                    }
                });
            });

            observer.observe({ entryTypes: ['measure', 'navigation'] });
        }

        // Monitor memory usage
        if ('memory' in performance) {
            setInterval(() => {
                this.monitorMemoryUsage();
            }, 30000); // Check every 30 seconds
        }
    }

    // Optimize existing content on page
    optimizeExistingContent() {
        // Optimize images
        this.optimizeImages();
        
        // Setup virtual scrolling for large lists
        this.setupVirtualScrolling();
        
        // Debounce scroll events
        this.setupScrollOptimization();
        
        // Preload critical resources
        this.preloadCriticalResources();
    }

    // Load feed item with performance optimization
    loadFeedItem(element) {
        const startTime = performance.now();
        
        try {
            const feedItemId = element.dataset.feedId;
            if (!feedItemId) return;

            // Check cache first
            const cachedItem = this.getFeedItemFromCache(feedItemId);
            if (cachedItem) {
                this.renderCachedFeedItem(element, cachedItem);
                this.performanceMetrics.cachedRequests++;
                return;
            }

            // Load from storage/API
            this.loadFeedItemFromSource(element, feedItemId);
            this.performanceMetrics.totalRequests++;

        } catch (error) {
            console.error('Error loading feed item:', error);
        } finally {
            const loadTime = performance.now() - startTime;
            this.performanceMetrics.feedLoadTime = 
                (this.performanceMetrics.feedLoadTime + loadTime) / 2;
        }
    }

    // Get feed item from cache
    getFeedItemFromCache(feedItemId) {
        const cached = this.feedCache.get(feedItemId);
        if (cached && Date.now() - cached.timestamp < this.feedCacheExpiry) {
            return cached.data;
        }
        return null;
    }

    // Cache feed item
    cacheFeedItem(feedItemId, data) {
        this.feedCache.set(feedItemId, {
            data: data,
            timestamp: Date.now()
        });
    }

    // Render cached feed item
    renderCachedFeedItem(element, data) {
        element.innerHTML = this.generateFeedItemHTML(data);
        element.classList.add('feed-item--loaded');
        
        // Setup lazy loading for images within the item
        const images = element.querySelectorAll('img[data-src]');
        images.forEach(img => this.setupLazyImage(img));
    }

    // Load feed item from source
    async loadFeedItemFromSource(element, feedItemId) {
        try {
            // Simulate loading from storage or API
            const data = await this.fetchFeedItemData(feedItemId);
            
            // Cache the data
            this.cacheFeedItem(feedItemId, data);
            
            // Render the item
            this.renderCachedFeedItem(element, data);
            
        } catch (error) {
            console.error('Error loading feed item from source:', error);
            element.innerHTML = '<div class="feed-item-error">Failed to load</div>';
        }
    }

    // Fetch feed item data (placeholder for actual implementation)
    async fetchFeedItemData(feedItemId) {
        // This would integrate with the actual feed system
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    id: feedItemId,
                    type: 'achievement',
                    content: 'Sample feed item content',
                    timestamp: Date.now(),
                    author: 'User'
                });
            }, Math.random() * 100); // Simulate network delay
        });
    }

    // Generate feed item HTML
    generateFeedItemHTML(data) {
        return `
            <div class="feed-item feed-item--${data.type}">
                <div class="feed-item__header">
                    <div class="feed-item__avatar">
                        <img data-src="assets/default-avatar.png" alt="${data.author}" class="lazy-image">
                    </div>
                    <div class="feed-item__meta">
                        <span class="feed-item__author">${data.author}</span>
                        <span class="feed-item__time">${this.formatTime(data.timestamp)}</span>
                    </div>
                </div>
                <div class="feed-item__content">
                    ${data.content}
                </div>
                <div class="feed-item__actions">
                    <button class="feed-item__action" data-action="encourage">
                        <span class="action-icon">👏</span>
                        <span class="action-text">Encourage</span>
                    </button>
                </div>
            </div>
        `;
    }

    // Setup lazy loading for images
    setupLazyImage(img) {
        if (this.lazyLoadObserver) {
            this.lazyLoadObserver.observe(img);
        } else {
            // Fallback for browsers without IntersectionObserver
            img.src = img.dataset.src;
        }
    }

    // Optimize images on page
    optimizeImages() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            // Add loading="lazy" for native lazy loading
            if (!img.hasAttribute('loading')) {
                img.setAttribute('loading', 'lazy');
            }
            
            // Setup error handling
            img.addEventListener('error', () => {
                img.src = 'assets/placeholder.png';
            });
        });
    }

    // Setup virtual scrolling for large lists
    setupVirtualScrolling() {
        const feedContainer = document.getElementById('communityFeed');
        if (!feedContainer) return;

        // Only enable for large lists (>50 items)
        const feedItems = feedContainer.querySelectorAll('.feed-item');
        if (feedItems.length < 50) return;

        this.enableVirtualScrolling(feedContainer);
    }

    // Enable virtual scrolling
    enableVirtualScrolling(container) {
        const itemHeight = 120; // Approximate height of feed item
        const containerHeight = container.clientHeight;
        const visibleItems = Math.ceil(containerHeight / itemHeight) + 2; // Buffer

        let scrollTop = 0;
        let startIndex = 0;

        const updateVisibleItems = () => {
            const newStartIndex = Math.floor(scrollTop / itemHeight);
            if (newStartIndex !== startIndex) {
                startIndex = newStartIndex;
                this.renderVisibleItems(container, startIndex, visibleItems);
            }
        };

        container.addEventListener('scroll', () => {
            scrollTop = container.scrollTop;
            requestAnimationFrame(updateVisibleItems);
        });

        console.log('Virtual scrolling enabled');
    }

    // Render visible items for virtual scrolling
    renderVisibleItems(container, startIndex, visibleCount) {
        // This would integrate with the actual feed rendering system
        console.log(`Rendering items ${startIndex} to ${startIndex + visibleCount}`);
    }

    // Setup scroll optimization
    setupScrollOptimization() {
        let scrollTimeout;
        let isScrolling = false;

        const optimizedScrollHandler = () => {
            if (!isScrolling) {
                isScrolling = true;
                document.body.classList.add('is-scrolling');
            }

            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                isScrolling = false;
                document.body.classList.remove('is-scrolling');
            }, 150);
        };

        // Use passive listeners for better performance
        document.addEventListener('scroll', optimizedScrollHandler, { passive: true });
        
        // Throttle scroll events for feed updates
        const feedContainer = document.getElementById('communityFeed');
        if (feedContainer) {
            let lastScrollTime = 0;
            feedContainer.addEventListener('scroll', (event) => {
                const now = Date.now();
                if (now - lastScrollTime > 16) { // ~60fps
                    this.handleFeedScroll(event);
                    lastScrollTime = now;
                }
            }, { passive: true });
        }
    }

    // Handle feed scroll events
    handleFeedScroll(event) {
        const container = event.target;
        const scrollTop = container.scrollTop;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;

        // Load more items when near bottom
        if (scrollTop + clientHeight >= scrollHeight - 200) {
            this.loadMoreFeedItems();
        }
    }

    // Load more feed items
    loadMoreFeedItems() {
        if (this.isLoadingMore) return;
        
        this.isLoadingMore = true;
        
        // This would integrate with the actual feed system
        setTimeout(() => {
            console.log('Loading more feed items...');
            this.isLoadingMore = false;
        }, 1000);
    }

    // Preload critical resources
    preloadCriticalResources() {
        const criticalResources = [
            'assets/default-avatar.png',
            'assets/tribe-badges.png',
            'css/tribe-themes.css'
        ];

        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource;
            link.as = resource.endsWith('.css') ? 'style' : 'image';
            document.head.appendChild(link);
        });
    }

    // Track viewability for analytics
    trackViewability(element) {
        const feedItemId = element.dataset.feedId;
        if (feedItemId) {
            // Track that this item was viewed
            console.log(`Feed item ${feedItemId} viewed`);
        }
    }

    // Record performance metrics
    recordPerformanceMetric(entry) {
        console.log('Performance metric:', entry.name, entry.duration);
    }

    // Monitor memory usage
    monitorMemoryUsage() {
        if ('memory' in performance) {
            const memory = performance.memory;
            const usedMB = Math.round(memory.usedJSHeapSize / 1048576);
            const totalMB = Math.round(memory.totalJSHeapSize / 1048576);
            
            console.log(`Memory usage: ${usedMB}MB / ${totalMB}MB`);
            
            // Clean up if memory usage is high
            if (usedMB > 100) {
                this.performMemoryCleanup();
            }
        }
    }

    // Perform memory cleanup
    performMemoryCleanup() {
        // Clear old cache entries
        this.cleanupExpiredCache();
        
        // Remove non-visible feed items from DOM
        this.cleanupNonVisibleItems();
        
        console.log('Memory cleanup performed');
    }

    // Cleanup expired cache entries
    cleanupExpiredCache() {
        const now = Date.now();
        
        // Clean feed cache
        for (const [key, value] of this.feedCache.entries()) {
            if (now - value.timestamp > this.feedCacheExpiry) {
                this.feedCache.delete(key);
            }
        }
        
        // Clean image cache
        for (const [key, value] of this.imageCache.entries()) {
            if (now - value.timestamp > this.imageCacheExpiry) {
                this.imageCache.delete(key);
            }
        }
    }

    // Cleanup non-visible items
    cleanupNonVisibleItems() {
        const feedContainer = document.getElementById('communityFeed');
        if (!feedContainer) return;

        const feedItems = feedContainer.querySelectorAll('.feed-item');
        const containerRect = feedContainer.getBoundingClientRect();
        
        feedItems.forEach(item => {
            const itemRect = item.getBoundingClientRect();
            const isVisible = itemRect.bottom >= containerRect.top && 
                            itemRect.top <= containerRect.bottom;
            
            if (!isVisible && feedItems.length > 20) {
                // Keep item in DOM but remove heavy content
                const content = item.querySelector('.feed-item__content');
                if (content && content.children.length > 0) {
                    content.innerHTML = '<div class="content-placeholder">Content removed to save memory</div>';
                }
            }
        });
    }

    // Format timestamp
    formatTime(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return `${Math.floor(diff / 86400000)}d ago`;
    }

    // Get performance metrics
    getPerformanceMetrics() {
        this.performanceMetrics.cacheHitRate = 
            this.performanceMetrics.totalRequests > 0 
                ? (this.performanceMetrics.cachedRequests / this.performanceMetrics.totalRequests) * 100 
                : 0;
        
        return { ...this.performanceMetrics };
    }

    // Force cache clear
    clearCache() {
        this.feedCache.clear();
        this.imageCache.clear();
        console.log('Cache cleared');
    }

    // Destroy and cleanup
    destroy() {
        if (this.lazyLoadObserver) {
            this.lazyLoadObserver.disconnect();
        }
        
        if (this.intersectionObserver) {
            this.intersectionObserver.disconnect();
        }
        
        this.clearCache();
    }
}

// Initialize performance manager
document.addEventListener('DOMContentLoaded', () => {
    window.neuroTribePerformance = new NeuroTribePerformance();
    console.log('NeuroTribe Performance Manager initialized');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.neuroTribePerformance) {
        window.neuroTribePerformance.destroy();
    }
});

// Export for use in other modules
window.NeuroTribePerformance = NeuroTribePerformance;
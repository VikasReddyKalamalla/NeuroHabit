// js/main.js - Main application logic

document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (window.userSession && !window.userSession.getCurrentUser()) {
        // Allow public pages (home and login), redirect protected pages to login
        const path = window.location.pathname;
        const isPublic = path === '/' || path.includes('index.html') || path.includes('login.html');
        if (!isPublic) {
            window.location.href = 'login.html';
            return;
        }
    }
    
    // Initialize components based on current page
    initializePageComponents();
    
    // Add logout functionality to header buttons
    initializeLogoutButtons();
});

function initializeLogoutButtons() {
    const logoutButtons = document.querySelectorAll('.header-nav__logout');
    logoutButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            
            const confirmed = confirm('Are you sure you want to logout?');
            if (confirmed) {
                // Use user session logout
                if (window.userSession) {
                    window.userSession.logout();
                }
                
                // Clear session data
                sessionStorage.clear();
                
                // Redirect to login page
                window.location.href = 'login.html';
            }
        });
    });
}

function initializePageComponents() {
    const currentPage = getCurrentPage();
    
    switch (currentPage) {
        case 'dashboard':
            initializeDashboard();
            break;
        case 'aicoach':
            initializeAICoach();
            break;
        case 'analytics':
            initializeAnalytics();
            break;
        case 'quest-mode':
            initializeQuestMode();
            break;
        case 'settings':
            initializeSettings();
            break;
    }
}

function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('login.html')) return 'login';
    if (path.includes('dashboard.html')) return 'dashboard';
    if (path.includes('aicoach.html')) return 'aicoach';
    if (path.includes('analytics.html')) return 'analytics';
    if (path.includes('quest-mode.html')) return 'quest-mode';
    if (path.includes('neurotribe.html')) return 'neurotribe';
    if (path.includes('settings.html')) return 'settings';
    return 'home';
}

function initializeDashboard() {
    // Ensure user session is updated
    if (window.userSession) {
        window.userSession.updateUI();
    }
    
    // Initialize habit list if not already done
    if (!window.habitList && document.querySelector('.habits-section')) {
        window.habitList = new HabitList();
    }
}

function initializeAICoach() {
    // Ensure user session is updated
    if (window.userSession) {
        window.userSession.updateUI();
    }
}

function initializeAnalytics() {
    // Ensure user session is updated
    if (window.userSession) {
        window.userSession.updateUI();
    }
    
    // Refresh analytics data
    if (window.analyticsManager) {
        window.analyticsManager.habits = window.analyticsManager.loadHabits();
        window.analyticsManager.profile = window.analyticsManager.loadProfile();
        window.analyticsManager.updateStats();
    }
}

function initializeQuestMode() {
    // Ensure user session is updated
    if (window.userSession) {
        window.userSession.updateUI();
    }
    
    // Initialize quest system components
    if (window.questEngine && window.habitList) {
        // Sync quest system with current habits
        window.habitList.syncWithQuestSystem();
    }
}

function initializeSettings() {
    // Ensure user session is updated
    if (window.userSession) {
        window.userSession.updateUI();
    }
}

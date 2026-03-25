// js/theme-init.js - Global Theme Initialization

// Theme definitions (shared with theme-switcher.js)
const globalThemes = {
    default: {
        name: 'Mint Fresh',
        description: 'Cool & refreshing',
        primary: '#1ed39f',
        secondary: '#794a9a',
        analytics: '#8874e0',
        background: '#e8f8f5',
        cardBg: '#ffffff',
        textDark: '#2c3e50',
        textLight: '#5a6c7d'
    },
    sunset: {
        name: 'Sunset Vibes',
        description: 'Warm & energetic',
        primary: '#ff6b6b',
        secondary: '#ee5a6f',
        analytics: '#f79f1f',
        background: '#ffe5e5',
        cardBg: '#ffffff',
        textDark: '#5a1a1a',
        textLight: '#8b4545'
    },
    ocean: {
        name: 'Ocean Breeze',
        description: 'Calm & focused',
        primary: '#4facfe',
        secondary: '#00b4db',
        analytics: '#0083b0',
        background: '#e0f2fe',
        cardBg: '#ffffff',
        textDark: '#0c4a6e',
        textLight: '#475569'
    },
    lavender: {
        name: 'Lavender Dream',
        description: 'Soft & peaceful',
        primary: '#c471ed',
        secondary: '#f64f59',
        analytics: '#a8edea',
        background: '#f3e8ff',
        cardBg: '#ffffff',
        textDark: '#581c87',
        textLight: '#7e22ce'
    },
    forest: {
        name: 'Forest Green',
        description: 'Natural & grounded',
        primary: '#56ab2f',
        secondary: '#a8e063',
        analytics: '#38a169',
        background: '#dcfce7',
        cardBg: '#ffffff',
        textDark: '#14532d',
        textLight: '#166534'
    },
    midnight: {
        name: 'Midnight Blue',
        description: 'Deep & mysterious',
        primary: '#4ca1af',
        secondary: '#2c3e50',
        analytics: '#3498db',
        background: '#e2e8f0',
        cardBg: '#ffffff',
        textDark: '#0f172a',
        textLight: '#334155'
    },
    candy: {
        name: 'Candy Pop',
        description: 'Sweet & playful',
        primary: '#f093fb',
        secondary: '#f5576c',
        analytics: '#fa709a',
        background: '#fce7f3',
        cardBg: '#ffffff',
        textDark: '#831843',
        textLight: '#be185d'
    },
    neon: {
        name: 'Neon Glow',
        description: 'Bold & electric',
        primary: '#fa709a',
        secondary: '#fee140',
        analytics: '#ff6b9d',
        background: '#fef3c7',
        cardBg: '#ffffff',
        textDark: '#78350f',
        textLight: '#a16207'
    },
    cosmic: {
        name: 'Cosmic Purple',
        description: 'Mystical & creative',
        primary: '#667eea',
        secondary: '#764ba2',
        analytics: '#8b5cf6',
        background: '#ede9fe',
        cardBg: '#ffffff',
        textDark: '#4c1d95',
        textLight: '#6b21a8'
    },
    peach: {
        name: 'Peachy Keen',
        description: 'Gentle & warm',
        primary: '#fcb69f',
        secondary: '#ffecd2',
        analytics: '#ff9a76',
        background: '#fed7aa',
        cardBg: '#ffffff',
        textDark: '#7c2d12',
        textLight: '#9a3412'
    },
    arcticblue: {
        name: 'Arctic Blue',
        description: 'Crisp & clean',
        primary: '#5dade2',
        secondary: '#3498db',
        analytics: '#2980b9',
        background: '#d6eaf8',
        cardBg: '#ffffff',
        textDark: '#154360',
        textLight: '#2874a6'
    },
    zengarden: {
        name: 'Zen Garden',
        description: 'Peaceful & balanced',
        primary: '#7dcea0',
        secondary: '#52be80',
        analytics: '#27ae60',
        background: '#d5f4e6',
        cardBg: '#ffffff',
        textDark: '#145a32',
        textLight: '#1e8449'
    },
    softgraphite: {
        name: 'Soft Graphite',
        description: 'Elegant & minimal',
        primary: '#85929e',
        secondary: '#5d6d7e',
        analytics: '#34495e',
        background: '#d5dbdb',
        cardBg: '#ffffff',
        textDark: '#1c2833',
        textLight: '#566573'
    },
    nordiccalm: {
        name: 'Nordic Calm',
        description: 'Serene & modern',
        primary: '#aed6f1',
        secondary: '#85c1e9',
        analytics: '#5dade2',
        background: '#ebf5fb',
        cardBg: '#ffffff',
        textDark: '#1b4f72',
        textLight: '#2e86c1'
    },
    mintmomentum: {
        name: 'Mint Momentum',
        description: 'Fresh & energizing',
        primary: '#48c9b0',
        secondary: '#1abc9c',
        analytics: '#16a085',
        background: '#d1f2eb',
        cardBg: '#ffffff',
        textDark: '#0e6251',
        textLight: '#138d75'
    },
    sunrisegradient: {
        name: 'Sunrise Gradient',
        description: 'Warm & inspiring',
        primary: '#f8b739',
        secondary: '#f39c12',
        analytics: '#e67e22',
        background: '#fef5e7',
        cardBg: '#ffffff',
        textDark: '#7d6608',
        textLight: '#b9770e'
    },
    deepocean: {
        name: 'Deep Ocean',
        description: 'Profound & focused',
        primary: '#3498db',
        secondary: '#2874a6',
        analytics: '#1f618d',
        background: '#aed6f1',
        cardBg: '#ffffff',
        textDark: '#0b5394',
        textLight: '#1a5490'
    },
    lime: {
        name: 'Lime',
        description: 'Zesty & vibrant',
        primary: '#a9dfbf',
        secondary: '#7dcea0',
        analytics: '#52be80',
        background: '#d5f4e6',
        cardBg: '#ffffff',
        textDark: '#186a3b',
        textLight: '#239b56'
    },
    vibrantcoral: {
        name: 'Vibrant Coral',
        description: 'Bold & lively',
        primary: '#ec7063',
        secondary: '#e74c3c',
        analytics: '#cb4335',
        background: '#fadbd8',
        cardBg: '#ffffff',
        textDark: '#78281f',
        textLight: '#a93226'
    },
    highcontrastpurple: {
        name: 'High Contrast Purple',
        description: 'Striking & bold',
        primary: '#9b59b6',
        secondary: '#8e44ad',
        analytics: '#7d3c98',
        background: '#e8daef',
        cardBg: '#ffffff',
        textDark: '#4a235a',
        textLight: '#6c3483'
    },
    monochromeaccent: {
        name: 'Monochrome Accent',
        description: 'Classic & refined',
        primary: '#5d6d7e',
        secondary: '#34495e',
        analytics: '#2c3e50',
        background: '#ecf0f1',
        cardBg: '#ffffff',
        textDark: '#17202a',
        textLight: '#515a5a'
    },
    deepforest: {
        name: 'Deep Forest',
        description: 'Rich & grounded',
        primary: '#27ae60',
        secondary: '#229954',
        analytics: '#1e8449',
        background: '#abebc6',
        cardBg: '#ffffff',
        textDark: '#0b5345',
        textLight: '#186a3b'
    },
    midnightslate: {
        name: 'Midnight Slate',
        description: 'Dark & sophisticated',
        primary: '#5d6d7e',
        secondary: '#34495e',
        analytics: '#2c3e50',
        background: '#aab7b8',
        cardBg: '#ffffff',
        textDark: '#1c2833',
        textLight: '#424949'
    },
    onyx: {
        name: 'Onyx',
        description: 'Sleek & powerful',
        primary: '#566573',
        secondary: '#34495e',
        analytics: '#2c3e50',
        background: '#d5d8dc',
        cardBg: '#ffffff',
        textDark: '#17202a',
        textLight: '#424949'
    },
    papertexture: {
        name: 'Paper Texture',
        description: 'Warm & natural',
        primary: '#d4a574',
        secondary: '#b8956a',
        analytics: '#9c7a5c',
        background: '#f5ebe0',
        cardBg: '#ffffff',
        textDark: '#5d4e37',
        textLight: '#8b7355'
    }
};

// Global theme application function
function applyGlobalTheme(themeName) {
    const theme = globalThemes[themeName];
    if (!theme) return;

    const root = document.documentElement;

    // Apply CSS variables
    root.style.setProperty('--color-primary', theme.primary);
    root.style.setProperty('--color-secondary', theme.secondary);
    root.style.setProperty('--color-analytics', theme.analytics);
    root.style.setProperty('--color-background-light', theme.background);
    root.style.setProperty('--color-card-background', theme.cardBg);
    root.style.setProperty('--color-text-dark', theme.textDark);
    root.style.setProperty('--color-text-light', theme.textLight);
    
    // Extract RGB values for use in rgba() functions
    const primaryRgb = hexToRgb(theme.primary);
    if (primaryRgb) {
        root.style.setProperty('--color-primary-rgb', `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`);
    }
    
    // Dispatch theme change event for other components
    document.dispatchEvent(new CustomEvent('themeChanged', {
        detail: { themeName, theme }
    }));
}

// Helper function to convert hex to RGB
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

// Initialize theme immediately when script loads
(function initializeTheme() {
    const savedTheme = localStorage.getItem('neurohabit_theme') || 'default';
    applyGlobalTheme(savedTheme);
    
    // Listen for storage changes (theme changes from other tabs)
    window.addEventListener('storage', (e) => {
        if (e.key === 'neurohabit_theme') {
            applyGlobalTheme(e.newValue || 'default');
        }
    });
})();

// Export for global access
window.globalThemes = globalThemes;
window.applyGlobalTheme = applyGlobalTheme;
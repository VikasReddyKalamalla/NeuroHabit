// components/theme-switcher/theme-switcher.js

const themes = {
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

class ThemeSwitcher {
    constructor() {
        this.initializeTheme();
        this.init();
    }

    initializeTheme() {
        // Check if this is a new user (no theme preference saved)
        const savedTheme = localStorage.getItem('neurohabit_theme');
        
        if (!savedTheme) {
            // New user - set default theme and save it
            this.currentTheme = 'default';
            localStorage.setItem('neurohabit_theme', 'default');
            this.showWelcomeThemeMessage();
        } else {
            this.currentTheme = savedTheme;
        }
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.attachEventListeners();
        this.updateActiveCard();
    }

    showWelcomeThemeMessage() {
        // Show a welcome message for new users about themes
        setTimeout(() => {
            const notification = document.createElement('div');
            notification.className = 'theme-notification welcome-notification';
            notification.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 1.5rem;">🎨</span>
                    <div>
                        <div style="font-weight: 700;">Welcome to NeuroHabit!</div>
                        <div style="font-size: 0.85rem; opacity: 0.9;">You're using the default theme. Visit Settings to explore 25+ themes!</div>
                    </div>
                </div>
            `;
            notification.style.cssText = `
                position: fixed;
                bottom: 30px;
                right: 30px;
                background: var(--color-primary);
                color: white;
                padding: 20px 25px;
                border-radius: 12px;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
                z-index: 10000;
                animation: slideInUp 0.3s ease;
                max-width: 350px;
                cursor: pointer;
            `;

            document.body.appendChild(notification);

            // Click to dismiss
            notification.addEventListener('click', () => {
                notification.style.animation = 'slideOutDown 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            });

            // Auto remove after 5 seconds
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.style.animation = 'slideOutDown 0.3s ease';
                    setTimeout(() => notification.remove(), 300);
                }
            }, 5000);
        }, 2000); // Show after 2 seconds to let the page load
    }

    attachEventListeners() {
        const themeCards = document.querySelectorAll('.theme-card');
        themeCards.forEach(card => {
            card.addEventListener('click', () => {
                const themeName = card.dataset.theme;
                this.switchTheme(themeName);
            });
        });
    }

    switchTheme(themeName) {
        if (!themes[themeName]) return;

        this.currentTheme = themeName;
        localStorage.setItem('neurohabit_theme', themeName);

        this.applyTheme(themeName);
        this.updateActiveCard();

        // Show success feedback
        this.showThemeChangeNotification(themes[themeName].name);
    }

    applyTheme(themeName) {
        // Use the global theme application function if available
        if (window.applyGlobalTheme) {
            window.applyGlobalTheme(themeName);
        } else {
            // Fallback to local implementation
            const theme = themes[themeName];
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
            const primaryRgb = this.hexToRgb(theme.primary);
            if (primaryRgb) {
                root.style.setProperty('--color-primary-rgb', `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`);
            }
            
            // Dispatch theme change event
            document.dispatchEvent(new CustomEvent('themeChanged', {
                detail: { themeName, theme }
            }));
        }
    }
    
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    updateActiveCard() {
        const themeCards = document.querySelectorAll('.theme-card');
        themeCards.forEach(card => {
            if (card.dataset.theme === this.currentTheme) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
    }

    showThemeChangeNotification(themeName) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'theme-notification';
        notification.textContent = `Theme changed to ${themeName}!`;
        notification.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: var(--color-primary);
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            animation: slideInUp 0.3s ease;
            font-weight: 600;
        `;

        document.body.appendChild(notification);

        // Remove after 2 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutDown 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            transform: translateY(100px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutDown {
        from {
            transform: translateY(0);
            opacity: 1;
        }
        to {
            transform: translateY(100px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize theme switcher when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ThemeSwitcher();
});

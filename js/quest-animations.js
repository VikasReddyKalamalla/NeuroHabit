/**
 * Quest Animation Engine
 * Handles all visual effects and animations for the Quest Mode system
 */

class QuestAnimations {
    constructor() {
        this.isAnimating = false;
        this.soundEnabled = true;
        this.animationQueue = [];
        this.particleContainer = null;
        this.init();
    }

    init() {
        // Create particle container for effects
        this.createParticleContainer();
        
        // Bind animation methods
        this.triggerQuestCompletion = this.triggerQuestCompletion.bind(this);
        this.triggerLevelUp = this.triggerLevelUp.bind(this);
        this.triggerRewardPopup = this.triggerRewardPopup.bind(this);
        this.createConfetti = this.createConfetti.bind(this);
    }

    createParticleContainer() {
        if (!this.particleContainer) {
            this.particleContainer = document.createElement('div');
            this.particleContainer.id = 'quest-particle-container';
            this.particleContainer.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                pointer-events: none;
                z-index: 9999;
                overflow: hidden;
            `;
            document.body.appendChild(this.particleContainer);
        }
    }

    /**
     * Trigger quest completion celebration animation
     * @param {string} questId - The completed quest ID
     * @param {Object} questData - Quest information for animation context
     */
    async triggerQuestCompletion(questId, questData = {}) {
        if (this.isAnimating) {
            this.animationQueue.push({ type: 'completion', questId, questData });
            return;
        }

        this.isAnimating = true;

        try {
            const questCard = document.querySelector(`[data-quest-id="${questId}"]`);
            if (!questCard) {
                console.warn(`Quest card not found for ID: ${questId}`);
                return;
            }

            // Play completion sound
            this.playSound('quest-complete');

            // Animate quest card completion
            await this.animateQuestCardCompletion(questCard, questData);

            // Create confetti effect
            await this.createConfetti(questCard, questData.category || 'default');

            // Show completion message
            this.showCompletionMessage(questData);

        } catch (error) {
            console.error('Error in quest completion animation:', error);
        } finally {
            this.isAnimating = false;
            this.processAnimationQueue();
        }
    }

    /**
     * Animate the quest card completion state
     */
    async animateQuestCardCompletion(questCard, questData) {
        return new Promise((resolve) => {
            // Add completion glow effect
            questCard.classList.add('quest-completing');
            
            // Animate progress bar to 100%
            const progressBar = questCard.querySelector('.quest-progress-fill');
            if (progressBar) {
                progressBar.style.transition = 'width 1s ease-out';
                progressBar.style.width = '100%';
            }

            // Add completion checkmark
            const checkmark = document.createElement('div');
            checkmark.className = 'quest-completion-checkmark';
            checkmark.innerHTML = '✓';
            checkmark.style.cssText = `
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) scale(0);
                font-size: 3rem;
                color: #4CAF50;
                font-weight: bold;
                text-shadow: 0 0 10px rgba(76, 175, 80, 0.8);
                animation: checkmarkPop 0.6s ease-out forwards;
                z-index: 10;
            `;
            
            questCard.style.position = 'relative';
            questCard.appendChild(checkmark);

            // Remove checkmark after animation
            setTimeout(() => {
                if (checkmark.parentNode) {
                    checkmark.remove();
                }
                questCard.classList.remove('quest-completing');
                questCard.classList.add('quest-completed');
                resolve();
            }, 1500);
        });
    }

    /**
     * Create confetti animation for quest completion
     */
    async createConfetti(sourceElement, category = 'default') {
        const colors = this.getCategoryColors(category);
        const rect = sourceElement.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Create multiple confetti particles
        const particleCount = 30;
        const particles = [];

        for (let i = 0; i < particleCount; i++) {
            const particle = this.createConfettiParticle(colors, centerX, centerY);
            particles.push(particle);
            this.particleContainer.appendChild(particle);
        }

        // Animate particles
        particles.forEach((particle, index) => {
            setTimeout(() => {
                this.animateConfettiParticle(particle);
            }, index * 50);
        });

        // Clean up particles after animation
        setTimeout(() => {
            particles.forEach(particle => {
                if (particle.parentNode) {
                    particle.remove();
                }
            });
        }, 3000);
    }

    createConfettiParticle(colors, centerX, centerY) {
        const particle = document.createElement('div');
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 8 + 4;
        
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${centerX}px;
            top: ${centerY}px;
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            pointer-events: none;
            z-index: 10000;
        `;
        
        return particle;
    }

    animateConfettiParticle(particle) {
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 200 + 100;
        const gravity = 300;
        const drag = 0.98;
        
        let vx = Math.cos(angle) * velocity;
        let vy = Math.sin(angle) * velocity - 100;
        let x = parseFloat(particle.style.left);
        let y = parseFloat(particle.style.top);
        let rotation = 0;
        let rotationSpeed = (Math.random() - 0.5) * 20;
        
        const animate = () => {
            vy += gravity * 0.016;
            vx *= drag;
            vy *= drag;
            
            x += vx * 0.016;
            y += vy * 0.016;
            rotation += rotationSpeed;
            
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.transform = `rotate(${rotation}deg)`;
            particle.style.opacity = Math.max(0, 1 - (y - parseFloat(particle.style.top)) / 500);
            
            if (y < window.innerHeight + 100 && particle.style.opacity > 0) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    /**
     * Trigger level-up animation with glow effects and particles
     */
    async triggerLevelUp(newLevel, xpGained = 0) {
        if (this.isAnimating) {
            this.animationQueue.push({ type: 'levelup', newLevel, xpGained });
            return;
        }

        this.isAnimating = true;

        try {
            // Play level-up sound
            this.playSound('level-up');

            // Create level-up overlay
            const overlay = this.createLevelUpOverlay(newLevel, xpGained);
            document.body.appendChild(overlay);

            // Animate level-up effect
            await this.animateLevelUpEffect(overlay);

            // Clean up
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.remove();
                }
            }, 3000);

        } catch (error) {
            console.error('Error in level-up animation:', error);
        } finally {
            this.isAnimating = false;
            this.processAnimationQueue();
        }
    }

    createLevelUpOverlay(newLevel, xpGained) {
        const overlay = document.createElement('div');
        overlay.className = 'level-up-overlay';
        overlay.innerHTML = `
            <div class="level-up-content">
                <div class="level-up-glow"></div>
                <div class="level-up-text">
                    <h2>LEVEL UP!</h2>
                    <div class="new-level">Level ${newLevel}</div>
                    <div class="xp-gained">+${xpGained} XP</div>
                </div>
                <div class="level-up-particles"></div>
            </div>
        `;
        
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10001;
            opacity: 0;
            animation: levelUpFadeIn 0.5s ease-out forwards;
        `;
        
        return overlay;
    }

    async animateLevelUpEffect(overlay) {
        return new Promise((resolve) => {
            const glow = overlay.querySelector('.level-up-glow');
            const text = overlay.querySelector('.level-up-text');
            const particles = overlay.querySelector('.level-up-particles');

            // Animate glow effect
            glow.style.cssText = `
                position: absolute;
                width: 300px;
                height: 300px;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(255, 215, 0, 0.8) 0%, transparent 70%);
                animation: levelUpGlow 2s ease-out;
            `;

            // Animate text
            text.style.animation = 'levelUpTextPop 1s ease-out';

            // Create particle burst
            this.createLevelUpParticles(particles);

            setTimeout(resolve, 2500);
        });
    }

    createLevelUpParticles(container) {
        const particleCount = 50;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: 4px;
                height: 4px;
                background: #FFD700;
                border-radius: 50%;
                left: 50%;
                top: 50%;
                animation: levelUpParticle 2s ease-out forwards;
                animation-delay: ${Math.random() * 0.5}s;
            `;
            
            // Random direction for particle
            const angle = (Math.PI * 2 * i) / particleCount;
            particle.style.setProperty('--angle', angle + 'rad');
            
            container.appendChild(particle);
        }
    }

    /**
     * Create reward pop-up animations with sound triggers
     */
    async triggerRewardPopup(rewards, sourceElement = null) {
        const popup = this.createRewardPopup(rewards);
        
        if (sourceElement) {
            const rect = sourceElement.getBoundingClientRect();
            popup.style.left = rect.left + rect.width / 2 + 'px';
            popup.style.top = rect.top + 'px';
        }
        
        document.body.appendChild(popup);
        
        // Play reward sound
        this.playSound('reward-earned');
        
        // Animate popup
        await this.animateRewardPopup(popup);
        
        // Clean up
        setTimeout(() => {
            if (popup.parentNode) {
                popup.remove();
            }
        }, 3000);
    }

    createRewardPopup(rewards) {
        const popup = document.createElement('div');
        popup.className = 'reward-popup';
        
        let rewardHTML = '<div class="reward-items">';
        
        if (rewards.xp) {
            rewardHTML += `<div class="reward-item xp">+${rewards.xp} XP</div>`;
        }
        
        if (rewards.badges && rewards.badges.length > 0) {
            rewards.badges.forEach(badge => {
                rewardHTML += `<div class="reward-item badge">${badge}</div>`;
            });
        }
        
        if (rewards.unlocks && rewards.unlocks.length > 0) {
            rewards.unlocks.forEach(unlock => {
                rewardHTML += `<div class="reward-item unlock">🔓 ${unlock}</div>`;
            });
        }
        
        rewardHTML += '</div>';
        popup.innerHTML = rewardHTML;
        
        popup.style.cssText = `
            position: fixed;
            transform: translate(-50%, -100%);
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: #000;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(255, 215, 0, 0.5);
            z-index: 10002;
            opacity: 0;
            animation: rewardPopupShow 2s ease-out forwards;
        `;
        
        return popup;
    }

    async animateRewardPopup(popup) {
        return new Promise((resolve) => {
            setTimeout(() => {
                popup.style.animation = 'rewardPopupHide 0.5s ease-in forwards';
                setTimeout(resolve, 500);
            }, 2000);
        });
    }

    /**
     * Get category-specific colors for animations
     */
    getCategoryColors(category) {
        const colorMap = {
            focus: ['#4FACFE', '#00F2FE', '#87CEEB'],
            discipline: ['#FF6B6B', '#FFE66D', '#FF8A80'],
            mindset: ['#56AB2F', '#A8E6CF', '#81C784'],
            wellbeing: ['#F093FB', '#F5576C', '#E1BEE7'],
            default: ['#FFD700', '#FFA500', '#FF6347']
        };
        
        return colorMap[category] || colorMap.default;
    }

    /**
     * Play sound effects (with fallback for when audio is disabled)
     */
    playSound(soundType) {
        if (!this.soundEnabled) return;
        
        try {
            // Create audio context for light sound effects
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            const soundMap = {
                'quest-complete': { frequency: 523.25, duration: 0.3 }, // C5
                'level-up': { frequency: 659.25, duration: 0.5 }, // E5
                'reward-earned': { frequency: 783.99, duration: 0.2 } // G5
            };
            
            const sound = soundMap[soundType];
            if (!sound) return;
            
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(sound.frequency, audioContext.currentTime);
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.duration);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + sound.duration);
            
        } catch (error) {
            console.warn('Audio playback not supported:', error);
        }
    }

    /**
     * Process queued animations
     */
    processAnimationQueue() {
        if (this.animationQueue.length > 0) {
            const nextAnimation = this.animationQueue.shift();
            
            switch (nextAnimation.type) {
                case 'completion':
                    this.triggerQuestCompletion(nextAnimation.questId, nextAnimation.questData);
                    break;
                case 'levelup':
                    this.triggerLevelUp(nextAnimation.newLevel, nextAnimation.xpGained);
                    break;
            }
        }
    }

    /**
     * Toggle sound effects on/off
     */
    toggleSound(enabled = null) {
        this.soundEnabled = enabled !== null ? enabled : !this.soundEnabled;
        return this.soundEnabled;
    }

    /**
     * Clean up animation resources
     */
    cleanup() {
        if (this.particleContainer && this.particleContainer.parentNode) {
            this.particleContainer.remove();
        }
        this.animationQueue = [];
        this.isAnimating = false;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = QuestAnimations;
} else {
    window.QuestAnimations = QuestAnimations;
}

/**
 * Interactive Visual Effects Extension
 * Handles hover animations, progress bar effects, zone unlocks, and transitions
 */

// Extend QuestAnimations class with interactive visual effects
Object.assign(QuestAnimations.prototype, {
    
    /**
     * Initialize interactive visual effects
     */
    initInteractiveEffects() {
        this.setupHoverEffects();
        this.setupProgressBarEffects();
        this.setupZoneEffects();
        this.setupTransitionEffects();
        this.bindInteractiveEvents();
    },

    /**
     * Setup hover animations for quest cards
     */
    setupHoverEffects() {
        // Enhanced hover effects for quest cards
        document.addEventListener('mouseover', (e) => {
            const questCard = e.target.closest('.quest-card');
            if (questCard && !questCard.classList.contains('quest-loading')) {
                this.triggerCardHoverEffect(questCard, true);
            }
        });

        document.addEventListener('mouseout', (e) => {
            const questCard = e.target.closest('.quest-card');
            if (questCard) {
                this.triggerCardHoverEffect(questCard, false);
            }
        });

        // Enhanced hover effects for quest zones
        document.addEventListener('mouseover', (e) => {
            const questZone = e.target.closest('.quest-zone');
            if (questZone && !questZone.classList.contains('quest-zone--locked')) {
                this.triggerZoneHoverEffect(questZone, true);
            }
        });

        document.addEventListener('mouseout', (e) => {
            const questZone = e.target.closest('.quest-zone');
            if (questZone) {
                this.triggerZoneHoverEffect(questZone, false);
            }
        });
    },

    /**
     * Trigger quest card hover effects
     */
    triggerCardHoverEffect(questCard, isHovering) {
        const glow = questCard.querySelector('.quest-card__glow');
        const progressFill = questCard.querySelector('.quest-card__progress-fill');
        
        if (isHovering) {
            // Add hover class for CSS animations
            questCard.classList.add('quest-card--hovered');
            
            // Activate glow effect
            if (glow) {
                glow.style.opacity = '0.15';
            }
            
            // Enhance progress bar shimmer
            if (progressFill) {
                progressFill.style.animationDuration = '1s';
            }
            
            // Add subtle particle effect
            this.createHoverParticles(questCard);
            
        } else {
            // Remove hover effects
            questCard.classList.remove('quest-card--hovered');
            
            if (glow) {
                glow.style.opacity = '0';
            }
            
            if (progressFill) {
                progressFill.style.animationDuration = '2s';
            }
        }
    },

    /**
     * Create subtle particle effects on hover
     */
    createHoverParticles(questCard) {
        if (window.innerWidth <= 768) return; // Skip on mobile for performance
        
        const rect = questCard.getBoundingClientRect();
        const category = this.getCardCategory(questCard);
        const colors = this.getCategoryColors(category);
        
        // Create 3-5 subtle particles
        const particleCount = Math.floor(Math.random() * 3) + 3;
        
        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                const particle = this.createSubtleParticle(colors, rect);
                this.particleContainer.appendChild(particle);
                
                // Remove particle after animation
                setTimeout(() => {
                    if (particle.parentNode) {
                        particle.remove();
                    }
                }, 2000);
            }, i * 100);
        }
    },

    /**
     * Create subtle hover particles
     */
    createSubtleParticle(colors, rect) {
        const particle = document.createElement('div');
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 4 + 2;
        
        const startX = rect.left + Math.random() * rect.width;
        const startY = rect.top + Math.random() * rect.height;
        
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${startX}px;
            top: ${startY}px;
            border-radius: 50%;
            pointer-events: none;
            z-index: 1000;
            opacity: 0.6;
            animation: subtleParticleFloat 2s ease-out forwards;
        `;
        
        return particle;
    },

    /**
     * Trigger quest zone hover effects
     */
    triggerZoneHoverEffect(questZone, isHovering) {
        const glow = questZone.querySelector('.quest-zone__glow');
        const progress = questZone.querySelector('.quest-zone__progress');
        
        if (isHovering) {
            questZone.classList.add('quest-zone--hovered');
            
            if (glow) {
                glow.style.opacity = '0.15';
            }
            
            if (progress) {
                progress.style.opacity = '1';
            }
            
            // Add subtle glow animation
            this.addZoneGlowPulse(questZone);
            
        } else {
            questZone.classList.remove('quest-zone--hovered');
            
            if (glow) {
                glow.style.opacity = '0';
            }
            
            if (progress) {
                progress.style.opacity = '0.7';
            }
        }
    },

    /**
     * Add subtle glow pulse to zones
     */
    addZoneGlowPulse(questZone) {
        const category = this.getZoneCategory(questZone);
        const glowColor = this.getCategoryColors(category)[0];
        
        questZone.style.boxShadow = `0 0 15px ${glowColor}33`;
        
        setTimeout(() => {
            questZone.style.boxShadow = '';
        }, 300);
    },

    /**
     * Setup progress bar visual effects
     */
    setupProgressBarEffects() {
        // Enhanced progress bar animations
        this.observeProgressChanges();
        this.setupProgressParticles();
    },

    /**
     * Observe progress bar changes for smooth animations
     */
    observeProgressChanges() {
        const progressBars = document.querySelectorAll('.quest-card__progress-fill');
        
        progressBars.forEach(progressBar => {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                        this.triggerProgressUpdateEffect(progressBar);
                    }
                });
            });
            
            observer.observe(progressBar, {
                attributes: true,
                attributeFilter: ['style']
            });
        });
    },

    /**
     * Trigger progress update visual effects
     */
    triggerProgressUpdateEffect(progressBar) {
        const questCard = progressBar.closest('.quest-card');
        if (!questCard) return;
        
        // Add progress update class for CSS animation
        progressBar.classList.add('quest-progress-fill--animating');
        questCard.classList.add('quest-card--progress-updating');
        
        // Create progress particles
        this.createProgressParticles(progressBar);
        
        // Remove animation classes after effect
        setTimeout(() => {
            progressBar.classList.remove('quest-progress-fill--animating');
            questCard.classList.remove('quest-card--progress-updating');
        }, 800);
    },

    /**
     * Create particles for progress updates
     */
    createProgressParticles(progressBar) {
        const rect = progressBar.getBoundingClientRect();
        const questCard = progressBar.closest('.quest-card');
        const category = this.getCardCategory(questCard);
        const colors = this.getCategoryColors(category);
        
        // Create 5-8 progress particles
        const particleCount = Math.floor(Math.random() * 4) + 5;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.createProgressParticle(colors, rect);
            this.particleContainer.appendChild(particle);
            
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.remove();
                }
            }, 2000);
        }
    },

    /**
     * Create individual progress particle
     */
    createProgressParticle(colors, rect) {
        const particle = document.createElement('div');
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 3 + 2;
        
        const startX = rect.left + Math.random() * rect.width;
        const startY = rect.top + rect.height / 2;
        
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${startX}px;
            top: ${startY}px;
            border-radius: 50%;
            pointer-events: none;
            z-index: 1001;
            animation: progressParticleBurst 2s ease-out forwards;
        `;
        
        // Set random direction for particle
        const randomX = (Math.random() - 0.5) * 60;
        particle.style.setProperty('--random-x', randomX + 'px');
        
        return particle;
    },

    /**
     * Setup particle effects for progress bars
     */
    setupProgressParticles() {
        // Add CSS for progress particle animation
        if (!document.getElementById('progress-particle-styles')) {
            const style = document.createElement('style');
            style.id = 'progress-particle-styles';
            style.textContent = `
                @keyframes subtleParticleFloat {
                    0% {
                        opacity: 0.6;
                        transform: translateY(0) scale(1);
                    }
                    50% {
                        opacity: 0.8;
                        transform: translateY(-15px) scale(1.2);
                    }
                    100% {
                        opacity: 0;
                        transform: translateY(-30px) scale(0.8);
                    }
                }
            `;
            document.head.appendChild(style);
        }
    },

    /**
     * Setup zone unlock reveal animations
     */
    setupZoneEffects() {
        this.setupZoneUnlockAnimations();
        this.setupZoneTransitions();
    },

    /**
     * Setup zone unlock reveal animations
     */
    setupZoneUnlockAnimations() {
        // Monitor for zone unlock events
        document.addEventListener('zone-unlocked', (e) => {
            this.triggerZoneUnlockReveal(e.detail.zoneElement, e.detail.zoneData);
        });
    },

    /**
     * Trigger zone unlock reveal animation
     */
    async triggerZoneUnlockReveal(zoneElement, zoneData = {}) {
        if (!zoneElement) return;
        
        // Play unlock sound
        this.playSound('zone-unlock');
        
        // Add unlock animation class
        zoneElement.classList.add('quest-zone--unlocking');
        
        // Create unlock particle burst
        await this.createZoneUnlockParticles(zoneElement, zoneData.category);
        
        // Show unlock notification
        this.showZoneUnlockNotification(zoneData);
        
        // Remove animation class after effect
        setTimeout(() => {
            zoneElement.classList.remove('quest-zone--unlocking');
            zoneElement.classList.add('quest-zone--unlocked');
            
            setTimeout(() => {
                zoneElement.classList.remove('quest-zone--unlocked');
            }, 2000);
        }, 1500);
    },

    /**
     * Create zone unlock particle effects
     */
    async createZoneUnlockParticles(zoneElement, category = 'default') {
        const rect = zoneElement.getBoundingClientRect();
        const colors = this.getCategoryColors(category);
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Create radial particle burst
        const particleCount = 20;
        const particles = [];
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const particle = this.createZoneUnlockParticle(colors, centerX, centerY, angle);
            particles.push(particle);
            this.particleContainer.appendChild(particle);
        }
        
        // Animate particles
        particles.forEach((particle, index) => {
            setTimeout(() => {
                this.animateZoneUnlockParticle(particle, index);
            }, index * 30);
        });
        
        // Clean up particles
        setTimeout(() => {
            particles.forEach(particle => {
                if (particle.parentNode) {
                    particle.remove();
                }
            });
        }, 3000);
    },

    /**
     * Create individual zone unlock particle
     */
    createZoneUnlockParticle(colors, centerX, centerY, angle) {
        const particle = document.createElement('div');
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 6 + 4;
        
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${centerX}px;
            top: ${centerY}px;
            border-radius: 50%;
            pointer-events: none;
            z-index: 1002;
            box-shadow: 0 0 10px ${color};
        `;
        
        particle.dataset.angle = angle;
        
        return particle;
    },

    /**
     * Animate zone unlock particle
     */
    animateZoneUnlockParticle(particle, index) {
        const angle = parseFloat(particle.dataset.angle);
        const distance = 80 + Math.random() * 40;
        const duration = 2000 + Math.random() * 1000;
        
        const endX = Math.cos(angle) * distance;
        const endY = Math.sin(angle) * distance;
        
        particle.style.transition = `all ${duration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        particle.style.transform = `translate(${endX}px, ${endY}px) scale(0)`;
        particle.style.opacity = '0';
    },

    /**
     * Show zone unlock notification
     */
    showZoneUnlockNotification(zoneData) {
        const notification = document.createElement('div');
        notification.className = 'zone-unlock-notification';
        notification.innerHTML = `
            <div class="zone-unlock-notification__content">
                <div class="zone-unlock-notification__icon">${zoneData.icon || '🔓'}</div>
                <div class="zone-unlock-notification__text">
                    <div class="zone-unlock-notification__title">Zone Unlocked!</div>
                    <div class="zone-unlock-notification__zone">${zoneData.name || 'New Zone'}</div>
                </div>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--color-card-background);
            border-radius: var(--border-radius);
            box-shadow: var(--shadow-lg);
            padding: var(--spacing-md);
            z-index: 1003;
            transform: translateX(100%);
            opacity: 0;
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            border: 2px solid ${this.getCategoryColors(zoneData.category)[0]};
        `;
        
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 100);
        
        // Hide notification after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            notification.style.opacity = '0';
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 400);
        }, 4000);
    },

    /**
     * Setup zone transitions
     */
    setupZoneTransitions() {
        // Monitor zone selection changes
        document.addEventListener('zone-changed', (e) => {
            this.triggerZoneTransition(e.detail.fromZone, e.detail.toZone);
        });
    },

    /**
     * Setup loading and transition animations
     */
    setupTransitionEffects() {
        this.setupLoadingStates();
        this.setupStateTransitions();
    },

    /**
     * Setup loading state animations
     */
    setupLoadingStates() {
        // Monitor loading state changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    const element = mutation.target;
                    
                    if (element.classList.contains('quest-loading')) {
                        this.triggerLoadingAnimation(element);
                    } else if (mutation.oldValue && mutation.oldValue.includes('quest-loading')) {
                        this.removeLoadingAnimation(element);
                    }
                }
            });
        });
        
        // Observe quest cards and dashboard
        document.querySelectorAll('.quest-card, .quest-dashboard, .quest-zones').forEach(element => {
            observer.observe(element, {
                attributes: true,
                attributeFilter: ['class'],
                attributeOldValue: true
            });
        });
    },

    /**
     * Trigger loading animation
     */
    triggerLoadingAnimation(element) {
        element.style.transition = 'opacity 0.3s ease, filter 0.3s ease';
        element.style.opacity = '0.7';
        element.style.filter = 'blur(1px)';
        element.style.pointerEvents = 'none';
    },

    /**
     * Remove loading animation
     */
    removeLoadingAnimation(element) {
        element.style.opacity = '1';
        element.style.filter = 'none';
        element.style.pointerEvents = 'auto';
        
        // Add completion animation
        element.classList.add('quest-state-transition');
        setTimeout(() => {
            element.classList.remove('quest-state-transition');
        }, 500);
    },

    /**
     * Setup state transition animations
     */
    setupStateTransitions() {
        // Monitor quest state changes
        document.addEventListener('quest-state-changed', (e) => {
            this.triggerStateTransition(e.detail.element, e.detail.fromState, e.detail.toState);
        });
    },

    /**
     * Trigger state transition animation
     */
    triggerStateTransition(element, fromState, toState) {
        if (!element) return;
        
        element.classList.add('quest-state-transition');
        
        // Add state-specific effects
        if (toState === 'completed') {
            this.triggerQuestCompletion(element.dataset.questId, {
                category: this.getCardCategory(element)
            });
        }
        
        setTimeout(() => {
            element.classList.remove('quest-state-transition');
        }, 500);
    },

    /**
     * Bind interactive event listeners
     */
    bindInteractiveEvents() {
        // Bind click events for enhanced feedback
        document.addEventListener('click', (e) => {
            const questCard = e.target.closest('.quest-card');
            const questZone = e.target.closest('.quest-zone');
            const actionBtn = e.target.closest('.quest-card__action-btn');
            
            if (actionBtn) {
                this.triggerButtonClickEffect(actionBtn);
            } else if (questCard) {
                this.triggerCardClickEffect(questCard);
            } else if (questZone) {
                this.triggerZoneClickEffect(questZone);
            }
        });
        
        // Bind focus events for accessibility
        document.addEventListener('focus', (e) => {
            const questCard = e.target.closest('.quest-card');
            const questZone = e.target.closest('.quest-zone');
            
            if (questCard) {
                this.triggerCardFocusEffect(questCard, true);
            } else if (questZone) {
                this.triggerZoneFocusEffect(questZone, true);
            }
        }, true);
        
        document.addEventListener('blur', (e) => {
            const questCard = e.target.closest('.quest-card');
            const questZone = e.target.closest('.quest-zone');
            
            if (questCard) {
                this.triggerCardFocusEffect(questCard, false);
            } else if (questZone) {
                this.triggerZoneFocusEffect(questZone, false);
            }
        }, true);
    },

    /**
     * Trigger button click effect
     */
    triggerButtonClickEffect(button) {
        button.style.transform = 'translateY(-1px) scale(0.98)';
        button.style.transition = 'transform 0.1s ease';
        
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
    },

    /**
     * Trigger card click effect
     */
    triggerCardClickEffect(questCard) {
        questCard.style.transform = 'translateY(-2px) scale(0.99)';
        questCard.style.transition = 'transform 0.2s ease';
        
        setTimeout(() => {
            questCard.style.transform = '';
        }, 200);
    },

    /**
     * Trigger zone click effect
     */
    triggerZoneClickEffect(questZone) {
        if (questZone.classList.contains('quest-zone--locked')) {
            // Shake animation for locked zones
            questZone.style.animation = 'shake 0.5s ease-in-out';
            setTimeout(() => {
                questZone.style.animation = '';
            }, 500);
        } else {
            questZone.style.transform = 'translateX(8px) scale(0.98)';
            questZone.style.transition = 'transform 0.2s ease';
            
            setTimeout(() => {
                questZone.style.transform = '';
            }, 200);
        }
    },

    /**
     * Trigger card focus effect for accessibility
     */
    triggerCardFocusEffect(questCard, isFocused) {
        if (isFocused) {
            questCard.style.outline = '2px solid var(--quest-primary)';
            questCard.style.outlineOffset = '2px';
        } else {
            questCard.style.outline = '';
            questCard.style.outlineOffset = '';
        }
    },

    /**
     * Trigger zone focus effect for accessibility
     */
    triggerZoneFocusEffect(questZone, isFocused) {
        if (isFocused) {
            questZone.style.outline = '2px solid var(--quest-primary)';
            questZone.style.outlineOffset = '2px';
        } else {
            questZone.style.outline = '';
            questZone.style.outlineOffset = '';
        }
    },

    /**
     * Get card category from element
     */
    getCardCategory(questCard) {
        if (!questCard) return 'default';
        
        const classList = questCard.classList;
        if (classList.contains('quest-card--focus')) return 'focus';
        if (classList.contains('quest-card--discipline')) return 'discipline';
        if (classList.contains('quest-card--mindset')) return 'mindset';
        if (classList.contains('quest-card--wellbeing')) return 'wellbeing';
        
        return 'default';
    },

    /**
     * Get zone category from element
     */
    getZoneCategory(questZone) {
        if (!questZone) return 'default';
        
        const zoneId = questZone.dataset.zone || questZone.id;
        if (zoneId.includes('focus')) return 'focus';
        if (zoneId.includes('discipline')) return 'discipline';
        if (zoneId.includes('mindset')) return 'mindset';
        if (zoneId.includes('wellbeing')) return 'wellbeing';
        
        return 'default';
    },

    /**
     * Add shake animation CSS if not exists
     */
    addShakeAnimation() {
        if (!document.getElementById('shake-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'shake-animation-styles';
            style.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
                    20%, 40%, 60%, 80% { transform: translateX(2px); }
                }
            `;
            document.head.appendChild(style);
        }
    },

    /**
     * Initialize all interactive effects
     */
    initializeInteractiveEffects() {
        this.initInteractiveEffects();
        this.addShakeAnimation();
        
        // Initialize on DOM ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.initInteractiveEffects();
            });
        } else {
            this.initInteractiveEffects();
        }
    }
});

// Auto-initialize interactive effects when QuestAnimations is instantiated
const originalInit = QuestAnimations.prototype.init;
QuestAnimations.prototype.init = function() {
    originalInit.call(this);
    this.initializeInteractiveEffects();
};
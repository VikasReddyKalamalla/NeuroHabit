// components/neuro-mirror/neuro-mirror.js

class NeuroMirror {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.nodes = [];
        this.connections = [];
        this.habits = [];
        this.viewMode = 'type'; // type, mood, progress
        this.projectionMode = false;
        this.selectedNode = null;
        
        this.colors = {
            focus: { r: 79, g: 172, b: 254 },      // Blue
            discipline: { r: 255, g: 107, b: 107 }, // Orange/Red
            mindset: { r: 86, g: 171, b: 47 },      // Green
            wellbeing: { r: 240, g: 147, b: 251 },  // Pink
            productivity: { r: 255, g: 193, b: 7 }, // Yellow
            learning: { r: 156, g: 39, b: 176 }     // Purple
        };
        
        this.motivationalMessages = [
            "Your neural pathways are strengthening! 🧠",
            "Consistency is building new connections! ⚡",
            "This cluster is glowing with progress! ✨",
            "Your discipline network is expanding! 💪",
            "Beautiful growth pattern emerging! 🌟",
            "Your mindset is evolving! 🚀"
        ];
        
        this.init();
    }

    init() {
        this.renderInterface();
        this.setupCanvas();
        
        // Wait for habit manager and load habits
        this.waitForHabitManager().then(() => {
            this.habits = window.habitManager.getHabits();
            this.generateNodes();
            this.generateConnections();
            
            // Register with habit manager for updates
            window.habitManager.addListener((eventType, data, allHabits) => {
                console.log('NeuroMirror received event:', eventType);
                this.habits = allHabits;
                this.generateNodes();
                this.generateConnections();
            });
        });
        
        // Also listen for habit manager ready event
        document.addEventListener('habitManagerReady', (event) => {
            console.log('NeuroMirror: HabitManager ready event received');
            this.habits = event.detail.habits;
            this.generateNodes();
            this.generateConnections();
        });
        
        this.attachEventListeners();
        this.animate();
        this.createBackgroundParticles();
    }

    async waitForHabitManager() {
        while (!window.habitManager) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    renderInterface() {
        const container = document.getElementById('neuroMirrorContainer');
        if (!container) return;

        container.innerHTML = `
            <div class="neuro-mirror-section">
                <div class="neuro-mirror-header">
                    <div>
                        <h2 class="neuro-mirror-title">
                            🧠 NeuroMirror
                        </h2>
                        <p class="neuro-mirror-subtitle">Your living neural growth visualization</p>
                    </div>
                    <div class="neuro-mirror-controls">
                        <button class="control-btn active" data-view="type">By Type</button>
                        <button class="control-btn" data-view="progress">By Progress</button>
                        <button class="control-btn" data-projection>🔮 AI Projection</button>
                    </div>
                </div>

                <div class="neuro-mirror-canvas-container">
                    <canvas class="neuro-mirror-canvas" id="neuroCanvas"></canvas>
                    
                    <div class="neuro-background" id="neuroBackground"></div>
                    
                    <div class="neuro-stats-overlay">
                        <div class="stat-item-small">
                            <span class="stat-icon">🎯</span>
                            <div class="stat-content">
                                <div class="stat-label-small">Active Nodes</div>
                                <div class="stat-value-small" id="activeNodes">0</div>
                            </div>
                        </div>
                        <div class="stat-item-small">
                            <span class="stat-icon">🔗</span>
                            <div class="stat-content">
                                <div class="stat-label-small">Connections</div>
                                <div class="stat-value-small" id="connections">0</div>
                            </div>
                        </div>
                        <div class="stat-item-small">
                            <span class="stat-icon">⚡</span>
                            <div class="stat-content">
                                <div class="stat-label-small">Neural Strength</div>
                                <div class="stat-value-small" id="neuralStrength">0%</div>
                            </div>
                        </div>
                    </div>

                    <div class="neuro-legend">
                        <div class="legend-title">Habit Clusters</div>
                        <div class="legend-item">
                            <div class="legend-color focus"></div>
                            <span>Focus & Learning</span>
                        </div>
                        <div class="legend-item">
                            <div class="legend-color discipline"></div>
                            <span>Discipline & Health</span>
                        </div>
                        <div class="legend-item">
                            <div class="legend-color mindset"></div>
                            <span>Mindset & Growth</span>
                        </div>
                        <div class="legend-item">
                            <div class="legend-color wellbeing"></div>
                            <span>Wellbeing & Balance</span>
                        </div>
                    </div>

                    <div class="insight-panel" id="insightPanel">
                        <button class="insight-panel__close" id="closeInsight">&times;</button>
                        <div id="insightContent"></div>
                    </div>

                    <div class="projection-overlay" id="projectionOverlay">
                        <div class="projection-label">🔮 AI Projection Mode</div>
                    </div>

                    <div class="neuro-tooltip" id="neuroTooltip">
                        <div class="tooltip-title"></div>
                        <div class="tooltip-message"></div>
                    </div>
                </div>
            </div>
        `;
    }

    setupCanvas() {
        this.canvas = document.getElementById('neuroCanvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
    }

    loadHabits() {
        if (window.habitManager) {
            return window.habitManager.getHabits();
        }
        if (window.getUserHabits) {
            return window.getUserHabits();
        }
        return JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
    }

    generateNodes() {
        this.nodes = [];
        
        // Group habits by category
        const categories = this.groupHabitsByCategory();
        
        // Create nodes for each category cluster
        Object.keys(categories).forEach((category, index) => {
            const habits = categories[category];
            const angle = (index / Object.keys(categories).length) * Math.PI * 2;
            const radius = 150;
            
            const node = {
                id: category,
                x: this.centerX + Math.cos(angle) * radius,
                y: this.centerY + Math.sin(angle) * radius,
                targetX: this.centerX + Math.cos(angle) * radius,
                targetY: this.centerY + Math.sin(angle) * radius,
                vx: 0,
                vy: 0,
                radius: 20 + habits.length * 5,
                color: this.getCategoryColor(category),
                habits: habits,
                strength: this.calculateNodeStrength(habits),
                glow: 0,
                pulsePhase: Math.random() * Math.PI * 2
            };
            
            this.nodes.push(node);
        });

        // Update stats
        document.getElementById('activeNodes').textContent = this.nodes.length;
    }

    groupHabitsByCategory() {
        const groups = {};
        
        this.habits.forEach(habit => {
            const category = this.mapToCluster(habit.category);
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(habit);
        });
        
        return groups;
    }

    mapToCluster(category) {
        const mapping = {
            'learning': 'focus',
            'productivity': 'discipline',
            'mindfulness': 'mindset',
            'health': 'wellbeing',
            'social': 'wellbeing',
            'creativity': 'focus'
        };
        return mapping[category] || 'mindset';
    }

    getCategoryColor(category) {
        return this.colors[category] || this.colors.mindset;
    }

    calculateNodeStrength(habits) {
        if (habits.length === 0) return 0;
        
        const totalCompletions = habits.reduce((sum, h) => {
            return sum + (h.completionHistory ? h.completionHistory.length : 0);
        }, 0);
        
        const avgStreak = habits.reduce((sum, h) => sum + (h.streak || 0), 0) / habits.length;
        
        return Math.min(100, (totalCompletions * 2) + (avgStreak * 5));
    }

    generateConnections() {
        this.connections = [];
        
        // Connect nodes based on habit relationships
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const strength = this.calculateConnectionStrength(
                    this.nodes[i].habits,
                    this.nodes[j].habits
                );
                
                if (strength > 0) {
                    this.connections.push({
                        from: this.nodes[i],
                        to: this.nodes[j],
                        strength: strength,
                        pulsePhase: Math.random() * Math.PI * 2
                    });
                }
            }
        }

        document.getElementById('connections').textContent = this.connections.length;
        
        // Calculate overall neural strength
        const avgStrength = this.nodes.reduce((sum, n) => sum + n.strength, 0) / this.nodes.length;
        document.getElementById('neuralStrength').textContent = Math.round(avgStrength) + '%';
    }

    calculateConnectionStrength(habits1, habits2) {
        // Calculate synergy based on completion patterns
        let synergy = 0;
        
        habits1.forEach(h1 => {
            habits2.forEach(h2 => {
                if (h1.completionHistory && h2.completionHistory) {
                    // Check for same-day completions
                    const sameDayCompletions = h1.completionHistory.filter(date1 => {
                        return h2.completionHistory.some(date2 => {
                            return date1.split('T')[0] === date2.split('T')[0];
                        });
                    }).length;
                    
                    synergy += sameDayCompletions;
                }
            });
        });
        
        return Math.min(100, synergy * 5);
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Apply physics
        this.applyPhysics();
        
        // Draw connections
        this.drawConnections();
        
        // Draw nodes
        this.drawNodes();
        
        requestAnimationFrame(() => this.animate());
    }

    applyPhysics() {
        const time = Date.now() * 0.001;
        
        this.nodes.forEach(node => {
            // Gentle floating animation
            node.targetX = this.centerX + Math.cos(node.pulsePhase + time * 0.2) * 150;
            node.targetY = this.centerY + Math.sin(node.pulsePhase + time * 0.2) * 150;
            
            // Smooth movement
            node.vx += (node.targetX - node.x) * 0.02;
            node.vy += (node.targetY - node.y) * 0.02;
            
            node.vx *= 0.95;
            node.vy *= 0.95;
            
            node.x += node.vx;
            node.y += node.vy;
            
            // Update glow
            node.glow = Math.sin(time * 2 + node.pulsePhase) * 0.3 + 0.7;
        });
    }

    drawConnections() {
        const time = Date.now() * 0.001;
        
        this.connections.forEach(conn => {
            const alpha = (conn.strength / 100) * 0.3;
            const pulse = Math.sin(time * 2 + conn.pulsePhase) * 0.2 + 0.8;
            
            this.ctx.beginPath();
            this.ctx.moveTo(conn.from.x, conn.from.y);
            this.ctx.lineTo(conn.to.x, conn.to.y);
            
            const gradient = this.ctx.createLinearGradient(
                conn.from.x, conn.from.y,
                conn.to.x, conn.to.y
            );
            
            gradient.addColorStop(0, `rgba(${conn.from.color.r}, ${conn.from.color.g}, ${conn.from.color.b}, ${alpha * pulse})`);
            gradient.addColorStop(1, `rgba(${conn.to.color.r}, ${conn.to.color.g}, ${conn.to.color.b}, ${alpha * pulse})`);
            
            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 1 + (conn.strength / 100) * 3;
            this.ctx.stroke();
        });
    }

    drawNodes() {
        this.nodes.forEach(node => {
            const { r, g, b } = node.color;
            const alpha = 0.8 * node.glow;
            
            // Outer glow
            const glowSize = node.radius + 10 + (node.strength / 100) * 20;
            const gradient = this.ctx.createRadialGradient(
                node.x, node.y, node.radius,
                node.x, node.y, glowSize
            );
            gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
            gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, glowSize, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Main node
            this.ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Inner highlight
            this.ctx.fillStyle = `rgba(255, 255, 255, 0.3)`;
            this.ctx.beginPath();
            this.ctx.arc(node.x - node.radius * 0.3, node.y - node.radius * 0.3, node.radius * 0.4, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Label
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 12px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(node.id.toUpperCase(), node.x, node.y);
        });
    }

    attachEventListeners() {
        // View mode buttons
        document.querySelectorAll('[data-view]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('[data-view]').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.viewMode = e.target.dataset.view;
                this.updateVisualization();
            });
        });

        // Projection mode
        document.querySelector('[data-projection]').addEventListener('click', () => {
            this.projectionMode = !this.projectionMode;
            document.getElementById('projectionOverlay').classList.toggle('active', this.projectionMode);
            if (this.projectionMode) {
                this.showProjection();
            }
        });

        // Canvas interactions
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('click', (e) => this.handleClick(e));

        // Close insight panel
        document.getElementById('closeInsight').addEventListener('click', () => {
            document.getElementById('insightPanel').classList.remove('active');
        });

        // Listen for habit creation events
        document.addEventListener('habitCreated', (event) => {
            console.log('NeuroMirror: Habit created event received:', event.detail);
            this.refresh();
        });
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const hoveredNode = this.nodes.find(node => {
            const dx = x - node.x;
            const dy = y - node.y;
            return Math.sqrt(dx * dx + dy * dy) < node.radius;
        });
        
        const tooltip = document.getElementById('neuroTooltip');
        
        if (hoveredNode) {
            this.canvas.style.cursor = 'pointer';
            tooltip.classList.add('active');
            tooltip.style.left = e.clientX + 10 + 'px';
            tooltip.style.top = e.clientY + 10 + 'px';
            
            tooltip.querySelector('.tooltip-title').textContent = hoveredNode.id.toUpperCase();
            tooltip.querySelector('.tooltip-message').textContent = 
                this.motivationalMessages[Math.floor(Math.random() * this.motivationalMessages.length)];
        } else {
            this.canvas.style.cursor = 'grab';
            tooltip.classList.remove('active');
        }
    }

    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const clickedNode = this.nodes.find(node => {
            const dx = x - node.x;
            const dy = y - node.y;
            return Math.sqrt(dx * dx + dy * dy) < node.radius;
        });
        
        if (clickedNode) {
            this.showInsightPanel(clickedNode);
        }
    }

    showInsightPanel(node) {
        const panel = document.getElementById('insightPanel');
        const content = document.getElementById('insightContent');
        
        const totalCompletions = node.habits.reduce((sum, h) => {
            return sum + (h.completionHistory ? h.completionHistory.length : 0);
        }, 0);
        
        const avgStreak = node.habits.reduce((sum, h) => sum + (h.streak || 0), 0) / node.habits.length;
        
        content.innerHTML = `
            <div class="insight-panel__icon">${this.getClusterIcon(node.id)}</div>
            <h3 class="insight-panel__title">${node.id.toUpperCase()} Cluster</h3>
            <span class="insight-panel__category">${node.habits.length} Habits</span>
            
            <div class="insight-stat">
                <span class="insight-stat__label">Total Completions</span>
                <span class="insight-stat__value">${totalCompletions}</span>
            </div>
            <div class="insight-stat">
                <span class="insight-stat__label">Average Streak</span>
                <span class="insight-stat__value">${Math.round(avgStreak)} days</span>
            </div>
            <div class="insight-stat">
                <span class="insight-stat__label">Neural Strength</span>
                <span class="insight-stat__value">${Math.round(node.strength)}%</span>
            </div>
            
            <div class="insight-ai-message">
                <div class="insight-ai-message__title">🤖 AI Insight</div>
                <div class="insight-ai-message__text">${this.generateAIInsight(node)}</div>
            </div>
        `;
        
        panel.classList.add('active');
    }

    getClusterIcon(cluster) {
        const icons = {
            focus: '🧠',
            discipline: '💪',
            mindset: '🌿',
            wellbeing: '❤️'
        };
        return icons[cluster] || '⭐';
    }

    generateAIInsight(node) {
        const insights = [
            `Your ${node.id} cluster is ${node.strength > 70 ? 'thriving' : 'developing'}! ${node.strength > 70 ? 'Keep this momentum going.' : 'Focus here for breakthrough growth.'}`,
            `This neural pathway shows ${node.habits.length > 2 ? 'strong' : 'emerging'} connections. ${node.habits.length > 2 ? 'Excellent habit diversity!' : 'Consider adding related habits.'}`,
            `Your consistency in ${node.id} is building lasting neural patterns. ${node.strength > 50 ? 'You\'re creating permanent change!' : 'Stay consistent for deeper impact.'}`,
            `The ${node.id} network is ${node.strength > 60 ? 'well-established' : 'forming'}. ${node.strength > 60 ? 'Time to level up!' : 'Keep nurturing these connections.'}`
        ];
        return insights[Math.floor(Math.random() * insights.length)];
    }

    showProjection() {
        // Simulate future growth
        this.nodes.forEach(node => {
            node.radius += 5;
            node.strength = Math.min(100, node.strength + 20);
        });
        
        setTimeout(() => {
            if (!this.projectionMode) {
                this.generateNodes();
                this.generateConnections();
            }
        }, 3000);
    }

    updateVisualization() {
        this.habits = this.loadHabits();
        this.generateNodes();
        this.generateConnections();
    }
    
    refresh() {
        if (window.habitManager) {
            // Force reload from HabitManager
            window.habitManager.reloadHabits();
            this.habits = window.habitManager.getHabits();
        } else {
            this.habits = this.loadHabits();
        }
        this.generateNodes();
        this.generateConnections();
    }

    createBackgroundParticles() {
        const background = document.getElementById('neuroBackground');
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'neuro-particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 20 + 's';
            background.appendChild(particle);
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('neuroMirrorContainer')) {
        window.neuroMirror = new NeuroMirror();
    }
});

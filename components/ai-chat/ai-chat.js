// components/ai-chat/ai-chat.js

class AIChat {
    constructor() {
        this.messages = [];
        this.currentMode = 'growth';
        this.userProfile = this.loadUserProfile();
        this.chatHistory = this.loadChatHistory();
        this.isTyping = false;
        
        this.modes = {
            growth: {
                name: 'Growth Mentor',
                icon: '💡',
                systemPrompt: 'You are a goal-oriented growth mentor. Focus on actionable advice, progress tracking, and achievement. Be motivating and strategic.'
            },
            mind: {
                name: 'Mind Coach',
                icon: '🧘',
                systemPrompt: 'You are a calm mental health coach. Focus on mindfulness, stress management, and emotional well-being. Be gentle and supportive.'
            },
            challenge: {
                name: 'Challenge Mode',
                icon: '🔥',
                systemPrompt: 'You are an energetic challenge coach. Give daily tasks, push boundaries, and celebrate wins. Be bold and exciting.'
            },
            analyst: {
                name: 'Analyst Mode',
                icon: '📊',
                systemPrompt: 'You are a data-driven analyst. Provide insights based on statistics, patterns, and metrics. Be precise and informative.'
            }
        };
        
        this.quickReplies = [
            "What should I focus on today?",
            "How am I doing?",
            "Give me a challenge",
            "I need motivation",
            "Analyze my progress"
        ];
        
        this.init();
    }
    
    init() {
        this.renderChat();
        this.attachEventListeners();
        this.loadMessages();
    }
    
    renderChat() {
        const chatContent = document.getElementById('chat');
        if (!chatContent) return;
        
        chatContent.innerHTML = `
            <div class="chat-container">
                <div class="coaching-mode-selector">
                    ${Object.keys(this.modes).map(mode => `
                        <button class="mode-chip ${mode === this.currentMode ? 'active' : ''}" data-mode="${mode}">
                            <span>${this.modes[mode].icon}</span>
                            <span>${this.modes[mode].name}</span>
                        </button>
                    `).join('')}
                </div>
                
                <div class="chat-messages" id="chatMessages">
                    ${this.chatHistory.length === 0 ? this.renderEmptyState() : ''}
                </div>
                
                <div class="quick-replies" id="quickReplies">
                    ${this.quickReplies.map(reply => `
                        <button class="quick-reply-chip" data-reply="${reply}">${reply}</button>
                    `).join('')}
                </div>
                
                <div class="chat-input-area">
                    <div class="chat-input-wrapper">
                        <textarea 
                            class="chat-input-field" 
                            id="chatInput" 
                            placeholder="Ask your AI coach anything..."
                            rows="1"
                        ></textarea>
                        <button class="chat-send-button" id="chatSendBtn">
                            <svg viewBox="0 0 24 24">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    renderEmptyState() {
        return `
            <div class="chat-empty-state">
                <div class="chat-empty-state__icon">${this.modes[this.currentMode].icon}</div>
                <h3 class="chat-empty-state__title">Hi! I'm your ${this.modes[this.currentMode].name}</h3>
                <p class="chat-empty-state__subtitle">I'm here to help you build better habits and achieve your goals.</p>
                <div class="chat-empty-state__suggestions">
                    <button class="suggestion-button" data-suggestion="Tell me about my progress">
                        📈 Tell me about my progress
                    </button>
                    <button class="suggestion-button" data-suggestion="What habit should I start?">
                        🎯 What habit should I start?
                    </button>
                    <button class="suggestion-button" data-suggestion="Give me motivation">
                        ⚡ Give me motivation
                    </button>
                </div>
            </div>
        `;
    }
    
    attachEventListeners() {
        // Mode selector
        document.querySelectorAll('.mode-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                const mode = e.currentTarget.dataset.mode;
                this.switchMode(mode);
            });
        });
        
        // Send button
        const sendBtn = document.getElementById('chatSendBtn');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }
        
        // Input field
        const input = document.getElementById('chatInput');
        if (input) {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
            
            // Auto-resize textarea
            input.addEventListener('input', (e) => {
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
            });
        }
        
        // Quick replies
        document.querySelectorAll('.quick-reply-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                const reply = e.currentTarget.dataset.reply;
                this.sendQuickReply(reply);
            });
        });
        
        // Suggestion buttons
        document.querySelectorAll('.suggestion-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const suggestion = e.currentTarget.dataset.suggestion;
                this.sendQuickReply(suggestion);
            });
        });
    }
    
    switchMode(mode) {
        this.currentMode = mode;
        
        // Update UI
        document.querySelectorAll('.mode-chip').forEach(chip => {
            chip.classList.toggle('active', chip.dataset.mode === mode);
        });
        
        // Add system message
        this.addMessage({
            type: 'system',
            content: `Switched to ${this.modes[mode].name} mode`,
            timestamp: new Date().toISOString()
        });
    }
    
    async sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message || this.isTyping) return;
        
        // Clear input
        input.value = '';
        input.style.height = 'auto';
        
        // Add user message
        this.addMessage({
            type: 'user',
            content: message,
            timestamp: new Date().toISOString()
        });
        
        // Get AI response
        await this.getAIResponse(message);
    }
    
    sendQuickReply(reply) {
        const input = document.getElementById('chatInput');
        input.value = reply;
        this.sendMessage();
    }
    
    addMessage(message) {
        this.chatHistory.push(message);
        this.saveChatHistory();
        this.renderMessage(message);
        this.scrollToBottom();
    }
    
    renderMessage(message) {
        const messagesContainer = document.getElementById('chatMessages');
        
        // Remove empty state if exists
        const emptyState = messagesContainer.querySelector('.chat-empty-state');
        if (emptyState) {
            emptyState.remove();
        }
        
        if (message.type === 'system') {
            const systemMsg = document.createElement('div');
            systemMsg.className = 'mode-badge';
            systemMsg.innerHTML = `
                <span>${this.modes[this.currentMode].icon}</span>
                <span>${message.content}</span>
            `;
            messagesContainer.appendChild(systemMsg);
            return;
        }
        
        const messageEl = document.createElement('div');
        messageEl.className = `chat-message ${message.type}`;
        
        const avatar = message.type === 'ai' ? this.modes[this.currentMode].icon : '👤';
        const time = new Date(message.timestamp).toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit' 
        });
        
        messageEl.innerHTML = `
            <div class="message-avatar ${message.type}">${avatar}</div>
            <div>
                <div class="message-content">${this.formatMessage(message.content)}</div>
                <div class="message-time">${time}</div>
                ${message.context ? `<div class="context-info">${message.context}</div>` : ''}
            </div>
        `;
        
        messagesContainer.appendChild(messageEl);
    }
    
    formatMessage(content) {
        // Convert markdown-like formatting
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
    }
    
    showTypingIndicator() {
        const messagesContainer = document.getElementById('chatMessages');
        const typingEl = document.createElement('div');
        typingEl.className = 'typing-indicator';
        typingEl.id = 'typingIndicator';
        typingEl.innerHTML = `
            <div class="message-avatar ai">${this.modes[this.currentMode].icon}</div>
            <div class="message-content">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        messagesContainer.appendChild(typingEl);
        this.scrollToBottom();
    }
    
    hideTypingIndicator() {
        const typingEl = document.getElementById('typingIndicator');
        if (typingEl) typingEl.remove();
    }
    
    async getAIResponse(userMessage) {
        this.isTyping = true;
        this.showTypingIndicator();
        
        // Simulate AI thinking time
        await this.delay(1000 + Math.random() * 1000);
        
        // Generate context-aware response
        const response = this.generateResponse(userMessage);
        
        this.hideTypingIndicator();
        
        // Simulate typing animation
        await this.typeMessage(response);
        
        this.isTyping = false;
    }
    
    async typeMessage(response) {
        const message = {
            type: 'ai',
            content: '',
            timestamp: new Date().toISOString(),
            context: response.context
        };
        
        this.addMessage(message);
        
        const messageElements = document.querySelectorAll('.chat-message.ai');
        const lastMessage = messageElements[messageElements.length - 1];
        const contentEl = lastMessage.querySelector('.message-content');
        
        // Type out the message
        for (let i = 0; i < response.text.length; i++) {
            message.content += response.text[i];
            contentEl.innerHTML = this.formatMessage(message.content);
            
            // Update in history
            this.chatHistory[this.chatHistory.length - 1] = message;
            
            await this.delay(20);
            this.scrollToBottom();
        }
        
        this.saveChatHistory();
    }
    
    generateResponse(userMessage) {
        const context = this.buildContext();
        const mode = this.modes[this.currentMode];
        
        // Analyze user intent
        const intent = this.analyzeIntent(userMessage.toLowerCase());
        
        let response = '';
        let contextInfo = '';
        
        switch (intent) {
            case 'progress':
                response = this.generateProgressResponse(context);
                contextInfo = `Based on ${context.totalHabits} habits and ${context.streak} day streak`;
                break;
            case 'motivation':
                response = this.generateMotivationResponse(context);
                break;
            case 'challenge':
                response = this.generateChallengeResponse(context);
                break;
            case 'advice':
                response = this.generateAdviceResponse(context);
                break;
            case 'analytics':
                response = this.generateAnalyticsResponse(context);
                contextInfo = `Analyzing ${context.completions} total completions`;
                break;
            default:
                response = this.generateDefaultResponse(userMessage, context);
        }
        
        return {
            text: response,
            context: contextInfo
        };
    }
    
    analyzeIntent(message) {
        if (message.includes('progress') || message.includes('doing') || message.includes('how am i')) {
            return 'progress';
        }
        if (message.includes('motivat') || message.includes('inspire') || message.includes('encourage')) {
            return 'motivation';
        }
        if (message.includes('challenge') || message.includes('task') || message.includes('should i do')) {
            return 'challenge';
        }
        if (message.includes('advice') || message.includes('help') || message.includes('suggest')) {
            return 'advice';
        }
        if (message.includes('analyz') || message.includes('data') || message.includes('stats')) {
            return 'analytics';
        }
        return 'general';
    }
    
    generateProgressResponse(context) {
        const responses = {
            growth: `Great question! Let's look at your journey. You've built **${context.totalHabits} habits** and maintained a **${context.streak}-day streak**. That's ${context.streak > 7 ? 'impressive consistency' : 'a solid start'}! 

Your current XP is **${context.xp}**, which means you're making real progress. ${context.completions > 10 ? "You're building momentum!" : "Keep going - consistency is key!"}

**Next milestone:** ${this.getNextMilestone(context.xp)}`,
            
            mind: `I'm glad you're checking in with yourself. You've been showing up for **${context.streak} days** in a row - that takes real commitment and self-awareness.

Remember, progress isn't just about numbers. It's about the small, daily choices you make. You've completed **${context.completions} habits**, and each one is a step toward the person you want to become.

How are you feeling about your journey?`,
            
            challenge: `Alright, let's see what you're made of! 💪

**Current Stats:**
- Streak: ${context.streak} days 🔥
- Total Habits: ${context.totalHabits}
- Completions: ${context.completions}

${context.streak < 7 ? "You're just getting started - let's push that streak to 7 days!" : `${context.streak} days strong! Can you hit ${context.streak + 7}?`}

Ready for today's challenge?`,
            
            analyst: `**Performance Analysis:**

📊 **Key Metrics:**
- Active Habits: ${context.totalHabits}
- Completion Rate: ${context.completions > 0 ? Math.round((context.completions / (context.totalHabits * context.streak || 1)) * 100) : 0}%
- Current Streak: ${context.streak} days
- Total XP: ${context.xp}

**Insights:**
${context.streak > 14 ? '✅ Strong consistency pattern detected' : '⚠️ Focus on building consistency'}
${context.totalHabits > 3 ? '✅ Good habit diversity' : '💡 Consider adding more habits'}

**Recommendation:** ${this.getAnalyticsRecommendation(context)}`
        };
        
        return responses[this.currentMode] || responses.growth;
    }
    
    generateMotivationResponse(context) {
        const motivations = {
            growth: `You're on a path to becoming the best version of yourself! Every habit you complete is an investment in your future.

Remember: **"Success is the sum of small efforts repeated day in and day out."**

You've already shown up ${context.streak} days in a row. That's ${context.streak} times you chose growth over comfort. Keep that momentum going! 🚀`,
            
            mind: `Take a deep breath. You're doing better than you think. 🧘‍♀️

Growth isn't always linear, and that's okay. What matters is that you're here, you're trying, and you're committed to your well-being.

**Remember:** Self-compassion is just as important as discipline. Celebrate your ${context.streak}-day streak - that's ${context.streak} days of choosing yourself.

You've got this. One day at a time. 💚`,
            
            challenge: `LET'S GO! 🔥🔥🔥

You didn't come this far to only come this far! You've got **${context.streak} days** under your belt - that's proof you can do hard things!

**Today's mantra:** "I am stronger than my excuses!"

Now get out there and CRUSH IT! Your future self is counting on you! 💪⚡`,
            
            analyst: `**Motivation Analysis:**

Based on your ${context.streak}-day streak and ${context.completions} completions, you're in the **${context.streak > 21 ? 'habit formation' : 'momentum building'}** phase.

**Statistical Insight:** People who maintain a ${context.streak}-day streak have a ${context.streak > 14 ? '85%' : '65%'} chance of reaching 30 days.

**Action Item:** Focus on your highest-impact habit today. Consistency compounds exponentially. 📈`
        };
        
        return motivations[this.currentMode] || motivations.growth;
    }
    
    generateChallengeResponse(context) {
        const challenges = [
            `**Today's Challenge:** Complete all your habits before noon! ⏰`,
            `**Challenge Accepted:** Add one new healthy habit today! 🌱`,
            `**Level Up:** Do your hardest habit FIRST thing in the morning! 🌅`,
            `**Streak Booster:** Help someone else build a habit today! 🤝`,
            `**Power Move:** Double your usual effort on your main habit! 💪`
        ];
        
        const challenge = challenges[Math.floor(Math.random() * challenges.length)];
        
        return `${this.modes[this.currentMode].icon} ${challenge}

You've got ${context.totalHabits} habits to work with. Pick your toughest one and show it who's boss!

**Reward:** +50 XP and bragging rights! 🏆

Are you up for it?`;
    }
    
    generateAdviceResponse(context) {
        const advice = {
            growth: `Here's my advice based on where you are:

**1. Start Small:** ${context.totalHabits < 3 ? 'Focus on 2-3 core habits first' : 'You have a good foundation - now optimize'}

**2. Stack Habits:** Link new habits to existing ones (e.g., "After coffee, I meditate")

**3. Track Progress:** You're at ${context.xp} XP - aim for ${Math.ceil(context.xp / 100) * 100 + 100} by week's end

**4. Celebrate Wins:** Your ${context.streak}-day streak deserves recognition! 🎉

What specific area do you want to improve?`,
            
            mind: `Let me share some gentle guidance:

**🌸 Be Patient:** Real change takes time. Your ${context.streak}-day streak shows you're on the right path.

**🌸 Practice Self-Compassion:** Missing a day doesn't erase your progress.

**🌸 Focus on Why:** Connect each habit to your deeper values and purpose.

**🌸 Create Space:** Don't overwhelm yourself. ${context.totalHabits > 5 ? 'Consider simplifying' : 'You have a manageable load'}.

What feels most important to you right now?`,
            
            challenge: `Alright, here's the game plan:

**🔥 Rule #1:** Do the hard thing FIRST
**🔥 Rule #2:** No zero days - do SOMETHING every day
**🔥 Rule #3:** Track everything - what gets measured gets managed
**🔥 Rule #4:** Push past comfort - that's where growth happens

You're at ${context.streak} days. Let's make it ${context.streak + 7}! Who's with me?! 💪`,
            
            analyst: `**Data-Driven Recommendations:**

Based on behavioral science research:

1. **Optimal Habit Count:** 2-4 habits (You have ${context.totalHabits})
2. **Best Time:** Morning habits have 71% higher success rate
3. **Streak Psychology:** After 21 days, habits become automatic (You're at ${context.streak})

**Your Action Plan:**
${context.totalHabits > 4 ? '- Consolidate to top 3 habits' : '- Maintain current habit load'}
- Focus on ${context.streak < 21 ? 'reaching 21-day milestone' : 'maintaining consistency'}
- Track completion times for pattern analysis

**Expected Outcome:** ${context.streak < 21 ? '2-3 weeks to habit automation' : 'Sustained long-term success'}`
        };
        
        return advice[this.currentMode] || advice.growth;
    }
    
    generateAnalyticsResponse(context) {
        return `**📊 Comprehensive Analytics Report**

**Performance Metrics:**
- Total Habits: ${context.totalHabits}
- Active Streak: ${context.streak} days
- Total Completions: ${context.completions}
- Current XP: ${context.xp}
- Level: ${context.level}

**Trend Analysis:**
${context.streak > 7 ? '📈 Upward trajectory - excellent consistency' : '📊 Building phase - focus on daily completion'}

**Completion Rate:** ${context.completions > 0 ? Math.round((context.completions / (context.totalHabits * Math.max(context.streak, 1))) * 100) : 0}%
${context.completions > 20 ? '✅ Above average' : '💡 Room for improvement'}

**Predictive Insight:**
At your current pace, you'll reach **${Math.round(context.xp * 1.5)} XP** in 30 days.

**Optimization Opportunity:** ${this.getOptimizationTip(context)}

Want a deeper dive into any specific metric?`;
    }
    
    generateDefaultResponse(message, context) {
        const responses = {
            growth: `That's a great question! With ${context.totalHabits} habits and a ${context.streak}-day streak, you're building something meaningful.

Let me help you with that. Could you tell me more about what you're trying to achieve?`,
            
            mind: `I hear you. Building habits is a journey, and I'm here to support you every step of the way.

You've been consistent for ${context.streak} days - that shows real commitment. What's on your mind?`,
            
            challenge: `I like your energy! You've got ${context.streak} days of momentum - let's use it!

What challenge are you ready to tackle today? 🔥`,
            
            analyst: `Interesting query. Based on your profile (${context.totalHabits} habits, ${context.streak}-day streak), I can provide data-driven insights.

What specific aspect would you like me to analyze?`
        };
        
        return responses[this.currentMode] || responses.growth;
    }
    
    getNextMilestone(xp) {
        const milestones = [50, 100, 250, 500, 1000, 2500, 5000];
        const next = milestones.find(m => m > xp);
        return next ? `${next} XP (${next - xp} to go!)` : 'You\'re at max level! 🏆';
    }
    
    getAnalyticsRecommendation(context) {
        if (context.streak < 7) return 'Focus on building a 7-day streak first';
        if (context.totalHabits < 3) return 'Add 1-2 more complementary habits';
        if (context.completions < 20) return 'Prioritize consistency over quantity';
        return 'Maintain current trajectory and consider advanced habits';
    }
    
    getOptimizationTip(context) {
        const tips = [
            'Try habit stacking for better retention',
            'Schedule habits at consistent times',
            'Use implementation intentions ("If X, then Y")',
            'Track your habit triggers and patterns',
            'Celebrate small wins to build momentum'
        ];
        return tips[Math.floor(Math.random() * tips.length)];
    }
    
    buildContext() {
        const habits = window.getUserHabits ? window.getUserHabits() : JSON.parse(localStorage.getItem('neurohabit_habits') || '[]');
        const profile = this.userProfile;
        
        return {
            totalHabits: habits.length,
            completions: habits.reduce((sum, h) => sum + (h.completionHistory ? h.completionHistory.length : 0), 0),
            streak: profile.streak || 0,
            xp: profile.xp || 25,
            level: profile.level || 'Novice',
            goals: profile.goals || [],
            freeTime: profile.freeTime || 30
        };
    }
    
    loadUserProfile() {
        if (window.userSession) {
            return window.userSession.getUserData('neurohabit_profile') || {
                name: window.userSession.getCurrentUser()?.name || 'User',
                streak: 0,
                xp: 25,
                level: 'Novice',
                goals: [],
                freeTime: 30
            };
        }
        return JSON.parse(localStorage.getItem('neurohabit_profile') || JSON.stringify({
            name: 'User',
            streak: 0,
            xp: 25,
            level: 'Novice',
            goals: [],
            freeTime: 30
        }));
    }
    
    loadChatHistory() {
        if (window.userSession) {
            return window.userSession.getUserData('neurohabit_chat_history') || [];
        }
        return JSON.parse(localStorage.getItem('neurohabit_chat_history') || '[]');
    }
    
    saveChatHistory() {
        if (window.userSession) {
            window.userSession.setUserData('neurohabit_chat_history', this.chatHistory);
        } else {
            localStorage.setItem('neurohabit_chat_history', JSON.stringify(this.chatHistory));
        }
    }
    
    loadMessages() {
        this.chatHistory.forEach(message => {
            this.renderMessage(message);
        });
        this.scrollToBottom();
    }
    
    scrollToBottom() {
        const messagesContainer = document.getElementById('chatMessages');
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize AI Chat when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('chat')) {
        new AIChat();
    }
});

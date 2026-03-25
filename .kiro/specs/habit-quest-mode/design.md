# Habit Quest Mode - Design Document

## Overview

The Habit Quest Mode transforms the NeuroHabit application into an immersive RPG-style experience where users embark on epic adventures through their daily habits. The system converts routine habit tracking into engaging quests with storylines, visual rewards, and AI-driven personalization, creating an addictive consistency loop through gamification.

## Architecture

### High-Level System Design

```
┌─────────────────────────────────────────────────────────────┐
│                    Quest Mode Interface                      │
├─────────────────────────────────────────────────────────────┤
│  Quest Dashboard  │  Quest Cards  │  Reward Center  │ Zones │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                     Quest Engine Core                        │
├─────────────────────────────────────────────────────────────┤
│  Quest Generator  │  Progress Tracker  │  Reward System     │
│  AI Storyteller   │  Difficulty AI     │  Animation Engine  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Data & Integration Layer                   │
├─────────────────────────────────────────────────────────────┤
│  User Session     │  Habit Data       │  Quest Progress     │
│  XP & Rewards     │  Achievement Store│  Analytics Bridge   │
└─────────────────────────────────────────────────────────────┘
```

### Component Architecture

1. **Quest Mode Page** (`quest-mode.html`) - Main interface
2. **Quest Engine** (`quest-engine.js`) - Core quest management system
3. **Quest Cards** (`quest-cards.js`) - Individual quest components
4. **AI Storyteller** (`ai-storyteller.js`) - Narrative generation system
5. **Reward System** (`reward-system.js`) - XP, badges, and achievements
6. **Animation Engine** (`quest-animations.js`) - Visual effects and transitions
7. **Quest Zones** (`quest-zones.js`) - Thematic area management

## Components and Interfaces

### 1. Quest Engine Core

**Purpose**: Central system managing quest lifecycle, progress tracking, and user interactions.

**Key Methods**:
```javascript
class QuestEngine {
    generateQuestsFromHabits(habits)     // Convert habits to quests
    updateQuestProgress(questId, progress) // Track completion
    checkQuestCompletion(questId)        // Validate quest completion
    triggerRewards(questId, rewards)     // Award XP and achievements
    resetOrEvolveQuest(questId)          // Handle quest cycles
}
```

**Data Flow**:
- Receives habit data from existing habit system
- Generates quest objects with AI-enhanced narratives
- Tracks real-time progress updates
- Triggers reward animations and XP updates
- Synchronizes with user profile and analytics

### 2. AI Storyteller System

**Purpose**: Generates immersive narratives and adjusts quest difficulty based on user performance.

**Narrative Templates**:
```javascript
const storyTemplates = {
    focus: [
        "Enter the Mind Fortress and conquer {duration} of {habit} to unlock Focus Level {level}",
        "The Ancient Library awaits. Complete {objective} to gain the Wisdom of Concentration",
        "Navigate the Distraction Maze by maintaining {habit} for {duration}"
    ],
    discipline: [
        "The Iron Will Academy challenges you to complete {objective}",
        "Forge your character in the Discipline Realm through {duration} of {habit}",
        "The Warrior's Path demands {objective} - prove your strength"
    ],
    // ... more categories
}
```

**Difficulty Adaptation**:
- Analyzes completion rates and streak patterns
- Adjusts quest objectives (easier/harder variants)
- Unlocks Boss Quests for high performers
- Prevents burnout through intelligent pacing

### 3. Quest Card Component

**Purpose**: Visual representation of individual quests with RPG styling and real-time updates.

**Quest Card Structure**:
```javascript
const questCard = {
    id: 'quest_meditation_001',
    title: 'Mind Fortress Conquest',
    category: 'mindfulness',
    storyline: 'AI-generated narrative',
    objective: 'Complete meditation 3 times this week',
    progress: { current: 1, target: 3 },
    duration: 'weekly',
    rewards: { xp: 50, badge: 'Focus Initiate' },
    difficulty: 'normal',
    zone: 'Focus Valley'
}
```

**Visual Elements**:
- Category-specific glowing borders and colors
- Animated progress bars with particle effects
- Hover animations and interactive feedback
- Completion celebrations with confetti and sound

### 4. Quest Zones System

**Purpose**: Thematic areas that organize quests by category and provide progression structure.

**Zone Definitions**:
```javascript
const questZones = {
    focusValley: {
        name: 'Focus Valley',
        color: '#4FACFE', // Blue glow
        categories: ['learning', 'productivity'],
        unlockLevel: 1,
        description: 'Where minds sharpen and concentration grows'
    },
    disciplineRealm: {
        name: 'Discipline Realm', 
        color: '#FF6B6B', // Orange/Red
        categories: ['health', 'fitness'],
        unlockLevel: 5,
        description: 'Forge your willpower in the fires of determination'
    },
    mindsetGardens: {
        name: 'Mindset Gardens',
        color: '#56AB2F', // Green
        categories: ['mindfulness', 'personal-growth'],
        unlockLevel: 3,
        description: 'Cultivate wisdom and inner peace'
    },
    wellbeingSanctuary: {
        name: 'Wellbeing Sanctuary',
        color: '#F093FB', // Purple
        categories: ['social', 'self-care'],
        unlockLevel: 7,
        description: 'Nurture your soul and relationships'
    }
}
```

### 5. Reward System

**Purpose**: Manages XP distribution, achievement unlocking, and progression rewards.

**Reward Types**:
- **XP Points**: Base quest completion (10-100 XP based on difficulty)
- **Streak Multipliers**: Bonus XP for consecutive completions
- **Achievement Badges**: Visual titles and icons for milestones
- **Quest Zone Unlocks**: Access to new thematic areas
- **Boss Quest Access**: Elite challenges for advanced users

**XP Calculation**:
```javascript
const calculateQuestXP = (quest, userStats) => {
    const baseXP = quest.difficulty === 'easy' ? 10 : 
                   quest.difficulty === 'normal' ? 25 : 50;
    const streakBonus = userStats.currentStreak * 2;
    const difficultyMultiplier = quest.isBossQuest ? 2 : 1;
    
    return (baseXP + streakBonus) * difficultyMultiplier;
}
```

## Data Models

### Quest Data Model
```javascript
const Quest = {
    id: String,              // Unique quest identifier
    habitId: String,         // Reference to original habit
    title: String,           // Quest display name
    storyline: String,       // AI-generated narrative
    category: String,        // Habit category (focus, discipline, etc.)
    zone: String,            // Quest zone assignment
    objective: {
        type: String,        // 'completion', 'streak', 'frequency'
        target: Number,      // Target value (3 times, 7 days, etc.)
        current: Number,     // Current progress
        timeframe: String    // 'daily', 'weekly', 'monthly'
    },
    difficulty: String,      // 'easy', 'normal', 'hard', 'boss'
    rewards: {
        xp: Number,          // Experience points
        badges: Array,       // Achievement badges
        unlocks: Array       // New zones or features
    },
    status: String,          // 'active', 'completed', 'failed', 'paused'
    createdAt: Date,
    completedAt: Date,
    resetCount: Number       // How many times quest has cycled
}
```

### User Quest Profile
```javascript
const UserQuestProfile = {
    userId: String,
    totalXP: Number,
    questLevel: Number,
    activeQuests: Array,     // Current quest IDs
    completedQuests: Array,  // Historical quest data
    unlockedZones: Array,    // Available quest zones
    achievements: Array,     // Earned badges and titles
    streakBoosters: Number,  // Available streak multipliers
    preferences: {
        difficulty: String,   // Preferred challenge level
        questTypes: Array,    // Favorite quest categories
        notifications: Boolean
    }
}
```

## Error Handling

### Quest System Errors
1. **Habit Conversion Failures**: Graceful fallback to basic quest templates
2. **Progress Sync Issues**: Retry mechanism with local storage backup
3. **AI Generation Timeouts**: Use cached storyline templates
4. **Animation Performance**: Reduce effects on slower devices
5. **Reward Calculation Errors**: Default to minimum XP values

### User Experience Safeguards
- Progress auto-save every 30 seconds
- Offline quest completion tracking
- Quest state recovery on page reload
- Graceful degradation for unsupported features

## Testing Strategy

### Unit Testing
- Quest generation from habit data
- Progress calculation accuracy
- Reward system XP calculations
- AI storyline template selection
- Quest difficulty adaptation algorithms

### Integration Testing
- Quest system integration with existing habit tracking
- User session data synchronization
- Analytics system compatibility
- Real-time progress updates across components

### User Experience Testing
- Quest completion flow validation
- Animation performance across devices
- Accessibility compliance for visual effects
- Mobile responsiveness for quest cards

### Performance Testing
- Quest dashboard loading with 50+ active quests
- Animation frame rate during celebrations
- Memory usage during extended sessions
- Database query optimization for quest history

## Visual Design Specifications

### Color Palette
```css
:root {
    --quest-focus: linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%);
    --quest-discipline: linear-gradient(135deg, #FF6B6B 0%, #FFE66D 100%);
    --quest-mindset: linear-gradient(135deg, #56AB2F 0%, #A8E6CF 100%);
    --quest-wellbeing: linear-gradient(135deg, #F093FB 0%, #F5576C 100%);
    --quest-glow: 0 0 20px rgba(255, 255, 255, 0.3);
    --quest-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}
```

### Animation Specifications
- **Quest Card Hover**: 0.3s ease transform scale(1.02)
- **Progress Bar Fill**: 1s ease-out width animation
- **Completion Celebration**: 2s confetti animation with 0.5s delay
- **Level-up Effect**: 1.5s glow pulse with sound trigger
- **Zone Unlock**: 3s reveal animation with particle effects

### Typography
- **Quest Titles**: Bold, 18px, category-specific colors
- **Storylines**: Regular, 14px, subtle glow effect
- **Progress Text**: Medium, 12px, animated counter
- **Rewards**: Bold, 16px, golden accent color

This design provides a comprehensive foundation for implementing an immersive, RPG-style habit tracking experience that transforms routine activities into engaging adventures while maintaining seamless integration with the existing NeuroHabit system.
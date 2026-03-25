// js/reflection-composer.js - Reflection Composer System

/**
 * Reflection Composer Manager
 * Handles reflection creation, voice notes, and content submission
 */
class ReflectionComposer {
    constructor() {
        this.isOpen = false;
        this.currentReflection = null;
        this.voiceRecorder = null;
        this.isRecording = false;
        this.recordedBlob = null;
        this.maxTextLength = 280;
        this.maxVoiceLength = 60; // seconds
        
        this.init();
    }

    // Initialize reflection composer
    init() {
        this.createComposerModal();
        this.setupEventListeners();
        this.initializeVoiceRecording();
    }

    // Create composer modal HTML
    createComposerModal() {
        const modal = document.createElement('div');
        modal.id = 'reflectionComposerModal';
        modal.className = 'reflection-modal';
        modal.innerHTML = `
            <div class="reflection-modal__backdrop"></div>
            <div class="reflection-modal__container">
                <div class="reflection-modal__header">
                    <h3 class="reflection-modal__title">
                        <span class="reflection-modal__icon">💭</span>
                        Share Your Reflection
                    </h3>
                    <button class="reflection-modal__close" aria-label="Close">
                        <span>✕</span>
                    </button>
                </div>
                
                <div class="reflection-modal__content">
                    <!-- Text Input Section -->
                    <div class="reflection-input-section">
                        <label class="reflection-label" for="reflectionText">
                            What's on your mind?
                        </label>
                        <textarea 
                            id="reflectionText" 
                            class="reflection-textarea"
                            placeholder="Share your thoughts, insights, or progress... Use #hashtags to categorize your reflection!"
                            maxlength="${this.maxTextLength}"
                            rows="4"
                        ></textarea>
                        <div class="reflection-textarea-footer">
                            <div class="reflection-char-count">
                                <span class="char-current">0</span>/<span class="char-max">${this.maxTextLength}</span>
                            </div>
                            <div class="reflection-suggestions">
                                <button type="button" class="suggestion-tag" data-tag="progress">#progress</button>
                                <button type="button" class="suggestion-tag" data-tag="grateful">#grateful</button>
                                <button type="button" class="suggestion-tag" data-tag="challenge">#challenge</button>
                                <button type="button" class="suggestion-tag" data-tag="insight">#insight</button>
                            </div>
                        </div>
                    </div>

                    <!-- Voice Note Section -->
                    <div class="reflection-voice-section">
                        <div class="reflection-voice-header">
                            <label class="reflection-label">
                                <span class="voice-icon">🎤</span>
                                Voice Note (Optional)
                            </label>
                            <div class="voice-timer" id="voiceTimer">0:00</div>
                        </div>
                        
                        <div class="reflection-voice-controls">
                            <button 
                                id="voiceRecordBtn" 
                                class="voice-record-btn"
                                type="button"
                                aria-label="Start recording"
                            >
                                <span class="voice-record-icon">🎤</span>
                                <span class="voice-record-text">Start Recording</span>
                            </button>
                            
                            <button 
                                id="voicePlayBtn" 
                                class="voice-play-btn" 
                                type="button"
                                style="display: none;"
                                aria-label="Play recording"
                            >
                                <span class="voice-play-icon">▶️</span>
                                <span class="voice-play-text">Play</span>
                            </button>
                            
                            <button 
                                id="voiceDeleteBtn" 
                                class="voice-delete-btn" 
                                type="button"
                                style="display: none;"
                                aria-label="Delete recording"
                            >
                                <span class="voice-delete-icon">🗑️</span>
                                <span class="voice-delete-text">Delete</span>
                            </button>
                        </div>
                        
                        <div class="voice-recording-indicator" id="voiceIndicator" style="display: none;">
                            <div class="recording-pulse"></div>
                            <span class="recording-text">Recording...</span>
                        </div>
                        
                        <div class="voice-waveform" id="voiceWaveform" style="display: none;">
                            <div class="waveform-bars">
                                <div class="waveform-bar"></div>
                                <div class="waveform-bar"></div>
                                <div class="waveform-bar"></div>
                                <div class="waveform-bar"></div>
                                <div class="waveform-bar"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Privacy & Visibility Section -->
                    <div class="reflection-privacy-section">
                        <label class="reflection-label">
                            <span class="privacy-icon">👁️</span>
                            Who can see this?
                        </label>
                        <div class="privacy-options">
                            <label class="privacy-option">
                                <input type="radio" name="visibility" value="tribe" checked>
                                <span class="privacy-option-content">
                                    <span class="privacy-option-title">My Tribe</span>
                                    <span class="privacy-option-desc">Visible to tribe members</span>
                                </span>
                            </label>
                            <label class="privacy-option">
                                <input type="radio" name="visibility" value="public">
                                <span class="privacy-option-content">
                                    <span class="privacy-option-title">Everyone</span>
                                    <span class="privacy-option-desc">Visible to all users</span>
                                </span>
                            </label>
                        </div>
                    </div>

                    <!-- AI Processing Status -->
                    <div class="reflection-ai-status" id="aiProcessingStatus" style="display: none;">
                        <div class="ai-status-content">
                            <div class="ai-status-icon">🤖</div>
                            <div class="ai-status-text">
                                <div class="ai-status-title">AI Curator Review</div>
                                <div class="ai-status-message">Analyzing content for positivity and relevance...</div>
                            </div>
                        </div>
                        <div class="ai-status-progress">
                            <div class="ai-progress-bar"></div>
                        </div>
                    </div>
                </div>
                
                <div class="reflection-modal__footer">
                    <button type="button" class="btn-secondary" id="reflectionCancelBtn">
                        Cancel
                    </button>
                    <button type="button" class="btn-primary" id="reflectionSubmitBtn" disabled>
                        <span class="submit-icon">✨</span>
                        Share Reflection
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.modal = modal;
    }

    // Setup event listeners
    setupEventListeners() {
        // Modal controls
        const closeBtn = this.modal.querySelector('.reflection-modal__close');
        const backdrop = this.modal.querySelector('.reflection-modal__backdrop');
        const cancelBtn = this.modal.querySelector('#reflectionCancelBtn');
        const submitBtn = this.modal.querySelector('#reflectionSubmitBtn');
        
        closeBtn.addEventListener('click', () => this.closeComposer());
        backdrop.addEventListener('click', () => this.closeComposer());
        cancelBtn.addEventListener('click', () => this.closeComposer());
        submitBtn.addEventListener('click', () => this.submitReflection());

        // Text input
        const textArea = this.modal.querySelector('#reflectionText');
        textArea.addEventListener('input', () => this.handleTextInput());
        textArea.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Suggestion tags
        const suggestionTags = this.modal.querySelectorAll('.suggestion-tag');
        suggestionTags.forEach(tag => {
            tag.addEventListener('click', (e) => this.insertSuggestionTag(e));
        });

        // Voice controls
        const recordBtn = this.modal.querySelector('#voiceRecordBtn');
        const playBtn = this.modal.querySelector('#voicePlayBtn');
        const deleteBtn = this.modal.querySelector('#voiceDeleteBtn');
        
        recordBtn.addEventListener('click', () => this.toggleRecording());
        playBtn.addEventListener('click', () => this.playRecording());
        deleteBtn.addEventListener('click', () => this.deleteRecording());

        // Privacy options
        const privacyOptions = this.modal.querySelectorAll('input[name="visibility"]');
        privacyOptions.forEach(option => {
            option.addEventListener('change', () => this.updateSubmitButton());
        });

        // Global event listeners
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closeComposer();
            }
        });

        // Listen for share reflection button clicks
        document.addEventListener('click', (e) => {
            if (e.target.id === 'shareReflectionBtn' || 
                e.target.id === 'firstReflectionBtn' ||
                e.target.closest('#shareReflectionBtn') ||
                e.target.closest('#firstReflectionBtn')) {
                e.preventDefault();
                this.openComposer();
            }
        });
    }

    // Initialize voice recording capabilities
    async initializeVoiceRecording() {
        try {
            // Check if browser supports MediaRecorder
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                console.warn('Voice recording not supported in this browser');
                this.hideVoiceSection();
                return;
            }

            // Check for MediaRecorder support
            if (!window.MediaRecorder) {
                console.warn('MediaRecorder not supported in this browser');
                this.hideVoiceSection();
                return;
            }

            console.log('Voice recording capabilities initialized');
        } catch (error) {
            console.error('Error initializing voice recording:', error);
            this.hideVoiceSection();
        }
    }

    // Hide voice section if not supported
    hideVoiceSection() {
        const voiceSection = this.modal.querySelector('.reflection-voice-section');
        if (voiceSection) {
            voiceSection.style.display = 'none';
        }
    }

    // Open composer modal
    openComposer() {
        if (!window.userSession?.currentUser) {
            alert('Please log in to share reflections.');
            return;
        }

        this.isOpen = true;
        this.modal.classList.add('reflection-modal--open');
        document.body.classList.add('modal-open');
        
        // Focus on text area
        setTimeout(() => {
            const textArea = this.modal.querySelector('#reflectionText');
            textArea.focus();
        }, 100);

        // Reset form
        this.resetComposer();
    }

    // Close composer modal
    closeComposer() {
        if (this.isRecording) {
            this.stopRecording();
        }

        this.isOpen = false;
        this.modal.classList.remove('reflection-modal--open');
        document.body.classList.remove('modal-open');
        
        // Reset after animation
        setTimeout(() => {
            this.resetComposer();
        }, 300);
    }

    // Reset composer to initial state
    resetComposer() {
        const textArea = this.modal.querySelector('#reflectionText');
        const submitBtn = this.modal.querySelector('#reflectionSubmitBtn');
        const charCurrent = this.modal.querySelector('.char-current');
        
        textArea.value = '';
        charCurrent.textContent = '0';
        submitBtn.disabled = true;
        
        this.deleteRecording();
        this.hideAIStatus();
        
        // Reset privacy to tribe
        const tribeOption = this.modal.querySelector('input[value="tribe"]');
        if (tribeOption) {
            tribeOption.checked = true;
        }
    }

    // Handle text input
    handleTextInput() {
        const textArea = this.modal.querySelector('#reflectionText');
        const charCurrent = this.modal.querySelector('.char-current');
        const submitBtn = this.modal.querySelector('#reflectionSubmitBtn');
        
        const currentLength = textArea.value.length;
        charCurrent.textContent = currentLength;
        
        // Update character count color
        if (currentLength > this.maxTextLength * 0.9) {
            charCurrent.style.color = '#ef4444';
        } else if (currentLength > this.maxTextLength * 0.8) {
            charCurrent.style.color = '#f59e0b';
        } else {
            charCurrent.style.color = 'var(--text-secondary)';
        }
        
        this.updateSubmitButton();
    }

    // Handle keyboard shortcuts
    handleKeyDown(e) {
        // Ctrl/Cmd + Enter to submit
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            if (!this.modal.querySelector('#reflectionSubmitBtn').disabled) {
                this.submitReflection();
            }
        }
    }

    // Insert suggestion tag
    insertSuggestionTag(e) {
        const tag = e.target.getAttribute('data-tag');
        const textArea = this.modal.querySelector('#reflectionText');
        
        const currentText = textArea.value;
        const cursorPos = textArea.selectionStart;
        
        // Check if we need a space before the hashtag
        const needsSpace = cursorPos > 0 && currentText[cursorPos - 1] !== ' ';
        const tagText = (needsSpace ? ' ' : '') + '#' + tag;
        
        // Insert the tag
        const newText = currentText.slice(0, cursorPos) + tagText + currentText.slice(cursorPos);
        
        if (newText.length <= this.maxTextLength) {
            textArea.value = newText;
            textArea.selectionStart = textArea.selectionEnd = cursorPos + tagText.length;
            textArea.focus();
            this.handleTextInput();
        }
    }

    // Toggle voice recording
    async toggleRecording() {
        if (this.isRecording) {
            this.stopRecording();
        } else {
            await this.startRecording();
        }
    }

    // Start voice recording
    async startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    sampleRate: 44100
                }
            });

            this.mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm;codecs=opus'
            });

            this.audioChunks = [];
            this.recordingStartTime = Date.now();

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = () => {
                this.recordedBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
                this.showRecordingControls();
                
                // Stop all tracks to release microphone
                stream.getTracks().forEach(track => track.stop());
            };

            this.mediaRecorder.start();
            this.isRecording = true;
            
            this.showRecordingIndicator();
            this.startRecordingTimer();
            
            // Auto-stop after max duration
            this.recordingTimeout = setTimeout(() => {
                if (this.isRecording) {
                    this.stopRecording();
                }
            }, this.maxVoiceLength * 1000);

        } catch (error) {
            console.error('Error starting recording:', error);
            alert('Unable to access microphone. Please check your permissions.');
        }
    }

    // Stop voice recording
    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;
            
            this.hideRecordingIndicator();
            this.stopRecordingTimer();
            
            if (this.recordingTimeout) {
                clearTimeout(this.recordingTimeout);
                this.recordingTimeout = null;
            }
        }
    }

    // Show recording indicator
    showRecordingIndicator() {
        const recordBtn = this.modal.querySelector('#voiceRecordBtn');
        const indicator = this.modal.querySelector('#voiceIndicator');
        const waveform = this.modal.querySelector('#voiceWaveform');
        
        recordBtn.classList.add('voice-record-btn--recording');
        recordBtn.querySelector('.voice-record-text').textContent = 'Stop Recording';
        recordBtn.querySelector('.voice-record-icon').textContent = '⏹️';
        
        indicator.style.display = 'flex';
        waveform.style.display = 'block';
    }

    // Hide recording indicator
    hideRecordingIndicator() {
        const recordBtn = this.modal.querySelector('#voiceRecordBtn');
        const indicator = this.modal.querySelector('#voiceIndicator');
        const waveform = this.modal.querySelector('#voiceWaveform');
        
        recordBtn.classList.remove('voice-record-btn--recording');
        recordBtn.querySelector('.voice-record-text').textContent = 'Start Recording';
        recordBtn.querySelector('.voice-record-icon').textContent = '🎤';
        
        indicator.style.display = 'none';
        waveform.style.display = 'none';
    }

    // Start recording timer
    startRecordingTimer() {
        const timer = this.modal.querySelector('#voiceTimer');
        this.recordingInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.recordingStartTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            timer.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            // Change color as we approach limit
            if (elapsed > this.maxVoiceLength * 0.9) {
                timer.style.color = '#ef4444';
            } else if (elapsed > this.maxVoiceLength * 0.8) {
                timer.style.color = '#f59e0b';
            }
        }, 1000);
    }

    // Stop recording timer
    stopRecordingTimer() {
        if (this.recordingInterval) {
            clearInterval(this.recordingInterval);
            this.recordingInterval = null;
        }
    }

    // Show recording controls
    showRecordingControls() {
        const recordBtn = this.modal.querySelector('#voiceRecordBtn');
        const playBtn = this.modal.querySelector('#voicePlayBtn');
        const deleteBtn = this.modal.querySelector('#voiceDeleteBtn');
        
        recordBtn.style.display = 'none';
        playBtn.style.display = 'flex';
        deleteBtn.style.display = 'flex';
        
        this.updateSubmitButton();
    }

    // Play recording
    playRecording() {
        if (this.recordedBlob) {
            const audioUrl = URL.createObjectURL(this.recordedBlob);
            const audio = new Audio(audioUrl);
            
            const playBtn = this.modal.querySelector('#voicePlayBtn');
            const originalText = playBtn.querySelector('.voice-play-text').textContent;
            
            playBtn.querySelector('.voice-play-text').textContent = 'Playing...';
            playBtn.disabled = true;
            
            audio.play();
            
            audio.onended = () => {
                playBtn.querySelector('.voice-play-text').textContent = originalText;
                playBtn.disabled = false;
                URL.revokeObjectURL(audioUrl);
            };
            
            audio.onerror = () => {
                playBtn.querySelector('.voice-play-text').textContent = originalText;
                playBtn.disabled = false;
                URL.revokeObjectURL(audioUrl);
                alert('Error playing recording');
            };
        }
    }

    // Delete recording
    deleteRecording() {
        this.recordedBlob = null;
        
        const recordBtn = this.modal.querySelector('#voiceRecordBtn');
        const playBtn = this.modal.querySelector('#voicePlayBtn');
        const deleteBtn = this.modal.querySelector('#voiceDeleteBtn');
        const timer = this.modal.querySelector('#voiceTimer');
        
        recordBtn.style.display = 'flex';
        playBtn.style.display = 'none';
        deleteBtn.style.display = 'none';
        
        timer.textContent = '0:00';
        timer.style.color = 'var(--text-secondary)';
        
        this.updateSubmitButton();
    }

    // Update submit button state
    updateSubmitButton() {
        const textArea = this.modal.querySelector('#reflectionText');
        const submitBtn = this.modal.querySelector('#reflectionSubmitBtn');
        
        const hasText = textArea.value.trim().length > 0;
        const hasVoice = !!this.recordedBlob;
        
        submitBtn.disabled = !(hasText || hasVoice);
    }

    // Show AI processing status
    showAIStatus(message = 'Analyzing content...') {
        const statusDiv = this.modal.querySelector('#aiProcessingStatus');
        const messageDiv = statusDiv.querySelector('.ai-status-message');
        
        messageDiv.textContent = message;
        statusDiv.style.display = 'block';
        
        // Animate progress bar
        const progressBar = statusDiv.querySelector('.ai-progress-bar');
        progressBar.style.width = '0%';
        
        setTimeout(() => {
            progressBar.style.width = '100%';
        }, 100);
    }

    // Hide AI processing status
    hideAIStatus() {
        const statusDiv = this.modal.querySelector('#aiProcessingStatus');
        statusDiv.style.display = 'none';
    }

    // Submit reflection
    async submitReflection() {
        const textArea = this.modal.querySelector('#reflectionText');
        const submitBtn = this.modal.querySelector('#reflectionSubmitBtn');
        const visibilityOption = this.modal.querySelector('input[name="visibility"]:checked');
        
        const text = textArea.value.trim();
        const visibility = visibilityOption.value;
        
        if (!text && !this.recordedBlob) {
            alert('Please enter some text or record a voice note.');
            return;
        }

        // Disable submit button and show processing
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner loading-spinner--small"></span> Sharing...';
        
        try {
            this.showAIStatus('Processing your reflection...');
            
            // Create content object
            const content = {
                text: text,
                type: 'reflection',
                voiceNote: this.recordedBlob ? await this.uploadVoiceNote(this.recordedBlob) : null
            };

            // Get user and tribe info
            const currentUser = window.userSession.currentUser;
            const tribeProfile = window.neuroTribeStorageManager.loadTribeProfile();
            
            if (!currentUser || !tribeProfile) {
                throw new Error('User session or tribe profile not found');
            }

            // Process content through AI Curator Integration
            this.showAIStatus('AI Curator reviewing content...');
            const processingResult = await window.aiCuratorIntegration.processContentSubmission(
                content,
                currentUser.email,
                tribeProfile.currentTribe.tribeId
            );

            if (!processingResult.approved) {
                // Content was rejected
                this.hideAIStatus();
                let message = 'Your reflection couldn\'t be shared. ';
                if (processingResult.moderationResult?.suggestions?.length > 0) {
                    message += processingResult.moderationResult.suggestions[0];
                } else {
                    message += 'Please try rephrasing with more positive language.';
                }
                alert(message);
                return;
            }

            // Create feed item
            const feedItem = new window.CommunityFeedItem({
                type: 'reflection',
                authorId: currentUser.email,
                authorName: currentUser.name || 'User',
                tribeId: tribeProfile.currentTribe.tribeId,
                tribeName: tribeProfile.currentTribe.tribeName,
                content: {
                    text: text,
                    voiceNote: content.voiceNote,
                    hashtags: this.extractHashtags(text),
                    mentions: this.extractMentions(text)
                },
                metadata: {
                    visibility: visibility,
                    aiCurationScore: processingResult.curationResult?.score || 0.5,
                    sentiment: processingResult.curationResult?.sentimentAnalysis?.sentiment || 'neutral'
                }
            });

            // Save feed item
            const feedItems = window.neuroTribeStorageManager.loadFeedItems();
            feedItems.unshift(feedItem);
            window.neuroTribeStorageManager.saveFeedItems(feedItems);

            // Update profile stats
            tribeProfile.recordReflectionShared();
            
            // Award XP based on content quality
            const baseXP = 10;
            const qualityBonus = Math.round((processingResult.curationResult?.score || 0.5) * 5);
            const voiceBonus = content.voiceNote ? 5 : 0;
            const totalXP = baseXP + qualityBonus + voiceBonus;
            
            tribeProfile.addTribeXP(totalXP);
            window.neuroTribeStorageManager.saveTribeProfile(tribeProfile);

            // Show success and close
            this.hideAIStatus();
            
            let successMessage = `Reflection shared successfully! +${totalXP} XP`;
            if (processingResult.curationResult?.suggestions?.length > 0) {
                const suggestion = processingResult.curationResult.suggestions[0];
                if (suggestion.priority === 'low') {
                    successMessage += `\n\nTip: ${suggestion.message}`;
                }
            }
            
            alert(successMessage);
            
            // Dispatch content submission event
            document.dispatchEvent(new CustomEvent('contentSubmitted', {
                detail: {
                    contentId: feedItem.id,
                    authorId: currentUser.email,
                    tribeId: tribeProfile.currentTribe.tribeId,
                    engagementType: 'share_reflection'
                }
            }));
            
            this.closeComposer();

        } catch (error) {
            console.error('Error submitting reflection:', error);
            this.hideAIStatus();
            alert('Failed to share reflection. Please try again.');
        } finally {
            // Reset submit button
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span class="submit-icon">✨</span> Share Reflection';
        }
    }

    // Upload voice note (simulate upload for now)
    async uploadVoiceNote(blob) {
        // In a real implementation, this would upload to a server
        // For now, we'll create a local URL
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
                // Store as base64 data URL for demo purposes
                resolve(reader.result);
            };
            reader.readAsDataURL(blob);
        });
    }

    // Extract hashtags from text
    extractHashtags(text) {
        const hashtagRegex = /#(\w+)/g;
        const hashtags = [];
        let match;
        
        while ((match = hashtagRegex.exec(text)) !== null) {
            hashtags.push(match[1].toLowerCase());
        }
        
        return [...new Set(hashtags)]; // Remove duplicates
    }

    // Extract mentions from text
    extractMentions(text) {
        const mentionRegex = /@(\w+)/g;
        const mentions = [];
        let match;
        
        while ((match = mentionRegex.exec(text)) !== null) {
            mentions.push(match[1].toLowerCase());
        }
        
        return [...new Set(mentions)]; // Remove duplicates
    }

    // Public methods
    isComposerOpen() {
        return this.isOpen;
    }

    getCurrentReflection() {
        const textArea = this.modal?.querySelector('#reflectionText');
        return textArea ? textArea.value : '';
    }

    hasRecording() {
        return !!this.recordedBlob;
    }

    // Cleanup
    destroy() {
        if (this.isRecording) {
            this.stopRecording();
        }
        
        if (this.recordingInterval) {
            clearInterval(this.recordingInterval);
        }
        
        if (this.recordingTimeout) {
            clearTimeout(this.recordingTimeout);
        }
        
        if (this.modal && this.modal.parentNode) {
            this.modal.parentNode.removeChild(this.modal);
        }
        
        document.body.classList.remove('modal-open');
    }
}

// Create global instance
window.ReflectionComposer = ReflectionComposer;

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ReflectionComposer;
}
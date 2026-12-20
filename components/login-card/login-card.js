// components/login-card/login-card.js

document.addEventListener('DOMContentLoaded', function () {
    const loginTab = document.getElementById('loginTab');
    const signupTab = document.getElementById('signupTab');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    // Tab switching with animation
    loginTab.addEventListener('click', function () {
        switchTab('login');
    });

    signupTab.addEventListener('click', function () {
        switchTab('signup');
    });

    // Open requested tab from query param (e.g., login.html?tab=signup)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('tab') === 'signup') {
        switchTab('signup');
    }

    function switchTab(tab) {
        if (tab === 'login') {
            loginTab.classList.add('login-card__tab--active');
            signupTab.classList.remove('login-card__tab--active');
            
            signupForm.style.opacity = '0';
            signupForm.style.transform = 'translateX(20px)';
            
            setTimeout(() => {
                signupForm.style.display = 'none';
                loginForm.style.display = 'block';
                setTimeout(() => {
                    loginForm.style.opacity = '1';
                    loginForm.style.transform = 'translateX(0)';
                }, 50);
            }, 300);
        } else {
            signupTab.classList.add('login-card__tab--active');
            loginTab.classList.remove('login-card__tab--active');
            
            loginForm.style.opacity = '0';
            loginForm.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                loginForm.style.display = 'none';
                signupForm.style.display = 'block';
                setTimeout(() => {
                    signupForm.style.opacity = '1';
                    signupForm.style.transform = 'translateX(0)';
                }, 50);
            }, 300);
        }
    }

    // Add transition styles
    loginForm.style.transition = 'opacity 0.3s, transform 0.3s';
    signupForm.style.transition = 'opacity 0.3s, transform 0.3s';

    // Login form submission with loading state
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        
        const submitBtn = loginForm.querySelector('.login-card__submit');
        const originalText = submitBtn.innerHTML;
        
        // Get form data
        const email = loginForm.querySelector('input[type="email"]').value;
        const password = loginForm.querySelector('input[type="password"]').value;
        
        // Extract name from email (before @)
        const name = email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);
        
        // Set current user session
        if (window.userSession) {
            window.userSession.setCurrentUser(email, name);
            
            // Check if user profile exists, if not create one
            let userProfile = window.userSession.getUserData('neurohabit_profile');
            
            if (!userProfile) {
                userProfile = {
                    name: name,
                    email: email,
                    age: '',
                    gender: 'Prefer not to say',
                    avatar: '',
                    bio: '',
                    goals: [],
                    joinDate: new Date().toISOString().split('T')[0],
                    level: 'Novice',
                    xp: 15,
                    badges: [],
                    streak: 0,
                    totalCompletions: 0,
                    loginMethod: 'email',
                    loginTime: new Date().toISOString()
                };
                
                window.userSession.setUserData('neurohabit_profile', userProfile);
            }
        }
        
        // Show loading state
        submitBtn.innerHTML = '<span>Logging in...</span>';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
        
        // Simulate API call
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    });

    // Sign up form submission with loading state
    signupForm.addEventListener('submit', function (e) {
        e.preventDefault();
        
        const submitBtn = signupForm.querySelector('.login-card__submit');
        const originalText = submitBtn.innerHTML;
        
        // Get form data
        const name = signupForm.querySelector('input[type="text"]').value;
        const email = signupForm.querySelector('input[type="email"]').value;
        const password = signupForm.querySelector('input[type="password"]').value;
        const confirmPassword = signupForm.querySelectorAll('input[type="password"]')[1].value;
        
        // Validate passwords match
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        
        // Set current user session
        if (window.userSession) {
            window.userSession.setCurrentUser(email, name);
            
            // Create new user profile
            const userProfile = {
                name: name,
                email: email,
                age: '',
                gender: 'Prefer not to say',
                avatar: '',
                bio: '',
                goals: [],
                joinDate: new Date().toISOString().split('T')[0],
                level: 'Novice',
                xp: 15,
                badges: [],
                streak: 0,
                totalCompletions: 0,
                loginMethod: 'signup',
                loginTime: new Date().toISOString()
            };
            
            window.userSession.setUserData('neurohabit_profile', userProfile);
        }
        
        // Show loading state
        submitBtn.innerHTML = '<span>Creating account...</span>';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
        
        // Simulate API call
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    });

    // Add input focus animations
    const inputs = document.querySelectorAll('.login-card__input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'translateY(-2px)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'translateY(0)';
        });
    });

    // Social button interactions
    const socialBtns = document.querySelectorAll('.social-btn');
    
    // Google Login
    if (socialBtns[0]) {
        socialBtns[0].addEventListener('click', function(e) {
            e.preventDefault();
            handleSocialLogin('google');
        });
    }
    
    // Facebook Login
    if (socialBtns[1]) {
        socialBtns[1].addEventListener('click', function(e) {
            e.preventDefault();
            handleSocialLogin('facebook');
        });
    }
    
    // LinkedIn Login
    if (socialBtns[2]) {
        socialBtns[2].addEventListener('click', function(e) {
            e.preventDefault();
            handleSocialLogin('linkedin');
        });
    }

    function handleSocialLogin(provider) {
        // Show loading state
        const btn = event.target.closest('.social-btn');
        const originalContent = btn.innerHTML;
        btn.innerHTML = '<span style="font-size: 1rem;">...</span>';
        btn.disabled = true;
        
        // OAuth URLs (these would be your actual OAuth endpoints in production)
        const oauthUrls = {
            google: 'https://accounts.google.com/o/oauth2/v2/auth',
            facebook: 'https://www.facebook.com/v12.0/dialog/oauth',
            linkedin: 'https://www.linkedin.com/oauth/v2/authorization'
        };
        
        // In a real app, you would:
        // 1. Open OAuth popup
        // 2. Handle the callback
        // 3. Exchange code for token
        // 4. Create user session
        
        // For demo purposes, simulate OAuth flow
        const popup = window.open(
            '',
            'OAuth Login',
            'width=500,height=600,left=200,top=100'
        );
        
        if (popup) {
            // Create a nice loading screen in the popup
            popup.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>${provider.charAt(0).toUpperCase() + provider.slice(1)} Login</title>
                    <style>
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            height: 100vh;
                            margin: 0;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                        }
                        .logo {
                            font-size: 4rem;
                            margin-bottom: 20px;
                            animation: pulse 1.5s infinite;
                        }
                        @keyframes pulse {
                            0%, 100% { transform: scale(1); }
                            50% { transform: scale(1.1); }
                        }
                        h2 {
                            margin: 0 0 10px 0;
                        }
                        p {
                            opacity: 0.9;
                            margin: 0 0 30px 0;
                        }
                        .spinner {
                            width: 40px;
                            height: 40px;
                            border: 4px solid rgba(255,255,255,0.3);
                            border-top-color: white;
                            border-radius: 50%;
                            animation: spin 1s linear infinite;
                        }
                        @keyframes spin {
                            to { transform: rotate(360deg); }
                        }
                        .options {
                            margin-top: 30px;
                            display: flex;
                            flex-direction: column;
                            gap: 15px;
                            width: 300px;
                        }
                        button {
                            padding: 15px;
                            border: 2px solid white;
                            background: rgba(255,255,255,0.1);
                            color: white;
                            border-radius: 12px;
                            font-size: 1rem;
                            font-weight: 600;
                            cursor: pointer;
                            transition: all 0.3s;
                            backdrop-filter: blur(10px);
                        }
                        button:hover {
                            background: rgba(255,255,255,0.2);
                            transform: translateY(-2px);
                        }
                        .demo-note {
                            margin-top: 30px;
                            padding: 15px;
                            background: rgba(255,255,255,0.1);
                            border-radius: 8px;
                            font-size: 0.85rem;
                            max-width: 300px;
                            text-align: center;
                        }
                    </style>
                </head>
                <body>
                    <div class="logo">🔐</div>
                    <h2>${provider.charAt(0).toUpperCase() + provider.slice(1)} Login</h2>
                    <p>Choose how you want to continue</p>
                    <div class="spinner"></div>
                    <div class="options" id="options" style="display: none;">
                        <button onclick="completeLogin()">✓ Continue with ${provider.charAt(0).toUpperCase() + provider.slice(1)}</button>
                        <button onclick="window.close()">✕ Cancel</button>
                    </div>
                    <div class="demo-note">
                        <strong>Demo Mode:</strong> This is a demonstration of OAuth flow. 
                        In production, this would connect to actual ${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth.
                    </div>
                    <script>
                        setTimeout(() => {
                            document.querySelector('.spinner').style.display = 'none';
                            document.getElementById('options').style.display = 'flex';
                        }, 1500);
                        
                        function completeLogin() {
                            // Simulate successful OAuth
                            if (window.opener) {
                                window.opener.postMessage({
                                    type: 'social-login-success',
                                    provider: '${provider}',
                                    user: {
                                        name: 'Demo User',
                                        email: 'demo@${provider}.com',
                                        avatar: ''
                                    }
                                }, '*');
                            }
                            window.close();
                        }
                    </script>
                </body>
                </html>
            `);
        }
        
        // Reset button after a delay
        setTimeout(() => {
            btn.innerHTML = originalContent;
            btn.disabled = false;
        }, 3000);
    }

    // Listen for OAuth callback
    window.addEventListener('message', function(event) {
        if (event.data.type === 'social-login-success') {
            // Store user data
            const userData = {
                provider: event.data.provider,
                name: event.data.user.name,
                email: event.data.user.email,
                loginMethod: 'social',
                loginTime: new Date().toISOString()
            };
            
            // Set current user session for social login
            if (window.userSession) {
                window.userSession.setCurrentUser(event.data.user.email, event.data.user.name);
                
                const userProfile = {
                    name: event.data.user.name,
                    email: event.data.user.email,
                    avatar: event.data.user.avatar,
                    age: '',
                    gender: 'Prefer not to say',
                    bio: '',
                    goals: [],
                    xp: 15,
                    level: 'Novice',
                    streak: 0,
                    totalCompletions: 0,
                    joinDate: new Date().toISOString().split('T')[0],
                    badges: [],
                    loginMethod: 'social',
                    provider: event.data.provider
                };
                
                window.userSession.setUserData('neurohabit_profile', userProfile);
            }
            
            // Show success message
            showToast(`✓ Successfully logged in with ${event.data.provider}!`);
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        }
    });

    function showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: white;
            color: #1ed39f;
            padding: 15px 25px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            font-weight: 600;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
});

// Authentication functionality for MedPredict

// API base URL - replace with your Python backend URL
const API_BASE_URL = 'http://localhost:8000/api'; // Change this to your backend URL

// Initialize authentication
document.addEventListener('DOMContentLoaded', function() {
    setupAuthForms();
    checkExistingAuth();
});

function setupAuthForms() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
}

function checkExistingAuth() {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser && window.location.pathname.includes('index.html')) {
        const user = JSON.parse(currentUser);
        redirectToDashboard(user.role);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;
    
    if (!email || !password || !role) {
        showError('Please fill in all fields');
        return;
    }
    
    try {
        const loginData = {
            email: email,
            password: password,
            role: role
        };
        
        // Call backend API for login
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData)
        });
        
        if (response.ok) {
            const userData = await response.json();
            
            // Store user data in localStorage
            const userSession = {
                uid: userData.uid || generateUID(),
                name: userData.name || email.split('@')[0],
                email: email,
                role: role,
                token: userData.token || generateToken(),
                loginTime: new Date().toISOString()
            };
            
            localStorage.setItem('currentUser', JSON.stringify(userSession));
            localStorage.setItem('authToken', userSession.token);
            
            // Redirect to appropriate dashboard
            redirectToDashboard(role);
        } else {
            const errorData = await response.json();
            showError(errorData.message || 'Login failed. Please check your credentials.');
        }
    } catch (error) {
        console.error('Login error:', error);
        
        // Fallback for demo purposes - remove in production
        if (email && password && role) {
            const userSession = {
                uid: generateUID(),
                name: email.split('@')[0],
                email: email,
                role: role,
                token: generateToken(),
                loginTime: new Date().toISOString()
            };
            
            localStorage.setItem('currentUser', JSON.stringify(userSession));
            localStorage.setItem('authToken', userSession.token);
            redirectToDashboard(role);
        } else {
            showError('Network error. Please try again later.');
        }
    }
}

async function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const role = document.getElementById('signupRole').value;
    const licenseNumber = document.getElementById('licenseNumber').value;
    const specialization = document.getElementById('specialization').value;
    
    if (!name || !email || !password || !role) {
        showError('Please fill in all required fields');
        return;
    }
    
    if (role === 'doctor' && (!licenseNumber || !specialization)) {
        showError('License number and specialization are required for doctors');
        return;
    }
    
    if (password.length < 6) {
        showError('Password must be at least 6 characters long');
        return;
    }
    
    try {
        const signupData = {
            name: name,
            email: email,
            password: password,
            role: role,
            licenseNumber: role === 'doctor' ? licenseNumber : null,
            specialization: role === 'doctor' ? specialization : null
        };
        
        // Call backend API for signup
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(signupData)
        });
        
        if (response.ok) {
            const userData = await response.json();
            
            // Store user data in localStorage
            const userSession = {
                uid: userData.uid || generateUID(),
                name: name,
                email: email,
                role: role,
                licenseNumber: licenseNumber,
                specialization: specialization,
                token: userData.token || generateToken(),
                loginTime: new Date().toISOString()
            };
            
            localStorage.setItem('currentUser', JSON.stringify(userSession));
            localStorage.setItem('authToken', userSession.token);
            
            // Redirect to appropriate dashboard
            redirectToDashboard(role);
        } else {
            const errorData = await response.json();
            showError(errorData.message || 'Signup failed. Please try again.');
        }
    } catch (error) {
        console.error('Signup error:', error);
        
        // Fallback for demo purposes - remove in production
        const userSession = {
            uid: generateUID(),
            name: name,
            email: email,
            role: role,
            licenseNumber: licenseNumber,
            specialization: specialization,
            token: generateToken(),
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(userSession));
        localStorage.setItem('authToken', userSession.token);
        redirectToDashboard(role);
    }
}

function redirectToDashboard(role) {
    if (role === 'doctor') {
        window.location.href = 'doctor-dashboard.html';
    } else {
        window.location.href = 'user-dashboard.html';
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        
        // Hide error after 5 seconds
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    } else {
        alert(message);
    }
}

function logout() {
    // Clear user session
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    
    // Call backend logout API
    fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
            'Content-Type': 'application/json',
        }
    }).catch(error => {
        console.error('Logout API error:', error);
    });
    
    // Redirect to login page
    window.location.href = 'index.html';
}

// Utility functions
function generateUID() {
    const prefix = 'USR';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return prefix + timestamp + random;
}

function generateToken() {
    return 'token_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// Check if user is authenticated
function isAuthenticated() {
    const user = localStorage.getItem('currentUser');
    const token = localStorage.getItem('authToken');
    return user && token;
}

// Get current user data
function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

// Check user role
function hasRole(requiredRole) {
    const user = getCurrentUser();
    return user && user.role === requiredRole;
}

// Validate session
function validateSession() {
    const user = getCurrentUser();
    if (!user) return false;
    
    const loginTime = new Date(user.loginTime);
    const now = new Date();
    const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
    
    // Session expires after 24 hours
    if (hoursDiff > 24) {
        logout();
        return false;
    }
    
    return true;
}

// Export functions for use in other files
window.authUtils = {
    isAuthenticated,
    getCurrentUser,
    hasRole,
    validateSession,
    logout,
    generateUID,
    generateToken
};

// Robust authentication check for protected pages
function checkAuth(requiredRole) {
    const user = window.authUtils.getCurrentUser();
    const token = localStorage.getItem('authToken');
    
    if (!user || !token || !window.authUtils.validateSession()) {
        // Not authenticated, redirect to login
        window.location.href = 'index.html';
        return;
    }

    // --- FIX STARTS HERE ---
    // Check if the user has the required role.
    // This now supports both a single role (string) and multiple allowed roles (array).
    const hasRequiredRole = Array.isArray(requiredRole) 
        ? requiredRole.includes(user.role)
        : user.role === requiredRole;

    if (requiredRole && !hasRequiredRole) {
        // Wrong role, redirect to the correct dashboard
        alert('You do not have permission to access this page. Redirecting to your dashboard.');
        window.location.href = user.role === 'user' ? 'user-dashboard.html' : 'doctor-dashboard.html';
        return;
    }
    // --- FIX ENDS HERE ---
}
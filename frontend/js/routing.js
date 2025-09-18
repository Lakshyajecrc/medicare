// Route protection and navigation for MedPredict

// Protected routes configuration
const protectedRoutes = {
    'user-dashboard.html': 'user',
    'predictor.html': ['user', 'doctor'],
    'history.html': 'user',
    'records.html': 'user',
    'book-appointment.html': 'user',
    'doctor-dashboard.html': 'doctor',
    'user-lookup.html': 'doctor'
};

// Public routes that don't require authentication
const publicRoutes = [
    'index.html',
    ''
];

// Initialize route protection
document.addEventListener('DOMContentLoaded', function() {
    initializeRouteProtection();
});

function initializeRouteProtection() {
    const currentPage = getCurrentPageName();
    
    // Skip protection for public routes
    if (isPublicRoute(currentPage)) {
        return;
    }
    
    // Check authentication for protected routes
    if (isProtectedRoute(currentPage)) {
        const requiredRole = protectedRoutes[currentPage];
        checkAuth(requiredRole);
    }
}

function getCurrentPageName() {
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';
    return page === '' ? 'index.html' : page;
}

function isPublicRoute(page) {
    return publicRoutes.includes(page);
}

function isProtectedRoute(page) {
    return protectedRoutes.hasOwnProperty(page);
}

function checkAuth(requiredRole = null) {
    if (!window.authUtils) {
        console.error('Auth utilities not loaded');
        redirectToLogin();
        return;
    }
    
    // Check if user is authenticated
    if (!window.authUtils.isAuthenticated()) {
        redirectToLogin();
        return;
    }
    
    // Validate session
    if (!window.authUtils.validateSession()) {
        redirectToLogin();
        return;
    }
    
    // Check role-based access
    if (requiredRole) {
        const user = window.authUtils.getCurrentUser();
        
        if (Array.isArray(requiredRole)) {
            // Multiple roles allowed
            if (!requiredRole.includes(user.role)) {
                redirectToUnauthorized();
                return;
            }
        } else {
            // Single role required
            if (user.role !== requiredRole) {
                redirectToUnauthorized();
                return;
            }
        }
    }
    
    // Authentication successful
    return true;
}

function redirectToLogin() {
    if (getCurrentPageName() !== 'index.html') {
        window.location.href = 'index.html';
    // Use global checkAuth from auth.js for authentication checks
    function checkAuth(requiredRole = null) {
        if (typeof window.checkAuth === 'function') {
            window.checkAuth(requiredRole);
            return true;
        } else {
            // Fallback: redirect to login if authUtils/checkAuth not loaded
            redirectToLogin();
            return false;
        }
    }
        const user = window.authUtils.getCurrentUser();
        if (user) {
            if (user.role === 'doctor') {
                navigateTo('doctor-dashboard.html');
            } else {
                navigateTo('user-dashboard.html');
            }
        } else {
            navigateTo('index.html');
        }
    }
}

// Breadcrumb generation
function generateBreadcrumb() {
    const currentPage = getCurrentPageName();
    const user = window.authUtils.getCurrentUser();
    
    if (!user) return '';
    
    const breadcrumbMap = {
        'user-dashboard.html': [
            { text: 'Dashboard', url: 'user-dashboard.html', active: true }
        ],
        'doctor-dashboard.html': [
            { text: 'Dashboard', url: 'doctor-dashboard.html', active: true }
        ],
        'predictor.html': [
            { text: 'Dashboard', url: user.role === 'doctor' ? 'doctor-dashboard.html' : 'user-dashboard.html' },
            { text: 'Symptom Checker', url: 'predictor.html', active: true }
        ],
        'history.html': [
            { text: 'Dashboard', url: 'user-dashboard.html' },
            { text: 'Medical History', url: 'history.html', active: true }
        ],
        'records.html': [
            { text: 'Dashboard', url: 'user-dashboard.html' },
            { text: 'Medical Records', url: 'records.html', active: true }
        ],
        'book-appointment.html': [
            { text: 'Dashboard', url: 'user-dashboard.html' },
            { text: 'Book Appointment', url: 'book-appointment.html', active: true }
        ],
        'user-lookup.html': [
            { text: 'Dashboard', url: 'doctor-dashboard.html' },
            { text: 'Patient Lookup', url: 'user-lookup.html', active: true }
        ]
    };
    
    const breadcrumb = breadcrumbMap[currentPage];
    if (!breadcrumb) return '';
    
    return breadcrumb.map(item => {
        if (item.active) {
            return `<span class="breadcrumb-active">${item.text}</span>`;
        } else {
            return `<a href="${item.url}" class="breadcrumb-link">${item.text}</a>`;
        }
    }).join(' <span class="breadcrumb-separator">></span> ');
}

// Page title management
function updatePageTitle() {
    const currentPage = getCurrentPageName();
    const user = window.authUtils.getCurrentUser();
    
    const titleMap = {
        'index.html': 'Login - MedPredict',
        'user-dashboard.html': 'Patient Dashboard - MedPredict',
        'doctor-dashboard.html': 'Doctor Dashboard - MedPredict',
        'predictor.html': 'Symptom Checker - MedPredict',
        'history.html': 'Medical History - MedPredict',
        'records.html': 'Medical Records - MedPredict',
        'book-appointment.html': 'Book Appointment - MedPredict',
        'user-lookup.html': 'Patient Lookup - MedPredict'
    };
    
    const title = titleMap[currentPage] || 'MedPredict';
    document.title = title;
}

// URL parameter helpers
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

function setUrlParameter(name, value) {
    const url = new URL(window.location);
    url.searchParams.set(name, value);
    window.history.pushState({}, '', url);
}

function removeUrlParameter(name) {
    const url = new URL(window.location);
    url.searchParams.delete(name);
    window.history.pushState({}, '', url);
}

// Session monitoring
let sessionCheckInterval;

function startSessionMonitoring() {
    // Check session every 5 minutes
    sessionCheckInterval = setInterval(() => {
        if (window.authUtils && !window.authUtils.validateSession()) {
            clearInterval(sessionCheckInterval);
            alert('Your session has expired. Please log in again.');
            redirectToLogin();
        }
    }, 5 * 60 * 1000);
}

function stopSessionMonitoring() {
    if (sessionCheckInterval) {
        clearInterval(sessionCheckInterval);
        sessionCheckInterval = null;
    }
}

// Initialize session monitoring for authenticated pages
if (!isPublicRoute(getCurrentPageName())) {
    startSessionMonitoring();
}

// Handle browser back/forward buttons
window.addEventListener('popstate', function(event) {
    const currentPage = getCurrentPageName();
    if (isProtectedRoute(currentPage)) {
        const requiredRole = protectedRoutes[currentPage];
        if (!checkAuth(requiredRole)) {
            event.preventDefault();
            return false;
        }
    }
});

// Handle page visibility changes (user switches tabs)
document.addEventListener('visibilitychange', function() {
    if (!document.hidden && !isPublicRoute(getCurrentPageName())) {
        // Page became visible, check if session is still valid
        if (window.authUtils && !window.authUtils.validateSession()) {
            alert('Your session has expired. Please log in again.');
            redirectToLogin();
        }
    }
});

// Export functions for global use
window.routingUtils = {
    checkAuth,
    navigateTo,
    goBack,
    generateBreadcrumb,
    updatePageTitle,
    getUrlParameter,
    setUrlParameter,
    removeUrlParameter,
    getCurrentPageName,
    isProtectedRoute,
    isPublicRoute
};

// Initialize page title
updatePageTitle();
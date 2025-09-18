// Navigation bar functionality for MedPredict

function setupNavigation() {
    const user = window.authUtils ? window.authUtils.getCurrentUser() : null;
    if (!user) return;
    
    const navMenu = document.getElementById('navMenu');
    if (!navMenu) return;
    
    // Generate navigation based on user role
    const navItems = generateNavItems(user.role);
    navMenu.innerHTML = navItems;
    
    // Set active navigation item
    setActiveNavItem();
    
    // Add logout functionality
    const logoutBtn = navMenu.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

function generateNavItems(role) {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    let navItems = '';
    
    if (role === 'user') {
        navItems = `
            <a href="user-dashboard.html" class="nav-link ${currentPage === 'user-dashboard.html' ? 'active' : ''}">Dashboard</a>
            <a href="predictor.html" class="nav-link ${currentPage === 'predictor.html' ? 'active' : ''}">Symptom Checker</a>
            <a href="history.html" class="nav-link ${currentPage === 'history.html' ? 'active' : ''}">History</a>
            <a href="records.html" class="nav-link ${currentPage === 'records.html' ? 'active' : ''}">Records</a>
            <a href="book-appointment.html" class="nav-link ${currentPage === 'book-appointment.html' ? 'active' : ''}">Book Appointment</a>
            <button onclick="logout()" class="logout-btn">Logout</button>
        `;
    } else if (role === 'doctor') {
        navItems = `
            <a href="doctor-dashboard.html" class="nav-link ${currentPage === 'doctor-dashboard.html' ? 'active' : ''}">Dashboard</a>
            <a href="user-lookup.html" class="nav-link ${currentPage === 'user-lookup.html' ? 'active' : ''}">Patient Lookup</a>
            <a href="predictor.html" class="nav-link ${currentPage === 'predictor.html' ? 'active' : ''}">Symptom Checker</a>
            <button onclick="logout()" class="logout-btn">Logout</button>
        `;
    }
    
    return navItems;
}

function setActiveNavItem() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        if (window.authUtils) {
            window.authUtils.logout();
        } else {
            // Fallback logout
            localStorage.removeItem('currentUser');
            localStorage.removeItem('authToken');
            window.location.href = 'index.html';
        }
    }
}

// Mobile navigation toggle
function toggleMobileNav() {
    const navMenu = document.getElementById('navMenu');
    if (navMenu) {
        navMenu.classList.toggle('mobile-open');
    }
}

// Add mobile menu button if needed
function addMobileMenuButton() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    
    // Check if mobile menu button already exists
    if (navbar.querySelector('.mobile-menu-btn')) return;
    
    const mobileBtn = document.createElement('button');
    mobileBtn.className = 'mobile-menu-btn';
    mobileBtn.innerHTML = '☰';
    mobileBtn.addEventListener('click', toggleMobileNav);
    
    // Insert before nav-menu
    const navMenu = navbar.querySelector('.nav-menu');
    if (navMenu) {
        navbar.insertBefore(mobileBtn, navMenu);
    }
}

// User profile dropdown
function createUserProfileDropdown() {
    const user = window.authUtils ? window.authUtils.getCurrentUser() : null;
    if (!user) return '';
    
    return `
        <div class="user-profile-dropdown">
            <button class="profile-btn" onclick="toggleProfileDropdown()">
                <span class="user-avatar">${user.name.charAt(0).toUpperCase()}</span>
                <span class="user-name">${user.name}</span>
                <span class="dropdown-arrow">▼</span>
            </button>
            <div class="profile-dropdown-menu" id="profileDropdown">
                <div class="profile-info">
                    <div class="profile-name">${user.name}</div>
                    <div class="profile-email">${user.email}</div>
                    <div class="profile-role">${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</div>
                </div>
                <hr>
                <a href="#" onclick="showProfile()" class="dropdown-item">
                    <span class="dropdown-icon">👤</span>
                    Profile Settings
                </a>
                <a href="#" onclick="showNotifications()" class="dropdown-item">
                    <span class="dropdown-icon">🔔</span>
                    Notifications
                </a>
                <a href="#" onclick="showHelp()" class="dropdown-item">
                    <span class="dropdown-icon">❓</span>
                    Help & Support
                </a>
                <hr>
                <a href="#" onclick="handleLogout()" class="dropdown-item logout-item">
                    <span class="dropdown-icon">🚪</span>
                    Logout
                </a>
            </div>
        </div>
    `;
}

function toggleProfileDropdown() {
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('profileDropdown');
    const profileBtn = document.querySelector('.profile-btn');
    
    if (dropdown && profileBtn && !profileBtn.contains(event.target)) {
        dropdown.classList.remove('show');
    }
});

// Profile-related functions
function showProfile() {
    alert('Profile settings feature coming soon!');
    toggleProfileDropdown();
}

function showNotifications() {
    alert('Notifications feature coming soon!');
    toggleProfileDropdown();
}

function showHelp() {
    alert('Help & support feature coming soon!');
    toggleProfileDropdown();
}

// Breadcrumb navigation
function updateBreadcrumb() {
    const breadcrumbContainer = document.querySelector('.breadcrumb');
    if (!breadcrumbContainer) return;
    
    if (window.routingUtils) {
        const breadcrumbHTML = window.routingUtils.generateBreadcrumb();
        breadcrumbContainer.innerHTML = breadcrumbHTML;
    }
}

// Search functionality in navigation
function addSearchToNav() {
    const navMenu = document.getElementById('navMenu');
    if (!navMenu) return;
    
    const user = window.authUtils ? window.authUtils.getCurrentUser() : null;
    if (!user) return;
    
    const searchHTML = `
        <div class="nav-search">
            <input type="text" placeholder="Search..." class="nav-search-input" id="navSearchInput">
            <button class="nav-search-btn" onclick="performNavSearch()">🔍</button>
        </div>
    `;
    
    // Insert search before logout button
    const logoutBtn = navMenu.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.insertAdjacentHTML('beforebegin', searchHTML);
    }
}

function performNavSearch() {
    const searchInput = document.getElementById('navSearchInput');
    if (!searchInput) return;
    
    const query = searchInput.value.trim();
    if (!query) return;
    
    // Simple search routing based on keywords
    const searchRoutes = {
        'symptom': 'predictor.html',
        'symptoms': 'predictor.html',
        'predict': 'predictor.html',
        'history': 'history.html',
        'medical': 'history.html',
        'record': 'records.html',
        'records': 'records.html',
        'document': 'records.html',
        'appointment': 'book-appointment.html',
        'book': 'book-appointment.html',
        'schedule': 'book-appointment.html',
        'patient': 'user-lookup.html',
        'lookup': 'user-lookup.html',
        'search': 'user-lookup.html'
    };
    
    const lowerQuery = query.toLowerCase();
    for (const [keyword, route] of Object.entries(searchRoutes)) {
        if (lowerQuery.includes(keyword)) {
            if (window.routingUtils) {
                window.routingUtils.navigateTo(route);
            } else {
                window.location.href = route;
            }
            return;
        }
    }
    
    // If no specific route found, show search results
    alert(`No specific page found for "${query}". Try searching within the current page.`);
    searchInput.value = '';
}

// Keyboard shortcuts for navigation
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(event) {
        // Only handle shortcuts when not typing in input fields
        if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
            return;
        }
        
        const user = window.authUtils ? window.authUtils.getCurrentUser() : null;
        if (!user) return;
        
        // Ctrl/Cmd + key combinations
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case 'h': // Home/Dashboard
                    event.preventDefault();
                    const dashboardUrl = user.role === 'doctor' ? 'doctor-dashboard.html' : 'user-dashboard.html';
                    if (window.routingUtils) {
                        window.routingUtils.navigateTo(dashboardUrl);
                    } else {
                        window.location.href = dashboardUrl;
                    }
                    break;
                case 's': // Symptom checker
                    event.preventDefault();
                    if (window.routingUtils) {
                        window.routingUtils.navigateTo('predictor.html');
                    } else {
                        window.location.href = 'predictor.html';
                    }
                    break;
                case 'r': // Records (for users)
                    if (user.role === 'user') {
                        event.preventDefault();
                        if (window.routingUtils) {
                            window.routingUtils.navigateTo('records.html');
                        } else {
                            window.location.href = 'records.html';
                        }
                    }
                    break;
                case 'l': // Patient lookup (for doctors)
                    if (user.role === 'doctor') {
                        event.preventDefault();
                        if (window.routingUtils) {
                            window.routingUtils.navigateTo('user-lookup.html');
                        } else {
                            window.location.href = 'user-lookup.html';
                        }
                    }
                    break;
            }
        }
        
        // ESC key to close modals/dropdowns
        if (event.key === 'Escape') {
            const dropdown = document.getElementById('profileDropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
            
            // Close any open modals
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (modal.style.display === 'block') {
                    modal.style.display = 'none';
                }
            });
        }
    });
}

// Initialize navigation features
document.addEventListener('DOMContentLoaded', function() {
    // Add mobile menu button for responsive design
    addMobileMenuButton();
    
    // Setup keyboard shortcuts
    setupKeyboardShortcuts();
    
    // Update breadcrumb if container exists
    updateBreadcrumb();
});

// Responsive navigation handling
function handleResponsiveNav() {
    const navbar = document.querySelector('.navbar');
    const navMenu = document.getElementById('navMenu');
    
    if (!navbar || !navMenu) return;
    
    function checkScreenSize() {
        if (window.innerWidth <= 768) {
            navbar.classList.add('mobile');
            navMenu.classList.add('mobile-nav');
        } else {
            navbar.classList.remove('mobile');
            navMenu.classList.remove('mobile-nav', 'mobile-open');
        }
    }
    
    // Check on load and resize
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
}

// Initialize responsive navigation
handleResponsiveNav();

// Export functions for global use
window.navUtils = {
    setupNavigation,
    setActiveNavItem,
    toggleMobileNav,
    toggleProfileDropdown,
    updateBreadcrumb,
    performNavSearch,
    handleLogout
};
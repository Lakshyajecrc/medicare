// API integration functions for MedPredict backend

// Configuration
const API_CONFIG = {
    baseURL: 'http://localhost:8000/api', // Change this to your Python backend URL
    timeout: 30000, // 30 seconds
    retries: 3
};

// Helper function to get auth headers
function getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
}

// Generic API request function with retry logic
async function apiRequest(endpoint, options = {}) {
    const url = `${API_CONFIG.baseURL}${endpoint}`;
    const config = {
        headers: getAuthHeaders(),
        ...options
    };

    for (let attempt = 1; attempt <= API_CONFIG.retries; attempt++) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (response.ok) {
                const data = await response.json();
                return data;
            } else if (response.status === 401) {
                // Unauthorized - redirect to login
                if (window.authUtils) {
                    window.authUtils.logout();
                }
                throw new Error('Unauthorized access');
            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP ${response.status}`);
            }
        } catch (error) {
            if (attempt === API_CONFIG.retries) {
                console.error(`API request failed after ${API_CONFIG.retries} attempts:`, error);
                
                // Return mock data for demo purposes
                return getMockData(endpoint, options.method || 'GET');
            }
            
            // Wait before retry (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
    }
}

// Mock data for demo purposes when backend is not available
function getMockData(endpoint, method) {
    console.log(`Using mock data for ${method} ${endpoint}`);
    
    // Mock responses based on endpoint
    if (endpoint.includes('/symptoms/predict')) {
        return {
            predictions: [
                {
                    condition: 'Common Cold',
                    confidence: 0.85,
                    description: 'A viral infection of the upper respiratory tract',
                    recommendation: 'Rest, hydration, and over-the-counter medications for symptom relief'
                },
                {
                    condition: 'Seasonal Allergies',
                    confidence: 0.65,
                    description: 'Allergic reaction to environmental allergens',
                    recommendation: 'Antihistamines and avoiding known allergens'
                },
                {
                    condition: 'Flu (Influenza)',
                    confidence: 0.45,
                    description: 'Viral infection affecting the respiratory system',
                    recommendation: 'Rest, fluids, and antiviral medications if diagnosed early'
                }
            ],
            timestamp: new Date().toISOString()
        };
    }
    
    if (endpoint.includes('/users/') && endpoint.includes('/history')) {
        return [
            {
                id: 'HIST001',
                title: 'Symptom Check - Headache',
                type: 'predictions',
                date: '2024-01-10T10:30:00Z',
                summary: 'AI analysis for headache and fatigue symptoms',
                content: 'Patient reported headache and fatigue. AI suggested possible causes.',
                symptoms: 'Headache, fatigue, mild fever',
                recommendations: 'Rest and monitor symptoms'
            },
            {
                id: 'HIST002',
                title: 'Consultation with Dr. Smith',
                type: 'consultations',
                date: '2024-01-08T14:15:00Z',
                summary: 'Regular check-up appointment',
                content: 'Routine examination completed. All vitals normal.',
                doctor: 'Dr. Smith'
            }
        ];
    }
    
    if (endpoint.includes('/doctors/available')) {
        return [
            {
                id: 'DOC001',
                name: 'Dr. Sarah Johnson',
                specialty: 'general',
                location: 'downtown',
                rating: 4.8,
                experience: '15 years',
                image: '👩‍⚕️',
                nextAvailable: '2024-01-15'
            },
            {
                id: 'DOC002',
                name: 'Dr. Michael Chen',
                specialty: 'cardiology',
                location: 'northside',
                rating: 4.9,
                experience: '12 years',
                image: '👨‍⚕️',
                nextAvailable: '2024-01-16'
            }
        ];
    }
    
    // Default empty response
    return {};
}

// Authentication API functions
async function loginUser(credentials) {
    return await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    });
}

async function signupUser(userData) {
    return await apiRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
}

async function logoutUser() {
    return await apiRequest('/auth/logout', {
        method: 'POST'
    });
}

// Symptom prediction API functions
async function submitSymptoms(symptomData) {
    return await apiRequest('/symptoms/predict', {
        method: 'POST',
        body: JSON.stringify(symptomData)
    });
}

async function savePredictionToHistory(predictionData) {
    return await apiRequest('/predictions/save', {
        method: 'POST',
        body: JSON.stringify(predictionData)
    });
}

// User data API functions
async function fetchUserProfile(userId) {
    return await apiRequest(`/users/${userId}/profile`);
}

async function updateUserProfile(userId, profileData) {
    return await apiRequest(`/users/${userId}/profile`, {
        method: 'PUT',
        body: JSON.stringify(profileData)
    });
}

// Fetch user's recent activity
async function fetchUserActivity(userId) {
    // --- ADD THIS CHECK ---
    if (!userId) {
        console.error("fetchUserActivity requires a userId.");
        // Return an empty array to prevent breaking the UI
        return []; 
    }
    return apiRequest(`/users/${userId}/activity`);
}

async function fetchUserMedicalHistory(userId) {
    return await apiRequest(`/users/${userId}/history`);
}

async function fetchUserMedicalRecords(userId) {
    return await apiRequest(`/users/${userId}/records`);
}

// Doctor API functions
async function fetchAvailableDoctors() {
    return await apiRequest('/doctors/available');
}

// Fetch statistics for a doctor's dashboard
async function fetchDoctorStats(doctorId) {
    // --- ADD THIS CHECK ---
    if (!doctorId) {
        console.error("fetchDoctorStats requires a doctorId.");
        // Return an empty object to prevent breaking the UI
        return {};
    }
    return apiRequest(`/doctors/${doctorId}/stats`);
}

async function fetchRecentPatients(doctorId) {
    return await apiRequest(`/doctors/${doctorId}/patients/recent`);
}

// Patient lookup API functions
async function fetchPatientByUID(uid) {
    return await apiRequest(`/patients/${uid}`);
}

async function fetchPatientHistory(uid) {
    return await apiRequest(`/patients/${uid}/history`);
}

async function fetchPatientPredictions(uid) {
    return await apiRequest(`/patients/${uid}/predictions`);
}

async function fetchPatientRecords(uid) {
    return await apiRequest(`/patients/${uid}/records`);
}

async function fetchPatientAppointments(uid) {
    return await apiRequest(`/patients/${uid}/appointments`);
}

async function addClinicalNote(noteData) {
    return await apiRequest('/clinical-notes', {
        method: 'POST',
        body: JSON.stringify(noteData)
    });
}

// Medical records API functions
async function uploadMedicalRecord(recordData) {
    return await apiRequest('/medical-records/upload', {
        method: 'POST',
        body: JSON.stringify(recordData)
    });
}

async function deleteMedicalRecord(recordId) {
    return await apiRequest(`/medical-records/${recordId}`, {
        method: 'DELETE'
    });
}

// Appointment API functions
async function createAppointment(appointmentData) {
    return await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify(appointmentData)
    });
}

async function fetchUserAppointments(userId) {
    return await apiRequest(`/users/${userId}/appointments`);
}

async function updateAppointment(appointmentId, updateData) {
    return await apiRequest(`/appointments/${appointmentId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
    });
}

async function cancelAppointment(appointmentId) {
    return await apiRequest(`/appointments/${appointmentId}/cancel`, {
        method: 'POST'
    });
}

// Health metrics API functions
async function submitHealthMetrics(userId, metricsData) {
    return await apiRequest(`/users/${userId}/health-metrics`, {
        method: 'POST',
        body: JSON.stringify(metricsData)
    });
}

async function fetchHealthMetrics(userId, timeRange = '30d') {
    return await apiRequest(`/users/${userId}/health-metrics?range=${timeRange}`);
}

// Notification API functions
async function fetchNotifications(userId) {
    return await apiRequest(`/users/${userId}/notifications`);
}

async function markNotificationRead(notificationId) {
    return await apiRequest(`/notifications/${notificationId}/read`, {
        method: 'POST'
    });
}

// Search API functions
async function searchPatients(query, filters = {}) {
    const params = new URLSearchParams({
        q: query,
        ...filters
    });
    return await apiRequest(`/patients/search?${params}`);
}

async function searchMedicalRecords(userId, query) {
    return await apiRequest(`/users/${userId}/records/search?q=${encodeURIComponent(query)}`);
}

// Analytics API functions
async function fetchDashboardAnalytics(userId, role) {
    return await apiRequest(`/analytics/dashboard?userId=${userId}&role=${role}`);
}

async function fetchSymptomTrends(timeRange = '30d') {
    return await apiRequest(`/analytics/symptoms/trends?range=${timeRange}`);
}

// File upload helper
async function uploadFile(file, endpoint) {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('authToken');
    
    try {
        const response = await fetch(`${API_CONFIG.baseURL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Authorization': token ? `Bearer ${token}` : ''
            },
            body: formData
        });
        
        if (response.ok) {
            return await response.json();
        } else {
            throw new Error(`Upload failed: ${response.statusText}`);
        }
    } catch (error) {
        console.error('File upload error:', error);
        throw error;
    }
}

// WebSocket connection for real-time updates
class MedPredictWebSocket {
    constructor() {
        this.ws = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectInterval = 5000;
    }
    
    connect() {
        const token = localStorage.getItem('authToken');
        if (!token) return;
        
        const wsUrl = API_CONFIG.baseURL.replace('http', 'ws') + '/ws';
        
        try {
            this.ws = new WebSocket(`${wsUrl}?token=${token}`);
            
            this.ws.onopen = () => {
                console.log('WebSocket connected');
                this.reconnectAttempts = 0;
            };
            
            this.ws.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleMessage(data);
            };
            
            this.ws.onclose = () => {
                console.log('WebSocket disconnected');
                this.attemptReconnect();
            };
            
            this.ws.onerror = (error) => {
                console.error('WebSocket error:', error);
            };
        } catch (error) {
            console.error('WebSocket connection failed:', error);
        }
    }
    
    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            setTimeout(() => {
                console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
                this.connect();
            }, this.reconnectInterval);
        }
    }
    
    handleMessage(data) {
        // Handle different types of real-time messages
        switch (data.type) {
            case 'notification':
                this.showNotification(data.payload);
                break;
            case 'appointment_update':
                this.handleAppointmentUpdate(data.payload);
                break;
            case 'prediction_complete':
                this.handlePredictionComplete(data.payload);
                break;
            default:
                console.log('Unknown message type:', data.type);
        }
    }
    
    showNotification(notification) {
        // Show browser notification if permission granted
        if (Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/favicon.png'
            });
        }
    }
    
    handleAppointmentUpdate(appointment) {
        // Update appointment UI if on relevant page
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'book-appointment.html' || currentPage === 'user-dashboard.html') {
            // Refresh appointment data
            console.log('Appointment updated:', appointment);
        }
    }
    
    handlePredictionComplete(prediction) {
        // Handle completed prediction
        console.log('Prediction completed:', prediction);
    }
    
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }
}

// Initialize WebSocket connection for authenticated users
let wsConnection = null;

function initializeWebSocket() {
    if (window.authUtils && window.authUtils.isAuthenticated()) {
        wsConnection = new MedPredictWebSocket();
        wsConnection.connect();
    }
}

// Cleanup WebSocket on page unload
window.addEventListener('beforeunload', () => {
    if (wsConnection) {
        wsConnection.disconnect();
    }
});

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Initialize API features
document.addEventListener('DOMContentLoaded', () => {
    initializeWebSocket();
    requestNotificationPermission();
});

// Export all API functions
window.apiUtils = {
    // Auth
    loginUser,
    signupUser,
    logoutUser,
    
    // Symptoms
    submitSymptoms,
    savePredictionToHistory,
    
    // User data
    fetchUserProfile,
    updateUserProfile,
    fetchUserActivity,
    fetchUserMedicalHistory,
    fetchUserMedicalRecords,
    
    // Doctor functions
    fetchAvailableDoctors,
    fetchDoctorStats,
    fetchRecentPatients,
    
    // Patient lookup
    fetchPatientByUID,
    fetchPatientHistory,
    fetchPatientPredictions,
    fetchPatientRecords,
    fetchPatientAppointments,
    addClinicalNote,
    
    // Medical records
    uploadMedicalRecord,
    deleteMedicalRecord,
    
    // Appointments
    createAppointment,
    fetchUserAppointments,
    updateAppointment,
    cancelAppointment,
    
    // Health metrics
    submitHealthMetrics,
    fetchHealthMetrics,
    
    // Notifications
    fetchNotifications,
    markNotificationRead,
    
    // Search
    searchPatients,
    searchMedicalRecords,
    
    // Analytics
    fetchDashboardAnalytics,
    fetchSymptomTrends,
    
    // File upload
    uploadFile,
    
    // WebSocket
    initializeWebSocket,
    
    // Utility
    apiRequest,
    getAuthHeaders
};
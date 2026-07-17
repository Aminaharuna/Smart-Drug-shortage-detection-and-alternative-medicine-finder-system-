/**
 * Authentication Helpers
 * Include this file in all protected pages: <script src="../javascript/auth-helpers.js"></script>
 */

const API_BASE_URL = 'http://127.0.0.1:8000/api';

/**
 * Check if user is authenticated
 * @returns {boolean} - True if authenticated, false otherwise (redirects to login on fail)
 */
function checkAuthentication() {
    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
        alert('Please login first');
        window.location.href = '../html/login.html';
        return false;
    }
    return true;
}

/**
 * Check if user has required role
 * @param {string} requiredRole - The role that is required
 * @returns {boolean} - True if user has the role, false otherwise (redirects on fail)
 */
function checkRole(requiredRole) {
    const userRole = localStorage.getItem('currentUserRole');
    if (userRole !== requiredRole) {
        alert(`Access denied. Required role: ${requiredRole}`);
        window.location.href = '../html/login.html';
        return false;
    }
    return true;
}

/**
 * Check if user has one of multiple roles
 * @param {array} allowedRoles - Array of allowed roles
 * @returns {boolean} - True if user has one of the roles
 */
function checkRoles(allowedRoles) {
    const userRole = localStorage.getItem('currentUserRole');
    if (!allowedRoles.includes(userRole)) {
        alert(`Access denied. Allowed roles: ${allowedRoles.join(', ')}`);
        window.location.href = '../html/login.html';
        return false;
    }
    return true;
}

/**
 * Make an authenticated API request
 * @param {string} endpoint - API endpoint (e.g., '/drugs/', '/orders/1/')
 * @param {object} options - Fetch options (method, body, headers, etc.)
 * @returns {Promise} - Response data or null on error
 */
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('authToken');

    if (!token) {
        alert('Authentication token not found. Please login again.');
        window.location.href = '../html/login.html';
        return null;
    }

    const defaultHeaders = {
        'Authorization': `Token ${token}`,
        'Content-Type': 'application/json'
    };

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers
        }
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

        // Handle 401 Unauthorized - token expired
        if (response.status === 401) {
            console.warn('Authentication token expired');
            localStorage.clear();
            alert('Your session has expired. Please login again.');
            window.location.href = '../html/login.html';
            return null;
        }

        // Handle other errors
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.detail ||
                errorData.message ||
                `API Error: ${response.status} ${response.statusText}`;
            throw new Error(errorMessage);
        }

        // Return empty object for 204 No Content
        if (response.status === 204) {
            return {};
        }

        return await response.json();
    } catch (error) {
        console.error('API Request Error:', {
            endpoint,
            message: error.message,
            timestamp: new Date().toISOString()
        });
        throw error;
    }
}

/**
 * Get current user information from localStorage
 * @returns {object} - User object with id, name, role, email
 */
function getCurrentUser() {
    return {
        id: localStorage.getItem('currentUserId'),
        name: localStorage.getItem('currentUserName'),
        role: localStorage.getItem('currentUserRole'),
        email: localStorage.getItem('currentUserEmail'),
        token: localStorage.getItem('authToken')
    };
}

/**
 * Display current user information in the DOM
 * @param {string} nameElementId - ID of element to display name
 * @param {string} roleElementId - ID of element to display role (optional)
 * @param {string} emailElementId - ID of element to display email (optional)
 */
function displayUserInfo(nameElementId, roleElementId = null, emailElementId = null) {
    const user = getCurrentUser();

    if (nameElementId) {
        const nameElement = document.getElementById(nameElementId);
        if (nameElement) nameElement.textContent = user.name || 'User';
    }

    if (roleElementId) {
        const roleElement = document.getElementById(roleElementId);
        if (roleElement) roleElement.textContent = user.role || 'N/A';
    }

    if (emailElementId) {
        const emailElement = document.getElementById(emailElementId);
        if (emailElement) emailElement.textContent = user.email || 'N/A';
    }
}

/**
 * Logout user - clears all stored data and redirects to login
 */
async function logout() {
    const token = localStorage.getItem('authToken');

    // Call logout endpoint to invalidate token on server
    if (token) {
        try {
            await apiRequest('/users/logout/', { method: 'POST' });
        } catch (error) {
            console.warn('Logout API call failed:', error);
            // Continue with local logout anyway
        }
    }

    // Clear all stored data
    localStorage.clear();

    // Redirect to login
    window.location.href = '../html/login.html';
}

/**
 * Format API response errors for display
 * @param {object} errorData - Error response from API
 * @returns {string} - Formatted error message
 */
function formatApiError(errorData) {
    if (typeof errorData === 'string') {
        return errorData;
    }

    if (errorData.detail) {
        return errorData.detail;
    }

    // Handle validation errors (field-level errors)
    if (typeof errorData === 'object') {
        const messages = [];
        for (const [field, errors] of Object.entries(errorData)) {
            if (Array.isArray(errors)) {
                messages.push(`${field}: ${errors[0]}`);
            } else {
                messages.push(`${field}: ${errors}`);
            }
        }
        return messages.join('\n') || 'An error occurred';
    }

    return 'An error occurred';
}

/**
 * Handle API errors with user-friendly messages
 * @param {Error} error - Error object
 * @param {string} defaultMessage - Default message if error details unavailable
 */
function handleApiError(error, defaultMessage = 'An error occurred') {
    console.error('API Error:', error);
    alert(error.message || defaultMessage);
}

/**
 * Show loading state on a button
 * @param {string} buttonId - Button element ID
 * @param {boolean} isLoading - Loading state
 * @param {string} loadingText - Text to show while loading
 */
function setButtonLoading(buttonId, isLoading, loadingText = 'Loading...') {
    const button = document.getElementById(buttonId);
    if (!button) return;

    if (isLoading) {
        button.disabled = true;
        button.dataset.originalText = button.textContent;
        button.textContent = loadingText;
    } else {
        button.disabled = false;
        button.textContent = button.dataset.originalText || 'Submit';
    }
}

/**
 * Show/hide loading spinner
 * @param {string} spinnerId - Spinner element ID
 * @param {boolean} show - Show or hide spinner
 */
function setSpinnerVisibility(spinnerId, show = true) {
    const spinner = document.getElementById(spinnerId);
    if (!spinner) return;

    if (show) {
        spinner.style.display = 'block';
    } else {
        spinner.style.display = 'none';
    }
}

/**
 * Validate form data (basic validation)
 * @param {object} data - Form data to validate
 * @param {array} requiredFields - Array of required field names
 * @returns {boolean} - True if valid
 */
function validateFormData(data, requiredFields = []) {
    for (const field of requiredFields) {
        if (!data[field] || data[field].toString().trim() === '') {
            alert(`${field} is required`);
            return false;
        }
    }
    return true;
}

/**
 * Make API request with loading state
 * @param {string} endpoint - API endpoint
 * @param {string} buttonId - Button element ID to show loading state
 * @param {object} options - Fetch options
 * @returns {Promise} - API response
 */
async function apiRequestWithLoading(endpoint, buttonId, options = {}) {
    try {
        setButtonLoading(buttonId, true);
        const response = await apiRequest(endpoint, options);
        setButtonLoading(buttonId, false);
        return response;
    } catch (error) {
        setButtonLoading(buttonId, false);
        throw error;
    }
}

/**
 * Common page initialization for protected pages
 * @param {string} requiredRole - Role required to access (optional)
 * @param {function} onSuccess - Callback function on successful auth check
 */
function initProtectedPage(requiredRole = null, onSuccess = null) {
    // Check authentication
    if (!checkAuthentication()) {
        return;
    }

    // Check role if specified
    if (requiredRole && !checkRole(requiredRole)) {
        return;
    }

    // Display user info
    displayUserInfo('userName', 'userRole');

    // Call success callback if provided
    if (onSuccess && typeof onSuccess === 'function') {
        onSuccess();
    }
}

/**
 * Example usage in your dashboard pages:
 * 
 * window.addEventListener('DOMContentLoaded', function() {
 *     initProtectedPage('Patient', loadUserDashboard);
 * });
 * 
 * async function loadUserDashboard() {
 *     try {
 *         const drugs = await apiRequest('/drugs/');
 *         displayDrugs(drugs);
 *     } catch (error) {
 *         handleApiError(error, 'Failed to load drugs');
 *     }
 * }
 */

// Make logout globally available
window.logout = logout;

console.log('Auth helpers loaded successfully');

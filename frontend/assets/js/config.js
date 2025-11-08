/**
 * Frontend Configuration - FIXED
 */
window.APP_CONFIG = {
    API_BASE_URL: 'http://localhost/ecommerce1_updated/backend/api.php',
    AUTH_API_URL: 'http://localhost/ecommerce1_updated/backend/register.php',
    DEBUG: true
};

window.Utils = {
    isLoggedIn() {
        return localStorage.getItem('isLoggedIn') === 'true';
    },
    
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },
    
    showMessage(message, type = 'info') {
        const alert = document.createElement('div');
        alert.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 9999;
            max-width: 500px;
            background-color: ${type === 'success' ? '#d4edda' : 
                            type === 'error' ? '#f8d7da' : 
                            type === 'warning' ? '#fff3cd' : '#d1ecf1'};
            color: ${type === 'success' ? '#155724' : 
                   type === 'error' ? '#721c24' : 
                   type === 'warning' ? '#856404' : '#0c5460'};
            border: 1px solid ${type === 'success' ? '#c3e6cb' : 
                              type === 'error' ? '#f5c6cb' : 
                              type === 'warning' ? '#ffeaa7' : '#bee5eb'};
        `;
        alert.textContent = message;
        document.body.appendChild(alert);
        
        setTimeout(() => {
            if (alert.parentNode) alert.parentNode.removeChild(alert);
        }, 3000);
    }
};

console.log('✅ Config loaded:', window.APP_CONFIG);
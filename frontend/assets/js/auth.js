/**
 * Authentication Manager - SIMPLIFIED WORKING VERSION
 */
class AuthManager {
    constructor() {
        this.isLoggedIn = false;
        this.user = null;
    }

    init() {
        this.checkAuthStatus();
        this.setupAuthUI();
        console.log('✅ Auth manager initialized');
    }

    async checkAuthStatus() {
        try {
            const response = await this.apiCall('check_auth');
            
            if (response.success && response.is_logged_in) {
                this.isLoggedIn = true;
                this.user = response.user;
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('user', JSON.stringify(response.user));
            } else {
                this.isLoggedIn = false;
                this.user = null;
                localStorage.setItem('isLoggedIn', 'false');
                localStorage.removeItem('user');
            }
            
            this.updateUI();
        } catch (error) {
            console.error('Auth check failed:', error);
            this.fallbackAuthCheck();
        }
    }

    fallbackAuthCheck() {
        const storedAuth = localStorage.getItem('isLoggedIn');
        const storedUser = localStorage.getItem('user');
        
        if (storedAuth === 'true' && storedUser) {
            this.isLoggedIn = true;
            this.user = JSON.parse(storedUser);
        } else {
            this.isLoggedIn = false;
            this.user = null;
        }
        this.updateUI();
    }

    setupAuthUI() {
        // This will be handled by the main app
        this.updateUI();
    }

    updateUI() {
        const authButtons = document.getElementById('auth-buttons');
        const userMenu = document.getElementById('user-menu');
        const userName = document.getElementById('user-name');

        if (authButtons) authButtons.style.display = this.isLoggedIn ? 'none' : 'flex';
        if (userMenu) userMenu.style.display = this.isLoggedIn ? 'block' : 'none';
        if (userName && this.user) {
            userName.textContent = this.user.first_name || this.user.username;
        }
    }

    async apiCall(action, data = {}) {
        try {
            const response = await fetch(`http://localhost/ecommerce1_updated/backend/register.php?action=${action}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`Auth API call failed:`, error);
            throw error;
        }
    }

    async logout() {
        try {
            await this.apiCall('logout');
        } catch (error) {
            console.error('Logout API call failed:', error);
        } finally {
            this.isLoggedIn = false;
            this.user = null;
            localStorage.setItem('isLoggedIn', 'false');
            localStorage.removeItem('user');
            this.updateUI();
            window.location.href = 'index.html';
        }
    }

    getUser() {
        return this.user;
    }

    isAuthenticated() {
        return this.isLoggedIn;
    }
}

// Initialize auth manager
const authManager = new AuthManager();
document.addEventListener('DOMContentLoaded', () => authManager.init());
window.authManager = authManager;
/**
 * Fixed Authentication Handler
 * Correct paths and error handling
 */
class AuthManager {
    constructor() {
        // Use relative path when both frontend/backend are on same domain
        this.apiUrl = 'http://localhost/ecommerce1_updated/backend/register.php';
        // OR full path:
        // this.apiUrl = 'http://localhost/ecommerce1/backend/register.php';
        this.isLoginForm = false;
        this.init();
    }

    init() {
        this.registerForm = document.getElementById('registerForm');
        this.loginForm = document.getElementById('loginForm');
        this.switchForm = document.getElementById('switchForm');
        this.switchText = document.getElementById('switchText');
        this.alert = document.getElementById('alert');
        
        // Event listeners
        this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        this.switchForm.addEventListener('click', (e) => this.toggleForm(e));
        
        console.log('AuthManager initialized with API:', this.apiUrl);
    }

    toggleForm(e) {
        e.preventDefault();
        this.isLoginForm = !this.isLoginForm;
        
        if (this.isLoginForm) {
            this.registerForm.style.display = 'none';
            this.loginForm.style.display = 'block';
            this.switchText.textContent = "Don't have an account?";
            this.switchForm.textContent = 'Register here';
        } else {
            this.registerForm.style.display = 'block';
            this.loginForm.style.display = 'none';
            this.switchText.textContent = 'Already have an account?';
            this.switchForm.textContent = 'Login here';
        }
        
        this.hideAlert();
    }

    async handleRegister(e) {
        e.preventDefault();
        this.hideAlert();
        
        const formData = new FormData(this.registerForm);
        const data = {
            first_name: formData.get('first_name').trim(),
            last_name: formData.get('last_name').trim(),
            username: formData.get('username').trim(),
            email: formData.get('email').trim(),
            password: formData.get('password')
        };

        // Validation
        if (!this.validateRegistration(data)) {
            return;
        }

        this.setLoading('register', true);

        try {
            const response = await this.apiCall('register', data);
            
            if (response.success) {
                this.showAlert(response.message, 'success');
                this.registerForm.reset();
                
                // Auto-switch to login after successful registration
                setTimeout(() => {
                    if (!this.isLoginForm) {
                        this.toggleForm({ preventDefault: () => {} });
                    }
                }, 2000);
            } else {
                this.showAlert(response.message, 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showAlert('Registration failed. Please try again.', 'error');
        } finally {
            this.setLoading('register', false);
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        this.hideAlert();
        
        const formData = new FormData(this.loginForm);
        const data = {
            username: formData.get('username').trim(),
            password: formData.get('password')
        };

        if (!data.username || !data.password) {
            this.showAlert('Username and password are required', 'error');
            return;
        }

        this.setLoading('login', true);

        try {
            const response = await this.apiCall('login', data);
            
            if (response.success) {
                this.showAlert('Login successful! Redirecting...', 'success');
                
                // Store user data
                localStorage.setItem('user', JSON.stringify(response.user));
                localStorage.setItem('isLoggedIn', 'true');
                
                // Redirect to home page
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                this.showAlert(response.message, 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showAlert('Login failed. Please check your credentials.', 'error');
        } finally {
            this.setLoading('login', false);
        }
    }

    validateRegistration(data) {
        if (!data.first_name || !data.last_name || !data.username || !data.email || !data.password) {
            this.showAlert('All fields are required', 'error');
            return false;
        }

        if (data.password.length < 6) {
            this.showAlert('Password must be at least 6 characters', 'error');
            return false;
        }

        if (!this.isValidEmail(data.email)) {
            this.showAlert('Please enter a valid email address', 'error');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    async apiCall(action, data) {
        const url = `${this.apiUrl}?action=${action}`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include', // Important for sessions/cookies
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    }

    showAlert(message, type) {
        this.alert.textContent = message;
        this.alert.className = `alert alert-${type}`;
        this.alert.style.display = 'block';
        
        // Auto-hide success messages
        if (type === 'success') {
            setTimeout(() => {
                this.hideAlert();
            }, 5000);
        }
    }

    hideAlert() {
        this.alert.style.display = 'none';
    }

    setLoading(formType, isLoading) {
        const button = document.getElementById(`${formType}Button`);
        const buttonText = document.getElementById(`${formType}ButtonText`);
        const loadingSpinner = document.getElementById(`${formType}Loading`);

        if (buttonText) buttonText.style.display = isLoading ? 'none' : 'inline';
        if (loadingSpinner) loadingSpinner.style.display = isLoading ? 'inline-block' : 'none';
        if (button) button.disabled = isLoading;
    }
}

// Check authentication status and redirect if already logged in
function checkAuthStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const user = localStorage.getItem('user');
    
    if (isLoggedIn === 'true' && user) {
        // Optional: Verify with server
        window.location.href = 'index.html';
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    new AuthManager();
});
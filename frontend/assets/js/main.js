/**
 * Main JavaScript - SIMPLIFIED WORKING VERSION
 */
class ECommerceApp {
    constructor() {
        this.state = {
            user: null,
            isLoggedIn: false,
            cartCount: 0
        };
    }

    async init() {
        console.log('🚀 Initializing E-Commerce Application...');
        await this.checkAuthStatus();
        await this.updateCartCount();
        this.setupEventListeners();
        console.log('✅ E-Commerce Application initialized');
    }

    async checkAuthStatus() {
        try {
            const response = await this.apiCall('check_auth');
            
            if (response.success && response.is_logged_in) {
                this.state.isLoggedIn = true;
                this.state.user = response.user;
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('user', JSON.stringify(response.user));
                this.updateAuthUI(true, response.user);
            } else {
                this.state.isLoggedIn = false;
                this.state.user = null;
                localStorage.setItem('isLoggedIn', 'false');
                localStorage.removeItem('user');
                this.updateAuthUI(false);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            this.updateAuthUI(false);
        }
    }

    async apiCall(action, data = {}, method = 'GET') {
        try {
            const url = `${window.APP_CONFIG.API_BASE_URL}?action=${action}`;
            const options = {
                method: method,
                headers: {'Content-Type': 'application/json'},
                credentials: 'include'
            };

            if (method !== 'GET' && data) {
                options.body = JSON.stringify(data);
            }

            const response = await fetch(url, options);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
            
        } catch (error) {
            console.error(`API call failed for ${action}:`, error);
            Utils.showMessage('Network error. Please try again.', 'error');
            return { success: false, message: 'Network error' };
        }
    }

    updateAuthUI(isLoggedIn, user = null) {
        const authButtons = document.getElementById('auth-buttons');
        const userMenu = document.getElementById('user-menu');
        const userName = document.getElementById('user-name');

        if (authButtons) authButtons.style.display = isLoggedIn ? 'none' : 'flex';
        if (userMenu) userMenu.style.display = isLoggedIn ? 'block' : 'none';
        if (userName && user) {
            userName.textContent = user.first_name || user.username;
        }
        
        this.state.isLoggedIn = isLoggedIn;
        this.state.user = user;
    }

    async updateCartCount() {
        try {
            const response = await this.apiCall('get_cart_count');
            const count = response.success ? (response.count || 0) : 0;
            
            this.state.cartCount = count;
            const cartCountElement = document.getElementById('cart-count');
            if (cartCountElement) {
                cartCountElement.textContent = count;
                cartCountElement.style.display = count > 0 ? 'flex' : 'none';
            }
        } catch (error) {
            console.error('Update cart count error:', error);
        }
    }

    async addToCart(productId, productName, price, quantity = 1) {
        if (!this.state.isLoggedIn) {
            Utils.showMessage('Please login to add items to cart', 'error');
            window.location.href = 'register.html';
            return false;
        }

        const response = await this.apiCall('add_to_cart', {
            product_id: productId,
            quantity: quantity
        }, 'POST');

        if (response.success) {
            Utils.showMessage(`${productName} added to cart!`, 'success');
            await this.updateCartCount();
            return true;
        } else {
            Utils.showMessage(response.message || 'Failed to add item to cart', 'error');
            return false;
        }
    }

    setupEventListeners() {
        // Search form
        const searchForm = document.getElementById('searchForm');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const query = document.getElementById('searchInput')?.value.trim();
                if (query) {
                    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
                }
            });
        }
    }

    getState() {
        return { ...this.state };
    }
}

// Initialize app
const ecommerceApp = new ECommerceApp();
document.addEventListener('DOMContentLoaded', () => ecommerceApp.init());
window.ecommerce = ecommerceApp;
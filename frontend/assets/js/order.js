/**
 * Order Management - SIMPLIFIED VERSION
 */
class OrderManager {
    constructor() {
        this.cartItems = [];
        this.orderTotal = 0;
        this.shipping = 50;
        this.taxRate = 0.05;
    }

    async init() {
        await this.loadCart();
        this.setupEventListeners();
        this.updateOrderSummary();
        console.log('✅ Order manager initialized');
    }

    async loadCart() {
        try {
            const response = await window.ecommerce.apiCall('get_cart');
            
            if (response.success) {
                this.cartItems = response.items || [];
                this.orderTotal = response.total || 0;
                this.displayCartItems();
            } else {
                this.showEmptyCart();
            }
        } catch (error) {
            console.error('Load cart error:', error);
            this.showEmptyCart();
        }
    }

    displayCartItems() {
        const container = document.getElementById('cart-items-container');
        if (!container) return;

        if (this.cartItems.length === 0) {
            this.showEmptyCart();
            return;
        }

        container.innerHTML = this.cartItems.map(item => `
            <div class="cart-item">
                <div class="item-info">
                    <img src="${item.image_url || 'assets/images/placeholder.jpg'}" 
                         alt="${item.name}"
                         onerror="this.src='assets/images/placeholder.jpg'">
                    <div class="item-details">
                        <h3>${item.name}</h3>
                        <div class="item-price">₹${parseFloat(item.price).toFixed(2)} × ${item.quantity}</div>
                    </div>
                </div>
                <div class="item-total">
                    ₹${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `).join('');
    }

    updateOrderSummary() {
        const subtotal = this.orderTotal;
        const tax = subtotal * this.taxRate;
        const total = subtotal + this.shipping + tax;

        document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
        document.getElementById('shipping').textContent = `₹${this.shipping.toFixed(2)}`;
        document.getElementById('tax').textContent = `₹${tax.toFixed(2)}`;
        document.getElementById('total').textContent = `₹${total.toFixed(2)}`;
    }

    showEmptyCart() {
        const container = document.getElementById('cart-items-container');
        if (container) {
            container.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some products to your cart before placing an order.</p>
                    <button onclick="window.location.href='products.html'" 
                            style="background:#4CAF50;color:white;border:none;padding:10px 20px;border-radius:5px;margin-top:10px;cursor:pointer;">
                        Continue Shopping
                    </button>
                </div>
            `;
        }

        // Disable order button
        const submitBtn = document.getElementById('submitOrder');
        if (submitBtn) submitBtn.disabled = true;
    }

    setupEventListeners() {
        const orderForm = document.getElementById('orderForm');
        if (orderForm) {
            orderForm.addEventListener('submit', (e) => this.handleOrderSubmit(e));
        }

        // Auto-fill user data if logged in
        this.autoFillUserData();
    }

    autoFillUserData() {
        const user = window.ecommerce?.getState()?.user;
        if (user) {
            const fullname = document.getElementById('fullname');
            const email = document.getElementById('email');
            
            if (fullname && user.first_name && user.last_name) {
                fullname.value = `${user.first_name} ${user.last_name}`;
            }
            if (email && user.email) {
                email.value = user.email;
            }
        }
    }

    async handleOrderSubmit(e) {
        e.preventDefault();
        
        if (!window.ecommerce.getState().isLoggedIn) {
            this.showMessage('Please login to place an order', 'error');
            setTimeout(() => {
                window.location.href = 'register.html';
            }, 1500);
            return;
        }

        if (this.cartItems.length === 0) {
            this.showMessage('Your cart is empty', 'error');
            return;
        }

        const formData = new FormData(e.target);
        const orderData = {
            fullname: formData.get('fullname'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            city: formData.get('city'),
            pincode: formData.get('pincode'),
            payment_method: formData.get('payment'),
            notes: formData.get('notes')
        };

        // Validate form
        if (!this.validateOrderForm(orderData)) {
            return;
        }

        this.setLoading(true);

        try {
            const response = await this.submitOrder(orderData);
            
            if (response.success) {
                this.showMessage(`Order placed successfully! Order #${response.order_number}`, 'success');
                e.target.reset();
                
                // Redirect to order confirmation page
                setTimeout(() => {
                    window.location.href = `order-confirmation.html?order_id=${response.order_id}`;
                }, 2000);
            } else {
                this.showMessage(response.message, 'error');
            }
        } catch (error) {
            console.error('Order submission error:', error);
            this.showMessage('Failed to place order. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    validateOrderForm(data) {
        const required = ['fullname', 'email', 'phone', 'address', 'city', 'pincode'];
        
        for (const field of required) {
            if (!data[field]?.trim()) {
                this.showMessage(`Please fill in the ${field.replace('_', ' ')}`, 'error');
                return false;
            }
        }

        if (!this.isValidEmail(data.email)) {
            this.showMessage('Please enter a valid email address', 'error');
            return false;
        }

        if (!this.isValidPhone(data.phone)) {
            this.showMessage('Please enter a valid phone number', 'error');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        const phoneRegex = /^[0-9]{10}$/;
        return phoneRegex.test(phone.replace(/\D/g, ''));
    }

    async submitOrder(orderData) {
        const response = await fetch('http://localhost/ecommerce1_updated/backend/api.php?action=create_order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(orderData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    }

    setLoading(isLoading) {
        const submitBtn = document.getElementById('submitOrder');
        if (submitBtn) {
            if (isLoading) {
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                submitBtn.disabled = true;
            } else {
                submitBtn.innerHTML = '<i class="fas fa-lock"></i> Place Order';
                submitBtn.disabled = false;
            }
        }
    }

    showMessage(message, type) {
        const successEl = document.getElementById('orderSuccess');
        const errorEl = document.getElementById('orderError');

        if (type === 'success') {
            successEl.textContent = message;
            successEl.style.display = 'block';
            errorEl.style.display = 'none';
        } else {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
            successEl.style.display = 'none';
        }

        // Auto-hide success messages
        if (type === 'success') {
            setTimeout(() => {
                successEl.style.display = 'none';
            }, 5000);
        }
    }
}

// Payment method selection
function selectPayment(method) {
    const options = document.querySelectorAll('.payment-option');
    options.forEach(option => {
        option.classList.remove('selected');
        const radio = option.querySelector('input[type="radio"]');
        if (radio.value === method) {
            radio.checked = true;
            option.classList.add('selected');
        }
    });
}

// Initialize order manager
const orderManager = new OrderManager();
document.addEventListener('DOMContentLoaded', () => orderManager.init());
window.orderManager = orderManager;
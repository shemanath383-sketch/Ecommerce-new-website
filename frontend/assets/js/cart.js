/**
 * Cart Management - SIMPLIFIED WORKING VERSION
 */
class CartManager {
    constructor() {
        this.cartItems = [];
        this.cartTotal = 0;
    }

    async init() {
        await this.loadCart();
        this.setupEventListeners();
        console.log('✅ Cart manager initialized');
    }

    async loadCart() {
        const loading = document.getElementById('cart-loading');
        const emptyCart = document.getElementById('empty-cart');
        const cartTable = document.getElementById('cart-table');
        const cartSummary = document.getElementById('cart-summary');

        if (loading) loading.style.display = 'block';
        if (emptyCart) emptyCart.style.display = 'none';
        if (cartTable) cartTable.style.display = 'none';
        if (cartSummary) cartSummary.style.display = 'none';

        try {
            const response = await window.ecommerce.apiCall('get_cart');
            
            if (response.success) {
                this.cartItems = response.items || [];
                this.cartTotal = response.total || 0;
                
                if (this.cartItems.length > 0) {
                    this.displayCartItems();
                    this.updateCartSummary();
                    if (cartTable) cartTable.style.display = 'table';
                    if (cartSummary) cartSummary.style.display = 'block';
                } else {
                    this.showEmptyCart();
                }
            } else {
                this.showEmptyCart();
            }
        } catch (error) {
            console.error('Load cart error:', error);
            this.showEmptyCart();
        } finally {
            if (loading) loading.style.display = 'none';
        }
    }

    displayCartItems() {
        const tbody = document.getElementById('cart-table-body');
        if (!tbody) return;

        tbody.innerHTML = this.cartItems.map(item => `
            <tr>
                <td>
                    <div class="cart-item-info">
                        <img src="${item.image_url || 'assets/images/placeholder.jpg'}" 
                             alt="${item.name}"
                             onerror="this.src='assets/images/placeholder.jpg'">
                        <div>
                            <strong>${item.name}</strong>
                            <div class="item-description">${item.description || ''}</div>
                        </div>
                    </div>
                </td>
                <td class="price">₹${parseFloat(item.price).toFixed(2)}</td>
                <td>
                    <div class="quantity-controls">
                        <button onclick="cartManager.updateQuantity(${item.product_id}, ${item.quantity - 1})" 
                                ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                        <span>${item.quantity}</span>
                        <button onclick="cartManager.updateQuantity(${item.product_id}, ${item.quantity + 1})"
                                ${item.quantity >= (item.max_available || item.stock_quantity) ? 'disabled' : ''}>+</button>
                    </div>
                    <div class="stock-info">Stock: ${item.max_available || item.stock_quantity}</div>
                </td>
                <td class="total">₹${(item.price * item.quantity).toFixed(2)}</td>
                <td>
                    <button class="remove-btn" onclick="cartManager.removeItem(${item.product_id})">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </td>
            </tr>
        `).join('');
    }

    updateCartSummary() {
        const subtotalEl = document.getElementById('cart-subtotal');
        const itemCountEl = document.getElementById('cart-item-count');
        
        if (subtotalEl) subtotalEl.textContent = this.cartTotal.toFixed(2);
        if (itemCountEl) {
            const totalItems = this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
            itemCountEl.textContent = totalItems;
        }
    }

    async updateQuantity(productId, newQuantity) {
        if (newQuantity < 1) {
            await this.removeItem(productId);
            return;
        }

        try {
            const response = await window.ecommerce.apiCall('update_cart', {
                product_id: productId,
                quantity: newQuantity
            }, 'POST');

            if (response.success) {
                this.showMessage('Cart updated successfully', 'success');
                await this.loadCart();
                await window.ecommerce.updateCartCount();
            } else {
                this.showMessage(response.message, 'error');
            }
        } catch (error) {
            console.error('Update quantity error:', error);
            this.showMessage('Failed to update quantity', 'error');
        }
    }

    async removeItem(productId) {
        if (!confirm('Are you sure you want to remove this item from your cart?')) {
            return;
        }

        try {
            const response = await window.ecommerce.apiCall('remove_from_cart', {
                product_id: productId
            }, 'POST');

            if (response.success) {
                this.showMessage('Item removed from cart', 'success');
                await this.loadCart();
                await window.ecommerce.updateCartCount();
            } else {
                this.showMessage(response.message, 'error');
            }
        } catch (error) {
            console.error('Remove item error:', error);
            this.showMessage('Failed to remove item', 'error');
        }
    }

    async clearCart() {
        if (!confirm('Are you sure you want to clear your entire cart?')) {
            return;
        }

        try {
            const response = await window.ecommerce.apiCall('clear_cart', {}, 'POST');
            
            if (response.success) {
                this.showMessage('Cart cleared successfully', 'success');
                await this.loadCart();
                await window.ecommerce.updateCartCount();
            } else {
                this.showMessage(response.message, 'error');
            }
        } catch (error) {
            console.error('Clear cart error:', error);
            this.showMessage('Failed to clear cart', 'error');
        }
    }

    showEmptyCart() {
        const emptyCart = document.getElementById('empty-cart');
        const cartTable = document.getElementById('cart-table');
        const cartSummary = document.getElementById('cart-summary');

        if (emptyCart) emptyCart.style.display = 'block';
        if (cartTable) cartTable.style.display = 'none';
        if (cartSummary) cartSummary.style.display = 'none';
    }

    showMessage(message, type) {
        // Use main app's message system if available
        if (window.Utils && window.Utils.showMessage) {
            window.Utils.showMessage(message, type);
            return;
        }

        // Fallback
        alert(message);
    }

    setupEventListeners() {
        const clearCartBtn = document.getElementById('clear-cart-btn');
        const checkoutBtn = document.getElementById('checkout-btn');

        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', () => this.clearCart());
        }

        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.proceedToCheckout());
        }
    }

    proceedToCheckout() {
        if (!window.ecommerce.getState().isLoggedIn) {
            this.showMessage('Please login to proceed with checkout', 'error');
            setTimeout(() => {
                window.location.href = 'register.html';
            }, 1500);
            return;
        }

        if (this.cartItems.length === 0) {
            this.showMessage('Your cart is empty', 'error');
            return;
        }

        this.showMessage('Proceeding to checkout!', 'success');
        setTimeout(() => {
            window.location.href = 'checkout.html'; // or your checkout page
        }, 1000);
    }
}

// Initialize cart manager
const cartManager = new CartManager();
document.addEventListener('DOMContentLoaded', () => cartManager.init());
window.cartManager = cartManager;
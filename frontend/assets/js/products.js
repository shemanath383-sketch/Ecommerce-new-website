/**
 * Products Manager - SIMPLIFIED WORKING VERSION
 */
class ProductsManager {
    constructor() {
        this.products = [];
        this.filters = {
            category: '',
            search: '',
            sort: 'name'
        };
    }

    async init() {
        await this.setupEventListeners();
        await this.loadProducts();
        console.log('✅ Products manager initialized');
    }

    async setupEventListeners() {
        // Category filter
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.applyFilters());
        }

        // Sort filter
        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) {
            sortFilter.addEventListener('change', () => this.applyFilters());
        }

        // Search form
        const searchForm = document.getElementById('searchForm');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const query = document.getElementById('searchInput')?.value.trim();
                if (query) {
                    this.filters.search = query;
                    this.applyFilters();
                }
            });
        }

        // Handle URL search parameter
        const urlParams = new URLSearchParams(window.location.search);
        const searchQuery = urlParams.get('search');
        if (searchQuery) {
            this.filters.search = searchQuery;
            const searchInput = document.getElementById('searchInput');
            if (searchInput) searchInput.value = searchQuery;
        }
    }

    async loadProducts() {
        const loading = document.getElementById('loading');
        const grid = document.getElementById('product-grid');
        
        if (loading) loading.style.display = 'block';
        if (grid) grid.innerHTML = '';

        try {
            const response = await window.ecommerce.apiCall('get_products', {
                category_id: this.filters.category,
                search: this.filters.search,
                sort_by: this.filters.sort === 'price' ? 'price' : 'name',
                sort_order: this.filters.sort === 'price_desc' ? 'DESC' : 'ASC'
            });

            if (response.success && response.products) {
                this.products = response.products;
                this.displayProducts(this.products);
            } else {
                this.showNoProducts();
            }
        } catch (error) {
            console.error('Failed to load products:', error);
            this.showNoProducts();
        } finally {
            if (loading) loading.style.display = 'none';
        }
    }

    displayProducts(products) {
        const grid = document.getElementById('product-grid');
        const noProducts = document.getElementById('no-products');
        
        if (!grid) return;

        if (products.length === 0) {
            this.showNoProducts();
            return;
        }

        if (noProducts) noProducts.style.display = 'none';

        grid.innerHTML = products.map(product => `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image_url || 'assets/images/placeholder.jpg'}" 
                         alt="${product.name}"
                         onerror="this.src='assets/images/placeholder.jpg'">
                    ${product.stock_quantity <= 0 ? '<div class="out-of-stock">Out of Stock</div>' : ''}
                </div>
                <div class="product-info">
                    <div class="category">${product.category_name || 'General'}</div>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description || 'Fresh organic product'}</p>
                    <div class="price">₹${parseFloat(product.price).toFixed(2)}</div>
                    <div class="stock ${product.stock_quantity <= 0 ? 'out-of-stock' : 'in-stock'}">
                        ${product.stock_quantity <= 0 ? 'Out of Stock' : `In Stock (${product.stock_quantity})`}
                    </div>
                    <button class="add-to-cart-btn ${product.stock_quantity <= 0 ? 'disabled' : ''}" 
                            onclick="productsManager.addToCart(${product.id}, '${this.escapeHtml(product.name)}', ${product.price})"
                            ${product.stock_quantity <= 0 ? 'disabled' : ''}>
                        <i class="fas fa-cart-plus"></i>
                        ${product.stock_quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    escapeHtml(text) {
        return text.replace(/'/g, "&#39;").replace(/"/g, "&quot;");
    }

    showNoProducts() {
        const grid = document.getElementById('product-grid');
        const noProducts = document.getElementById('no-products');
        
        if (grid) grid.innerHTML = '';
        if (noProducts) noProducts.style.display = 'block';
    }

    applyFilters() {
        this.updateFiltersFromDOM();
        this.loadProducts();
    }

    updateFiltersFromDOM() {
        const categoryFilter = document.getElementById('categoryFilter');
        const sortFilter = document.getElementById('sortFilter');
        
        if (categoryFilter) this.filters.category = categoryFilter.value;
        if (sortFilter) this.filters.sort = sortFilter.value;
    }

    async addToCart(productId, productName, price) {
        const success = await window.ecommerce.addToCart(productId, productName, price);
        
        if (success) {
            // Visual feedback
            const button = document.querySelector(`[onclick="productsManager.addToCart(${productId}, '${this.escapeHtml(productName)}', ${price})"]`);
            if (button) {
                const originalHtml = button.innerHTML;
                button.innerHTML = '<i class="fas fa-check"></i> Added!';
                button.classList.add('added');
                
                setTimeout(() => {
                    button.innerHTML = originalHtml;
                    button.classList.remove('added');
                }, 2000);
            }
        }
    }

    clearFilters() {
        this.filters = { category: '', search: '', sort: 'name' };
        
        const categoryFilter = document.getElementById('categoryFilter');
        const sortFilter = document.getElementById('sortFilter');
        const searchInput = document.getElementById('searchInput');
        
        if (categoryFilter) categoryFilter.value = '';
        if (sortFilter) sortFilter.value = 'name';
        if (searchInput) searchInput.value = '';
        
        this.applyFilters();
    }
}

// Initialize products manager
const productsManager = new ProductsManager();
document.addEventListener('DOMContentLoaded', () => productsManager.init());
window.productsManager = productsManager;
/**
 * Voice Search and Search Functionality - SIMPLIFIED
 */

// Voice Search Functionality
function setupVoiceSearch() {
    const voiceBtn = document.getElementById('voiceSearchBtn');
    if (!voiceBtn) return;

    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        voiceBtn.addEventListener('click', () => {
            recognition.start();
            voiceBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
            voiceBtn.style.background = '#dc3545';
        });

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.value = transcript;
                // Auto-submit search
                if (window.productsManager) {
                    window.productsManager.filters.search = transcript;
                    window.productsManager.applyFilters();
                }
            }
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceBtn.style.background = '';
        };

        recognition.onerror = () => {
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceBtn.style.background = '';
        };

        recognition.onend = () => {
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceBtn.style.background = '';
        };
    } else {
        voiceBtn.addEventListener('click', () => {
            alert('Voice search is not supported in your browser. Please use Chrome or Edge.');
        });
    }
}

// Search Form Handler
function setupSearch() {
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = document.getElementById('searchInput')?.value.trim();
            if (query) {
                if (window.location.pathname.includes('products.html')) {
                    // On products page, use products manager
                    if (window.productsManager) {
                        window.productsManager.filters.search = query;
                        window.productsManager.applyFilters();
                    }
                } else {
                    // On other pages, redirect to products page with search
                    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
                }
            }
        });
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    setupVoiceSearch();
    setupSearch();
    console.log('✅ Search and voice features initialized');
});
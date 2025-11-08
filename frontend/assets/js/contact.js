/**
 * Contact Form Handler - SIMPLIFIED WORKING VERSION
 */
class ContactForm {
    constructor() {
        this.form = document.getElementById('contactForm');
        this.init();
    }

    init() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
            console.log('✅ Contact form initialized');
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(this.form);
        const data = {
            name: formData.get('name').trim(),
            email: formData.get('email').trim(),
            message: formData.get('message').trim()
        };

        // Basic validation
        if (!this.validateForm(data)) {
            return;
        }

        // Show loading state
        this.setLoading(true);

        try {
            const response = await this.submitForm(data);
            
            if (response.success) {
                this.showMessage(response.message, 'success');
                this.form.reset();
            } else {
                this.showMessage(response.message, 'error');
            }
        } catch (error) {
            console.error('Contact form error:', error);
            this.showMessage('Failed to send message. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    validateForm(data) {
        if (!data.name || !data.email || !data.message) {
            this.showMessage('Please fill in all fields', 'error');
            return false;
        }

        if (!this.isValidEmail(data.email)) {
            this.showMessage('Please enter a valid email address', 'error');
            return false;
        }

        if (data.message.length < 10) {
            this.showMessage('Message should be at least 10 characters long', 'error');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    async submitForm(data) {
        const response = await fetch('http://localhost/ecommerce1_updated/backend/contact.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    }

    setLoading(isLoading) {
        const submitBtn = this.form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        if (isLoading) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            submitBtn.disabled = true;
        } else {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }

    showMessage(message, type) {
        // Remove existing messages
        const existingAlert = this.form.querySelector('.alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        // Create new message
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.style.cssText = `
            padding: 12px;
            margin: 15px 0;
            border-radius: 8px;
            border: 1px solid;
        `;

        const styles = {
            success: {
                backgroundColor: '#d4edda',
                borderColor: '#c3e6cb',
                color: '#155724'
            },
            error: {
                backgroundColor: '#f8d7da',
                borderColor: '#f5c6cb',
                color: '#721c24'
            }
        };

        Object.assign(alertDiv.style, styles[type] || styles.error);
        alertDiv.textContent = message;

        // Insert before submit button
        const submitBtn = this.form.querySelector('button[type="submit"]');
        this.form.insertBefore(alertDiv, submitBtn);

        // Auto-remove success messages after 5 seconds
        if (type === 'success') {
            setTimeout(() => {
                if (alertDiv.parentNode) {
                    alertDiv.remove();
                }
            }, 5000);
        }
    }
}

// Initialize contact form when page loads
document.addEventListener('DOMContentLoaded', () => {
    new ContactForm();
});
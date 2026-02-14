/* ============================================
   GHARSATHI - JAVASCRIPT
   ============================================ */

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Get data from LocalStorage
function getLocalStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

// Save data to LocalStorage
function saveLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add slide animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ============================================
// NAVIGATION
// ============================================

function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
    
    // Set active link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-links a');
    
    links.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
}

// ============================================
// HOME PAGE
// ============================================

function initHomePage() {
    const searchBtn = document.querySelector('.search-box button');
    const categorySelect = document.querySelector('.search-box select');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const category = categorySelect.value;
            if (category) {
                window.location.href = `workers.html?category=${category}`;
            } else {
                window.location.href = 'workers.html';
            }
        });
    }
    
    // Category card click handlers
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.dataset.category;
            window.location.href = `workers.html?category=${category}`;
        });
    });
}

// ============================================
// WORKERS PAGE
// ============================================

function initWorkersPage() {
    loadWorkers();
    
    // Filter by category
    const filterSelect = document.getElementById('categoryFilter');
    if (filterSelect) {
        filterSelect.addEventListener('change', (e) => {
            loadWorkers(e.target.value);
        });
        
        // Set initial filter from URL
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('category');
        if (category) {
            filterSelect.value = category;
            loadWorkers(category);
        }
    }
}

function loadWorkers(filterCategory = '') {
    const workers = getLocalStorage('gharSathi_workers');
    const workersGrid = document.getElementById('workersGrid');
    
    if (!workersGrid) return;
    
    let filteredWorkers = workers;
    
    if (filterCategory) {
        filteredWorkers = workers.filter(w => w.category === filterCategory);
    }
    
    if (filteredWorkers.length === 0) {
        workersGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <i>👷</i>
                <h3>No Workers Found</h3>
                <p>No workers match your criteria. Try a different category or register as a worker.</p>
                <a href="register.html" class="btn btn-primary" style="margin-top: 1rem;">Register as Worker</a>
            </div>
        `;
        return;
    }
    
    workersGrid.innerHTML = filteredWorkers.map(worker => `
        <div class="worker-card">
            <div class="worker-header">
                <div class="worker-avatar">👤</div>
                <div class="worker-info">
                    <h3>${worker.name}</h3>
                    <span>${worker.experience} years experience</span>
                </div>
            </div>
            <div class="worker-body">
                <div class="worker-detail">
                    <span>📞</span>
                    <span>${worker.phone}</span>
                </div>
                <div class="worker-detail">
                    <span>📍</span>
                    <span>${worker.location}</span>
                </div>
                <div class="worker-detail">
                    <span>🛠️</span>
                    <span>${getCategoryName(worker.category)}</span>
                </div>
            </div>
            <div class="worker-footer">
                <span class="worker-category">${getCategoryName(worker.category)}</span>
            </div>
        </div>
    `).join('');
}

function getCategoryName(category) {
    const categories = {
        'plumber': 'Plumber',
        'electrician': 'Electrician',
        'painter': 'Painter',
        'helper': 'Helper'
    };
    return categories[category] || category;
}

// ============================================
// REGISTRATION PAGE
// ============================================

function initRegistrationPage() {
    const form = document.getElementById('registrationForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form values
        const name = document.getElementById('name').value.trim();
        const category = document.getElementById('category').value;
        const experience = document.getElementById('experience').value;
        const phone = document.getElementById('phone').value.trim();
        const location = document.getElementById('location').value.trim();
        
        // Validate
        let isValid = true;
        
        if (!name) {
            showFieldError('name', 'Name is required');
            isValid = false;
        } else {
            clearFieldError('name');
        }
        
        if (!category) {
            showFieldError('category', 'Please select a category');
            isValid = false;
        } else {
            clearFieldError('category');
        }
        
        if (!experience || experience < 0) {
            showFieldError('experience', 'Please enter valid experience');
            isValid = false;
        } else {
            clearFieldError('experience');
        }
        
        if (!phone || !validatePhone(phone)) {
            showFieldError('phone', 'Please enter a valid phone number');
            isValid = false;
        } else {
            clearFieldError('phone');
        }
        
        if (!location) {
            showFieldError('location', 'Location is required');
            isValid = false;
        } else {
            clearFieldError('location');
        }
        
        if (!isValid) return;
        
        // Save worker data
        const workers = getLocalStorage('gharSathi_workers');
        const newWorker = {
            id: generateId(),
            name,
            category,
            experience,
            phone,
            location,
            createdAt: new Date().toISOString()
        };
        
        workers.push(newWorker);
        saveLocalStorage('gharSathi_workers', workers);
        
        // Show success message
        const successMessage = document.getElementById('successMessage');
        if (successMessage) {
            successMessage.classList.add('show');
            form.reset();
            
            // Hide after 5 seconds
            setTimeout(() => {
                successMessage.classList.remove('show');
            }, 5000);
        }
        
        showNotification('Worker registered successfully!');
    });
}

function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    const errorElement = formGroup.querySelector('.error');
    
    formGroup.classList.add('error');
    if (errorElement) {
        errorElement.textContent = message;
    }
}

function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    formGroup.classList.remove('error');
}

function validatePhone(phone) {
    const phoneRegex = /^[0-9]{10,15}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// ============================================
// DASHBOARD PAGE
// ============================================

function initDashboardPage() {
    loadDashboardStats();
    loadDashboardTable();
}

function loadDashboardStats() {
    const workers = getLocalStorage('gharSathi_workers');
    
    // Total workers
    const totalWorkers = workers.length;
    document.getElementById('totalWorkers').textContent = totalWorkers;
    
    // Category counts
    const categoryCounts = {
        plumber: 0,
        electrician: 0,
        painter: 0,
        helper: 0
    };
    
    workers.forEach(worker => {
        if (categoryCounts.hasOwnProperty(worker.category)) {
            categoryCounts[worker.category]++;
        }
    });
    
    document.getElementById('plumberCount').textContent = categoryCounts.plumber;
    document.getElementById('electricianCount').textContent = categoryCounts.electrician;
    document.getElementById('painterCount').textContent = categoryCounts.painter;
    document.getElementById('helperCount').textContent = categoryCounts.helper;
}

function loadDashboardTable() {
    const workers = getLocalStorage('gharSathi_workers');
    const tableBody = document.getElementById('workersTableBody');
    
    if (!tableBody) return;
    
    if (workers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem;">
                    No workers registered yet. <a href="register.html">Register now</a>
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = workers.map(worker => `
        <tr>
            <td>${worker.name}</td>
            <td><span class="table-category">${getCategoryName(worker.category)}</span></td>
            <td>${worker.experience} years</td>
            <td>${worker.phone}</td>
            <td>${worker.location}</td>
            <td>${formatDate(worker.createdAt)}</td>
            <td>
                <button class="delete-btn" onclick="deleteWorker('${worker.id}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

function deleteWorker(id) {
    if (!confirm('Are you sure you want to delete this worker?')) return;
    
    let workers = getLocalStorage('gharSathi_workers');
    workers = workers.filter(w => w.id !== id);
    saveLocalStorage('gharSathi_workers', workers);
    
    showNotification('Worker deleted successfully!');
    loadDashboardStats();
    loadDashboardTable();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

// ============================================
// CONTACT PAGE
// ============================================

function initContactPage() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();
        
        // Validate
        let isValid = true;
        
        if (!name) {
            showFieldError('name', 'Name is required');
            isValid = false;
        } else {
            clearFieldError('name');
        }
        
        if (!email || !validateEmail(email)) {
            showFieldError('email', 'Please enter a valid email');
            isValid = false;
        } else {
            clearFieldError('email');
        }
        
        if (!subject) {
            showFieldError('subject', 'Subject is required');
            isValid = false;
        } else {
            clearFieldError('subject');
        }
        
        if (!message) {
            showFieldError('message', 'Message is required');
            isValid = false;
        } else {
            clearFieldError('message');
        }
        
        if (!isValid) return;
        
        // Save message
        const messages = getLocalStorage('gharSathi_messages');
        const newMessage = {
            id: generateId(),
            name,
            email,
            subject,
            message,
            createdAt: new Date().toISOString()
        };
        
        messages.push(newMessage);
        saveLocalStorage('gharSathi_messages', messages);
        
        // Show success
        const successMessage = document.getElementById('successMessage');
        if (successMessage) {
            successMessage.classList.add('show');
            form.reset();
            
            setTimeout(() => {
                successMessage.classList.remove('show');
            }, 5000);
        }
        
        showNotification('Message sent successfully!');
    });
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    
    // Initialize page-specific functionality
    if (document.querySelector('.hero')) {
        initHomePage();
    }
    
    if (document.getElementById('workersGrid')) {
        initWorkersPage();
    }
    
    if (document.getElementById('registrationForm')) {
        initRegistrationPage();
    }
    
    if (document.getElementById('dashboardStats')) {
        initDashboardPage();
    }
    
    if (document.getElementById('contactForm')) {
        initContactPage();
    }
});

// Make deleteWorker available globally
window.deleteWorker = deleteWorker;

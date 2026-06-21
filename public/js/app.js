// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Main Application JavaScript
// ============================================

// Application Configuration
const APP_CONFIG = {
    API_URL: '', // Will be set from Google Apps Script deployment
    APP_NAME: 'Sistem Informasi Perpustakaan Pesantren',
    VERSION: '1.0.0',
    DEFAULT_LOAN_PERIOD: 7, // days
    MAX_RENEWALS: 2,
    FINE_PER_DAY: 1000, // in Rupiah
    OFFLINE_ENABLED: true
};

// Application State
const AppState = {
    currentUser: null,
    isAuthenticated: false,
    currentTheme: localStorage.getItem('theme') || 'light',
    currentPage: 'dashboard',
    offlineQueue: [],
    isOnline: navigator.onLine
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    try {
        // Initialize theme
        initializeTheme();
        
        // Check online status
        initializeOnlineStatus();
        
        // Check authentication
        await checkAuthentication();
        
        // Initialize event listeners
        initializeEventListeners();
        
        // Initialize PWA
        initializePWA();
        
        // Hide loading screen
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
        }, 500);
        
    } catch (error) {
        console.error('Error initializing app:', error);
        showToast('Gagal memuat aplikasi', 'error');
    }
}

// Theme Management
function initializeTheme() {
    const theme = AppState.currentTheme;
    document.documentElement.setAttribute('data-theme', theme);
    
    const themeToggle = document.getElementById('theme-toggle');
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    if (darkModeToggle) {
        darkModeToggle.checked = theme === 'dark';
        darkModeToggle.addEventListener('change', toggleTheme);
    }
}

function toggleTheme() {
    AppState.currentTheme = AppState.currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', AppState.currentTheme);
    localStorage.setItem('theme', AppState.currentTheme);
    
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    if (darkModeToggle) {
        darkModeToggle.checked = AppState.currentTheme === 'dark';
    }
}

// Online Status Management
function initializeOnlineStatus() {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
}

function handleOnline() {
    AppState.isOnline = true;
    showToast('Koneksi internet tersambung', 'success');
    syncOfflineQueue();
}

function handleOffline() {
    AppState.isOnline = false;
    showToast('Anda sedang offline', 'warning');
}

// Authentication Check
async function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('currentUser');
    
    if (token && user) {
        try {
            AppState.currentUser = JSON.parse(user);
            AppState.isAuthenticated = true;
            
            // Verify token with server
            const response = await API.verifyToken(token);
            if (response.success) {
                showApp();
                updateUserDisplay();
                loadDashboard();
            } else {
                logout();
            }
        } catch (error) {
            console.error('Auth verification failed:', error);
            logout();
        }
    } else {
        showLogin();
    }
}

// Show/Hide Views
function showLogin() {
    document.getElementById('login-page').classList.remove('hidden');
    document.getElementById('app').classList.add('hidden');
}

function showApp() {
    document.getElementById('login-page').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    AppState.currentUser = null;
    AppState.isAuthenticated = false;
    showLogin();
    showToast('Anda telah keluar', 'info');
}

// Update User Display
function updateUserDisplay() {
    if (!AppState.currentUser) return;
    
    const userName = document.getElementById('current-user-name');
    const userRole = document.getElementById('current-user-role');
    
    if (userName) {
        userName.textContent = AppState.currentUser.name || '-';
    }
    
    if (userRole) {
        userRole.textContent = AppState.currentUser.role || '-';
    }
}

// Event Listeners
function initializeEventListeners() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Menu toggle (mobile)
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
        
        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });
    }
    
    // Navigation
    initializeNavigation();
    
    // Modal
    initializeModal();
    
    // Notification button
    const notificationBtn = document.getElementById('notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', showNotifications);
    }
}

// Navigation
function initializeNavigation() {
    // Sidebar navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            navigateTo(page);
        });
    });
    
    // Bottom navigation (mobile)
    const bottomNavItems = document.querySelectorAll('.bottom-nav-item');
    bottomNavItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            navigateTo(page);
        });
    });
}

function navigateTo(page) {
    // Update current page
    AppState.currentPage = page;
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // Show target page
    const targetPage = document.getElementById(`${page}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Update navigation active states
    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });
    
    // Update page title
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) {
        pageTitle.textContent = getPageTitle(page);
    }
    
    // Close sidebar on mobile
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.classList.remove('open');
    }
    
    // Load page data
    loadPageData(page);
}

function getPageTitle(page) {
    const titles = {
        'dashboard': 'Dashboard',
        'books': 'Buku',
        'students': 'Santri',
        'teachers': 'Asatidz',
        'borrowings': 'Peminjaman',
        'returns': 'Pengembalian',
        'reservations': 'Reservasi',
        'stock-opname': 'Stok Opname',
        'reports': 'Laporan',
        'settings': 'Pengaturan'
    };
    return titles[page] || page;
}

// Load Page Data
function loadPageData(page) {
    switch (page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'books':
            if (typeof BooksModule !== 'undefined') BooksModule.loadBooks();
            break;
        case 'students':
            if (typeof StudentsModule !== 'undefined') StudentsModule.loadStudents();
            break;
        case 'teachers':
            if (typeof TeachersModule !== 'undefined') TeachersModule.loadTeachers();
            break;
        case 'borrowings':
            if (typeof BorrowingsModule !== 'undefined') BorrowingsModule.loadBorrowings();
            break;
        case 'returns':
            if (typeof ReturnsModule !== 'undefined') ReturnsModule.loadReturns();
            break;
        case 'reservations':
            if (typeof ReservationsModule !== 'undefined') ReservationsModule.loadReservations();
            break;
        case 'stock-opname':
            if (typeof StockOpnameModule !== 'undefined') StockOpnameModule.initialize();
            break;
        case 'reports':
            if (typeof ReportsModule !== 'undefined') ReportsModule.initialize();
            break;
        case 'settings':
            if (typeof SettingsModule !== 'undefined') SettingsModule.loadSettings();
            break;
    }
}

// Load Dashboard
async function loadDashboard() {
    try {
        const response = await API.getDashboardStats();
        if (response.success) {
            updateDashboardStats(response.data);
            renderCharts(response.data);
            loadRecentActivity();
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function updateDashboardStats(data) {
    const stats = {
        'stat-total-books': data.totalBooks || 0,
        'stat-total-inventory': data.totalInventory || 0,
        'stat-available': data.available || 0,
        'stat-borrowed': data.borrowed || 0,
        'stat-damaged': data.damaged || 0,
        'stat-lost': data.lost || 0,
        'stat-students': data.totalStudents || 0,
        'stat-teachers': data.totalTeachers || 0
    };
    
    Object.entries(stats).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = formatNumber(value);
        }
    });
}

function renderCharts(data) {
    // Monthly borrowing chart
    const monthlyCtx = document.getElementById('monthly-borrowing-chart');
    if (monthlyCtx && data.monthlyBorrowings) {
        renderLineChart(monthlyCtx, data.monthlyBorrowings);
    }
    
    // Category chart
    const categoryCtx = document.getElementById('category-chart');
    if (categoryCtx && data.categoryStats) {
        renderPieChart(categoryCtx, data.categoryStats);
    }
}

function renderLineChart(canvas, data) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Simple line chart implementation
    const padding = 40;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;
    
    const maxValue = Math.max(...data.map(d => d.count));
    const points = data.map((d, i) => ({
        x: padding + (i / (data.length - 1)) * width,
        y: padding + height - (d.count / maxValue) * height
    }));
    
    // Draw grid
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding + (i / 5) * height;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
    }
    
    // Draw line
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((point, i) => {
        if (i === 0) {
            ctx.moveTo(point.x, point.y);
        } else {
            ctx.lineTo(point.x, point.y);
        }
    });
    ctx.stroke();
    
    // Draw points
    ctx.fillStyle = '#1e40af';
    points.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

function renderPieChart(canvas, data) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;
    
    const total = data.reduce((sum, d) => sum + d.count, 0);
    const colors = ['#1e40af', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6'];
    
    let startAngle = -Math.PI / 2;
    data.forEach((d, i) => {
        const sliceAngle = (d.count / total) * Math.PI * 2;
        
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fill();
        
        startAngle += sliceAngle;
    });
}

async function loadRecentActivity() {
    try {
        const response = await API.getRecentActivity();
        if (response.success && response.data.length > 0) {
            renderRecentActivity(response.data);
        }
    } catch (error) {
        console.error('Error loading recent activity:', error);
    }
}

function renderRecentActivity(activities) {
    const container = document.getElementById('recent-activity-list');
    if (!container) return;
    
    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                ${getActivityIcon(activity.type)}
            </div>
            <div class="activity-content">
                <p class="activity-title">${activity.title}</p>
                <p class="activity-time">${formatDateTime(activity.timestamp)}</p>
            </div>
        </div>
    `).join('');
}

function getActivityIcon(type) {
    const icons = {
        'borrowing': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
        'return': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>',
        'book_added': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
        'reservation': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>'
    };
    return icons[type] || icons['borrowing'];
}

// Login Handler
async function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const username = form.username.value;
    const password = form.password.value;
    const remember = form.remember.checked;
    
    const errorDiv = document.getElementById('login-error');
    const submitBtn = form.querySelector('button[type="submit"]');
    
    try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Memproses...';
        
        const response = await API.login(username, password);
        
        if (response.success) {
            localStorage.setItem('authToken', response.data.token);
            localStorage.setItem('currentUser', JSON.stringify(response.data.user));
            
            if (remember) {
                localStorage.setItem('rememberLogin', 'true');
            }
            
            AppState.currentUser = response.data.user;
            AppState.isAuthenticated = true;
            
            showApp();
            updateUserDisplay();
            loadDashboard();
            showToast('Login berhasil', 'success');
        } else {
            errorDiv.textContent = response.message || 'Login gagal';
            errorDiv.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Login error:', error);
        errorDiv.textContent = 'Terjadi kesalahan saat login';
        errorDiv.classList.remove('hidden');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Masuk';
    }
}

// Modal Management
function initializeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    const closeBtn = document.getElementById('modal-close');
    const cancelBtn = document.getElementById('modal-cancel');
    
    if (backdrop) {
        backdrop.addEventListener('click', closeModal);
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }
}

function showModal(title, body, onConfirm = null) {
    const container = document.getElementById('modal-container');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const confirmBtn = document.getElementById('modal-confirm');
    
    titleEl.textContent = title;
    bodyEl.innerHTML = body;
    
    if (onConfirm) {
        confirmBtn.classList.remove('hidden');
        confirmBtn.onclick = onConfirm;
    } else {
        confirmBtn.classList.add('hidden');
    }
    
    container.classList.remove('hidden');
}

function closeModal() {
    const container = document.getElementById('modal-container');
    container.classList.add('hidden');
}

// Toast Notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
        error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
        warning: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
        info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        </button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Notifications
async function showNotifications() {
    try {
        const response = await API.getNotifications();
        if (response.success) {
            const notifications = response.data;
            if (notifications.length > 0) {
                const body = notifications.map(n => `
                    <div class="notification-item">
                        <p class="notification-title">${n.title}</p>
                        <p class="notification-message">${n.message}</p>
                        <p class="notification-time">${formatDateTime(n.timestamp)}</p>
                    </div>
                `).join('');
                showModal('Notifikasi', body);
            } else {
                showToast('Tidak ada notifikasi baru', 'info');
            }
        }
    } catch (error) {
        console.error('Error loading notifications:', error);
    }
}

// Offline Queue Management
function addToOfflineQueue(action) {
    AppState.offlineQueue.push({
        ...action,
        timestamp: new Date().toISOString()
    });
    localStorage.setItem('offlineQueue', JSON.stringify(AppState.offlineQueue));
}

async function syncOfflineQueue() {
    if (AppState.offlineQueue.length === 0) return;
    
    for (const action of AppState.offlineQueue) {
        try {
            await API.syncAction(action);
        } catch (error) {
            console.error('Error syncing action:', error);
        }
    }
    
    AppState.offlineQueue = [];
    localStorage.removeItem('offlineQueue');
    showToast('Sinkronisasi selesai', 'success');
}

// PWA Initialization
function initializePWA() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('Service Worker registered:', registration);
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    }
}

// Utility Functions
function formatNumber(num) {
    return new Intl.NumberFormat('id-ID').format(num);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(new Date(date));
}

function formatDateTime(date) {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(date));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Export for use in other modules
window.App = {
    config: APP_CONFIG,
    state: AppState,
    navigateTo,
    showModal,
    closeModal,
    showToast,
    formatNumber,
    formatCurrency,
    formatDate,
    formatDateTime,
    generateId,
    addToOfflineQueue
};

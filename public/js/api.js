// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// API Module
// ============================================

const API = {
    // Base URL - will be set from Google Apps Script deployment
    baseUrl: '',
    
    // Set API URL
    setUrl(url) {
        this.baseUrl = url;
        localStorage.setItem('apiUrl', url);
    },
    
    // Get API URL
    getUrl() {
        return this.baseUrl || localStorage.getItem('apiUrl') || '';
    },
    
    // Make API request
    async request(endpoint, method = 'GET', data = null) {
        const url = this.getUrl();
        if (!url) {
            throw new Error('API URL not set. Please configure the Google Apps Script URL.');
        }
        
        const token = localStorage.getItem('authToken');
        const headers = {
            'Content-Type': 'application/json'
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            method,
            headers
        };
        
        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            config.body = JSON.stringify(data);
        }
        
        try {
            const response = await fetch(`${url}${endpoint}`, config);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Request failed');
            }
            
            return result;
        } catch (error) {
            console.error('API request error:', error);
            
            // If offline, add to queue
            if (!navigator.onLine && endpoint !== '/auth/login') {
                App.addToOfflineQueue({ endpoint, method, data });
                return { success: false, offline: true, message: 'Anda sedang offline. Aksi akan disinkronkan saat online.' };
            }
            
            throw error;
        }
    },
    
    // Authentication endpoints
    async login(username, password) {
        return this.request('/auth/login', 'POST', { username, password });
    },
    
    async verifyToken(token) {
        return this.request('/auth/verify', 'POST', { token });
    },
    
    async changePassword(token, currentPassword, newPassword) {
        return this.request('/auth/change-password', 'POST', { 
            currentPassword, 
            newPassword 
        });
    },
    
    async resetPassword(token, userId, newPassword) {
        return this.request('/auth/reset-password', 'POST', { 
            userId, 
            newPassword 
        });
    },
    
    async updateProfile(token, profileData) {
        return this.request('/auth/profile', 'PUT', profileData);
    },
    
    // Dashboard endpoints
    async getDashboardStats() {
        return this.request('/dashboard/stats');
    },
    
    async getRecentActivity() {
        return this.request('/dashboard/activity');
    },
    
    // Books endpoints
    async getBooks(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/books?${queryString}`);
    },
    
    async getBook(id) {
        return this.request(`/books/${id}`);
    },
    
    async createBook(bookData) {
        return this.request('/books', 'POST', bookData);
    },
    
    async updateBook(id, bookData) {
        return this.request(`/books/${id}`, 'PUT', bookData);
    },
    
    async deleteBook(id) {
        return this.request(`/books/${id}`, 'DELETE');
    },
    
    async searchBooks(query) {
        return this.request(`/books/search?q=${encodeURIComponent(query)}`);
    },
    
    async scanBook(barcode) {
        return this.request(`/books/scan/${barcode}`);
    },
    
    // Students endpoints
    async getStudents(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/students?${queryString}`);
    },
    
    async getStudent(id) {
        return this.request(`/students/${id}`);
    },
    
    async createStudent(studentData) {
        return this.request('/students', 'POST', studentData);
    },
    
    async updateStudent(id, studentData) {
        return this.request(`/students/${id}`, 'PUT', studentData);
    },
    
    async deleteStudent(id) {
        return this.request(`/students/${id}`, 'DELETE');
    },
    
    async searchStudents(query) {
        return this.request(`/students/search?q=${encodeURIComponent(query)}`);
    },
    
    // Teachers endpoints
    async getTeachers(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/teachers?${queryString}`);
    },
    
    async getTeacher(id) {
        return this.request(`/teachers/${id}`);
    },
    
    async createTeacher(teacherData) {
        return this.request('/teachers', 'POST', teacherData);
    },
    
    async updateTeacher(id, teacherData) {
        return this.request(`/teachers/${id}`, 'PUT', teacherData);
    },
    
    async deleteTeacher(id) {
        return this.request(`/teachers/${id}`, 'DELETE');
    },
    
    async searchTeachers(query) {
        return this.request(`/teachers/search?q=${encodeURIComponent(query)}`);
    },
    
    // Categories endpoints
    async getCategories() {
        return this.request('/categories');
    },
    
    async createCategory(categoryData) {
        return this.request('/categories', 'POST', categoryData);
    },
    
    async updateCategory(id, categoryData) {
        return this.request(`/categories/${id}`, 'PUT', categoryData);
    },
    
    async deleteCategory(id) {
        return this.request(`/categories/${id}`, 'DELETE');
    },
    
    // Shelves endpoints
    async getShelves() {
        return this.request('/shelves');
    },
    
    async createShelf(shelfData) {
        return this.request('/shelves', 'POST', shelfData);
    },
    
    async updateShelf(id, shelfData) {
        return this.request(`/shelves/${id}`, 'PUT', shelfData);
    },
    
    async deleteShelf(id) {
        return this.request(`/shelves/${id}`, 'DELETE');
    },
    
    // Borrowings endpoints
    async getBorrowings(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/borrowings?${queryString}`);
    },
    
    async getBorrowing(id) {
        return this.request(`/borrowings/${id}`);
    },
    
    async createBorrowing(borrowingData) {
        return this.request('/borrowings', 'POST', borrowingData);
    },
    
    async returnBorrowing(id, returnData) {
        return this.request(`/borrowings/${id}/return`, 'POST', returnData);
    },
    
    async renewBorrowing(id) {
        return this.request(`/borrowings/${id}/renew`, 'POST');
    },
    
    async cancelBorrowing(id) {
        return this.request(`/borrowings/${id}/cancel`, 'POST');
    },
    
    // Returns endpoints
    async getReturns(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/returns?${queryString}`);
    },
    
    async processReturn(borrowingId, condition) {
        return this.request('/returns', 'POST', { borrowingId, condition });
    },
    
    // Reservations endpoints
    async getReservations(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/reservations?${queryString}`);
    },
    
    async getReservation(id) {
        return this.request(`/reservations/${id}`);
    },
    
    async createReservation(reservationData) {
        return this.request('/reservations', 'POST', reservationData);
    },
    
    async cancelReservation(id) {
        return this.request(`/reservations/${id}/cancel`, 'POST');
    },
    
    async fulfillReservation(id) {
        return this.request(`/reservations/${id}/fulfill`, 'POST');
    },
    
    // Stock Opname endpoints
    async startStockOpname() {
        return this.request('/stock-opname/start', 'POST');
    },
    
    async scanStockItem(barcode) {
        return this.request('/stock-opname/scan', 'POST', { barcode });
    },
    
    async finishStockOpname(results) {
        return this.request('/stock-opname/finish', 'POST', { results });
    },
    
    // Damage Reports endpoints
    async reportDamage(damageData) {
        return this.request('/damage', 'POST', damageData);
    },
    
    async getDamageReports(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/damage?${queryString}`);
    },
    
    // Reports endpoints
    async getDailyReport(date) {
        return this.request(`/reports/daily?date=${date}`);
    },
    
    async getWeeklyReport(startDate, endDate) {
        return this.request(`/reports/weekly?start=${startDate}&end=${endDate}`);
    },
    
    async getMonthlyReport(month, year) {
        return this.request(`/reports/monthly?month=${month}&year=${year}`);
    },
    
    async getYearlyReport(year) {
        return this.request(`/reports/yearly?year=${year}`);
    },
    
    async getPopularBooks(limit = 10) {
        return this.request(`/reports/popular?limit=${limit}`);
    },
    
    async getInactiveBooks() {
        return this.request('/reports/inactive');
    },
    
    async getLostBooks() {
        return this.request('/reports/lost');
    },
    
    async getDamagedBooks() {
        return this.request('/reports/damaged');
    },
    
    async getCategoryStats() {
        return this.request('/reports/categories');
    },
    
    async getShelfStats() {
        return this.request('/reports/shelves');
    },
    
    async getStudentStats() {
        return this.request('/reports/students');
    },
    
    // Export endpoints
    async exportToPDF(reportType, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/export/pdf/${reportType}?${queryString}`);
    },
    
    async exportToExcel(reportType, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/export/excel/${reportType}?${queryString}`);
    },
    
    // Notifications endpoints
    async getNotifications() {
        return this.request('/notifications');
    },
    
    async markNotificationRead(id) {
        return this.request(`/notifications/${id}/read`, 'POST');
    },
    
    async markAllNotificationsRead() {
        return this.request('/notifications/read-all', 'POST');
    },
    
    // Settings endpoints
    async getSettings() {
        return this.request('/settings');
    },
    
    async updateSettings(settings) {
        return this.request('/settings', 'PUT', settings);
    },
    
    // Backup endpoints
    async createBackup() {
        return this.request('/backup/create', 'POST');
    },
    
    async getBackups() {
        return this.request('/backup');
    },
    
    async restoreBackup(backupId) {
        return this.request(`/backup/restore/${backupId}`, 'POST');
    },
    
    // Sync endpoint (for offline queue)
    async syncAction(action) {
        return this.request('/sync', 'POST', action);
    },
    
    // Users management (admin only)
    async getUsers() {
        return this.request('/users');
    },
    
    async getUser(id) {
        return this.request(`/users/${id}`);
    },
    
    async createUser(userData) {
        return this.request('/users', 'POST', userData);
    },
    
    async updateUser(id, userData) {
        return this.request(`/users/${id}`, 'PUT', userData);
    },
    
    async deleteUser(id) {
        return this.request(`/users/${id}`, 'DELETE');
    },
    
    async getUserActivity(userId) {
        return this.request(`/users/${userId}/activity`);
    }
};

// Export for use in other modules
window.API = API;

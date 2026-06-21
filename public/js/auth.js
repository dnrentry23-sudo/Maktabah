// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Authentication Module
// ============================================

const Auth = {
    // Check if user is authenticated
    isAuthenticated() {
        return localStorage.getItem('authToken') !== null;
    },
    
    // Get current user
    getCurrentUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },
    
    // Get auth token
    getToken() {
        return localStorage.getItem('authToken');
    },
    
    // Check user role
    hasRole(role) {
        const user = this.getCurrentUser();
        return user && user.role === role;
    },
    
    // Check if user has permission
    hasPermission(permission) {
        const user = this.getCurrentUser();
        if (!user) return false;
        
        const rolePermissions = {
            'super_admin': ['all'],
            'admin': ['books', 'students', 'teachers', 'borrowings', 'returns', 'reservations', 'reports', 'settings'],
            'petugas': ['books', 'students', 'teachers', 'borrowings', 'returns', 'reservations'],
            'viewer': ['books', 'students', 'teachers']
        };
        
        const permissions = rolePermissions[user.role] || [];
        return permissions.includes('all') || permissions.includes(permission);
    },
    
    // Verify token with server
    async verifyToken(token) {
        try {
            const response = await API.verifyToken(token);
            return response;
        } catch (error) {
            console.error('Token verification failed:', error);
            return { success: false };
        }
    },
    
    // Login
    async login(username, password) {
        try {
            const response = await API.login(username, password);
            return response;
        } catch (error) {
            console.error('Login failed:', error);
            return { success: false, message: 'Login gagal' };
        }
    },
    
    // Logout
    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('rememberLogin');
        window.location.reload();
    },
    
    // Change password
    async changePassword(currentPassword, newPassword) {
        try {
            const token = this.getToken();
            const response = await API.changePassword(token, currentPassword, newPassword);
            return response;
        } catch (error) {
            console.error('Password change failed:', error);
            return { success: false, message: 'Gagal mengubah password' };
        }
    },
    
    // Reset password (admin only)
    async resetPassword(userId, newPassword) {
        try {
            const token = this.getToken();
            const response = await API.resetPassword(token, userId, newPassword);
            return response;
        } catch (error) {
            console.error('Password reset failed:', error);
            return { success: false, message: 'Gagal mereset password' };
        }
    },
    
    // Update user profile
    async updateProfile(profileData) {
        try {
            const token = this.getToken();
            const response = await API.updateProfile(token, profileData);
            
            if (response.success) {
                const currentUser = this.getCurrentUser();
                const updatedUser = { ...currentUser, ...profileData };
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            }
            
            return response;
        } catch (error) {
            console.error('Profile update failed:', error);
            return { success: false, message: 'Gagal mengupdate profil' };
        }
    }
};

// Export for use in other modules
window.Auth = Auth;

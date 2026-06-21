// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Settings Module
// ============================================

const SettingsModule = {
    // Initialize module
    async initialize() {
        this.setupEventListeners();
    },
    
    // Load settings
    async loadSettings() {
        try {
            // Load user profile
            const user = Auth.getCurrentUser();
            if (user) {
                const profileForm = document.getElementById('profile-form');
                if (profileForm) {
                    const nameInput = profileForm.querySelector('[name="name"]');
                    const emailInput = profileForm.querySelector('[name="email"]');
                    const phoneInput = profileForm.querySelector('[name="phone"]');
                    
                    if (nameInput) nameInput.value = user.name || '';
                    if (emailInput) emailInput.value = user.email || '';
                    if (phoneInput) phoneInput.value = user.phone || '';
                }
            }
            
            // Load app settings
            const response = await API.getSettings();
            if (response.success) {
                this.applySettings(response.data);
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    },
    
    // Apply settings
    applySettings(settings) {
        // Apply theme
        if (settings.theme) {
            AppState.currentTheme = settings.theme;
            document.documentElement.setAttribute('data-theme', settings.theme);
            localStorage.setItem('theme', settings.theme);
            
            const themeToggle = document.getElementById('theme-toggle');
            const darkModeToggle = document.getElementById('dark-mode-toggle');
            
            if (darkModeToggle) {
                darkModeToggle.checked = settings.theme === 'dark';
            }
        }
        
        // Apply notification setting
        if (settings.notifications !== undefined) {
            const notificationToggle = document.getElementById('notification-toggle');
            if (notificationToggle) {
                notificationToggle.checked = settings.notifications;
            }
        }
    },
    
    // Save profile
    async saveProfile() {
        const form = document.getElementById('profile-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const profileData = Object.fromEntries(formData.entries());
        
        try {
            const response = await Auth.updateProfile(profileData);
            
            if (response.success) {
                showToast('Profil berhasil disimpan', 'success');
                updateUserDisplay();
            } else {
                showToast(response.message || 'Gagal menyimpan profil', 'error');
            }
        } catch (error) {
            console.error('Error saving profile:', error);
            showToast('Gagal menyimpan profil', 'error');
        }
    },
    
    // Change password
    async changePassword() {
        const form = document.getElementById('password-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const passwordData = Object.fromEntries(formData.entries());
        
        // Validation
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showToast('Konfirmasi password tidak cocok', 'error');
            return;
        }
        
        if (passwordData.newPassword.length < 8) {
            showToast('Password minimal 8 karakter', 'error');
            return;
        }
        
        try {
            const response = await Auth.changePassword(
                passwordData.currentPassword,
                passwordData.newPassword
            );
            
            if (response.success) {
                showToast('Password berhasil diubah', 'success');
                form.reset();
            } else {
                showToast(response.message || 'Gagal mengubah password', 'error');
            }
        } catch (error) {
            console.error('Error changing password:', error);
            showToast('Gagal mengubah password', 'error');
        }
    },
    
    // Save app settings
    async saveSettings() {
        const settings = {
            theme: AppState.currentTheme,
            notifications: document.getElementById('notification-toggle')?.checked || true
        };
        
        try {
            const response = await API.updateSettings(settings);
            
            if (response.success) {
                showToast('Pengaturan berhasil disimpan', 'success');
            } else {
                showToast(response.message || 'Gagal menyimpan pengaturan', 'error');
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            showToast('Gagal menyimpan pengaturan', 'error');
        }
    },
    
    // Create backup
    async createBackup() {
        try {
            showToast('Sedang membuat backup...', 'info');
            const response = await API.createBackup();
            
            if (response.success) {
                showToast('Backup berhasil dibuat', 'success');
            } else {
                showToast(response.message || 'Gagal membuat backup', 'error');
            }
        } catch (error) {
            console.error('Error creating backup:', error);
            showToast('Gagal membuat backup', 'error');
        }
    },
    
    // Restore backup
    async restoreBackup() {
        const body = `
            <div class="backup-restore">
                <p>Apakah Anda yakin ingin merestore backup?</p>
                <p class="warning">Tindakan ini akan menggantikan seluruh data saat ini!</p>
                <div class="form-group">
                    <label for="backup-file">Pilih File Backup</label>
                    <input type="file" id="backup-file" accept=".json" required>
                </div>
            </div>
        `;
        
        showModal('Restore Backup', body, async () => {
            const fileInput = document.getElementById('backup-file');
            if (!fileInput.files.length) {
                showToast('Pilih file backup', 'error');
                return;
            }
            
            const file = fileInput.files[0];
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const backupData = JSON.parse(e.target.result);
                    const response = await API.restoreBackup(backupData);
                    
                    if (response.success) {
                        closeModal();
                        showToast('Backup berhasil direstore', 'success');
                        location.reload();
                    } else {
                        showToast(response.message || 'Gagal merestore backup', 'error');
                    }
                } catch (error) {
                    console.error('Error restoring backup:', error);
                    showToast('Gagal merestore backup', 'error');
                }
            };
            
            reader.readAsText(file);
        });
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Profile form
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProfile();
            });
        }
        
        // Password form
        const passwordForm = document.getElementById('password-form');
        if (passwordForm) {
            passwordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.changePassword();
            });
        }
        
        // Dark mode toggle
        const darkModeToggle = document.getElementById('dark-mode-toggle');
        if (darkModeToggle) {
            darkModeToggle.addEventListener('change', () => {
                toggleTheme();
                this.saveSettings();
            });
        }
        
        // Notification toggle
        const notificationToggle = document.getElementById('notification-toggle');
        if (notificationToggle) {
            notificationToggle.addEventListener('change', () => {
                this.saveSettings();
            });
        }
        
        // Backup button
        const backupBtn = document.getElementById('backup-btn');
        if (backupBtn) {
            backupBtn.addEventListener('click', () => this.createBackup());
        }
        
        // Restore button
        const restoreBtn = document.getElementById('restore-btn');
        if (restoreBtn) {
            restoreBtn.addEventListener('click', () => this.restoreBackup());
        }
    }
};

// Export for use in other modules
window.SettingsModule = SettingsModule;

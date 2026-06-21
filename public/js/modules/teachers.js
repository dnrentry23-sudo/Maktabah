// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Teachers Module
// ============================================

const TeachersModule = {
    teachers: [],
    currentPage: 1,
    itemsPerPage: 20,
    
    // Initialize module
    async initialize() {
        this.setupEventListeners();
    },
    
    // Load teachers
    async loadTeachers(params = {}) {
        try {
            const response = await API.getTeachers(params);
            if (response.success) {
                this.teachers = response.data;
                this.renderTeachersTable();
            }
        } catch (error) {
            console.error('Error loading teachers:', error);
            showToast('Gagal memuat asatidz', 'error');
        }
    },
    
    // Render teachers table
    renderTeachersTable() {
        const tbody = document.getElementById('teachers-table-body');
        if (!tbody) return;
        
        if (this.teachers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Tidak ada asatidz</td></tr>';
            return;
        }
        
        tbody.innerHTML = this.teachers.map(teacher => `
            <tr>
                <td>${teacher.id || '-'}</td>
                <td>${teacher.nama}</td>
                <td>${teacher.jabatan || '-'}</td>
                <td>${teacher.hp || '-'}</td>
                <td><span class="status-badge ${teacher.status === 'active' ? 'active' : 'inactive'}">${teacher.status === 'active' ? 'Aktif' : 'Tidak Aktif'}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-icon btn-sm" onclick="TeachersModule.viewTeacher('${teacher.id}')" title="Lihat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                        <button class="btn btn-icon btn-sm" onclick="TeachersModule.editTeacher('${teacher.id}')" title="Edit">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="btn btn-icon btn-sm btn-danger" onclick="TeachersModule.deleteTeacher('${teacher.id}')" title="Hapus">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },
    
    // View teacher details
    async viewTeacher(id) {
        try {
            const response = await API.getTeacher(id);
            if (response.success) {
                this.showTeacherDetails(response.data);
            }
        } catch (error) {
            console.error('Error loading teacher:', error);
            showToast('Gagal memuat detail asatidz', 'error');
        }
    },
    
    // Show teacher details modal
    showTeacherDetails(teacher) {
        const body = `
            <div class="teacher-details">
                <div class="detail-group">
                    <label>ID</label>
                    <p>${teacher.id || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Nama Lengkap</label>
                    <p>${teacher.nama}</p>
                </div>
                <div class="detail-group">
                    <label>Jabatan</label>
                    <p>${teacher.jabatan || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>HP</label>
                    <p>${teacher.hp || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Alamat</label>
                    <p>${teacher.alamat || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Status</label>
                    <p><span class="status-badge ${teacher.status === 'active' ? 'active' : 'inactive'}">${teacher.status === 'active' ? 'Aktif' : 'Tidak Aktif'}</span></p>
                </div>
            </div>
        `;
        
        showModal('Detail Asatidz', body);
        document.getElementById('modal-confirm').classList.add('hidden');
    },
    
    // Add new teacher
    addTeacher() {
        const body = `
            <form id="teacher-form" class="modal-form">
                <div class="form-section">
                    <h4>Informasi Pribadi</h4>
                    <div class="form-group">
                        <label for="teacher-nama">Nama Lengkap *</label>
                        <input type="text" id="teacher-nama" name="nama" required>
                    </div>
                    <div class="form-group">
                        <label for="teacher-jabatan">Jabatan *</label>
                        <input type="text" id="teacher-jabatan" name="jabatan" required>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Kontak</h4>
                    <div class="form-group">
                        <label for="teacher-hp">HP</label>
                        <input type="tel" id="teacher-hp" name="hp">
                    </div>
                    <div class="form-group">
                        <label for="teacher-alamat">Alamat</label>
                        <textarea id="teacher-alamat" name="alamat" rows="3"></textarea>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Status</h4>
                    <div class="form-group">
                        <label for="teacher-status">Status</label>
                        <select id="teacher-status" name="status">
                            <option value="active">Aktif</option>
                            <option value="inactive">Tidak Aktif</option>
                        </select>
                    </div>
                </div>
            </form>
        `;
        
        showModal('Tambah Asatidz', body, async () => {
            await this.saveTeacher();
        });
    },
    
    // Edit teacher
    async editTeacher(id) {
        try {
            const response = await API.getTeacher(id);
            if (response.success) {
                this.showEditForm(response.data);
            }
        } catch (error) {
            console.error('Error loading teacher:', error);
            showToast('Gagal memuat asatidz', 'error');
        }
    },
    
    // Show edit form
    showEditForm(teacher) {
        this.addTeacher();
        
        const form = document.getElementById('teacher-form');
        if (form) {
            form.dataset.teacherId = teacher.id;
            
            const fields = ['nama', 'jabatan', 'hp', 'alamat', 'status'];
            
            fields.forEach(field => {
                const input = form.querySelector(`[name="${field}"]`);
                if (input && teacher[field]) {
                    input.value = teacher[field];
                }
            });
        }
    },
    
    // Save teacher
    async saveTeacher() {
        const form = document.getElementById('teacher-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const teacherData = Object.fromEntries(formData.entries());
        
        // Validation
        const validation = Validators.teacherData(teacherData);
        if (!validation.valid) {
            Validators.displayErrors(validation.errors);
            return;
        }
        
        try {
            let response;
            if (form.dataset.teacherId) {
                response = await API.updateTeacher(form.dataset.teacherId, teacherData);
            } else {
                response = await API.createTeacher(teacherData);
            }
            
            if (response.success) {
                closeModal();
                showToast('Asatidz berhasil disimpan', 'success');
                await this.loadTeachers();
            } else {
                showToast(response.message || 'Gagal menyimpan asatidz', 'error');
            }
        } catch (error) {
            console.error('Error saving teacher:', error);
            showToast('Gagal menyimpan asatidz', 'error');
        }
    },
    
    // Delete teacher
    async deleteTeacher(id) {
        const body = '<p>Apakah Anda yakin ingin menghapus asatidz ini?</p>';
        
        showModal('Hapus Asatidz', body, async () => {
            try {
                const response = await API.deleteTeacher(id);
                if (response.success) {
                    closeModal();
                    showToast('Asatidz berhasil dihapus', 'success');
                    await this.loadTeachers();
                } else {
                    showToast(response.message || 'Gagal menghapus asatidz', 'error');
                }
            } catch (error) {
                console.error('Error deleting teacher:', error);
                showToast('Gagal menghapus asatidz', 'error');
            }
        });
    },
    
    // Search teachers
    async searchTeachers(query) {
        if (!query || query.length < 3) {
            await this.loadTeachers();
            return;
        }
        
        try {
            const response = await API.searchTeachers(query);
            if (response.success) {
                this.teachers = response.data;
                this.renderTeachersTable();
            }
        } catch (error) {
            console.error('Error searching teachers:', error);
        }
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Add teacher button
        const addBtn = document.getElementById('add-teacher-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addTeacher());
        }
        
        // Search input
        const searchInput = document.getElementById('teacher-search');
        if (searchInput) {
            const debouncedSearch = Helpers.debounce((e) => {
                this.searchTeachers(e.target.value);
            }, 300);
            searchInput.addEventListener('input', debouncedSearch);
        }
    }
};

// Export for use in other modules
window.TeachersModule = TeachersModule;

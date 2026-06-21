// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Students Module
// ============================================

const StudentsModule = {
    students: [],
    currentPage: 1,
    itemsPerPage: 20,
    
    // Initialize module
    async initialize() {
        this.setupEventListeners();
    },
    
    // Load students
    async loadStudents(params = {}) {
        try {
            const response = await API.getStudents(params);
            if (response.success) {
                this.students = response.data;
                this.renderStudentsTable();
            }
        } catch (error) {
            console.error('Error loading students:', error);
            showToast('Gagal memuat santri', 'error');
        }
    },
    
    // Render students table
    renderStudentsTable() {
        const tbody = document.getElementById('students-table-body');
        if (!tbody) return;
        
        if (this.students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Tidak ada santri</td></tr>';
            return;
        }
        
        tbody.innerHTML = this.students.map(student => `
            <tr>
                <td>${student.nis || '-'}</td>
                <td>${student.nama}</td>
                <td>${student.kelas || '-'}</td>
                <td>${student.kamar || '-'}</td>
                <td>${student.hp || '-'}</td>
                <td><span class="status-badge ${student.status === 'active' ? 'active' : 'inactive'}">${student.status === 'active' ? 'Aktif' : 'Tidak Aktif'}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-icon btn-sm" onclick="StudentsModule.viewStudent('${student.id}')" title="Lihat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                        <button class="btn btn-icon btn-sm" onclick="StudentsModule.editStudent('${student.id}')" title="Edit">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="btn btn-icon btn-sm btn-danger" onclick="StudentsModule.deleteStudent('${student.id}')" title="Hapus">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },
    
    // View student details
    async viewStudent(id) {
        try {
            const response = await API.getStudent(id);
            if (response.success) {
                this.showStudentDetails(response.data);
            }
        } catch (error) {
            console.error('Error loading student:', error);
            showToast('Gagal memuat detail santri', 'error');
        }
    },
    
    // Show student details modal
    showStudentDetails(student) {
        const body = `
            <div class="student-details">
                <div class="detail-group">
                    <label>NIS</label>
                    <p>${student.nis || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Nama Lengkap</label>
                    <p>${student.nama}</p>
                </div>
                <div class="detail-group">
                    <label>Kelas</label>
                    <p>${student.kelas || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Kamar</label>
                    <p>${student.kamar || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Tempat Lahir</label>
                    <p>${student.tempatLahir || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Tanggal Lahir</label>
                    <p>${student.tanggalLahir ? Helpers.formatDate(student.tanggalLahir) : '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Jenis Kelamin</label>
                    <p>${student.jenisKelamin || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Nama Wali</label>
                    <p>${student.namaWali || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>HP Wali</label>
                    <p>${student.hpWali || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>HP Santri</label>
                    <p>${student.hp || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Status</label>
                    <p><span class="status-badge ${student.status === 'active' ? 'active' : 'inactive'}">${student.status === 'active' ? 'Aktif' : 'Tidak Aktif'}</span></p>
                </div>
            </div>
        `;
        
        showModal('Detail Santri', body);
        document.getElementById('modal-confirm').classList.add('hidden');
    },
    
    // Add new student
    addStudent() {
        const body = `
            <form id="student-form" class="modal-form">
                <div class="form-section">
                    <h4>Informasi Pribadi</h4>
                    <div class="form-group">
                        <label for="student-nis">NIS *</label>
                        <input type="text" id="student-nis" name="nis" required>
                    </div>
                    <div class="form-group">
                        <label for="student-nama">Nama Lengkap *</label>
                        <input type="text" id="student-nama" name="nama" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="student-tempat-lahir">Tempat Lahir</label>
                            <input type="text" id="student-tempat-lahir" name="tempatLahir">
                        </div>
                        <div class="form-group">
                            <label for="student-tanggal-lahir">Tanggal Lahir</label>
                            <input type="date" id="student-tanggal-lahir" name="tanggalLahir">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="student-jenis-kelamin">Jenis Kelamin</label>
                        <select id="student-jenis-kelamin" name="jenisKelamin">
                            <option value="">Pilih Jenis Kelamin</option>
                            <option value="L">Laki-laki</option>
                            <option value="P">Perempuan</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Informasi Pesantren</h4>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="student-kelas">Kelas *</label>
                            <input type="text" id="student-kelas" name="kelas" required>
                        </div>
                        <div class="form-group">
                            <label for="student-kamar">Kamar *</label>
                            <input type="text" id="student-kamar" name="kamar" required>
                        </div>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Informasi Wali</h4>
                    <div class="form-group">
                        <label for="student-nama-wali">Nama Wali</label>
                        <input type="text" id="student-nama-wali" name="namaWali">
                    </div>
                    <div class="form-group">
                        <label for="student-hp-wali">HP Wali</label>
                        <input type="tel" id="student-hp-wali" name="hpWali">
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Kontak</h4>
                    <div class="form-group">
                        <label for="student-hp">HP Santri</label>
                        <input type="tel" id="student-hp" name="hp">
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Status</h4>
                    <div class="form-group">
                        <label for="student-status">Status</label>
                        <select id="student-status" name="status">
                            <option value="active">Aktif</option>
                            <option value="inactive">Tidak Aktif</option>
                        </select>
                    </div>
                </div>
            </form>
        `;
        
        showModal('Tambah Santri', body, async () => {
            await this.saveStudent();
        });
    },
    
    // Edit student
    async editStudent(id) {
        try {
            const response = await API.getStudent(id);
            if (response.success) {
                this.showEditForm(response.data);
            }
        } catch (error) {
            console.error('Error loading student:', error);
            showToast('Gagal memuat santri', 'error');
        }
    },
    
    // Show edit form
    showEditForm(student) {
        this.addStudent();
        
        const form = document.getElementById('student-form');
        if (form) {
            form.dataset.studentId = student.id;
            
            const fields = ['nis', 'nama', 'tempatLahir', 'tanggalLahir', 'jenisKelamin', 'kelas', 'kamar', 'namaWali', 'hpWali', 'hp', 'status'];
            
            fields.forEach(field => {
                const input = form.querySelector(`[name="${field}"]`);
                if (input && student[field]) {
                    input.value = student[field];
                }
            });
        }
    },
    
    // Save student
    async saveStudent() {
        const form = document.getElementById('student-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const studentData = Object.fromEntries(formData.entries());
        
        // Validation
        const validation = Validators.studentData(studentData);
        if (!validation.valid) {
            Validators.displayErrors(validation.errors);
            return;
        }
        
        try {
            let response;
            if (form.dataset.studentId) {
                response = await API.updateStudent(form.dataset.studentId, studentData);
            } else {
                response = await API.createStudent(studentData);
            }
            
            if (response.success) {
                closeModal();
                showToast('Santri berhasil disimpan', 'success');
                await this.loadStudents();
            } else {
                showToast(response.message || 'Gagal menyimpan santri', 'error');
            }
        } catch (error) {
            console.error('Error saving student:', error);
            showToast('Gagal menyimpan santri', 'error');
        }
    },
    
    // Delete student
    async deleteStudent(id) {
        const body = '<p>Apakah Anda yakin ingin menghapus santri ini?</p>';
        
        showModal('Hapus Santri', body, async () => {
            try {
                const response = await API.deleteStudent(id);
                if (response.success) {
                    closeModal();
                    showToast('Santri berhasil dihapus', 'success');
                    await this.loadStudents();
                } else {
                    showToast(response.message || 'Gagal menghapus santri', 'error');
                }
            } catch (error) {
                console.error('Error deleting student:', error);
                showToast('Gagal menghapus santri', 'error');
            }
        });
    },
    
    // Search students
    async searchStudents(query) {
        if (!query || query.length < 3) {
            await this.loadStudents();
            return;
        }
        
        try {
            const response = await API.searchStudents(query);
            if (response.success) {
                this.students = response.data;
                this.renderStudentsTable();
            }
        } catch (error) {
            console.error('Error searching students:', error);
        }
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Add student button
        const addBtn = document.getElementById('add-student-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addStudent());
        }
        
        // Search input
        const searchInput = document.getElementById('student-search');
        if (searchInput) {
            const debouncedSearch = Helpers.debounce((e) => {
                this.searchStudents(e.target.value);
            }, 300);
            searchInput.addEventListener('input', debouncedSearch);
        }
    }
};

// Export for use in other modules
window.StudentsModule = StudentsModule;

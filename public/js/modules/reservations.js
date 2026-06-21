// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Reservations Module
// ============================================

const ReservationsModule = {
    reservations: [],
    students: [],
    teachers: [],
    books: [],
    currentPage: 1,
    itemsPerPage: 20,
    
    // Initialize module
    async initialize() {
        await this.loadStudents();
        await this.loadTeachers();
        await this.loadBooks();
        this.setupEventListeners();
    },
    
    // Load reservations
    async loadReservations(params = {}) {
        try {
            const response = await API.getReservations(params);
            if (response.success) {
                this.reservations = response.data;
                this.renderReservationsTable();
            }
        } catch (error) {
            console.error('Error loading reservations:', error);
            showToast('Gagal memuat reservasi', 'error');
        }
    },
    
    // Load students
    async loadStudents() {
        try {
            const response = await API.getStudents();
            if (response.success) {
                this.students = response.data.filter(s => s.status === 'active');
            }
        } catch (error) {
            console.error('Error loading students:', error);
        }
    },
    
    // Load teachers
    async loadTeachers() {
        try {
            const response = await API.getTeachers();
            if (response.success) {
                this.teachers = response.data.filter(t => t.status === 'active');
            }
        } catch (error) {
            console.error('Error loading teachers:', error);
        }
    },
    
    // Load books
    async loadBooks() {
        try {
            const response = await API.getBooks();
            if (response.success) {
                this.books = response.data;
            }
        } catch (error) {
            console.error('Error loading books:', error);
        }
    },
    
    // Render reservations table
    renderReservationsTable() {
        const tbody = document.getElementById('reservations-table-body');
        if (!tbody) return;
        
        if (this.reservations.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Tidak ada reservasi</td></tr>';
            return;
        }
        
        tbody.innerHTML = this.reservations.map(reservation => `
            <tr>
                <td>${reservation.id || '-'}</td>
                <td>${reservation.pemesanNama || '-'}</td>
                <td>${reservation.bukuJudul || '-'}</td>
                <td>${reservation.tanggalReservasi ? Helpers.formatDate(reservation.tanggalReservasi) : '-'}</td>
                <td><span class="status-badge ${this.getStatusClass(reservation.status)}">${this.getStatusLabel(reservation.status)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-icon btn-sm" onclick="ReservationsModule.viewReservation('${reservation.id}')" title="Lihat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                        ${reservation.status === 'pending' ? `
                        <button class="btn btn-icon btn-sm btn-success" onclick="ReservationsModule.fulfillReservation('${reservation.id}')" title="Penuhi">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </button>
                        ` : ''}
                        ${reservation.status === 'pending' ? `
                        <button class="btn btn-icon btn-sm btn-danger" onclick="ReservationsModule.cancelReservation('${reservation.id}')" title="Batalkan">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    },
    
    // Get status class
    getStatusClass(status) {
        const classes = {
            'pending': 'pending',
            'fulfilled': 'available',
            'cancelled': 'inactive'
        };
        return classes[status] || 'pending';
    },
    
    // Get status label
    getStatusLabel(status) {
        const labels = {
            'pending': 'Menunggu',
            'fulfilled': 'Dipenuhi',
            'cancelled': 'Dibatalkan'
        };
        return labels[status] || status;
    },
    
    // View reservation details
    async viewReservation(id) {
        try {
            const response = await API.getReservation(id);
            if (response.success) {
                this.showReservationDetails(response.data);
            }
        } catch (error) {
            console.error('Error loading reservation:', error);
            showToast('Gagal memuat detail reservasi', 'error');
        }
    },
    
    // Show reservation details modal
    showReservationDetails(reservation) {
        const body = `
            <div class="reservation-details">
                <div class="detail-group">
                    <label>ID Reservasi</label>
                    <p>${reservation.id || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Pemesan</label>
                    <p>${reservation.pemesanNama || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Buku</label>
                    <p>${reservation.bukuJudul || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Tanggal Reservasi</label>
                    <p>${reservation.tanggalReservasi ? Helpers.formatDate(reservation.tanggalReservasi) : '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Status</label>
                    <p><span class="status-badge ${this.getStatusClass(reservation.status)}">${this.getStatusLabel(reservation.status)}</span></p>
                </div>
                ${reservation.catatan ? `
                <div class="detail-group">
                    <label>Catatan</label>
                    <p>${reservation.catatan}</p>
                </div>
                ` : ''}
            </div>
        `;
        
        showModal('Detail Reservasi', body);
        document.getElementById('modal-confirm').classList.add('hidden');
    },
    
    // Add new reservation
    addReservation() {
        const body = `
            <form id="reservation-form" class="modal-form">
                <div class="form-section">
                    <h4>Pemesan</h4>
                    <div class="form-group">
                        <label for="reservation-user-type">Tipe Pemesan</label>
                        <select id="reservation-user-type" name="userType" onchange="ReservationsModule.handleUserTypeChange()">
                            <option value="student">Santri</option>
                            <option value="teacher">Asatidz</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="reservation-user">Pilih Pemesan *</label>
                        <select id="reservation-user" name="userId" required>
                            <option value="">Pilih Santri</option>
                            ${this.students.map(s => `<option value="${s.id}">${s.nama} (${s.nis})</option>`).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Buku</h4>
                    <div class="form-group">
                        <label for="reservation-book">Pilih Buku *</label>
                        <select id="reservation-book" name="bookId" required>
                            <option value="">Pilih Buku</option>
                            ${this.books.map(b => `<option value="${b.id}">${b.judul}</option>`).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Catatan</h4>
                    <div class="form-group">
                        <label for="reservation-notes">Catatan</label>
                        <textarea id="reservation-notes" name="catatan" rows="3"></textarea>
                    </div>
                </div>
            </form>
        `;
        
        showModal('Reservasi Baru', body, async () => {
            await this.saveReservation();
        });
    },
    
    // Handle user type change
    handleUserTypeChange() {
        const userType = document.getElementById('reservation-user-type').value;
        const userSelect = document.getElementById('reservation-user');
        
        if (userType === 'student') {
            userSelect.innerHTML = '<option value="">Pilih Santri</option>' + 
                this.students.map(s => `<option value="${s.id}">${s.nama} (${s.nis})</option>`).join('');
        } else {
            userSelect.innerHTML = '<option value="">Pilih Asatidz</option>' + 
                this.teachers.map(t => `<option value="${t.id}">${t.nama}</option>`).join('');
        }
    },
    
    // Save reservation
    async saveReservation() {
        const form = document.getElementById('reservation-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const reservationData = Object.fromEntries(formData.entries());
        
        // Validation
        const validation = Validators.reservationData(reservationData);
        if (!validation.valid) {
            Validators.displayErrors(validation.errors);
            return;
        }
        
        try {
            const response = await API.createReservation(reservationData);
            
            if (response.success) {
                closeModal();
                showToast('Reservasi berhasil dibuat', 'success');
                await this.loadReservations();
            } else {
                showToast(response.message || 'Gagal membuat reservasi', 'error');
            }
        } catch (error) {
            console.error('Error saving reservation:', error);
            showToast('Gagal membuat reservasi', 'error');
        }
    },
    
    // Cancel reservation
    async cancelReservation(id) {
        const body = '<p>Apakah Anda yakin ingin membatalkan reservasi ini?</p>';
        
        showModal('Batalkan Reservasi', body, async () => {
            try {
                const response = await API.cancelReservation(id);
                if (response.success) {
                    closeModal();
                    showToast('Reservasi berhasil dibatalkan', 'success');
                    await this.loadReservations();
                } else {
                    showToast(response.message || 'Gagal membatalkan reservasi', 'error');
                }
            } catch (error) {
                console.error('Error cancelling reservation:', error);
                showToast('Gagal membatalkan reservasi', 'error');
            }
        });
    },
    
    // Fulfill reservation
    async fulfillReservation(id) {
        try {
            const response = await API.fulfillReservation(id);
            if (response.success) {
                showToast('Reservasi berhasil dipenuhi', 'success');
                await this.loadReservations();
            } else {
                showToast(response.message || 'Gagal memenuhi reservasi', 'error');
            }
        } catch (error) {
            console.error('Error fulfilling reservation:', error);
            showToast('Gagal memenuhi reservasi', 'error');
        }
    },
    
    // Search reservations
    async searchReservations(query) {
        if (!query || query.length < 3) {
            await this.loadReservations();
            return;
        }
        
        // Filter local data for search
        const filtered = this.reservations.filter(r => 
            r.pemesanNama?.toLowerCase().includes(query.toLowerCase()) ||
            r.bukuJudul?.toLowerCase().includes(query.toLowerCase()) ||
            r.id?.toLowerCase().includes(query.toLowerCase())
        );
        
        this.reservations = filtered;
        this.renderReservationsTable();
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Add reservation button
        const addBtn = document.getElementById('new-reservation-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addReservation());
        }
        
        // Search input
        const searchInput = document.getElementById('reservation-search');
        if (searchInput) {
            const debouncedSearch = Helpers.debounce((e) => {
                this.searchReservations(e.target.value);
            }, 300);
            searchInput.addEventListener('input', debouncedSearch);
        }
    }
};

// Export for use in other modules
window.ReservationsModule = ReservationsModule;

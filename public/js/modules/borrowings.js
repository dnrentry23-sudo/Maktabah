// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Borrowings Module
// ============================================

const BorrowingsModule = {
    borrowings: [],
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
    
    // Load borrowings
    async loadBorrowings(params = {}) {
        try {
            const response = await API.getBorrowings(params);
            if (response.success) {
                this.borrowings = response.data;
                this.renderBorrowingsTable();
            }
        } catch (error) {
            console.error('Error loading borrowings:', error);
            showToast('Gagal memuat peminjaman', 'error');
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
    
    // Load available books
    async loadBooks() {
        try {
            const response = await API.getBooks({ status: 'available' });
            if (response.success) {
                this.books = response.data;
            }
        } catch (error) {
            console.error('Error loading books:', error);
        }
    },
    
    // Render borrowings table
    renderBorrowingsTable() {
        const tbody = document.getElementById('borrowings-table-body');
        if (!tbody) return;
        
        if (this.borrowings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Tidak ada peminjaman</td></tr>';
            return;
        }
        
        tbody.innerHTML = this.borrowings.map(borrowing => `
            <tr>
                <td>${borrowing.id || '-'}</td>
                <td>${borrowing.peminjamNama || '-'}</td>
                <td>${borrowing.bukuJudul || '-'}</td>
                <td>${borrowing.tanggalPinjam ? Helpers.formatDate(borrowing.tanggalPinjam) : '-'}</td>
                <td>${borrowing.jatuhTempo ? Helpers.formatDate(borrowing.jatuhTempo) : '-'}</td>
                <td><span class="status-badge ${this.getStatusClass(borrowing.status)}">${this.getStatusLabel(borrowing.status)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-icon btn-sm" onclick="BorrowingsModule.viewBorrowing('${borrowing.id}')" title="Lihat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                        ${borrowing.status === 'active' ? `
                        <button class="btn btn-icon btn-sm btn-success" onclick="BorrowingsModule.returnBook('${borrowing.id}')" title="Kembalikan">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
                        </button>
                        ` : ''}
                        ${borrowing.status === 'active' ? `
                        <button class="btn btn-icon btn-sm" onclick="BorrowingsModule.renewBorrowing('${borrowing.id}')" title="Perpanjang">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path><polyline points="9 11 12 14 22 4"></polyline></svg>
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
            'active': 'borrowed',
            'returned': 'available',
            'overdue': 'overdue',
            'cancelled': 'inactive'
        };
        return classes[status] || 'available';
    },
    
    // Get status label
    getStatusLabel(status) {
        const labels = {
            'active': 'Aktif',
            'returned': 'Dikembalikan',
            'overdue': 'Terlambat',
            'cancelled': 'Dibatalkan'
        };
        return labels[status] || status;
    },
    
    // View borrowing details
    async viewBorrowing(id) {
        try {
            const response = await API.getBorrowing(id);
            if (response.success) {
                this.showBorrowingDetails(response.data);
            }
        } catch (error) {
            console.error('Error loading borrowing:', error);
            showToast('Gagal memuat detail peminjaman', 'error');
        }
    },
    
    // Show borrowing details modal
    showBorrowingDetails(borrowing) {
        const body = `
            <div class="borrowing-details">
                <div class="detail-group">
                    <label>ID Peminjaman</label>
                    <p>${borrowing.id || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Peminjam</label>
                    <p>${borrowing.peminjamNama || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Buku</label>
                    <p>${borrowing.bukuJudul || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Tanggal Pinjam</label>
                    <p>${borrowing.tanggalPinjam ? Helpers.formatDate(borrowing.tanggalPinjam) : '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Jatuh Tempo</label>
                    <p>${borrowing.jatuhTempo ? Helpers.formatDate(borrowing.jatuhTempo) : '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Status</label>
                    <p><span class="status-badge ${this.getStatusClass(borrowing.status)}">${this.getStatusLabel(borrowing.status)}</span></p>
                </div>
                ${borrowing.catatan ? `
                <div class="detail-group">
                    <label>Catatan</label>
                    <p>${borrowing.catatan}</p>
                </div>
                ` : ''}
            </div>
        `;
        
        showModal('Detail Peminjaman', body);
        document.getElementById('modal-confirm').classList.add('hidden');
    },
    
    // Add new borrowing
    addBorrowing() {
        const body = `
            <form id="borrowing-form" class="modal-form">
                <div class="form-section">
                    <h4>Peminjam</h4>
                    <div class="form-group">
                        <label for="borrowing-user-type">Tipe Peminjam</label>
                        <select id="borrowing-user-type" name="userType" onchange="BorrowingsModule.handleUserTypeChange()">
                            <option value="student">Santri</option>
                            <option value="teacher">Asatidz</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="borrowing-user">Pilih Peminjam *</label>
                        <select id="borrowing-user" name="userId" required>
                            <option value="">Pilih Santri</option>
                            ${this.students.map(s => `<option value="${s.id}">${s.nama} (${s.nis})</option>`).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Buku</h4>
                    <div class="form-group">
                        <label for="borrowing-book">Pilih Buku *</label>
                        <select id="borrowing-book" name="inventoryId" required>
                            <option value="">Pilih Buku</option>
                            ${this.books.map(b => `<option value="${b.inventoryId}">${b.judul} (${b.barcode})</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="borrowing-barcode">Atau Scan Barcode</label>
                        <input type="text" id="borrowing-barcode" name="barcode" placeholder="Scan barcode buku">
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Waktu</h4>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="borrowing-date">Tanggal Pinjam *</label>
                            <input type="date" id="borrowing-date" name="tanggalPinjam" value="${Helpers.getCurrentDate()}" required>
                        </div>
                        <div class="form-group">
                            <label for="borrowing-period">Lama Pinjam (Hari)</label>
                            <input type="number" id="borrowing-period" name="lamaPinjam" value="${App.config.DEFAULT_LOAN_PERIOD}" min="1" max="30">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="borrowing-due">Jatuh Tempo</label>
                        <input type="date" id="borrowing-due" name="jatuhTempo" readonly>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Catatan</h4>
                    <div class="form-group">
                        <label for="borrowing-notes">Catatan</label>
                        <textarea id="borrowing-notes" name="catatan" rows="3"></textarea>
                    </div>
                </div>
            </form>
        `;
        
        showModal('Peminjaman Baru', body, async () => {
            await this.saveBorrowing();
        });
        
        // Setup date calculation
        this.setupDateCalculation();
    },
    
    // Handle user type change
    handleUserTypeChange() {
        const userType = document.getElementById('borrowing-user-type').value;
        const userSelect = document.getElementById('borrowing-user');
        
        if (userType === 'student') {
            userSelect.innerHTML = '<option value="">Pilih Santri</option>' + 
                this.students.map(s => `<option value="${s.id}">${s.nama} (${s.nis})</option>`).join('');
        } else {
            userSelect.innerHTML = '<option value="">Pilih Asatidz</option>' + 
                this.teachers.map(t => `<option value="${t.id}">${t.nama}</option>`).join('');
        }
    },
    
    // Setup date calculation
    setupDateCalculation() {
        const dateInput = document.getElementById('borrowing-date');
        const periodInput = document.getElementById('borrowing-period');
        const dueInput = document.getElementById('borrowing-due');
        
        const calculateDueDate = () => {
            const date = new Date(dateInput.value);
            const period = parseInt(periodInput.value) || App.config.DEFAULT_LOAN_PERIOD;
            date.setDate(date.getDate() + period);
            dueInput.value = date.toISOString().split('T')[0];
        };
        
        dateInput.addEventListener('change', calculateDueDate);
        periodInput.addEventListener('change', calculateDueDate);
        
        // Initial calculation
        calculateDueDate();
    },
    
    // Save borrowing
    async saveBorrowing() {
        const form = document.getElementById('borrowing-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const borrowingData = Object.fromEntries(formData.entries());
        
        // Validation
        const validation = Validators.borrowingData(borrowingData);
        if (!validation.valid) {
            Validators.displayErrors(validation.errors);
            return;
        }
        
        try {
            const response = await API.createBorrowing(borrowingData);
            
            if (response.success) {
                closeModal();
                showToast('Peminjaman berhasil dibuat', 'success');
                await this.loadBorrowings();
            } else {
                showToast(response.message || 'Gagal membuat peminjaman', 'error');
            }
        } catch (error) {
            console.error('Error saving borrowing:', error);
            showToast('Gagal membuat peminjaman', 'error');
        }
    },
    
    // Return book
    async returnBook(id) {
        const body = `
            <form id="return-form" class="modal-form">
                <div class="form-section">
                    <h4>Kondisi Buku</h4>
                    <div class="form-group">
                        <label for="return-condition">Kondisi Pengembalian *</label>
                        <select id="return-condition" name="kondisi" required>
                            <option value="baik">Baik</option>
                            <option value="rusak-ringan">Rusak Ringan</option>
                            <option value="rusak-berat">Rusak Berat</option>
                            <option value="hilang">Hilang</option>
                        </select>
                    </div>
                </div>
                <div class="form-section">
                    <h4>Catatan</h4>
                    <div class="form-group">
                        <label for="return-notes">Catatan</label>
                        <textarea id="return-notes" name="catatan" rows="3"></textarea>
                    </div>
                </div>
            </form>
        `;
        
        showModal('Kembalikan Buku', body, async () => {
            await this.processReturn(id);
        });
    },
    
    // Process return
    async processReturn(id) {
        const form = document.getElementById('return-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const returnData = Object.fromEntries(formData.entries());
        
        try {
            const response = await API.returnBorrowing(id, returnData);
            
            if (response.success) {
                closeModal();
                showToast('Buku berhasil dikembalikan', 'success');
                await this.loadBorrowings();
            } else {
                showToast(response.message || 'Gagal mengembalikan buku', 'error');
            }
        } catch (error) {
            console.error('Error processing return:', error);
            showToast('Gagal mengembalikan buku', 'error');
        }
    },
    
    // Renew borrowing
    async renewBorrowing(id) {
        try {
            const response = await API.renewBorrowing(id);
            
            if (response.success) {
                showToast('Peminjaman berhasil diperpanjang', 'success');
                await this.loadBorrowings();
            } else {
                showToast(response.message || 'Gagal memperpanjang peminjaman', 'error');
            }
        } catch (error) {
            console.error('Error renewing borrowing:', error);
            showToast('Gagal memperpanjang peminjaman', 'error');
        }
    },
    
    // Search borrowings
    async searchBorrowings(query) {
        if (!query || query.length < 3) {
            await this.loadBorrowings();
            return;
        }
        
        // Filter local data for search
        const filtered = this.borrowings.filter(b => 
            b.peminjamNama?.toLowerCase().includes(query.toLowerCase()) ||
            b.bukuJudul?.toLowerCase().includes(query.toLowerCase()) ||
            b.id?.toLowerCase().includes(query.toLowerCase())
        );
        
        this.borrowings = filtered;
        this.renderBorrowingsTable();
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Add borrowing button
        const addBtn = document.getElementById('new-borrowing-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addBorrowing());
        }
        
        // Search input
        const searchInput = document.getElementById('borrowing-search');
        if (searchInput) {
            const debouncedSearch = Helpers.debounce((e) => {
                this.searchBorrowings(e.target.value);
            }, 300);
            searchInput.addEventListener('input', debouncedSearch);
        }
        
        // Scan button
        const scanBtn = document.getElementById('borrowing-scan-btn');
        if (scanBtn) {
            scanBtn.addEventListener('click', () => {
                if (Scanner.isCameraAvailable()) {
                    Scanner.openCameraModal(async (code) => {
                        // Handle scanned barcode
                        const barcodeInput = document.getElementById('borrowing-barcode');
                        if (barcodeInput) {
                            barcodeInput.value = code;
                            // Trigger book lookup
                            try {
                                const response = await API.scanBook(code);
                                if (response.success) {
                                    // Select the book in dropdown
                                    const bookSelect = document.getElementById('borrowing-book');
                                    if (bookSelect) {
                                        bookSelect.value = response.data.inventoryId;
                                    }
                                    showToast(`Buku ditemukan: ${response.data.judul}`, 'success');
                                } else {
                                    showToast('Buku tidak ditemukan', 'error');
                                }
                            } catch (error) {
                                console.error('Error scanning book:', error);
                                showToast('Gagal memindai buku', 'error');
                            }
                        }
                    });
                } else {
                    showToast('Kamera tidak tersedia', 'error');
                }
            });
        }
    }
};

// Export for use in other modules
window.BorrowingsModule = BorrowingsModule;

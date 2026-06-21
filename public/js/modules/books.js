// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Books Module
// ============================================

const BooksModule = {
    books: [],
    categories: [],
    shelves: [],
    currentPage: 1,
    itemsPerPage: 20,
    
    // Initialize module
    async initialize() {
        await this.loadCategories();
        await this.loadShelves();
        this.setupEventListeners();
    },
    
    // Load books
    async loadBooks(params = {}) {
        try {
            const response = await API.getBooks(params);
            if (response.success) {
                this.books = response.data;
                this.renderBooksTable();
            }
        } catch (error) {
            console.error('Error loading books:', error);
            showToast('Gagal memuat buku', 'error');
        }
    },
    
    // Load categories
    async loadCategories() {
        try {
            const response = await API.getCategories();
            if (response.success) {
                this.categories = response.data;
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    },
    
    // Load shelves
    async loadShelves() {
        try {
            const response = await API.getShelves();
            if (response.success) {
                this.shelves = response.data;
            }
        } catch (error) {
            console.error('Error loading shelves:', error);
        }
    },
    
    // Render books table
    renderBooksTable() {
        const tbody = document.getElementById('books-table-body');
        if (!tbody) return;
        
        if (this.books.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Tidak ada buku</td></tr>';
            return;
        }
        
        tbody.innerHTML = this.books.map(book => `
            <tr>
                <td>${book.barcode || '-'}</td>
                <td>
                    <div class="book-title">${Helpers.truncate(book.judul, 30)}</div>
                    ${book.judulArab ? `<div class="book-title-arab">${book.judulArab}</div>` : ''}
                </td>
                <td>${Helpers.truncate(book.penulis, 20)}</td>
                <td>${book.kategori || '-'}</td>
                <td>${book.rak || '-'}</td>
                <td><span class="status-badge ${this.getStatusClass(book.status)}">${this.getStatusLabel(book.status)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-icon btn-sm" onclick="BooksModule.viewBook('${book.id}')" title="Lihat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                        <button class="btn btn-icon btn-sm" onclick="BooksModule.editBook('${book.id}')" title="Edit">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="btn btn-icon btn-sm btn-danger" onclick="BooksModule.deleteBook('${book.id}')" title="Hapus">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },
    
    // Get status class
    getStatusClass(status) {
        const classes = {
            'available': 'available',
            'borrowed': 'borrowed',
            'damaged': 'damaged',
            'lost': 'lost',
            'maintenance': 'damaged'
        };
        return classes[status] || 'available';
    },
    
    // Get status label
    getStatusLabel(status) {
        const labels = {
            'available': 'Tersedia',
            'borrowed': 'Dipinjam',
            'damaged': 'Rusak',
            'lost': 'Hilang',
            'maintenance': 'Perbaikan'
        };
        return labels[status] || status;
    },
    
    // View book details
    async viewBook(id) {
        try {
            const response = await API.getBook(id);
            if (response.success) {
                this.showBookDetails(response.data);
            }
        } catch (error) {
            console.error('Error loading book:', error);
            showToast('Gagal memuat detail buku', 'error');
        }
    },
    
    // Show book details modal
    showBookDetails(book) {
        const body = `
            <div class="book-details">
                <div class="detail-group">
                    <label>Judul</label>
                    <p>${book.judul}</p>
                </div>
                ${book.judulArab ? `
                <div class="detail-group">
                    <label>Judul Arab</label>
                    <p>${book.judulArab}</p>
                </div>
                ` : ''}
                <div class="detail-group">
                    <label>Penulis</label>
                    <p>${book.penulis}</p>
                </div>
                <div class="detail-group">
                    <label>Penerbit</label>
                    <p>${book.penerbit}</p>
                </div>
                <div class="detail-group">
                    <label>Tahun Terbit</label>
                    <p>${book.tahunTerbit || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>ISBN</label>
                    <p>${book.isbn || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Barcode</label>
                    <p>${book.barcode || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Kategori</label>
                    <p>${book.kategori || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Rak</label>
                    <p>${book.rak || '-'} ${book.lemari ? `- ${book.lemari}` : ''}</p>
                </div>
                <div class="detail-group">
                    <label>Status</label>
                    <p><span class="status-badge ${this.getStatusClass(book.status)}">${this.getStatusLabel(book.status)}</span></p>
                </div>
                <div class="detail-group">
                    <label>Kondisi</label>
                    <p>${book.kondisi || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Harga</label>
                    <p>${book.harga ? Helpers.formatCurrency(book.harga) : '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Tanggal Masuk</label>
                    <p>${book.tanggalMasuk ? Helpers.formatDate(book.tanggalMasuk) : '-'}</p>
                </div>
                ${book.catatan ? `
                <div class="detail-group">
                    <label>Catatan</label>
                    <p>${book.catatan}</p>
                </div>
                ` : ''}
            </div>
        `;
        
        showModal('Detail Buku', body);
        document.getElementById('modal-confirm').classList.add('hidden');
    },
    
    // Add new book
    addBook() {
        const body = `
            <form id="book-form" class="modal-form">
                <div class="form-section">
                    <h4>Informasi Buku</h4>
                    <div class="form-group">
                        <label for="book-judul">Judul *</label>
                        <input type="text" id="book-judul" name="judul" required>
                    </div>
                    <div class="form-group">
                        <label for="book-judul-arab">Judul Arab</label>
                        <input type="text" id="book-judul-arab" name="judulArab">
                    </div>
                    <div class="form-group">
                        <label for="book-penulis">Penulis *</label>
                        <input type="text" id="book-penulis" name="penulis" required>
                    </div>
                    <div class="form-group">
                        <label for="book-penerbit">Penerbit *</label>
                        <input type="text" id="book-penerbit" name="penerbit" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="book-tahun">Tahun Terbit</label>
                            <input type="number" id="book-tahun" name="tahunTerbit" min="1000" max="${new Date().getFullYear() + 1}">
                        </div>
                        <div class="form-group">
                            <label for="book-edisi">Edisi</label>
                            <input type="text" id="book-edisi" name="edisi">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="book-jilid">Jilid</label>
                        <input type="text" id="book-jilid" name="jilid">
                    </div>
                    <div class="form-group">
                        <label for="book-bahasa">Bahasa</label>
                        <select id="book-bahasa" name="bahasa">
                            <option value="">Pilih Bahasa</option>
                            <option value="Indonesia">Indonesia</option>
                            <option value="Arab">Arab</option>
                            <option value="Inggris">Inggris</option>
                            <option value="Lainnya">Lainnya</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Identifikasi</h4>
                    <div class="form-group">
                        <label for="book-isbn">ISBN</label>
                        <input type="text" id="book-isbn" name="isbn">
                    </div>
                    <div class="form-group">
                        <label for="book-barcode">Barcode</label>
                        <input type="text" id="book-barcode" name="barcode" placeholder="Otomatis jika kosong">
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Klasifikasi</h4>
                    <div class="form-group">
                        <label for="book-kategori">Kategori</label>
                        <select id="book-kategori" name="kategori">
                            <option value="">Pilih Kategori</option>
                            ${this.categories.map(cat => `<option value="${cat.nama}">${cat.nama}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="book-rak">Rak</label>
                            <input type="text" id="book-rak" name="rak">
                        </div>
                        <div class="form-group">
                            <label for="book-lemari">Lemari</label>
                            <input type="text" id="book-lemari" name="lemari">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="book-posisi">Posisi Rak</label>
                        <input type="text" id="book-posisi" name="posisiRak">
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Inventaris</h4>
                    <div class="form-group">
                        <label for="book-jumlah">Jumlah Eksemplar</label>
                        <input type="number" id="book-jumlah" name="jumlah" min="1" value="1" required>
                    </div>
                    <div class="form-group">
                        <label for="book-harga">Harga</label>
                        <input type="number" id="book-harga" name="harga" min="0">
                    </div>
                    <div class="form-group">
                        <label for="book-tanggal-masuk">Tanggal Masuk</label>
                        <input type="date" id="book-tanggal-masuk" name="tanggalMasuk" value="${Helpers.getCurrentDate()}">
                    </div>
                    <div class="form-group">
                        <label for="book-sumber">Sumber Perolehan</label>
                        <select id="book-sumber" name="sumberPerolehan">
                            <option value="">Pilih Sumber</option>
                            <option value="Pembelian">Pembelian</option>
                            <option value="Hadiah">Hadiah</option>
                            <option value="Wakaf">Wakaf</option>
                            <option value="Lainnya">Lainnya</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Kondisi & Status</h4>
                    <div class="form-group">
                        <label for="book-kondisi">Kondisi</label>
                        <select id="book-kondisi" name="kondisi">
                            <option value="Baik">Baik</option>
                            <option value="Sedang">Sedang</option>
                            <option value="Buruk">Buruk</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="book-status">Status</label>
                        <select id="book-status" name="status">
                            <option value="available">Tersedia</option>
                            <option value="borrowed">Dipinjam</option>
                            <option value="damaged">Rusak</option>
                            <option value="lost">Hilang</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Catatan</h4>
                    <div class="form-group">
                        <label for="book-catatan">Catatan</label>
                        <textarea id="book-catatan" name="catatan" rows="3"></textarea>
                    </div>
                </div>
            </form>
        `;
        
        showModal('Tambah Buku', body, async () => {
            await this.saveBook();
        });
    },
    
    // Edit book
    async editBook(id) {
        try {
            const response = await API.getBook(id);
            if (response.success) {
                this.showEditForm(response.data);
            }
        } catch (error) {
            console.error('Error loading book:', error);
            showToast('Gagal memuat buku', 'error');
        }
    },
    
    // Show edit form
    showEditForm(book) {
        // Similar to addBook form but with pre-filled values
        this.addBook();
        
        // Fill form with book data
        const form = document.getElementById('book-form');
        if (form) {
            form.dataset.bookId = book.id;
            
            const fields = ['judul', 'judulArab', 'penulis', 'penerbit', 'tahunTerbit', 'edisi', 'jilid', 'bahasa', 'isbn', 'barcode', 'kategori', 'rak', 'lemari', 'posisiRak', 'harga', 'tanggalMasuk', 'sumberPerolehan', 'kondisi', 'status', 'catatan'];
            
            fields.forEach(field => {
                const input = form.querySelector(`[name="${field}"]`);
                if (input && book[field]) {
                    input.value = book[field];
                }
            });
        }
    },
    
    // Save book
    async saveBook() {
        const form = document.getElementById('book-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const bookData = Object.fromEntries(formData.entries());
        
        // Validation
        const validation = Validators.bookData(bookData);
        if (!validation.valid) {
            Validators.displayErrors(validation.errors);
            return;
        }
        
        // Generate barcode if not provided
        if (!bookData.barcode) {
            bookData.barcode = Helpers.generateBarcode('B');
        }
        
        try {
            let response;
            if (form.dataset.bookId) {
                // Update existing book
                response = await API.updateBook(form.dataset.bookId, bookData);
            } else {
                // Create new book
                response = await API.createBook(bookData);
            }
            
            if (response.success) {
                closeModal();
                showToast('Buku berhasil disimpan', 'success');
                await this.loadBooks();
            } else {
                showToast(response.message || 'Gagal menyimpan buku', 'error');
            }
        } catch (error) {
            console.error('Error saving book:', error);
            showToast('Gagal menyimpan buku', 'error');
        }
    },
    
    // Delete book
    async deleteBook(id) {
        const body = '<p>Apakah Anda yakin ingin menghapus buku ini?</p>';
        
        showModal('Hapus Buku', body, async () => {
            try {
                const response = await API.deleteBook(id);
                if (response.success) {
                    closeModal();
                    showToast('Buku berhasil dihapus', 'success');
                    await this.loadBooks();
                } else {
                    showToast(response.message || 'Gagal menghapus buku', 'error');
                }
            } catch (error) {
                console.error('Error deleting book:', error);
                showToast('Gagal menghapus buku', 'error');
            }
        });
    },
    
    // Search books
    async searchBooks(query) {
        if (!query || query.length < 3) {
            await this.loadBooks();
            return;
        }
        
        try {
            const response = await API.searchBooks(query);
            if (response.success) {
                this.books = response.data;
                this.renderBooksTable();
            }
        } catch (error) {
            console.error('Error searching books:', error);
        }
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Add book button
        const addBtn = document.getElementById('add-book-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addBook());
        }
        
        // Search input
        const searchInput = document.getElementById('book-search');
        if (searchInput) {
            const debouncedSearch = Helpers.debounce((e) => {
                this.searchBooks(e.target.value);
            }, 300);
            searchInput.addEventListener('input', debouncedSearch);
        }
        
        // Scan button
        const scanBtn = document.getElementById('book-scan-btn');
        if (scanBtn) {
            scanBtn.addEventListener('click', () => {
                if (Scanner.isCameraAvailable()) {
                    Scanner.openCameraModal(async (code) => {
                        try {
                            const response = await API.scanBook(code);
                            if (response.success) {
                                this.showBookDetails(response.data);
                            } else {
                                showToast('Buku tidak ditemukan', 'error');
                            }
                        } catch (error) {
                            console.error('Error scanning book:', error);
                            showToast('Gagal memindai buku', 'error');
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
window.BooksModule = BooksModule;

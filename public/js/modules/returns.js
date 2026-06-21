// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Returns Module
// ============================================

const ReturnsModule = {
    returns: [],
    currentPage: 1,
    itemsPerPage: 20,
    
    // Initialize module
    async initialize() {
        this.setupEventListeners();
    },
    
    // Load returns
    async loadReturns(params = {}) {
        try {
            const response = await API.getReturns(params);
            if (response.success) {
                this.returns = response.data;
                this.renderReturnsTable();
            }
        } catch (error) {
            console.error('Error loading returns:', error);
            showToast('Gagal memuat pengembalian', 'error');
        }
    },
    
    // Render returns table
    renderReturnsTable() {
        const tbody = document.getElementById('returns-table-body');
        if (!tbody) return;
        
        if (this.returns.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Tidak ada pengembalian</td></tr>';
            return;
        }
        
        tbody.innerHTML = this.returns.map(ret => `
            <tr>
                <td>${ret.id || '-'}</td>
                <td>${ret.peminjamNama || '-'}</td>
                <td>${ret.bukuJudul || '-'}</td>
                <td>${ret.tanggalKembali ? Helpers.formatDate(ret.tanggalKembali) : '-'}</td>
                <td>${ret.keterlambatan ? `${ret.keterlambatan} hari` : '-'}</td>
                <td>${ret.denda ? Helpers.formatCurrency(ret.denda) : '-'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-icon btn-sm" onclick="ReturnsModule.viewReturn('${ret.id}')" title="Lihat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },
    
    // View return details
    async viewReturn(id) {
        try {
            const response = await API.getBorrowing(id);
            if (response.success) {
                this.showReturnDetails(response.data);
            }
        } catch (error) {
            console.error('Error loading return:', error);
            showToast('Gagal memuat detail pengembalian', 'error');
        }
    },
    
    // Show return details modal
    showReturnDetails(returnData) {
        const body = `
            <div class="return-details">
                <div class="detail-group">
                    <label>ID Pengembalian</label>
                    <p>${returnData.id || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Peminjam</label>
                    <p>${returnData.peminjamNama || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Buku</label>
                    <p>${returnData.bukuJudul || '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Tanggal Pinjam</label>
                    <p>${returnData.tanggalPinjam ? Helpers.formatDate(returnData.tanggalPinjam) : '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Jatuh Tempo</label>
                    <p>${returnData.jatuhTempo ? Helpers.formatDate(returnData.jatuhTempo) : '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Tanggal Kembali</label>
                    <p>${returnData.tanggalKembali ? Helpers.formatDate(returnData.tanggalKembali) : '-'}</p>
                </div>
                <div class="detail-group">
                    <label>Keterlambatan</label>
                    <p>${returnData.keterlambatan ? `${returnData.keterlambatan} hari` : 'Tidak terlambat'}</p>
                </div>
                <div class="detail-group">
                    <label>Denda</label>
                    <p>${returnData.denda ? Helpers.formatCurrency(returnData.denda) : 'Tidak ada denda'}</p>
                </div>
                <div class="detail-group">
                    <label>Kondisi Buku</label>
                    <p>${returnData.kondisiPengembalian || '-'}</p>
                </div>
                ${returnData.catatanPengembalian ? `
                <div class="detail-group">
                    <label>Catatan</label>
                    <p>${returnData.catatanPengembalian}</p>
                </div>
                ` : ''}
            </div>
        `;
        
        showModal('Detail Pengembalian', body);
        document.getElementById('modal-confirm').classList.add('hidden');
    },
    
    // Search returns
    async searchReturns(query) {
        if (!query || query.length < 3) {
            await this.loadReturns();
            return;
        }
        
        // Filter local data for search
        const filtered = this.returns.filter(r => 
            r.peminjamNama?.toLowerCase().includes(query.toLowerCase()) ||
            r.bukuJudul?.toLowerCase().includes(query.toLowerCase()) ||
            r.id?.toLowerCase().includes(query.toLowerCase())
        );
        
        this.returns = filtered;
        this.renderReturnsTable();
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Search input
        const searchInput = document.getElementById('return-search');
        if (searchInput) {
            const debouncedSearch = Helpers.debounce((e) => {
                this.searchReturns(e.target.value);
            }, 300);
            searchInput.addEventListener('input', debouncedSearch);
        }
        
        // Scan button
        const scanBtn = document.getElementById('return-scan-btn');
        if (scanBtn) {
            scanBtn.addEventListener('click', () => {
                if (Scanner.isCameraAvailable()) {
                    Scanner.openCameraModal(async (code) => {
                        // Handle scanned barcode - find active borrowing
                        try {
                            const response = await API.scanBook(code);
                            if (response.success) {
                                // Check if book is currently borrowed
                                const borrowings = await API.getBorrowings({ status: 'active', inventoryId: response.data.inventoryId });
                                if (borrowings.success && borrowings.data.length > 0) {
                                    // Show return form for this borrowing
                                    BorrowingsModule.returnBook(borrowings.data[0].id);
                                } else {
                                    showToast('Buku ini tidak sedang dipinjam', 'warning');
                                }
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
window.ReturnsModule = ReturnsModule;

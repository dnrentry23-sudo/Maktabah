// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Stock Opname Module
// ============================================

const StockOpnameModule = {
    isActive: false,
    scannedItems: [],
    discrepancies: [],
    expectedItems: [],
    
    // Initialize module
    async initialize() {
        this.setupEventListeners();
    },
    
    // Start stock opname
    async startStockOpname() {
        try {
            const response = await API.startStockOpname();
            if (response.success) {
                this.isActive = true;
                this.scannedItems = [];
                this.discrepancies = [];
                this.expectedItems = response.data.expectedItems || [];
                
                showToast('Stok opname dimulai', 'success');
                this.updateUI();
            } else {
                showToast(response.message || 'Gagal memulai stok opname', 'error');
            }
        } catch (error) {
            console.error('Error starting stock opname:', error);
            showToast('Gagal memulai stok opname', 'error');
        }
    },
    
    // Scan item
    async scanItem(barcode) {
        if (!this.isActive) {
            showToast('Mulai stok opname terlebih dahulu', 'warning');
            return;
        }
        
        try {
            const response = await API.scanStockItem(barcode);
            if (response.success) {
                const item = response.data;
                
                // Check if already scanned
                if (this.scannedItems.find(i => i.inventoryId === item.inventoryId)) {
                    showToast('Item sudah di-scan', 'warning');
                    return;
                }
                
                this.scannedItems.push(item);
                
                // Check for discrepancies
                const expected = this.expectedItems.find(e => e.inventoryId === item.inventoryId);
                if (!expected) {
                    this.discrepancies.push({
                        type: 'extra',
                        item: item,
                        message: 'Item tidak terdaftar di database'
                    });
                }
                
                this.updateUI();
                showToast(`Item ter-scan: ${item.judul}`, 'success');
            } else {
                // Item not found in database
                this.discrepancies.push({
                    type: 'missing',
                    barcode: barcode,
                    message: 'Item tidak ditemukan di database'
                });
                this.updateUI();
                showToast('Item tidak ditemukan di database', 'warning');
            }
        } catch (error) {
            console.error('Error scanning item:', error);
            showToast('Gagal memindai item', 'error');
        }
    },
    
    // Finish stock opname
    async finishStockOpname() {
        if (!this.isActive) {
            showToast('Tidak ada stok opname aktif', 'warning');
            return;
        }
        
        const body = `
            <div class="stock-opname-summary">
                <div class="summary-item">
                    <label>Total Item Ter-scan</label>
                    <p>${this.scannedItems.length}</p>
                </div>
                <div class="summary-item">
                    <label>Total Selisih</label>
                    <p>${this.discrepancies.length}</p>
                </div>
                <div class="summary-item">
                    <label>Item Ekstra</label>
                    <p>${this.discrepancies.filter(d => d.type === 'extra').length}</p>
                </div>
                <div class="summary-item">
                    <label>Item Hilang</label>
                    <p>${this.discrepancies.filter(d => d.type === 'missing').length}</p>
                </div>
            </div>
            <p>Apakah Anda yakin ingin menyelesaikan stok opname?</p>
        `;
        
        showModal('Selesaikan Stok Opname', body, async () => {
            await this.processFinish();
        });
    },
    
    // Process finish
    async processFinish() {
        try {
            const results = {
                scannedItems: this.scannedItems,
                discrepancies: this.discrepancies,
                timestamp: new Date().toISOString()
            };
            
            const response = await API.finishStockOpname(results);
            
            if (response.success) {
                this.isActive = false;
                this.scannedItems = [];
                this.discrepancies = [];
                this.expectedItems = [];
                
                closeModal();
                showToast('Stok opname selesai', 'success');
                this.updateUI();
            } else {
                showToast(response.message || 'Gagal menyelesaikan stok opname', 'error');
            }
        } catch (error) {
            console.error('Error finishing stock opname:', error);
            showToast('Gagal menyelesaikan stok opname', 'error');
        }
    },
    
    // Update UI
    updateUI() {
        this.renderScannedItems();
        this.renderDiscrepancies();
        
        const startBtn = document.getElementById('start-stock-opname-btn');
        const finishBtn = document.getElementById('finish-stock-opname-btn');
        const scanInput = document.getElementById('stock-scan-input');
        
        if (startBtn) {
            startBtn.disabled = this.isActive;
        }
        
        if (finishBtn) {
            finishBtn.disabled = !this.isActive;
        }
        
        if (scanInput) {
            scanInput.disabled = !this.isActive;
        }
    },
    
    // Render scanned items
    renderScannedItems() {
        const container = document.getElementById('scanned-items-list');
        if (!container) return;
        
        if (this.scannedItems.length === 0) {
            container.innerHTML = '<p class="empty-state">Belum ada item yang di-scan</p>';
            return;
        }
        
        container.innerHTML = this.scannedItems.map(item => `
            <div class="scanned-item">
                <div class="scanned-item-info">
                    <p class="scanned-item-title">${item.judul}</p>
                    <p class="scanned-item-barcode">${item.barcode}</p>
                </div>
                <button class="btn btn-icon btn-sm btn-danger" onclick="StockOpnameModule.removeScannedItem('${item.inventoryId}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
        `).join('');
    },
    
    // Render discrepancies
    renderDiscrepancies() {
        const container = document.getElementById('discrepancy-list');
        if (!container) return;
        
        if (this.discrepancies.length === 0) {
            container.innerHTML = '<p class="empty-state">Belum ada selisih terdeteksi</p>';
            return;
        }
        
        container.innerHTML = this.discrepancies.map(d => `
            <div class="discrepancy-item ${d.type}">
                <div class="discrepancy-item-info">
                    <p class="discrepancy-item-title">${d.type === 'extra' ? d.item.judul : d.barcode}</p>
                    <p class="discrepancy-item-detail">${d.message}</p>
                </div>
            </div>
        `).join('');
    },
    
    // Remove scanned item
    removeScannedItem(inventoryId) {
        this.scannedItems = this.scannedItems.filter(i => i.inventoryId !== inventoryId);
        this.discrepancies = this.discrepancies.filter(d => 
            !(d.type === 'extra' && d.item.inventoryId === inventoryId)
        );
        this.updateUI();
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Start button
        const startBtn = document.getElementById('start-stock-opname-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.startStockOpname());
        }
        
        // Finish button
        const finishBtn = document.getElementById('finish-stock-opname-btn');
        if (finishBtn) {
            finishBtn.addEventListener('click', () => this.finishStockOpname());
        }
        
        // Scan input
        const scanInput = document.getElementById('stock-scan-input');
        if (scanInput) {
            scanInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const barcode = e.target.value.trim();
                    if (barcode) {
                        this.scanItem(barcode);
                        e.target.value = '';
                    }
                }
            });
        }
        
        // Camera button
        const cameraBtn = document.getElementById('stock-camera-btn');
        if (cameraBtn) {
            cameraBtn.addEventListener('click', () => {
                if (Scanner.isCameraAvailable()) {
                    Scanner.openCameraModal(async (code) => {
                        await this.scanItem(code);
                    });
                } else {
                    showToast('Kamera tidak tersedia', 'error');
                }
            });
        }
    }
};

// Export for use in other modules
window.StockOpnameModule = StockOpnameModule;

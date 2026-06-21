// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Reports Module
// ============================================

const ReportsModule = {
    // Initialize module
    async initialize() {
        this.setupEventListeners();
    },
    
    // Setup event listeners
    setupEventListeners() {
        const reportCards = document.querySelectorAll('.report-card');
        reportCards.forEach(card => {
            card.addEventListener('click', () => {
                const reportType = card.dataset.report;
                if (reportType) {
                    this.generateReport(reportType);
                }
            });
        });
    },
    
    // Generate report
    async generateReport(reportType) {
        try {
            let response;
            let title;
            
            switch (reportType) {
                case 'daily':
                    title = 'Laporan Harian';
                    response = await API.getDailyReport(Helpers.getCurrentDate());
                    break;
                case 'weekly':
                    title = 'Laporan Mingguan';
                    const weekStart = Helpers.getCurrentDate();
                    const weekEnd = Helpers.addDays(weekStart, 7);
                    response = await API.getWeeklyReport(weekStart, weekEnd);
                    break;
                case 'monthly':
                    title = 'Laporan Bulanan';
                    const now = new Date();
                    response = await API.getMonthlyReport(now.getMonth() + 1, now.getFullYear());
                    break;
                case 'popular':
                    title = 'Buku Populer';
                    response = await API.getPopularBooks(10);
                    break;
                case 'inactive':
                    title = 'Buku Tidak Aktif';
                    response = await API.getInactiveBooks();
                    break;
                case 'lost':
                    title = 'Buku Hilang';
                    response = await API.getLostBooks();
                    break;
                case 'damaged':
                    title = 'Buku Rusak';
                    response = await API.getDamagedBooks();
                    break;
                case 'category':
                    title = 'Statistik Kategori';
                    response = await API.getCategoryStats();
                    break;
                case 'shelf':
                    title = 'Statistik Rak';
                    response = await API.getShelfStats();
                    break;
                default:
                    showToast('Tipe laporan tidak valid', 'error');
                    return;
            }
            
            if (response.success) {
                this.showReport(title, response.data, reportType);
            } else {
                showToast(response.message || 'Gagal mengambil laporan', 'error');
            }
        } catch (error) {
            console.error('Error generating report:', error);
            showToast('Gagal mengambil laporan', 'error');
        }
    },
    
    // Show report modal
    showReport(title, data, reportType) {
        let content = '';
        
        switch (reportType) {
            case 'daily':
            case 'weekly':
            case 'monthly':
                content = this.renderTransactionReport(data);
                break;
            case 'popular':
                content = this.renderPopularBooksReport(data);
                break;
            case 'inactive':
                content = this.renderBooksListReport(data, 'Buku Tidak Aktif');
                break;
            case 'lost':
                content = this.renderBooksListReport(data, 'Buku Hilang');
                break;
            case 'damaged':
                content = this.renderBooksListReport(data, 'Buku Rusak');
                break;
            case 'category':
                content = this.renderStatsReport(data, 'Kategori');
                break;
            case 'shelf':
                content = this.renderStatsReport(data, 'Rak');
                break;
        }
        
        const body = `
            <div class="report-content">
                <div class="report-actions">
                    <button class="btn btn-secondary" onclick="ReportsModule.exportToPDF('${reportType}')">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        Export PDF
                    </button>
                    <button class="btn btn-secondary" onclick="ReportsModule.exportToExcel('${reportType}')">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        Export Excel
                    </button>
                </div>
                ${content}
            </div>
        `;
        
        showModal(title, body);
        document.getElementById('modal-confirm').classList.add('hidden');
    },
    
    // Render transaction report
    renderTransactionReport(data) {
        if (!data || data.length === 0) {
            return '<p class="empty-state">Tidak ada data</p>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Tanggal</th>
                        <th>Tipe</th>
                        <th>Detail</th>
                        <th>Jumlah</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(item => `
                        <tr>
                            <td>${item.tanggal ? Helpers.formatDate(item.tanggal) : '-'}</td>
                            <td>${item.tipe || '-'}</td>
                            <td>${item.detail || '-'}</td>
                            <td>${item.jumlah || 0}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },
    
    // Render popular books report
    renderPopularBooksReport(data) {
        if (!data || data.length === 0) {
            return '<p class="empty-state">Tidak ada data</p>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Judul</th>
                        <th>Penulis</th>
                        <th>Total Peminjaman</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map((book, index) => `
                        <tr>
                            <td>${index + 1}</td>
                            <td>${book.judul}</td>
                            <td>${book.penulis}</td>
                            <td>${book.totalPeminjaman || 0}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },
    
    // Render books list report
    renderBooksListReport(data, reportTitle) {
        if (!data || data.length === 0) {
            return '<p class="empty-state">Tidak ada data</p>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Judul</th>
                        <th>Penulis</th>
                        <th>Kategori</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(book => `
                        <tr>
                            <td>${book.judul}</td>
                            <td>${book.penulis}</td>
                            <td>${book.kategori || '-'}</td>
                            <td><span class="status-badge ${book.status === 'available' ? 'available' : 'damaged'}">${book.status}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },
    
    // Render stats report
    renderStatsReport(data, statType) {
        if (!data || data.length === 0) {
            return '<p class="empty-state">Tidak ada data</p>';
        }
        
        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>${statType}</th>
                        <th>Jumlah Buku</th>
                        <th>Persentase</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(item => `
                        <tr>
                            <td>${item.nama || item.kategori || item.rak}</td>
                            <td>${item.jumlah || 0}</td>
                            <td>${item.persentase ? item.persentase + '%' : '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },
    
    // Export to PDF
    async exportToPDF(reportType) {
        try {
            showToast('Sedang membuat PDF...', 'info');
            const response = await API.exportToPDF(reportType);
            
            if (response.success) {
                // Download PDF
                const link = document.createElement('a');
                link.href = response.data.url;
                link.download = response.data.filename;
                link.click();
                showToast('PDF berhasil diunduh', 'success');
            } else {
                showToast(response.message || 'Gagal membuat PDF', 'error');
            }
        } catch (error) {
            console.error('Error exporting to PDF:', error);
            showToast('Gagal membuat PDF', 'error');
        }
    },
    
    // Export to Excel
    async exportToExcel(reportType) {
        try {
            showToast('Sedang membuat Excel...', 'info');
            const response = await API.exportToExcel(reportType);
            
            if (response.success) {
                // Download Excel
                const link = document.createElement('a');
                link.href = response.data.url;
                link.download = response.data.filename;
                link.click();
                showToast('Excel berhasil diunduh', 'success');
            } else {
                showToast(response.message || 'Gagal membuat Excel', 'error');
            }
        } catch (error) {
            console.error('Error exporting to Excel:', error);
            showToast('Gagal membuat Excel', 'error');
        }
    }
};

// Export for use in other modules
window.ReportsModule = ReportsModule;

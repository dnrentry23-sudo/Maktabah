// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Dashboard Module
// ============================================

const DashboardModule = {
    // Initialize module
    async initialize() {
        // Dashboard is loaded by app.js
    },
    
    // Load dashboard data
    async loadDashboard() {
        try {
            const response = await API.getDashboardStats();
            if (response.success) {
                this.updateDashboardStats(response.data);
                this.renderCharts(response.data);
            }
        } catch (error) {
            console.error('Error loading dashboard:', error);
        }
    },
    
    // Update dashboard stats
    updateDashboardStats(data) {
        const stats = {
            'stat-total-books': data.totalBooks || 0,
            'stat-total-inventory': data.totalInventory || 0,
            'stat-available': data.available || 0,
            'stat-borrowed': data.borrowed || 0,
            'stat-damaged': data.damaged || 0,
            'stat-lost': data.lost || 0,
            'stat-students': data.totalStudents || 0,
            'stat-teachers': data.totalTeachers || 0
        };
        
        Object.entries(stats).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = Helpers.formatNumber(value);
            }
        });
    },
    
    // Render charts
    renderCharts(data) {
        // Monthly borrowing chart
        const monthlyCtx = document.getElementById('monthly-borrowing-chart');
        if (monthlyCtx && data.monthlyBorrowings) {
            this.renderLineChart(monthlyCtx, data.monthlyBorrowings);
        }
        
        // Category chart
        const categoryCtx = document.getElementById('category-chart');
        if (categoryCtx && data.categoryStats) {
            this.renderPieChart(categoryCtx, data.categoryStats);
        }
    },
    
    // Render line chart
    renderLineChart(canvas, data) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const padding = 40;
        const width = canvas.width - padding * 2;
        const height = canvas.height - padding * 2;
        
        const maxValue = Math.max(...data.map(d => d.count));
        const points = data.map((d, i) => ({
            x: padding + (i / (data.length - 1)) * width,
            y: padding + height - (d.count / maxValue) * height
        }));
        
        // Draw grid
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = padding + (i / 5) * height;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(canvas.width - padding, y);
            ctx.stroke();
        }
        
        // Draw line
        ctx.strokeStyle = '#1e40af';
        ctx.lineWidth = 2;
        ctx.beginPath();
        points.forEach((point, i) => {
            if (i === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        });
        ctx.stroke();
        
        // Draw points
        ctx.fillStyle = '#1e40af';
        points.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
            ctx.fill();
        });
    },
    
    // Render pie chart
    renderPieChart(canvas, data) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        
        const total = data.reduce((sum, d) => sum + d.count, 0);
        const colors = ['#1e40af', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6'];
        
        let startAngle = -Math.PI / 2;
        data.forEach((d, i) => {
            const sliceAngle = (d.count / total) * Math.PI * 2;
            
            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fill();
            
            startAngle += sliceAngle;
        });
    }
};

// Export for use in other modules
window.DashboardModule = DashboardModule;

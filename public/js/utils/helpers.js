// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Helper Functions
// ============================================

const Helpers = {
    // Format number with thousand separator
    formatNumber(num) {
        return new Intl.NumberFormat('id-ID').format(num || 0);
    },
    
    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount || 0);
    },
    
    // Format date
    formatDate(date) {
        if (!date) return '-';
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(new Date(date));
    },
    
    // Format date time
    formatDateTime(date) {
        if (!date) return '-';
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    },
    
    // Format time
    formatTime(date) {
        if (!date) return '-';
        return new Intl.DateTimeFormat('id-ID', {
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    },
    
    // Calculate days between dates
    daysBetween(date1, date2) {
        const oneDay = 24 * 60 * 60 * 1000;
        const firstDate = new Date(date1);
        const secondDate = new Date(date2);
        return Math.round((secondDate - firstDate) / oneDay);
    },
    
    // Calculate fine based on overdue days
    calculateFine(overdueDays, finePerDay = 1000) {
        return overdueDays * finePerDay;
    },
    
    // Calculate due date
    calculateDueDate(borrowDate, loanPeriod = 7) {
        const date = new Date(borrowDate);
        date.setDate(date.getDate() + loanPeriod);
        return date.toISOString();
    },
    
    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    },
    
    // Generate barcode
    generateBarcode(prefix = 'B') {
        const timestamp = Date.now().toString().slice(-8);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${prefix}${timestamp}${random}`;
    },
    
    // Generate QR code data
    generateQRCodeData(bookId, inventoryId) {
        return JSON.stringify({
            type: 'book',
            bookId: bookId,
            inventoryId: inventoryId,
            timestamp: Date.now()
        });
    },
    
    // Truncate text
    truncate(text, length = 50) {
        if (!text) return '-';
        return text.length > length ? text.substring(0, length) + '...' : text;
    },
    
    // Capitalize first letter
    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },
    
    // Convert to title case
    toTitleCase(str) {
        if (!str) return '';
        return str.replace(/\w\S*/g, txt => 
            txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
    },
    
    // Sanitize HTML
    sanitizeHTML(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },
    
    // Escape special characters
    escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    },
    
    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Deep clone object
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },
    
    // Check if object is empty
    isEmpty(obj) {
        return Object.keys(obj).length === 0 && obj.constructor === Object;
    },
    
    // Get nested object property safely
    getNestedValue(obj, path) {
        return path.split('.').reduce((o, p) => o && o[p], obj);
    },
    
    // Set nested object property
    setNestedValue(obj, path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((o, k) => o[k] = o[k] || {}, obj);
        target[lastKey] = value;
    },
    
    // Group array by key
    groupBy(array, key) {
        return array.reduce((result, item) => {
            const group = item[key];
            result[group] = result[group] || [];
            result[group].push(item);
            return result;
        }, {});
    },
    
    // Sort array by key
    sortBy(array, key, order = 'asc') {
        return array.sort((a, b) => {
            if (order === 'asc') {
                return a[key] > b[key] ? 1 : -1;
            } else {
                return a[key] < b[key] ? 1 : -1;
            }
        });
    },
    
    // Filter array by key
    filterBy(array, key, value) {
        return array.filter(item => item[key] === value);
    },
    
    // Find item in array by key
    findBy(array, key, value) {
        return array.find(item => item[key] === value);
    },
    
    // Unique array
    unique(array) {
        return [...new Set(array)];
    },
    
    // Remove item from array
    removeItem(array, item) {
        const index = array.indexOf(item);
        if (index > -1) {
            array.splice(index, 1);
        }
        return array;
    },
    
    // Chunk array
    chunk(array, size) {
        const chunks = [];
        for (let i = 0; i < array.length; i += size) {
            chunks.push(array.slice(i, i + size));
        }
        return chunks;
    },
    
    // Download file
    downloadFile(content, filename, type = 'text/plain') {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },
    
    // Copy to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('Failed to copy:', err);
            return false;
        }
    },
    
    // Print content
    printContent(content) {
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Print</title>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(content);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    },
    
    // Get file extension
    getFileExtension(filename) {
        return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
    },
    
    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    },
    
    // Validate ISBN
    validateISBN(isbn) {
        const cleaned = isbn.replace(/[-\s]/g, '');
        if (cleaned.length === 10) {
            return this.validateISBN10(cleaned);
        } else if (cleaned.length === 13) {
            return this.validateISBN13(cleaned);
        }
        return false;
    },
    
    validateISBN10(isbn) {
        let sum = 0;
        for (let i = 0; i < 9; i++) {
            sum += (i + 1) * parseInt(isbn[i]);
        }
        const check = isbn[9] === 'X' ? 10 : parseInt(isbn[9]);
        return sum % 11 === check;
    },
    
    validateISBN13(isbn) {
        let sum = 0;
        for (let i = 0; i < 12; i++) {
            sum += (i % 2 === 0 ? 1 : 3) * parseInt(isbn[i]);
        }
        const check = (10 - (sum % 10)) % 10;
        return check === parseInt(isbn[12]);
    },
    
    // Parse query string
    parseQueryString(queryString) {
        const params = new URLSearchParams(queryString);
        const result = {};
        for (const [key, value] of params) {
            result[key] = value;
        }
        return result;
    },
    
    // Build query string
    buildQueryString(params) {
        return new URLSearchParams(params).toString();
    },
    
    // Get current date in ISO format
    getCurrentDate() {
        return new Date().toISOString().split('T')[0];
    },
    
    // Get current datetime in ISO format
    getCurrentDateTime() {
        return new Date().toISOString();
    },
    
    // Add days to date
    addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result.toISOString();
    },
    
    // Subtract days from date
    subtractDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() - days);
        return result.toISOString();
    },
    
    // Check if date is today
    isToday(date) {
        const today = new Date();
        const checkDate = new Date(date);
        return checkDate.toDateString() === today.toDateString();
    },
    
    // Check if date is in the past
    isPast(date) {
        return new Date(date) < new Date();
    },
    
    // Check if date is in the future
    isFuture(date) {
        return new Date(date) > new Date();
    },
    
    // Get start of day
    startOfDay(date) {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d.toISOString();
    },
    
    // Get end of day
    endOfDay(date) {
        const d = new Date(date);
        d.setHours(23, 59, 59, 999);
        return d.toISOString();
    },
    
    // Get start of month
    startOfMonth(date) {
        const d = new Date(date);
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return d.toISOString();
    },
    
    // Get end of month
    endOfMonth(date) {
        const d = new Date(date);
        d.setMonth(d.getMonth() + 1);
        d.setDate(0);
        d.setHours(23, 59, 59, 999);
        return d.toISOString();
    },
    
    // Get month name
    getMonthName(month) {
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                       'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        return months[month] || '-';
    },
    
    // Get day name
    getDayName(day) {
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        return days[day] || '-';
    }
};

// Export for use in other modules
window.Helpers = Helpers;

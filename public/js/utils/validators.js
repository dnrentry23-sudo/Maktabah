// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Validation Functions
// ============================================

const Validators = {
    // Required field
    required(value) {
        return value !== null && value !== undefined && value !== '';
    },
    
    // Email validation
    email(value) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(value);
    },
    
    // Phone number validation (Indonesia)
    phone(value) {
        const regex = /^(\+62|62|0)[0-9]{9,12}$/;
        return regex.test(value.replace(/[-\s]/g, ''));
    },
    
    // NIS validation
    nis(value) {
        const regex = /^[0-9]{5,20}$/;
        return regex.test(value);
    },
    
    // ISBN validation
    isbn(value) {
        return Helpers.validateISBN(value);
    },
    
    // Year validation
    year(value) {
        const year = parseInt(value);
        const currentYear = new Date().getFullYear();
        return year >= 1000 && year <= currentYear + 1;
    },
    
    // Number validation
    number(value) {
        return !isNaN(value) && isFinite(value);
    },
    
    // Positive number validation
    positiveNumber(value) {
        return this.number(value) && parseFloat(value) > 0;
    },
    
    // Integer validation
    integer(value) {
        return Number.isInteger(Number(value));
    },
    
    // Min length validation
    minLength(value, min) {
        return value && value.length >= min;
    },
    
    // Max length validation
    maxLength(value, max) {
        return value && value.length <= max;
    },
    
    // Exact length validation
    exactLength(value, length) {
        return value && value.length === length;
    },
    
    // Range validation
    range(value, min, max) {
        const num = parseFloat(value);
        return num >= min && num <= max;
    },
    
    // Date validation
    date(value) {
        return !isNaN(Date.parse(value));
    },
    
    // Future date validation
    futureDate(value) {
        return this.date(value) && new Date(value) > new Date();
    },
    
    // Past date validation
    pastDate(value) {
        return this.date(value) && new Date(value) < new Date();
    },
    
    // Age validation
    age(birthDate, minAge = 0, maxAge = 120) {
        const birth = new Date(birthDate);
        const today = new Date();
        const age = today.getFullYear() - birth.getFullYear();
        return age >= minAge && age <= maxAge;
    },
    
    // Password strength validation
    passwordStrength(password) {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;
        return strength;
    },
    
    // Password validation
    password(value, minLength = 8) {
        return this.minLength(value, minLength) && 
               /[a-z]/.test(value) && 
               /[A-Z]/.test(value) && 
               /[0-9]/.test(value);
    },
    
    // Confirm password validation
    confirmPassword(password, confirmPassword) {
        return password === confirmPassword;
    },
    
    // URL validation
    url(value) {
        try {
            new URL(value);
            return true;
        } catch {
            return false;
        }
    },
    
    // Indonesian name validation
    indonesianName(value) {
        const regex = /^[a-zA-Z\s'\-]+$/;
        return regex.test(value);
    },
    
    // Alphabetic validation
    alphabetic(value) {
        const regex = /^[a-zA-Z\s]+$/;
        return regex.test(value);
    },
    
    // Alphanumeric validation
    alphanumeric(value) {
        const regex = /^[a-zA-Z0-9]+$/;
        return regex.test(value);
    },
    
    // Username validation
    username(value) {
        const regex = /^[a-zA-Z0-9_]{3,20}$/;
        return regex.test(value);
    },
    
    // Barcode validation
    barcode(value) {
        const regex = /^[A-Z0-9]{8,20}$/;
        return regex.test(value);
    },
    
    // Validate book data
    bookData(data) {
        const errors = [];
        
        if (!this.required(data.judul)) {
            errors.push('Judul buku wajib diisi');
        }
        
        if (!this.required(data.penulis)) {
            errors.push('Penulis wajib diisi');
        }
        
        if (!this.required(data.penerbit)) {
            errors.push('Penerbit wajib diisi');
        }
        
        if (data.tahunTerbit && !this.year(data.tahunTerbit)) {
            errors.push('Tahun terbit tidak valid');
        }
        
        if (data.isbn && !this.isbn(data.isbn)) {
            errors.push('ISBN tidak valid');
        }
        
        if (data.harga && !this.positiveNumber(data.harga)) {
            errors.push('Harga harus berupa angka positif');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Validate student data
    studentData(data) {
        const errors = [];
        
        if (!this.required(data.nama)) {
            errors.push('Nama santri wajib diisi');
        }
        
        if (!this.required(data.nis)) {
            errors.push('NIS wajib diisi');
        } else if (!this.nis(data.nis)) {
            errors.push('NIS tidak valid');
        }
        
        if (!this.required(data.kelas)) {
            errors.push('Kelas wajib diisi');
        }
        
        if (data.hp && !this.phone(data.hp)) {
            errors.push('Nomor HP tidak valid');
        }
        
        if (data.hpWali && !this.phone(data.hpWali)) {
            errors.push('Nomor HP wali tidak valid');
        }
        
        if (data.tanggalLahir && !this.date(data.tanggalLahir)) {
            errors.push('Tanggal lahir tidak valid');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Validate teacher data
    teacherData(data) {
        const errors = [];
        
        if (!this.required(data.nama)) {
            errors.push('Nama asatidz wajib diisi');
        }
        
        if (!this.required(data.jabatan)) {
            errors.push('Jabatan wajib diisi');
        }
        
        if (data.hp && !this.phone(data.hp)) {
            errors.push('Nomor HP tidak valid');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Validate borrowing data
    borrowingData(data) {
        const errors = [];
        
        if (!this.required(data.userId)) {
            errors.push('Peminjam wajib dipilih');
        }
        
        if (!this.required(data.inventoryId)) {
            errors.push('Buku wajib dipilih');
        }
        
        if (data.tanggalPinjam && !this.date(data.tanggalPinjam)) {
            errors.push('Tanggal pinjam tidak valid');
        }
        
        if (data.jatuhTempo && !this.date(data.jatuhTempo)) {
            errors.push('Jatuh tempo tidak valid');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Validate return data
    returnData(data) {
        const errors = [];
        
        if (!this.required(data.borrowingId)) {
            errors.push('ID peminjaman wajib diisi');
        }
        
        if (!this.required(data.kondisi)) {
            errors.push('Kondisi buku wajib dipilih');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Validate reservation data
    reservationData(data) {
        const errors = [];
        
        if (!this.required(data.userId)) {
            errors.push('Pemesan wajib dipilih');
        }
        
        if (!this.required(data.bookId)) {
            errors.push('Buku wajib dipilih');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Validate user data
    userData(data) {
        const errors = [];
        
        if (!this.required(data.username)) {
            errors.push('Username wajib diisi');
        } else if (!this.username(data.username)) {
            errors.push('Username tidak valid (3-20 karakter, huruf, angka, dan underscore)');
        }
        
        if (!this.required(data.name)) {
            errors.push('Nama lengkap wajib diisi');
        }
        
        if (!this.required(data.role)) {
            errors.push('Role wajib dipilih');
        }
        
        if (data.email && !this.email(data.email)) {
            errors.push('Email tidak valid');
        }
        
        if (data.phone && !this.phone(data.phone)) {
            errors.push('Nomor HP tidak valid');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Validate category data
    categoryData(data) {
        const errors = [];
        
        if (!this.required(data.nama)) {
            errors.push('Nama kategori wajib diisi');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Validate shelf data
    shelfData(data) {
        const errors = [];
        
        if (!this.required(data.nama)) {
            errors.push('Nama rak wajib diisi');
        }
        
        if (!this.required(data.lemari)) {
            errors.push('Lemari wajib diisi');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    // Display validation errors
    displayErrors(errors) {
        if (errors.length === 0) return;
        
        const errorDiv = document.getElementById('form-errors');
        if (errorDiv) {
            errorDiv.innerHTML = errors.map(error => 
                `<div class="error-item">${error}</div>`
            ).join('');
            errorDiv.classList.remove('hidden');
        }
        
        errors.forEach(error => {
            showToast(error, 'error');
        });
    },
    
    // Clear validation errors
    clearErrors() {
        const errorDiv = document.getElementById('form-errors');
        if (errorDiv) {
            errorDiv.innerHTML = '';
            errorDiv.classList.add('hidden');
        }
        
        document.querySelectorAll('.error-message').forEach(el => {
            el.classList.add('hidden');
        });
        
        document.querySelectorAll('.form-group input, .form-group select, .form-group textarea').forEach(el => {
            el.classList.remove('error');
        });
    },
    
    // Add error class to field
    markFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.classList.add('error');
        }
    },
    
    // Remove error class from field
    clearFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.classList.remove('error');
        }
    }
};

// Export for use in other modules
window.Validators = Validators;

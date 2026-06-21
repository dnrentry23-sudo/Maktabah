// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Barcode/QR Scanner Module
// ============================================

const Scanner = {
    videoStream: null,
    videoElement: null,
    canvasElement: null,
    canvasContext: null,
    scanning: false,
    onScanCallback: null,
    
    // Initialize scanner
    async initialize(videoElement, canvasElement, onScanCallback) {
        this.videoElement = videoElement;
        this.canvasElement = canvasElement;
        this.canvasContext = canvasElement.getContext('2d');
        this.onScanCallback = onScanCallback;
        
        try {
            // Check if camera is available
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera not supported');
            }
            
            // Request camera access
            this.videoStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            
            this.videoElement.srcObject = this.videoStream;
            this.videoElement.play();
            
            return { success: true };
        } catch (error) {
            console.error('Camera initialization failed:', error);
            return { success: false, error: error.message };
        }
    },
    
    // Start scanning
    start() {
        if (this.scanning) return;
        
        this.scanning = true;
        this.scanLoop();
    },
    
    // Stop scanning
    stop() {
        this.scanning = false;
        
        if (this.videoStream) {
            this.videoStream.getTracks().forEach(track => track.stop());
            this.videoStream = null;
        }
        
        if (this.videoElement) {
            this.videoElement.srcObject = null;
        }
    },
    
    // Scan loop
    scanLoop() {
        if (!this.scanning) return;
        
        if (this.videoElement && this.videoElement.readyState === 4) {
            // Draw video frame to canvas
            this.canvasContext.drawImage(
                this.videoElement,
                0,
                0,
                this.canvasElement.width,
                this.canvasElement.height
            );
            
            // Get image data
            const imageData = this.canvasContext.getImageData(
                0,
                0,
                this.canvasElement.width,
                this.canvasElement.height
            );
            
            // Try to detect barcode/QR
            const code = this.detectCode(imageData);
            
            if (code && this.onScanCallback) {
                this.onScanCallback(code);
                this.stop();
            }
        }
        
        requestAnimationFrame(() => this.scanLoop());
    },
    
    // Detect barcode/QR code (simplified implementation)
    detectCode(imageData) {
        // This is a simplified implementation
        // In production, use a library like QuaggaJS or html5-qrcode
        
        // For now, return null (no detection)
        // To implement full barcode/QR detection, integrate:
        // - QuaggaJS for barcode
        // - html5-qrcode or jsQR for QR codes
        
        return null;
    },
    
    // Manual barcode input handler
    handleBarcodeInput(inputElement, onScanCallback) {
        let buffer = '';
        let lastKeyTime = 0;
        
        inputElement.addEventListener('keydown', (e) => {
            const currentTime = Date.now();
            
            // If Enter is pressed and buffer has content
            if (e.key === 'Enter' && buffer.length > 0) {
                e.preventDefault();
                onScanCallback(buffer);
                buffer = '';
                return;
            }
            
            // If keys are pressed rapidly (barcode scanner behavior)
            if (currentTime - lastKeyTime < 50) {
                buffer += e.key;
            } else {
                buffer = e.key;
            }
            
            lastKeyTime = currentTime;
        });
    },
    
    // Open camera modal
    async openCameraModal(onScanCallback) {
        const modalHtml = `
            <div class="scanner-modal">
                <video id="scanner-video" width="320" height="240" autoplay playsinline></video>
                <canvas id="scanner-canvas" width="320" height="240" style="display:none;"></canvas>
                <div class="scanner-overlay">
                    <div class="scanner-frame"></div>
                </div>
                <div class="scanner-instructions">
                    <p>Arahkan kamera ke barcode atau QR code</p>
                </div>
                <div class="scanner-actions">
                    <button class="btn btn-secondary" id="scanner-cancel">Batal</button>
                </div>
            </div>
        `;
        
        showModal('Scan Barcode/QR', modalHtml);
        
        const video = document.getElementById('scanner-video');
        const canvas = document.getElementById('scanner-canvas');
        const cancelBtn = document.getElementById('scanner-cancel');
        
        const result = await this.initialize(video, canvas, (code) => {
            closeModal();
            onScanCallback(code);
        });
        
        if (result.success) {
            this.start();
        } else {
            closeModal();
            showToast('Gagal mengakses kamera', 'error');
        }
        
        cancelBtn.addEventListener('click', () => {
            this.stop();
            closeModal();
        });
    },
    
    // Generate QR code (using external library or API)
    generateQRCode(text, container) {
        // Using QR Server API for simplicity
        // In production, consider using a library like qrcode.js
        
        const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(text)}`;
        
        const img = document.createElement('img');
        img.src = apiUrl;
        img.alt = 'QR Code';
        img.className = 'qr-code-image';
        
        if (container) {
            container.innerHTML = '';
            container.appendChild(img);
        }
        
        return img;
    },
    
    // Generate barcode (using external library or API)
    generateBarcode(text, container) {
        // Using Barcode Server API for simplicity
        // In production, consider using a library like JsBarcode
        
        const apiUrl = `https://barcode.tec-it.com/barcode.ashx?data=${encodeURIComponent(text)}&code=Code128&multiplebarcodes=false&translate-esc=false&unit=Fit&dpi=96&imagetype=Gif&rotation=0&color=%23000000&bgcolor=%23ffffff&qunit=Mm&quiet=0`;
        
        const img = document.createElement('img');
        img.src = apiUrl;
        img.alt = 'Barcode';
        img.className = 'barcode-image';
        
        if (container) {
            container.innerHTML = '';
            container.appendChild(img);
        }
        
        return img;
    },
    
    // Check if camera is available
    isCameraAvailable() {
        return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    },
    
    // Request camera permission
    async requestCameraPermission() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach(track => track.stop());
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
};

// Export for use in other modules
window.Scanner = Scanner;

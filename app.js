// Image Security Tool Application
class ImageSecurityTool {
    constructor() {
        this.currentTab = 'encrypt';
        this.darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.encryptedFile = null;
        this.originalFile = null;
        this.debounceTimer = null;
        
        // Security data
        this.data = {
            common_passwords: ["123456", "123456789", "12345678", "password", "qwerty123", "qwerty1", "111111", "12345", "secret", "123123", "1234567890", "1234567", "000000", "qwerty", "abc123", "password1", "iloveyou", "11111111", "dragon", "monkey", "password123", "admin", "welcome", "guest", "login", "passw0rd", "letmein", "master", "shadow", "sunshine", "princess", "azerty", "trustno1", "football"],
            keyboard_patterns: ["qwerty", "asdf", "zxcv", "qaz", "wsx", "edc", "rfv", "tgb", "yhn", "ujm", "123", "234", "345", "456", "567", "678", "789", "890", "987", "876"],
            common_words: ["password", "admin", "user", "login", "welcome", "master", "root", "test", "guest", "demo", "temp", "super", "access", "secret", "private", "public"],
            character_sets: {
                lowercase: "abcdefghijklmnopqrstuvwxyz",
                uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
                digits: "0123456789",
                special: "!@#$%^&*()_+-=[]{}|;:,.<>?~`"
            }
        };
        
        this.initializeApp();
    }

    initializeApp() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.bindEvents());
        } else {
            setTimeout(() => this.bindEvents(), 100); // Add small delay to ensure DOM is fully ready
        }
        
        // Apply initial theme
        this.applyTheme();
    }

    bindEvents() {
        console.log('Binding events...'); // Debug log
        
        // Tab switching - Fixed with proper event handling
        const tabButtons = document.querySelectorAll('.tab-btn');
        console.log('Found tab buttons:', tabButtons.length); // Debug log
        
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Tab clicked:', btn.getAttribute('data-tab')); // Debug log
                const tabName = btn.getAttribute('data-tab');
                this.showTab(tabName);
            });
        });

        // Theme toggle - Fixed selector and event binding
        const themeToggle = document.getElementById('theme-toggle');
        console.log('Theme toggle found:', !!themeToggle); // Debug log
        if (themeToggle) {
            themeToggle.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Theme toggle clicked'); // Debug log
                this.toggleTheme();
            });
        }

        // Password visibility toggles - Fixed to work with multiple toggles
        const toggleButtons = document.querySelectorAll('.toggle-password');
        console.log('Toggle buttons found:', toggleButtons.length); // Debug log
        
        toggleButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = btn.getAttribute('data-target');
                console.log('Password toggle clicked for:', targetId); // Debug log
                this.togglePasswordVisibility(targetId);
            });
        });

        // Password analysis - Fixed to properly bind all password inputs
        const analyzeInput = document.getElementById('analyze-password');
        if (analyzeInput) {
            console.log('Binding analyze password input'); // Debug log
            analyzeInput.addEventListener('input', (e) => {
                console.log('Analyze password input:', e.target.value.length); // Debug log
                this.debouncePasswordAnalysis(e.target.value, 'analyze');
            });
        }

        const encryptInput = document.getElementById('encrypt-password');
        if (encryptInput) {
            console.log('Binding encrypt password input'); // Debug log
            encryptInput.addEventListener('input', (e) => {
                console.log('Encrypt password input:', e.target.value.length); // Debug log
                this.debouncePasswordAnalysis(e.target.value, 'encrypt');
                this.updateEncryptButton();
            });
        }

        const decryptInput = document.getElementById('decrypt-password');
        if (decryptInput) {
            console.log('Binding decrypt password input'); // Debug log
            decryptInput.addEventListener('input', () => this.updateDecryptButton());
        }

        // File upload handlers - Fixed to ensure proper binding
        this.setupFileUpload('encrypt');
        this.setupFileUpload('decrypt');

        // Encryption/Decryption buttons
        const encryptBtn = document.getElementById('encrypt-btn');
        if (encryptBtn) {
            encryptBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.encryptFile();
            });
        }

        const decryptBtn = document.getElementById('decrypt-btn');
        if (decryptBtn) {
            decryptBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.decryptFile();
            });
        }

        // Download buttons
        const downloadEncrypted = document.getElementById('download-encrypted');
        if (downloadEncrypted) {
            downloadEncrypted.addEventListener('click', () => this.downloadEncrypted());
        }

        const downloadDecrypted = document.getElementById('download-decrypted');
        if (downloadDecrypted) {
            downloadDecrypted.addEventListener('click', () => this.downloadDecrypted());
        }

        // Reset buttons
        const encryptAnother = document.getElementById('encrypt-another');
        if (encryptAnother) {
            encryptAnother.addEventListener('click', () => this.resetEncryptTab());
        }

        const decryptAnother = document.getElementById('decrypt-another');
        if (decryptAnother) {
            decryptAnother.addEventListener('click', () => this.resetDecryptTab());
        }

        // Initialize UI state
        this.showTab('encrypt');
        this.resetPasswordAnalysis('analyze');
        
        console.log('All events bound successfully'); // Debug log
    }

    // Theme Management - Fixed toggle functionality
    toggleTheme() {
        console.log('Toggling theme from:', this.darkMode); // Debug log
        this.darkMode = !this.darkMode;
        this.applyTheme();
    }

    applyTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        if (this.darkMode) {
            document.documentElement.setAttribute('data-color-scheme', 'dark');
            if (themeToggle) themeToggle.textContent = '☀️';
        } else {
            document.documentElement.setAttribute('data-color-scheme', 'light');
            if (themeToggle) themeToggle.textContent = '🌙';
        }
        console.log('Theme applied:', this.darkMode ? 'dark' : 'light'); // Debug log
    }

    // Tab Management - Fixed to properly show/hide panels
    showTab(tabName) {
        console.log('Showing tab:', tabName); // Debug log
        this.currentTab = tabName;
        
        // Update tab buttons
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(btn => {
            const btnTab = btn.getAttribute('data-tab');
            if (btnTab === tabName) {
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
                console.log('Activated tab button:', btnTab); // Debug log
            } else {
                btn.classList.remove('active');
                btn.setAttribute('aria-selected', 'false');
            }
        });

        // Update tab panels - Fixed to properly show/hide
        const tabPanels = document.querySelectorAll('.tab-panel');
        tabPanels.forEach(panel => {
            const panelId = panel.getAttribute('id');
            if (panelId === `${tabName}-panel`) {
                panel.classList.add('active');
                panel.style.display = 'block'; // Ensure it's visible
                console.log('Showed panel:', panelId); // Debug log
            } else {
                panel.classList.remove('active');
                panel.style.display = 'none'; // Ensure it's hidden
            }
        });
    }

    // Password Visibility - Fixed to handle multiple password fields
    togglePasswordVisibility(targetId) {
        const input = document.getElementById(targetId);
        const btn = document.querySelector(`[data-target="${targetId}"]`);
        
        console.log('Toggling password visibility for:', targetId, !!input, !!btn); // Debug log
        
        if (input && btn) {
            if (input.type === 'password') {
                input.type = 'text';
                btn.textContent = '🙈';
                console.log('Password shown for:', targetId); // Debug log
            } else {
                input.type = 'password';
                btn.textContent = '👁️';
                console.log('Password hidden for:', targetId); // Debug log
            }
        }
    }

    // File Upload Setup - Fixed click handler
    setupFileUpload(type) {
        const dropZone = document.getElementById(`${type}-drop-zone`);
        const fileInput = document.getElementById(`${type}-file-input`);
        const removeBtn = document.getElementById(`${type}-remove-file`);

        console.log(`Setting up file upload for ${type}:`, !!dropZone, !!fileInput); // Debug log

        if (!dropZone || !fileInput) return;

        // Click to browse - Fixed to prevent event bubbling and ensure click works
        dropZone.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log(`Opening file browser for ${type}`); // Debug log
            fileInput.click();
        });

        // File input change
        fileInput.addEventListener('change', (e) => {
            console.log(`File selected for ${type}:`, e.target.files.length); // Debug log
            if (e.target.files.length > 0) {
                this.handleFileSelection(e.target.files[0], type);
            }
        });

        // Drag and drop
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });

        dropZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            
            console.log(`Files dropped for ${type}:`, e.dataTransfer.files.length); // Debug log
            if (e.dataTransfer.files.length > 0) {
                this.handleFileSelection(e.dataTransfer.files[0], type);
            }
        });

        // Remove file button
        if (removeBtn) {
            removeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.removeFile(type);
            });
        }
    }

    handleFileSelection(file, type) {
        console.log(`File selected: ${file.name} for ${type}`); // Debug log
        
        // Validate file for encryption (must be image)
        if (type === 'encrypt' && !file.type.startsWith('image/')) {
            this.showError('Please select a valid image file (JPG, PNG, GIF, BMP, WEBP).');
            return;
        }

        // Store file reference
        if (type === 'encrypt') {
            this.originalFile = file;
        } else {
            this.encryptedFile = file;
        }

        // Update UI
        this.displayFileInfo(file, type);
        this.updateButtons();
        
        // Calculate integrity hashes for decrypt
        if (type === 'decrypt') {
            this.calculateFileHashes(file);
        }
    }

    displayFileInfo(file, type) {
        const dropZone = document.getElementById(`${type}-drop-zone`);
        const fileInfo = document.getElementById(`${type}-file-info`);
        const fileName = document.getElementById(`${type}-file-name`);
        const fileSize = document.getElementById(`${type}-file-size`);
        const fileType = document.getElementById(`${type}-file-type`);

        if (dropZone && fileInfo) {
            dropZone.style.display = 'none';
            fileInfo.style.display = 'block';
        }

        if (fileName) fileName.textContent = file.name;
        if (fileSize) fileSize.textContent = this.formatFileSize(file.size);
        if (fileType) fileType.textContent = file.type || 'Unknown';
    }

    removeFile(type) {
        const dropZone = document.getElementById(`${type}-drop-zone`);
        const fileInfo = document.getElementById(`${type}-file-info`);
        const fileInput = document.getElementById(`${type}-file-input`);

        if (dropZone && fileInfo) {
            dropZone.style.display = 'block';
            fileInfo.style.display = 'none';
        }

        if (fileInput) {
            fileInput.value = '';
        }

        // Clear file reference
        if (type === 'encrypt') {
            this.originalFile = null;
        } else {
            this.encryptedFile = null;
        }

        this.updateButtons();
        this.hideSection(`${type}-integrity`);
    }

    // Password Analysis - Fixed debouncing and analysis
    debouncePasswordAnalysis(password, type) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            console.log(`Analyzing password for ${type}, length: ${password.length}`); // Debug log
            this.analyzePassword(password, type);
        }, 100);
    }

    analyzePassword(password, type) {
        if (!password || password.length === 0) {
            console.log(`Resetting analysis for ${type}`); // Debug log
            this.resetPasswordAnalysis(type);
            return;
        }

        console.log(`Calculating strength for ${type}`); // Debug log
        const analysis = this.calculatePasswordStrength(password);
        this.updatePasswordUI(analysis, type);
    }

    calculatePasswordStrength(password) {
        const analysis = {
            score: 0,
            entropy: 0,
            charsetSize: 0,
            length: password.length,
            charsets: {
                lowercase: /[a-z]/.test(password),
                uppercase: /[A-Z]/.test(password),
                digits: /[0-9]/.test(password),
                special: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?~`]/.test(password)
            },
            strengths: [],
            weaknesses: [],
            suggestions: [],
            level: 'very-weak',
            crackTime: 'Instant'
        };

        // Calculate character set size
        let charsetSize = 0;
        if (analysis.charsets.lowercase) charsetSize += 26;
        if (analysis.charsets.uppercase) charsetSize += 26;
        if (analysis.charsets.digits) charsetSize += 10;
        if (analysis.charsets.special) charsetSize += 32;
        
        analysis.charsetSize = charsetSize;

        // Calculate entropy
        if (charsetSize > 0) {
            analysis.entropy = Math.log2(Math.pow(charsetSize, password.length));
        }

        // Calculate score
        let score = 0;
        
        // Length scoring
        if (password.length >= 8) score += 20;
        if (password.length >= 12) score += 15;
        if (password.length >= 16) score += 15;
        if (password.length >= 20) score += 10;

        // Character diversity
        const activeCharsets = Object.values(analysis.charsets).filter(Boolean).length;
        score += activeCharsets * 15;

        // Apply penalties for patterns
        score = this.applyPatternAnalysis(password, score, analysis);
        
        analysis.score = Math.max(0, Math.min(100, score));
        
        // Determine level
        if (analysis.score < 20) analysis.level = 'very-weak';
        else if (analysis.score < 40) analysis.level = 'weak';
        else if (analysis.score < 60) analysis.level = 'moderate';
        else if (analysis.score < 80) analysis.level = 'good';
        else if (analysis.score < 95) analysis.level = 'strong';
        else analysis.level = 'excellent';

        analysis.crackTime = this.calculateCrackTime(analysis.entropy);
        this.generatePasswordFeedback(password, analysis);

        console.log(`Password analysis complete:`, analysis); // Debug log

        return analysis;
    }

    applyPatternAnalysis(password, score, analysis) {
        const lower = password.toLowerCase();
        
        // Common passwords
        if (this.data.common_passwords.includes(lower)) {
            score -= 50;
            analysis.weaknesses.push('This is a commonly used password');
        }

        // Common words
        for (const word of this.data.common_words) {
            if (lower.includes(word)) {
                score -= 20;
                analysis.weaknesses.push(`Contains common word: "${word}"`);
                break;
            }
        }

        // Keyboard patterns
        for (const pattern of this.data.keyboard_patterns) {
            if (lower.includes(pattern)) {
                score -= 15;
                analysis.weaknesses.push(`Contains keyboard pattern: "${pattern}"`);
            }
        }

        // Sequential characters
        if (this.hasSequentialChars(password)) {
            score -= 15;
            analysis.weaknesses.push('Contains sequential characters');
        }

        // Repeated characters
        if (this.hasRepeatedChars(password)) {
            score -= 10;
            analysis.weaknesses.push('Contains repeated character patterns');
        }

        return score;
    }

    hasSequentialChars(password) {
        const sequences = ['123', '234', '345', '456', '567', '678', '789', '890', 'abc', 'bcd', 'cde'];
        const lower = password.toLowerCase();
        return sequences.some(seq => lower.includes(seq));
    }

    hasRepeatedChars(password) {
        return /(.)\1{2,}/.test(password);
    }

    generatePasswordFeedback(password, analysis) {
        analysis.strengths = [];
        analysis.suggestions = [];

        // Strengths
        if (password.length >= 12) {
            analysis.strengths.push('Good length (12+ characters)');
        }
        if (password.length >= 16) {
            analysis.strengths.push('Excellent length (16+ characters)');
        }
        
        const activeCharsets = Object.values(analysis.charsets).filter(Boolean).length;
        if (activeCharsets >= 3) {
            analysis.strengths.push('Uses multiple character types');
        }
        if (activeCharsets === 4) {
            analysis.strengths.push('Uses all character types');
        }
        
        if (analysis.entropy > 50) {
            analysis.strengths.push('High entropy (randomness)');
        }

        // Suggestions
        if (password.length < 12) {
            analysis.suggestions.push('Increase length to at least 12 characters');
        }
        if (!analysis.charsets.lowercase) {
            analysis.suggestions.push('Add lowercase letters');
        }
        if (!analysis.charsets.uppercase) {
            analysis.suggestions.push('Add uppercase letters');
        }
        if (!analysis.charsets.digits) {
            analysis.suggestions.push('Add numbers');
        }
        if (!analysis.charsets.special) {
            analysis.suggestions.push('Add special characters');
        }
    }

    calculateCrackTime(entropy) {
        if (entropy <= 0) return 'Instant';
        
        const guessesPerSecond = 1e9;
        const totalGuesses = Math.pow(2, entropy) / 2;
        const seconds = totalGuesses / guessesPerSecond;
        
        if (seconds < 1) return 'Instant';
        if (seconds < 60) return `${Math.round(seconds)} seconds`;
        if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
        if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
        if (seconds < 2592000) return `${Math.round(seconds / 86400)} days`;
        if (seconds < 31536000) return `${Math.round(seconds / 2592000)} months`;
        
        return `${Math.round(seconds / 31536000)} years`;
    }

    updatePasswordUI(analysis, type) {
        console.log(`Updating UI for ${type} with analysis:`, analysis); // Debug log
        
        // Update strength meter
        const strengthBar = document.getElementById(`${type}-strength-bar`);
        if (strengthBar) {
            strengthBar.style.width = `${analysis.score}%`;
            strengthBar.className = `strength-bar ${analysis.level}`;
            console.log(`Updated strength bar: ${analysis.score}% ${analysis.level}`); // Debug log
        }
        
        const strengthText = document.getElementById(`${type}-strength-text`);
        if (strengthText) {
            strengthText.textContent = this.getStrengthLabel(analysis.level);
            console.log(`Updated strength text: ${this.getStrengthLabel(analysis.level)}`); // Debug log
        }
        
        const strengthScore = document.getElementById(`${type}-strength-score`);
        if (strengthScore) {
            strengthScore.textContent = `${Math.round(analysis.score)}%`;
            console.log(`Updated strength score: ${Math.round(analysis.score)}%`); // Debug log
        }

        // Show/hide warnings for encrypt tab
        if (type === 'encrypt') {
            const warnings = document.getElementById('encrypt-warnings');
            if (warnings) {
                if (analysis.score < 60) {
                    warnings.style.display = 'block';
                } else {
                    warnings.style.display = 'none';
                }
            }
        }

        // Update analyze tab specific elements
        if (type === 'analyze') {
            this.updateElement('entropy-value', `${Math.round(analysis.entropy)} bits`);
            this.updateElement('crack-time', analysis.crackTime);
            this.updateElement('charset-count', analysis.charsetSize);
            this.updateElement('password-length', analysis.length);
            
            // Update character badges
            this.updateBadge('lowercase-badge', analysis.charsets.lowercase);
            this.updateBadge('uppercase-badge', analysis.charsets.uppercase);
            this.updateBadge('digits-badge', analysis.charsets.digits);
            this.updateBadge('special-badge', analysis.charsets.special);
            
            // Update feedback lists
            this.updateFeedbackList('strengths-list', analysis.strengths);
            this.updateFeedbackList('weaknesses-list', analysis.weaknesses);
            this.updateFeedbackList('suggestions-list', analysis.suggestions);
        }
    }

    resetPasswordAnalysis(type) {
        console.log(`Resetting password analysis for ${type}`); // Debug log
        
        if (type === 'analyze') {
            this.updateElement('entropy-value', '0 bits');
            this.updateElement('crack-time', 'Instant');
            this.updateElement('charset-count', '0');
            this.updateElement('password-length', '0');
            
            ['lowercase-badge', 'uppercase-badge', 'digits-badge', 'special-badge'].forEach(id => {
                this.updateBadge(id, false);
            });
            
            this.updateFeedbackList('strengths-list', []);
            this.updateFeedbackList('weaknesses-list', []);
            this.updateFeedbackList('suggestions-list', []);
        }
        
        const strengthBar = document.getElementById(`${type}-strength-bar`);
        if (strengthBar) {
            strengthBar.style.width = '0%';
            strengthBar.className = 'strength-bar';
        }
        
        this.updateElement(`${type}-strength-text`, 'No password entered');
        this.updateElement(`${type}-strength-score`, '0%');
    }

    getStrengthLabel(level) {
        const labels = {
            'very-weak': 'Very Weak',
            'weak': 'Weak',
            'moderate': 'Moderate',
            'good': 'Good',
            'strong': 'Strong',
            'excellent': 'Excellent'
        };
        return labels[level] || 'Unknown';
    }

    // Button State Management
    updateButtons() {
        this.updateEncryptButton();
        this.updateDecryptButton();
    }

    updateEncryptButton() {
        const btn = document.getElementById('encrypt-btn');
        const password = document.getElementById('encrypt-password')?.value;
        
        if (btn) {
            const hasFile = this.originalFile !== null;
            const hasPassword = password && password.length >= 8;
            btn.disabled = !hasFile || !hasPassword;
        }
    }

    updateDecryptButton() {
        const btn = document.getElementById('decrypt-btn');
        const password = document.getElementById('decrypt-password')?.value;
        
        if (btn) {
            const hasFile = this.encryptedFile !== null;
            const hasPassword = password && password.length > 0;
            btn.disabled = !hasFile || !hasPassword;
        }
    }

    // Encryption/Decryption
    async encryptFile() {
        if (!this.originalFile) return;

        const password = document.getElementById('encrypt-password')?.value;
        if (!password) return;

        const startTime = Date.now();
        
        try {
            this.showProgress('encrypt');
            this.setButtonLoading('encrypt-btn', true);

            // Step 1: Read file
            this.updateProgressStep('encrypt', 'step-reading', true);
            const fileBuffer = await this.readFileAsArrayBuffer(this.originalFile);
            this.updateProgress('encrypt', 25);

            // Step 2: Derive key
            this.updateProgressStep('encrypt', 'step-deriving', true);
            const salt = crypto.getRandomValues(new Uint8Array(16));
            const key = await this.deriveKey(password, salt);
            this.updateProgress('encrypt', 50);

            // Step 3: Encrypt
            this.updateProgressStep('encrypt', 'step-encrypting', true);
            const encrypted = await this.xorEncrypt(fileBuffer, key);
            this.updateProgress('encrypt', 80);

            // Step 4: Finalize
            this.updateProgressStep('encrypt', 'step-finalizing', true);
            
            // Create final encrypted file with salt prepended
            const finalEncrypted = new Uint8Array(salt.length + encrypted.length);
            finalEncrypted.set(salt, 0);
            finalEncrypted.set(encrypted, salt.length);
            
            this.encryptedFile = new Blob([finalEncrypted], {type: 'application/octet-stream'});
            
            this.updateProgress('encrypt', 100);
            
            const endTime = Date.now();
            const encryptionTime = ((endTime - startTime) / 1000).toFixed(2);
            
            // Show results
            setTimeout(() => {
                this.hideSection('encrypt-progress');
                this.showEncryptResults(encryptionTime);
                this.setButtonLoading('encrypt-btn', false);
            }, 500);

        } catch (error) {
            console.error('Encryption error:', error);
            this.showError('Encryption failed: ' + error.message);
            this.hideSection('encrypt-progress');
            this.setButtonLoading('encrypt-btn', false);
        }
    }

    async decryptFile() {
        if (!this.encryptedFile) return;

        const password = document.getElementById('decrypt-password')?.value;
        if (!password) return;

        try {
            this.showProgress('decrypt');
            this.setButtonLoading('decrypt-btn', true);

            // Read encrypted file
            const encryptedBuffer = await this.readFileAsArrayBuffer(this.encryptedFile);
            this.updateProgress('decrypt', 25);

            // Extract salt and encrypted data
            const salt = encryptedBuffer.slice(0, 16);
            const encryptedData = encryptedBuffer.slice(16);
            this.updateProgress('decrypt', 40);

            // Derive key
            const key = await this.deriveKey(password, salt);
            this.updateProgress('decrypt', 60);

            // Decrypt
            const decrypted = await this.xorEncrypt(encryptedData, key);
            this.updateProgress('decrypt', 80);

            // Verify it's a valid image by checking magic bytes
            if (!this.isValidImageBuffer(decrypted)) {
                throw new Error('Invalid password or corrupted file');
            }

            // Create blob and preview
            const mimeType = this.detectImageMimeType(decrypted);
            this.originalFile = new Blob([decrypted], {type: mimeType});
            
            this.updateProgress('decrypt', 100);

            setTimeout(() => {
                this.hideSection('decrypt-progress');
                this.showDecryptResults();
                this.setButtonLoading('decrypt-btn', false);
            }, 500);

        } catch (error) {
            console.error('Decryption error:', error);
            this.showError('Decryption failed: ' + error.message);
            this.hideSection('decrypt-progress');
            this.setButtonLoading('decrypt-btn', false);
        }
    }

    // Crypto functions
    async deriveKey(password, salt) {
        const passwordBuffer = new TextEncoder().encode(password);
        const keyMaterial = await crypto.subtle.importKey(
            'raw',
            passwordBuffer,
            'PBKDF2',
            false,
            ['deriveKey']
        );

        return crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000,
                hash: 'SHA-256'
            },
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            true,
            ['encrypt', 'decrypt']
        );
    }

    async xorEncrypt(data, key) {
        // Export key to get raw bytes
        const keyBuffer = await crypto.subtle.exportKey('raw', key);
        const keyBytes = new Uint8Array(keyBuffer);
        
        const dataBytes = new Uint8Array(data);
        const result = new Uint8Array(dataBytes.length);
        
        // XOR encryption with key repetition
        for (let i = 0; i < dataBytes.length; i++) {
            result[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];
        }
        
        return result;
    }

    isValidImageBuffer(buffer) {
        const bytes = new Uint8Array(buffer);
        if (bytes.length < 4) return false;
        
        // Check common image magic bytes
        const signatures = [
            [0xFF, 0xD8, 0xFF], // JPEG
            [0x89, 0x50, 0x4E, 0x47], // PNG
            [0x47, 0x49, 0x46, 0x38], // GIF
            [0x42, 0x4D], // BMP
            [0x52, 0x49, 0x46, 0x46] // RIFF (WebP)
        ];
        
        return signatures.some(sig => 
            sig.every((byte, index) => bytes[index] === byte)
        );
    }

    detectImageMimeType(buffer) {
        const bytes = new Uint8Array(buffer);
        
        if (bytes[0] === 0xFF && bytes[1] === 0xD8) return 'image/jpeg';
        if (bytes[0] === 0x89 && bytes[1] === 0x50) return 'image/png';
        if (bytes[0] === 0x47 && bytes[1] === 0x49) return 'image/gif';
        if (bytes[0] === 0x42 && bytes[1] === 0x4D) return 'image/bmp';
        if (bytes[0] === 0x52 && bytes[1] === 0x49) return 'image/webp';
        
        return 'image/jpeg'; // Default fallback
    }

    // Hash calculation for integrity
    async calculateFileHashes(file) {
        const integritySection = document.getElementById('decrypt-integrity');
        if (integritySection) {
            integritySection.style.display = 'block';
        }

        try {
            const buffer = await this.readFileAsArrayBuffer(file);
            
            // Calculate hashes
            const sha256 = await this.calculateHash(buffer, 'SHA-256');
            const sha1 = await this.calculateHash(buffer, 'SHA-1');
            const md5 = 'MD5 not available in browser';
            
            this.updateElement('file-sha256', sha256);
            this.updateElement('file-sha1', sha1);
            this.updateElement('file-md5', md5);
            
        } catch (error) {
            console.error('Hash calculation error:', error);
        }
    }

    async calculateHash(buffer, algorithm) {
        const hashBuffer = await crypto.subtle.digest(algorithm, buffer);
        return Array.from(new Uint8Array(hashBuffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    // Progress Management
    showProgress(type) {
        const section = document.getElementById(`${type}-progress`);
        if (section) {
            section.style.display = 'block';
        }
        this.updateProgress(type, 0);
        
        // Reset all steps
        ['reading', 'deriving', 'encrypting', 'finalizing'].forEach(step => {
            this.updateProgressStep(type, `step-${step}`, false);
        });
    }

    updateProgress(type, percentage) {
        const fill = document.getElementById(`${type}-progress-fill`);
        const text = document.querySelector(`#${type}-progress .progress-percentage`);
        
        if (fill) fill.style.width = `${percentage}%`;
        if (text) text.textContent = `${percentage}%`;
    }

    updateProgressStep(type, stepId, active) {
        const step = document.getElementById(stepId);
        if (step) {
            if (active) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        }
    }

    // Results Display
    showEncryptResults(encryptionTime) {
        const section = document.getElementById('encrypt-results');
        if (section) {
            section.style.display = 'block';
        }
        
        this.updateElement('original-size', this.formatFileSize(this.originalFile.size));
        this.updateElement('encrypted-size', this.formatFileSize(this.encryptedFile.size));
        this.updateElement('encryption-time', `${encryptionTime} seconds`);
    }

    showDecryptResults() {
        const section = document.getElementById('decrypt-results');
        const preview = document.getElementById('preview-image');
        
        if (section) {
            section.style.display = 'block';
        }
        
        if (preview && this.originalFile) {
            const url = URL.createObjectURL(this.originalFile);
            preview.src = url;
            preview.onload = () => URL.revokeObjectURL(url);
        }
    }

    // File Downloads
    downloadEncrypted() {
        if (this.encryptedFile) {
            const filename = this.originalFile.name + '.encrypted';
            this.downloadBlob(this.encryptedFile, filename);
        }
    }

    downloadDecrypted() {
        if (this.originalFile) {
            // Try to preserve original extension if possible
            const extension = this.originalFile.type.split('/')[1] || 'jpg';
            const filename = `decrypted_image.${extension}`;
            this.downloadBlob(this.originalFile, filename);
        }
    }

    downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Reset Functions
    resetEncryptTab() {
        this.removeFile('encrypt');
        document.getElementById('encrypt-password').value = '';
        this.resetPasswordAnalysis('encrypt');
        this.hideSection('encrypt-results');
        this.hideSection('encrypt-warnings');
        this.encryptedFile = null;
        this.updateButtons();
    }

    resetDecryptTab() {
        this.removeFile('decrypt');
        document.getElementById('decrypt-password').value = '';
        this.hideSection('decrypt-results');
        this.hideSection('decrypt-integrity');
        this.originalFile = null;
        this.updateButtons();
    }

    // Utility Functions
    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showError(message) {
        // Simple error display - in production, use a proper toast/modal system
        alert(message);
    }

    hideSection(id) {
        const section = document.getElementById(id);
        if (section) {
            section.style.display = 'none';
        }
    }

    setButtonLoading(btnId, loading) {
        const btn = document.getElementById(btnId);
        if (btn) {
            if (loading) {
                btn.classList.add('loading');
                btn.disabled = true;
            } else {
                btn.classList.remove('loading');
                this.updateButtons(); // Restore proper disabled state
            }
        }
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    updateBadge(id, active) {
        const badge = document.getElementById(id);
        if (badge) {
            if (active) {
                badge.classList.add('active');
            } else {
                badge.classList.remove('active');
            }
        }
    }

    updateFeedbackList(listId, items) {
        const list = document.getElementById(listId);
        if (!list) return;
        
        list.innerHTML = '';
        
        if (!items || items.length === 0) {
            const li = document.createElement('li');
            li.style.fontStyle = 'italic';
            li.style.opacity = '0.6';
            
            if (listId.includes('strengths')) {
                li.textContent = 'No strengths identified';
            } else if (listId.includes('weaknesses')) {
                li.textContent = 'No major weaknesses found';
            } else {
                li.textContent = 'No suggestions available';
            }
            list.appendChild(li);
            return;
        }
        
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
    }
}

// Initialize the application - Fixed initialization timing
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('DOM loaded, initializing app...'); // Debug log
        new ImageSecurityTool();
    });
} else {
    console.log('DOM already loaded, initializing app...'); // Debug log
    new ImageSecurityTool();
}
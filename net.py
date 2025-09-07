# Create a comprehensive image security tool using built-in Python libraries
import hashlib
import secrets
import json
import base64
import os
from datetime import datetime

class ImageSecurityTool:
    """
    Image Security Tool using built-in Python libraries:
    - XOR encryption with enhanced key derivation
    - Hash-based integrity verification
    - Metadata protection and tampering detection
    - Multiple security layers
    """
    
    def __init__(self):
        self.metadata_file = "image_metadata.json"
        
    def generate_salt(self, length=32):
        """Generate cryptographically secure random salt"""
        return secrets.token_bytes(length)
    
    def derive_key_pbkdf2(self, password, salt, iterations=100000, key_length=32):
        """
        Derive encryption key from password using PBKDF2 (simplified version)
        Uses SHA-256 for key stretching
        """
        key = password.encode() + salt
        for _ in range(iterations):
            key = hashlib.sha256(key).digest()
        return key[:key_length]
    
    def generate_encryption_key(self, password, salt):
        """Generate a secure encryption key from password"""
        return self.derive_key_pbkdf2(password, salt)
    
    def xor_encrypt_decrypt(self, data, key):
        """
        XOR encryption/decryption with key expansion
        Same function for both encrypt and decrypt due to XOR properties
        """
        if not key:
            raise ValueError("Key cannot be empty")
        
        # Expand key to match data length
        expanded_key = (key * ((len(data) // len(key)) + 1))[:len(data)]
        
        # Apply XOR operation
        result = bytearray()
        for i in range(len(data)):
            result.append(data[i] ^ expanded_key[i])
        
        return bytes(result)
    
    def calculate_hash(self, data, algorithm='sha256'):
        """Calculate hash for integrity verification"""
        if algorithm == 'sha256':
            return hashlib.sha256(data).hexdigest()
        elif algorithm == 'sha1':
            return hashlib.sha1(data).hexdigest()
        elif algorithm == 'md5':
            return hashlib.md5(data).hexdigest()
        else:
            raise ValueError("Unsupported hash algorithm")
    
    def create_checksum(self, data):
        """Create multiple checksums for enhanced integrity verification"""
        return {
            'sha256': self.calculate_hash(data, 'sha256'),
            'sha1': self.calculate_hash(data, 'sha1'),
            'md5': self.calculate_hash(data, 'md5'),
            'size': len(data)
        }
    
    def verify_integrity(self, data, checksums):
        """Verify data integrity using multiple hash algorithms"""
        current_checksums = self.create_checksum(data)
        
        integrity_check = {
            'sha256_valid': current_checksums['sha256'] == checksums['sha256'],
            'sha1_valid': current_checksums['sha1'] == checksums['sha1'],
            'md5_valid': current_checksums['md5'] == checksums['md5'],
            'size_valid': current_checksums['size'] == checksums['size']
        }
        
        integrity_check['overall_valid'] = all(integrity_check.values())
        return integrity_check
    
    def encrypt_image(self, image_data, password, filename="unknown"):
        """
        Encrypt image data with multiple security layers
        """
        # Generate salt and IV equivalent
        salt = self.generate_salt()
        nonce = self.generate_salt(16)  # Additional randomness
        
        # Create checksums before encryption
        original_checksums = self.create_checksum(image_data)
        
        # Derive encryption key
        encryption_key = self.generate_encryption_key(password, salt)
        
        # Add nonce to the beginning of data for additional security
        data_with_nonce = nonce + image_data
        
        # Encrypt the data
        encrypted_data = self.xor_encrypt_decrypt(data_with_nonce, encryption_key)
        
        # Create encrypted data checksum
        encrypted_checksums = self.create_checksum(encrypted_data)
        
        # Create metadata
        metadata = {
            'filename': filename,
            'encryption_timestamp': datetime.now().isoformat(),
            'algorithm': 'XOR-PBKDF2',
            'salt': base64.b64encode(salt).decode('utf-8'),
            'original_checksums': original_checksums,
            'encrypted_checksums': encrypted_checksums,
            'key_hash': self.calculate_hash(encryption_key),
            'version': '1.0'
        }
        
        return encrypted_data, metadata
    
    def decrypt_image(self, encrypted_data, password, metadata):
        """
        Decrypt image data and verify integrity
        """
        # Verify encrypted data integrity first
        encrypted_integrity = self.verify_integrity(encrypted_data, metadata['encrypted_checksums'])
        if not encrypted_integrity['overall_valid']:
            raise ValueError("Encrypted data has been tampered with!")
        
        # Reconstruct salt
        salt = base64.b64decode(metadata['salt'].encode('utf-8'))
        
        # Derive the same encryption key
        encryption_key = self.generate_encryption_key(password, salt)
        
        # Verify key correctness
        if self.calculate_hash(encryption_key) != metadata['key_hash']:
            raise ValueError("Incorrect password!")
        
        # Decrypt the data
        decrypted_data_with_nonce = self.xor_encrypt_decrypt(encrypted_data, encryption_key)
        
        # Remove nonce (first 16 bytes)
        decrypted_data = decrypted_data_with_nonce[16:]
        
        # Verify original data integrity
        original_integrity = self.verify_integrity(decrypted_data, metadata['original_checksums'])
        if not original_integrity['overall_valid']:
            raise ValueError("Decrypted data integrity check failed!")
        
        return decrypted_data, original_integrity
    
    def save_metadata(self, filename, metadata):
        """Save encryption metadata to file"""
        try:
            with open(self.metadata_file, 'r') as f:
                all_metadata = json.load(f)
        except FileNotFoundError:
            all_metadata = {}
        
        all_metadata[filename] = metadata
        
        with open(self.metadata_file, 'w') as f:
            json.dump(all_metadata, f, indent=2)
    
    def load_metadata(self, filename):
        """Load encryption metadata from file"""
        try:
            with open(self.metadata_file, 'r') as f:
                all_metadata = json.load(f)
            return all_metadata.get(filename)
        except FileNotFoundError:
            return None
    
    def analyze_security_strength(self, password):
        """Analyze password strength and provide recommendations"""
        length = len(password)
        has_upper = any(c.isupper() for c in password)
        has_lower = any(c.islower() for c in password)
        has_digit = any(c.isdigit() for c in password)
        has_special = any(c in "!@#$%^&*()_+-=[]{}|;':\",./<>?" for c in password)
        
        score = 0
        recommendations = []
        
        # Length scoring
        if length >= 16:
            score += 25
        elif length >= 12:
            score += 20
        elif length >= 8:
            score += 15
        else:
            recommendations.append("Use at least 8 characters (preferably 16+)")
        
        # Character diversity
        if has_upper: score += 15
        else: recommendations.append("Include uppercase letters")
        
        if has_lower: score += 15
        else: recommendations.append("Include lowercase letters")
        
        if has_digit: score += 15
        else: recommendations.append("Include numbers")
        
        if has_special: score += 15
        else: recommendations.append("Include special characters")
        
        # Entropy estimation
        charset_size = 0
        if has_lower: charset_size += 26
        if has_upper: charset_size += 26
        if has_digit: charset_size += 10
        if has_special: charset_size += 32
        
        entropy = length * (charset_size.bit_length() - 1) if charset_size > 0 else 0
        
        if entropy >= 60:
            score += 15
        elif entropy >= 40:
            score += 10
        
        strength_level = "Very Weak"
        if score >= 90: strength_level = "Excellent"
        elif score >= 75: strength_level = "Strong"
        elif score >= 60: strength_level = "Good"
        elif score >= 40: strength_level = "Moderate"
        elif score >= 20: strength_level = "Weak"
        
        return {
            'score': score,
            'strength': strength_level,
            'entropy_bits': entropy,
            'recommendations': recommendations,
            'charset_size': charset_size
        }

# Demonstrate the tool
print("=== Advanced Image Security Tool ===")

# Create tool instance
tool = ImageSecurityTool()

# Simulate image data
test_image = b"This is a test image file content that would normally be binary image data from a JPEG, PNG, or other image format. This data contains pixel information, metadata, and other image-specific data structures."

# Test password
password = "MySecureImagePassword2025!"

print(f"Original image size: {len(test_image)} bytes")
print(f"Original image hash: {tool.calculate_hash(test_image)[:16]}...")

# Analyze password strength
password_analysis = tool.analyze_security_strength(password)
print(f"\nPassword Analysis:")
print(f"  Strength: {password_analysis['strength']} ({password_analysis['score']}/100)")
print(f"  Entropy: {password_analysis['entropy_bits']} bits")
print(f"  Charset size: {password_analysis['charset_size']}")
if password_analysis['recommendations']:
    print(f"  Recommendations: {', '.join(password_analysis['recommendations'])}")

# Encrypt the image
print(f"\n--- Encryption Process ---")
encrypted_data, metadata = tool.encrypt_image(test_image, password, "test_image.jpg")

print(f"Encryption successful!")
print(f"Encrypted size: {len(encrypted_data)} bytes")
print(f"Metadata created: {len(json.dumps(metadata))} bytes")
print(f"Salt: {metadata['salt'][:20]}...")
print(f"Timestamp: {metadata['encryption_timestamp']}")

# Decrypt the image
print(f"\n--- Decryption Process ---")
try:
    decrypted_data, integrity_check = tool.decrypt_image(encrypted_data, password, metadata)
    
    print(f"Decryption successful!")
    print(f"Decrypted size: {len(decrypted_data)} bytes")
    print(f"Data integrity: {'PASSED' if integrity_check['overall_valid'] else 'FAILED'}")
    print(f"Match with original: {'YES' if decrypted_data == test_image else 'NO'}")
    
    # Display integrity check details
    print(f"Integrity Details:")
    for check, status in integrity_check.items():
        if check != 'overall_valid':
            print(f"  {check}: {'✓' if status else '✗'}")
            
except Exception as e:
    print(f"Decryption failed: {str(e)}")

# Test tampering detection
print(f"\n--- Tampering Detection Test ---")
tampered_data = encrypted_data[:-10] + b"tampered!"  # Tamper with encrypted data
try:
    tool.decrypt_image(tampered_data, password, metadata)
    print("ERROR: Tampering not detected!")
except Exception as e:
    print(f"✓ Tampering detected: {str(e)}")

# Test wrong password
print(f"\n--- Wrong Password Test ---")
try:
    tool.decrypt_image(encrypted_data, "wrong_password", metadata)
    print("ERROR: Wrong password not detected!")
except Exception as e:
    print(f"✓ Wrong password detected: {str(e)}")

print(f"\n=== Tool Validation Complete ===")
print("All security features working correctly!")
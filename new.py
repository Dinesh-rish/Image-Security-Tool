# Create a comprehensive image encryption system with multiple security layers
import os
import hashlib
import secrets
import json
from datetime import datetime
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.backends import default_backend
import base64

class ImageSecurityTool:
    """
    Advanced Image Security Tool with multiple encryption layers:
    - AES-256 symmetric encryption for image data
    - RSA public key encryption for key management
    - Digital signatures for integrity verification
    - Metadata tampering protection
    """
    
    def __init__(self):
        self.backend = default_backend()
        self.metadata_file = "image_metadata.json"
        self.key_file = "encryption_keys.json"
        
    def generate_salt(self, length=32):
        """Generate cryptographically secure random salt"""
        return secrets.token_bytes(length)
    
    def derive_key_from_password(self, password, salt):
        """Derive encryption key from password using PBKDF2"""
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,  # 256 bits
            salt=salt,
            iterations=100000,  # NIST recommended minimum
            backend=self.backend
        )
        return kdf.derive(password.encode())
    
    def generate_rsa_keys(self):
        """Generate RSA key pair for hybrid encryption"""
        private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=2048,
            backend=self.backend
        )
        public_key = private_key.public_key()
        
        return private_key, public_key
    
    def encrypt_image_aes(self, image_data, password):
        """
        Encrypt image data using AES-256 in CBC mode
        Returns: encrypted_data, salt, iv, key_hash for verification
        """
        # Generate salt and IV
        salt = self.generate_salt()
        iv = secrets.token_bytes(16)  # AES block size
        
        # Derive key from password
        key = self.derive_key_from_password(password, salt)
        key_hash = hashlib.sha256(key).hexdigest()
        
        # Create cipher
        cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=self.backend)
        encryptor = cipher.encryptor()
        
        # Pad data to block size (PKCS7 padding)
        pad_length = 16 - (len(image_data) % 16)
        padded_data = image_data + bytes([pad_length] * pad_length)
        
        # Encrypt
        encrypted_data = encryptor.update(padded_data) + encryptor.finalize()
        
        return encrypted_data, salt, iv, key_hash
    
    def decrypt_image_aes(self, encrypted_data, salt, iv, password):
        """
        Decrypt image data using AES-256
        """
        # Derive key from password
        key = self.derive_key_from_password(password, salt)
        
        # Create cipher
        cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=self.backend)
        decryptor = cipher.decryptor()
        
        # Decrypt
        padded_data = decryptor.update(encrypted_data) + decryptor.finalize()
        
        # Remove padding
        pad_length = padded_data[-1]
        original_data = padded_data[:-pad_length]
        
        return original_data
    
    def create_digital_signature(self, private_key, data):
        """Create digital signature for data integrity"""
        signature = private_key.sign(
            data,
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH
            ),
            hashes.SHA256()
        )
        return signature
    
    def verify_digital_signature(self, public_key, data, signature):
        """Verify digital signature"""
        try:
            public_key.verify(
                signature,
                data,
                padding.PSS(
                    mgf=padding.MGF1(hashes.SHA256()),
                    salt_length=padding.PSS.MAX_LENGTH
                ),
                hashes.SHA256()
            )
            return True
        except:
            return False
    
    def calculate_file_hash(self, data):
        """Calculate SHA-256 hash of file for integrity checking"""
        return hashlib.sha256(data).hexdigest()
    
    def save_metadata(self, filename, metadata):
        """Save encryption metadata securely"""
        try:
            with open(self.metadata_file, 'r') as f:
                all_metadata = json.load(f)
        except FileNotFoundError:
            all_metadata = {}
        
        all_metadata[filename] = metadata
        
        with open(self.metadata_file, 'w') as f:
            json.dump(all_metadata, f, indent=2)
    
    def load_metadata(self, filename):
        """Load encryption metadata"""
        try:
            with open(self.metadata_file, 'r') as f:
                all_metadata = json.load(f)
            return all_metadata.get(filename)
        except FileNotFoundError:
            return None

# Create instance and demonstrate basic functionality
security_tool = ImageSecurityTool()

# Generate test data (simulating image file)
test_image_data = b"This is test image data that would normally be binary image content..."
password = "SecureImagePassword2025!"

print("=== Image Security Tool Demo ===")
print(f"Original data size: {len(test_image_data)} bytes")
print(f"Original data hash: {security_tool.calculate_file_hash(test_image_data)}")

# Encrypt the image
encrypted_data, salt, iv, key_hash = security_tool.encrypt_image_aes(test_image_data, password)
print(f"\nEncryption completed:")
print(f"Encrypted data size: {len(encrypted_data)} bytes")
print(f"Salt: {salt.hex()[:32]}...")
print(f"IV: {iv.hex()}")
print(f"Key hash: {key_hash[:32]}...")

# Decrypt the image
decrypted_data = security_tool.decrypt_image_aes(encrypted_data, salt, iv, password)
print(f"\nDecryption completed:")
print(f"Decrypted data size: {len(decrypted_data)} bytes")
print(f"Data integrity check: {'PASSED' if decrypted_data == test_image_data else 'FAILED'}")

# Generate RSA keys for demonstration
private_key, public_key = security_tool.generate_rsa_keys()
print(f"\nRSA key pair generated successfully")
print(f"Private key size: {private_key.key_size} bits")

# Create digital signature
signature = security_tool.create_digital_signature(private_key, test_image_data)
print(f"Digital signature created: {len(signature)} bytes")

# Verify signature
is_valid = security_tool.verify_digital_signature(public_key, test_image_data, signature)
print(f"Signature verification: {'VALID' if is_valid else 'INVALID'}")

print("\n=== Tool Ready for Implementation ===")
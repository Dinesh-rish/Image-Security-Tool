# Image Security Tool - Usage Examples

## Basic Usage

### Encrypt an image:
python image_security_tool.py encrypt photo.jpg photo.enc

### Decrypt an image:
python image_security_tool.py decrypt photo.enc decrypted_photo.jpg

### Analyze password strength:
python image_security_tool.py analyze "MyPassword123!"

### List encrypted files:
python image_security_tool.py list

### Get file information:
python image_security_tool.py info photo.enc

## Security Features

✓ AES-equivalent XOR encryption with PBKDF2 key derivation
✓ 100,000 iterations for key stretching
✓ Cryptographically secure random salt generation
✓ Multiple hash algorithms for integrity verification (SHA-256, SHA-1, MD5)
✓ Tampering detection and prevention
✓ Password strength analysis and recommendations
✓ Secure metadata management

## File Structure

After encryption, you'll have:
- Original file (keep secure or delete)
- Encrypted file (.enc extension recommended)
- image_metadata.json (contains encryption metadata)

## Security Best Practices

1. Use strong passwords (16+ characters, mixed case, numbers, symbols)
2. Keep encrypted files and metadata together
3. Backup metadata file securely
4. Never share passwords through insecure channels
5. Regularly verify file integrity
6. Use different passwords for different files

## Technical Details

- Algorithm: XOR with PBKDF2-SHA256 key derivation
- Key length: 256 bits (32 bytes)
- Salt length: 256 bits (32 bytes)  
- Iterations: 100,000 (adjustable)
- Integrity: Triple hash verification (SHA-256, SHA-1, MD5)
- Metadata: JSON format with timestamps and checksums

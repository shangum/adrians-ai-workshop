# Security Configuration and Best Practices

## Authentication
Authentication is implemented using JSON Web Tokens (JWT).
- **Production**: Requests must include a valid JWT in the `Authorization` header (`Bearer <token>`). Tokens are signed using `HS256` with a secret key defined in `JWT_SECRET`.
- **Development**: For ease of development, if `NODE_ENV` is set to `development`, the API also accepts a raw `x-user-id` header to impersonate a user. This fallback is disabled in production.

### Passwords
User passwords are hashed using `bcryptjs` before being stored in the database.

## TLS Termination
TLS termination is handled by the Nginx reverse proxy. The configuration is located in `nginx/nginx.conf`. 

### Certificate Setup
Place your SSL certificates in the `nginx/certs/` directory:
- `server.crt`: The SSL certificate file.
- `server.key`: The private key file.

For development, you can generate a self-signed certificate:
```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout nginx/certs/server.key -out nginx/certs/server.crt
```

## Network Isolation
The application uses two Docker networks:
1. `frontend`: Exposed to the internet via Nginx (ports 80/443).
2. `backend`: Internal network for communication between Nginx, the API, and the database. The database is not accessible from the host machine directly.

## Host-Level Volume Encryption
To ensure data at rest is protected, follow these instructions for the host operating system:

### Windows (WSL2 / Docker Desktop)
1. **BitLocker**: Enable BitLocker Drive Encryption on the drive where your project and Docker volumes are stored (usually `C:`).
   - Go to `Settings > Privacy & Security > Device encryption`.
   - Ensure "Device encryption" is ON.
2. **WSL2 VHDX Encryption**: Since WSL2 stores data in a `.vhdx` file, you can also use BitLocker on the host to protect the entire WSL system.

### Linux (Ubuntu/Debian)
1. **LUKS (Linux Unified Key Setup)**: Use LUKS to encrypt the partition where `/var/lib/docker` is located.
   - Install `cryptsetup`: `sudo apt install cryptsetup`
   - During OS installation, select "Encrypt the new Ubuntu installation for security".
   - For existing disks, use `cryptsetup luksFormat /dev/sdX`.
2. **Directory-Level Encryption (fscrypt)**: If you cannot encrypt the whole partition, use `fscrypt` to encrypt specific directories used for volumes.

### Cloud Providers (AWS/Azure/GCP)
1. **AWS EBS Encryption**: When creating an EC2 instance, ensure the EBS volumes are encrypted using AWS KMS.
2. **Azure Disk Encryption**: Enable ADE for your VM's managed disks.
3. **GCP Persistent Disk Encryption**: Ensure "Encryption" is set to "Google-managed key" or "Customer-managed key".

# FTP Config/Firmware Management Server

A Node.js Express server for managing device configurations and firmware files via FTP with JWT authentication.

## Features

- JWT Authentication (1-hour token validity)
- Firmware upload with version management
- Device configuration management
- FTP integration with DriveHQ
- Bcrypt password hashing
- File upload handling with Multer

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```
FTP_HOST=ftp.drivehq.com
FTP_PORT=21
FTP_USERNAME=tushar_alase1
FTP_PASSWORD=Tushar@1234
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PORT=3000
```

3. Start the server:
```bash
npm start
```

## FTP Structure

```
FTP ROOT
├── ConfigFiles/     (contains per-device JSON configs)
└── FirmwareFiles/   (contains firmware binaries)
```

### Config File Format

Each device config file in `/ConfigFiles/` follows this naming convention: `{DEVICE_ID}.json`

Example: `ACOM_D1.json`
```json
{
  "DEVICE_ID": "ACOM_D1",
  "SITE_ID": "NOIDA",
  "FIRMWARE_VERSION": "FR_1.1.bin"
}
```

## API Endpoints

### Authentication (Unprotected)

#### Login
- **POST** `/auth/login`
- **Body**: `{ "username": "admin", "password": "secret" }`
- **Response**: JWT token valid for 1 hour

#### Register
- **POST** `/auth/register`
- **Body**: `{ "username": "newuser", "password": "password123" }`
- **Response**: Success confirmation

### Protected Endpoints (Require JWT Token)

#### Upload Firmware
- **POST** `/upload-firmware`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Body**: Form-data with `files` (multiple files) and `version` (string)
- **Response**: Upload confirmation with warnings if files exist

#### List Firmware Files
- **GET** `/firmware/list`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Response**: Array of all firmware files with version info

#### Delete Firmware File
- **DELETE** `/firmware/delete`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Body**: `{ "version": "1.0" }`
- **Response**: Deletion confirmation

#### List Config Files
- **GET** `/config/list`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Response**: Array of all device configurations with filenames

#### Update Config File
- **PUT** `/config/update`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Body**: `{ "DEVICE_ID": "ACOM_D1", "FIRMWARE_VERSION": "FR_2.0.bin" }`
- **Response**: Updated configuration

#### Delete Config File
- **DELETE** `/config/delete`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Body**: `{ "DEVICE_ID": "ACOM_D1" }`
- **Response**: Deletion confirmation

## Usage Examples

### 1. Login to get JWT token:
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"secret"}'
```

### 2. Upload firmware (use token from login):
```bash
curl -X POST http://localhost:3000/upload-firmware \
  -H "Authorization: Bearer <your-jwt-token>" \
  -F "version=2.0" \
  -F "files=@firmware.bin"
```

### 3. List all firmware files:
```bash
curl -X GET http://localhost:3000/firmware/list \
  -H "Authorization: Bearer <your-jwt-token>"
```

### 4. Delete firmware file:
```bash
curl -X DELETE http://localhost:3000/firmware/delete \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"version":"1.0"}'
```

### 5. List all config files:
```bash
curl -X GET http://localhost:3000/config/list \
  -H "Authorization: Bearer <your-jwt-token>"
```

### 6. Update device config:
```bash
curl -X PUT http://localhost:3000/config/update \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"DEVICE_ID":"ACOM_D1","FIRMWARE_VERSION":"FR_2.0.bin"}'
```

### 7. Delete device config:
```bash
curl -X DELETE http://localhost:3000/config/delete \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"DEVICE_ID":"ACOM_D1"}'
```

## Default Credentials

- **Username**: `admin`
- **Password**: `secret`

## Firmware Naming Convention

Uploaded firmware files are automatically renamed to: `FR_<version>.bin`

Example: If you upload with version "2.0", the file becomes `FR_2.0.bin`

## Error Handling

All endpoints return JSON responses with this structure:
```json
{
  "success": true/false,
  "message": "Description of the result",
  "data": "Response data or error details"
}
```

## Security Features

- JWT tokens expire after 1 hour
- Passwords are hashed using bcrypt
- All endpoints (except auth) are protected
- File size limit: 50MB per file

## File Structure

```
├── server.js                    # Main server file
├── db.json                      # User database
├── src/
│   ├── ftpClient.js            # FTP client wrapper
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication middleware
│   │   └── errorHandler.js     # Global error handler
│   └── routes/
│       ├── auth.js             # Authentication endpoints
│       ├── firmware.js         # Firmware management endpoints
│       └── config.js           # Config management endpoints
├── .env                        # Environment variables
└── package.json
```

## Complete API Summary

### Unprotected Endpoints
- `POST /auth/login` - User login
- `POST /auth/register` - User registration

### Protected Endpoints (Require JWT)
- `POST /upload-firmware` - Upload firmware files
- `GET /firmware/list` - List all firmware files
- `DELETE /firmware/delete` - Delete specific firmware file
- `GET /config/list` - List all device configurations
- `PUT /config/update` - Update device configuration
- `DELETE /config/delete` - Delete device configuration

All protected endpoints require `Authorization: Bearer <jwt-token>` header.
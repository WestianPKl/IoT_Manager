# IoT Dashboard

A full-stack application for managing IoT devices, monitoring real-time data, and managing user permissions.

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technologies](#technologies)
- [Database](#database)
- [Backend API](#backend-api)
- [Frontend](#frontend)
- [Node-RED](#node-red)
- [Desktop App](#desktop-app)
- [Device – MicroPython](#device--micropython)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Security](#security)

---

## ⚠️ Security

**IMPORTANT:** Before deploying the application to a production environment, review the following security points:

1. **Environment Variables** – Never commit the `.env` file to the repository. Use `.env.example` as a template and set actual values locally or via system environment variables.

2. **JWT Secrets** – Change the values of `TOKEN` and `TOKEN_SECRET_PERMISSION` to strong, unique passwords. Each environment (dev, prod) should have its own secrets.

3. **Database** – Change the default database passwords. Do not use `root` / `haslo` in production.

4. **CORS Origins** – Set `FRONTEND_ORIGIN_DEV` and `FRONTEND_ORIGIN_PROD` to the actual frontend addresses. Do not leave localhost in production.

5. **MQTT** – If MQTT is accessible from the internet, set authentication (username/password) and consider TLS.

6. **User Passwords** – When creating user accounts, ensure passwords are strong (bcryptjs hashes passwords before saving).

---

## Project Overview

IoT Dashboard is a system for managing IoT devices and monitoring the data they transmit. The application enables:

- **Device Management** – registration, editing, deletion of devices, API key generation
- **Data Monitoring** – collection and viewing of measurement logs from devices in real-time
- **Data Visualization** – line charts based on device logs
- **Data Export** – export logs to Excel (`.xlsx`) file and PDF report
- **Alerts** – defining alert rules based on device parameter values
- **Device Status Logs** – tracking IP address, firmware version, uptime, and signal strength (RSSI)
- **User Management** – registration, login, permissions system
- **Permissions System** – granular access control (READ / WRITE / DELETE) to specific functionalities
- **MQTT Communication** – receiving data from IoT devices via the MQTT protocol
- **WebSocket (Socket.IO)** – real-time notifications

---

## Architecture

```
IoT_Manager/
├── backend/          # Node.js Server (Express)
├── frontend/         # React Application (React Router v7)
└── Docs/
    ├── db.sql        # MySQL Database Schema
    └── IoT.postman_collection.json  # Postman Collection
```

The application is based on a client-server architecture:

- **Backend** exposes a REST API under the `/api/` prefix
- **Frontend** communicates with the backend via HTTP and WebSocket
- IoT devices send data via the **MQTT protocol**
- Backend subscribes to MQTT topics and saves data to the database

---

## Technologies

### Backend

| Technology         | Version | Description                  |
| ------------------ | ------- | ---------------------------- |
| Node.js            | ≥18     | Runtime environment          |
| Express            | ^5.2    | HTTP Framework               |
| Sequelize          | ^6.37   | ORM (MySQL)                  |
| MySQL2             | ^3.22   | Database client              |
| MQTT.js            | ^5.15   | MQTT client                  |
| Socket.IO          | ^4.8    | WebSocket (real-time events) |
| JWT (jsonwebtoken) | ^9.0    | Token authentication         |
| bcryptjs           | ^3.0    | Password hashing             |
| express-validator  | ^7.3    | Input data validation        |
| ExcelJS            | ^4.4    | Excel file generation        |
| Puppeteer          | ^24     | PDF report generation        |
| multer             | ^2.1    | File upload handling         |
| dotenv             | ^17     | Environment variables        |

### Frontend

| Technology    | Version  | Description           |
| ------------- | -------- | --------------------- |
| React         | ^19      | UI Library            |
| React Router  | ^7.14    | Routing (SSR/SPA)     |
| Redux Toolkit | ^2.11    | State management      |
| RTK Query     | built-in | API communication     |
| Recharts      | ^3.8     | Charts                |
| Tailwind CSS  | ^4.2     | Styling               |
| @mdi/react    | ^1.6     | Material Design Icons |
| @dnd-kit      | ^6       | Drag & drop           |
| TypeScript    | ^5.9     | Static typing         |
| Vite          | ^8       | Bundler & dev server  |

---

## Database

MySQL database (`iot_manager`). Schema available in [Docs/db.sql](Docs/db.sql).

### Tables

| Table                      | Description                                                     |
| -------------------------- | --------------------------------------------------------------- |
| `users`                    | System users                                                    |
| `device`                   | IoT devices                                                     |
| `device_status_log`        | Device status logs (IP, SW/HW version, uptime, RSSI)            |
| `device_alert_rule`        | Alert rules (operators: `>`, `>=`, `<`, `<=`, `==`, `!=`)       |
| `device_alerts`            | Triggered alerts                                                |
| `data_parameter`           | Data parameter definitions (types: `number`, `text`, `boolean`) |
| `data_log`                 | Device measurement logs                                         |
| `data_last_value`          | Last value of each parameter per device                         |
| `permission_access_level`  | Access levels (e.g., READ, WRITE, DELETE)                       |
| `permission_functionality` | System functionalities (e.g., `devices`, `data`, `admin`)       |
| `permissions`              | Permissions linking functionalities with access levels          |
| `user_permissions`         | User permission assignments                                     |

### Views

| View                 | Description                                  |
| -------------------- | -------------------------------------------- |
| `data_log_view`      | Logs with parameter name and unit            |
| `device_alerts_view` | Alerts with device, rule, and parameter info |

---

## Backend API

The server listens on port **3000** (dev) or **8000** (prod) by default.
All endpoints requiring authentication verify an HttpOnly session cookie (`session` or `__Host-session`). Only device configuration endpoints (`/generate-serial`, `/reset-api-key`, `/register`) use `Authorization: Bearer <token>` JWT authentication.

### Users – `/api/user`

| Method | Path                      | Auth     | Description                         |
| ------ | ------------------------- | -------- | ----------------------------------- |
| POST   | `/user`                   | —        | Register new user                   |
| POST   | `/login`                  | —        | Login, sets session cookie          |
| POST   | `/logout`                 | ✓ cookie | Logout, clears session cookie       |
| GET    | `/data`                   | ✓ cookie | Logged-in user data                 |
| POST   | `/users`                  | ✓ cookie | User list (filtering)               |
| GET    | `/user/:userId`           | ✓ cookie | User details                        |
| PUT    | `/user/:userId`           | ✓ cookie | Update user                         |
| DELETE | `/user/:userId`           | ✓ cookie | Delete user                         |
| PUT    | `/profile`                | ✓ cookie | Update own profile (with avatar)    |
| POST   | `/reset-password-request` | —        | Send password reset link via email  |
| POST   | `/reset-password/:token`  | —        | Reset password using one-time token |
| POST   | `/token`                  | —        | Issue device long-term JWT token    |

### Devices – `/api/device`

| Method | Path                           | Auth         | Description                            |
| ------ | ------------------------------ | ------------ | -------------------------------------- |
| POST   | `/devices`                     | ✓ cookie     | Device list                            |
| GET    | `/device/:deviceId`            | ✓ cookie     | Device details                         |
| POST   | `/device`                      | ✓ cookie     | Add device                             |
| PUT    | `/device/:deviceId`            | ✓ cookie     | Update device                          |
| POST   | `/device-api-key/:deviceId`    | ✓ cookie     | Reset device API key                   |
| DELETE | `/device/:deviceId`            | ✓ cookie     | Delete device                          |
| POST   | `/device-groups`               | ✓ cookie     | Device groups list                     |
| GET    | `/device-group/:deviceGroupId` | ✓ cookie     | Device group details                   |
| POST   | `/device-group`                | ✓ cookie     | Add device group                       |
| PUT    | `/device-group/:deviceGroupId` | ✓ cookie     | Update device group                    |
| DELETE | `/device-group/:deviceGroupId` | ✓ cookie     | Delete device group                    |
| POST   | `/alert-rules`                 | ✓ cookie     | Alert rules list                       |
| GET    | `/alert-rule/:id`              | ✓ cookie     | Alert rule details                     |
| POST   | `/alert-rule`                  | ✓ cookie     | Add alert rule                         |
| PUT    | `/alert-rule/:id`              | ✓ cookie     | Update alert rule                      |
| DELETE | `/alert-rule/:id`              | ✓ cookie     | Delete alert rule                      |
| POST   | `/status-logs`                 | ✓ cookie     | Status logs list                       |
| GET    | `/status-log/:id`              | ✓ cookie     | Status log details                     |
| PUT    | `/status-log/:id`              | ✓ cookie     | Update status log                      |
| DELETE | `/status-log/:id`              | ✓ cookie     | Delete status log                      |
| POST   | `/alerts`                      | ✓ cookie     | Alerts list                            |
| GET    | `/alert/:id`                   | ✓ cookie     | Alert details                          |
| POST   | `/alert`                       | ✓ cookie     | Add alert                              |
| PUT    | `/alert/:id`                   | ✓ cookie     | Update alert (e.g., mark as read)      |
| DELETE | `/alert/:id`                   | ✓ cookie     | Delete alert                           |
| POST   | `/events`                      | ✓ cookie     | Device events list                     |
| GET    | `/event/:deviceEventId`        | ✓ cookie     | Device event details                   |
| POST   | `/event`                       | ✓ cookie     | Add device event                       |
| PUT    | `/event/:deviceEventId`        | ✓ cookie     | Update device event                    |
| DELETE | `/event/:deviceEventId`        | ✓ cookie     | Delete device event                    |
| GET    | `/subscriptions`               | ✓ cookie     | Device subscriptions list              |
| POST   | `/subscription/:deviceId`      | ✓ cookie     | Subscribe to device                    |
| DELETE | `/subscription/:deviceId`      | ✓ cookie     | Unsubscribe from device                |
| POST   | `/:deviceId/cameras`           | ✓ cookie     | Camera list for device                 |
| GET    | `/camera/:cameraId`            | ✓ cookie     | Camera details                         |
| POST   | `/camera`                      | ✓ cookie     | Add camera                             |
| PUT    | `/camera/:deviceCameraId`      | ✓ cookie     | Update camera                          |
| DELETE | `/camera/:deviceCameraId`      | ✓ cookie     | Delete camera                          |
| GET    | `/generate-serial`             | ✓ Bearer JWT | Generate serial number (device config) |
| POST   | `/reset-api-key/:deviceId`     | ✓ Bearer JWT | Reset API key (device config)          |
| POST   | `/register`                    | ✓ Bearer JWT | Register device (device config)        |
| POST   | `/:deviceId/status-log`        | —            | Device posts its own status log        |

### Data – `/api/data`

| Method | Path                            | Auth     | Description                        |
| ------ | ------------------------------- | -------- | ---------------------------------- |
| POST   | `/parameters`                   | ✓ cookie | Data parameters list               |
| GET    | `/parameter/:id`                | ✓ cookie | Parameter details                  |
| POST   | `/parameter`                    | ✓ cookie | Add parameter                      |
| PUT    | `/parameter/:id`                | ✓ cookie | Update parameter                   |
| DELETE | `/parameter/:id`                | ✓ cookie | Delete parameter                   |
| POST   | `/logs`                         | ✓ cookie | Measurement logs list              |
| GET    | `/log/:id`                      | ✓ cookie | Log details                        |
| PUT    | `/log/:id`                      | ✓ cookie | Update log                         |
| DELETE | `/log/:id`                      | ✓ cookie | Delete log                         |
| POST   | `/last-values`                  | ✓ cookie | Last values list                   |
| GET    | `/last-value/:id`               | ✓ cookie | Last value details                 |
| GET    | `/device/:deviceId/logs`        | ✓ cookie | Device logs                        |
| GET    | `/device/:deviceId/logs-view`   | ✓ cookie | Device logs (view with parameters) |
| GET    | `/device/:deviceId/excel`       | ✓ cookie | Export logs to Excel (.xlsx)       |
| GET    | `/device/:deviceId/pdf-report`  | ✓ cookie | PDF report of device logs          |
| GET    | `/device/:deviceId/last-values` | ✓ cookie | Device last values                 |
| POST   | `/device/:deviceId/log`         | —        | Add log (device API key in body)   |
| POST   | `/device/:deviceId/last-value`  | ✓ cookie | Add last value for device          |
| POST   | `/device/:deviceId/log`         | ✓        | Add log for device                 |
| POST   | `/device/:deviceId/last-value`  | ✓        | Add last value for device          |

### Administration – `/api/admin`

| Method | Path                 | Auth | Description               |
| ------ | -------------------- | ---- | ------------------------- |
| POST   | `/permissions`       | ✓    | Permissions list          |
| GET    | `/permission/:id`    | ✓    | Permission details        |
| POST   | `/permission`        | ✓    | Add permission            |
| PUT    | `/permission/:id`    | ✓    | Update permission         |
| DELETE | `/permission/:id`    | ✓    | Delete permission         |
| POST   | `/user-permission`   | ✓    | Assign permission to user |
| DELETE | `/user-permission`   | ✓    | Remove user permission    |
| POST   | `/functionalities`   | ✓    | Functionalities list      |
| GET    | `/functionality/:id` | ✓    | Functionality details     |
| POST   | `/functionality`     | ✓    | Add functionality         |
| PUT    | `/functionality/:id` | ✓    | Update functionality      |
| DELETE | `/functionality/:id` | ✓    | Delete functionality      |
| POST   | `/access-levels`     | ✓    | Access levels list        |
| GET    | `/access-level/:id`  | ✓    | Access level details      |
| POST   | `/access-level`      | ✓    | Add access level          |
| PUT    | `/access-level/:id`  | ✓    | Update access level       |
| DELETE | `/access-level/:id`  | ✓    | Delete access level       |

### Authentication

User authentication uses **HttpOnly session cookies**. On login, the server creates a session record in the database and sets an HttpOnly cookie with a random token (SHA-256 hashed before storage). The cookie name is `__Host-session` when `COOKIE_SECURE=true`, otherwise `session`.

JWT tokens are used only for device-side endpoints (`validateTokenConfig`):

| JWT Type | Validity | Usage                           |
| -------- | -------- | ------------------------------- |
| 0        | 5h       | Standard user permissions token |
| 1        | 365 days | Long-term token (device config) |
| 2        | 5h       | Permissions token               |
| 3        | 10 min   | One-time token (password reset) |

---

## Frontend

React application with React Router v7 (SPA mode with optional SSR).

### Routing

| Route                         | Component                        | Auth | Description                             |
| ----------------------------- | -------------------------------- | ---- | --------------------------------------- |
| `/`                           | `home.tsx`                       | —    | Home page                               |
| `/login`                      | `login.tsx`                      | —    | Login                                   |
| `/register`                   | `register.tsx`                   | —    | Registration                            |
| `/password-reset-link`        | `user-password-reset-link.tsx`   | —    | Request password reset link             |
| `/password-reset/:token`      | `user-password-reset.tsx`        | —    | Reset password via token                |
| `/logout`                     | `logout.tsx`                     | ✓    | Logout                                  |
| `/devices`                    | `devices.tsx`                    | ✓    | Device list (CRUD, alerts, status logs) |
| `/device/:id/camera`          | `device-camera.tsx`              | ✓    | Device camera stream                    |
| `/device-groups`              | `device-groups.tsx`              | ✓    | Device groups management                |
| `/alerts`                     | `alerts.tsx`                     | ✓    | Alerts list                             |
| `/automations`                | `automations.tsx`                | ✓    | Automations                             |
| `/data-parameters`            | `data-parameters.tsx`            | ✓    | Data parameters (CRUD)                  |
| `/data-log/:deviceId`         | `data-log.tsx`                   | ✓    | Device measurement logs                 |
| `/data-chart/:deviceId`       | `data-chart.tsx`                 | ✓    | Device data chart + Excel export        |
| `/user-profile`               | `user-profile.tsx`               | ✓    | User profile (avatar, settings)         |
| `/permissions`                | `permissions.tsx`                | ✓    | Permissions (admin panel)               |
| `/permission-functionalities` | `permission-functionalities.tsx` | ✓    | Permission functionalities              |
| `/permission-access-levels`   | `permission-access-levels.tsx`   | ✓    | Access levels                           |

### State Management (Redux)

- **`accountSlice`** – logged-in user data, permissions, and access levels
- **`applicationStore`** – global notifications (UI alerts)
- **RTK Query** – REST API communication (cache, invalidation, optimistic updates)

### Permission Control

Frontend checks user permissions before rendering actions (READ / WRITE / DELETE) for each functionality. Missing permissions display a `NoPermission` component.

---

## Installation & Setup

### Prerequisites

- Node.js ≥ 18
- MySQL 8+
- MQTT Broker (e.g., Mosquitto)

### 1. Database

Create a database and import the schema:

```sql
CREATE DATABASE iot_manager;
```

```bash
mysql -u root -p iot_manager < Docs/db.sql
```

### 2. Backend

```bash
cd backend
npm install
```

Create a `.env` file based on the [Environment Variables](#environment-variables) section.

```bash
# Development mode
npm run dev

# Production mode
npm run prod
```

### 3. Frontend

```bash
cd frontend
npm install
```

Create a `.env` file with the API address:

```env
VITE_API_URL=http://localhost:3000/api
```

```bash
# Development mode
npm run dev

# Production build
npm run build
```

---

## Environment Variables

### Backend (`.env`)

```env
# Environment
NODE_ENV=development

# Ports
PORT_DEV=3000
PORT_PROD=8000

# Database (dev)
DB_DEV=iot_manager
DBUSER_DEV=root
DBPASSWORD_DEV=haslo
DBHOST_DEV=localhost
DBPORT_DEV=3306

# Database (prod)
DB_PROD=iot_manager
DBUSER_PROD=root
DBPASSWORD_PROD=haslo
DBHOST_PROD=localhost
DBPORT_PROD=3306

# JWT
TOKEN=your_secret_jwt_token_here_change_this
TOKEN_SECRET_PERMISSION=your_secret_permission_token_here_change_this

# MQTT (dev)
MQTT_URL_DEV=mqtt://localhost:1883
MQTT_USER_DEV=user
MQTT_PASS_DEV=pass

# MQTT (prod)
MQTT_URL_PROD=mqtt://broker:1883
MQTT_USER_PROD=user
MQTT_PASS_PROD=pass

# CORS Origins – separate configs for dev and prod
FRONTEND_ORIGIN_DEV=http://localhost:5173,http://localhost:3000
FRONTEND_ORIGIN_PROD=https://yourdomain.com

# Session cookie – set to true when running behind HTTPS/TLS
COOKIE_SECURE=false
```

### Frontend (`.env`)

```env
VITE_API_URL=http://localhost:3000/api
```

### Desktop App (`.env`)

```env
BACKEND_URL=http://localhost:3000
```

---

## MQTT Communication

Backend subscribes to the `devices/+/status` topic. An IoT device should publish data in JSON format to the topic:

```
devices/<serial_number>/status
```

The server processes the message, saves data to the database, and broadcasts events via Socket.IO to connected clients.

---

## Node-RED

Optional Node-RED instance for flow-based automation and data visualization, running as a Docker container.

- Config: [frontend/nodered.yml](frontend/nodered.yml)
- Data volume: `frontend/nodered-data/` (flows, credentials, settings)
- Accessible at `http://localhost:<PORT>/node-red`
- Admin password is bcrypt-hashed and set via environment variable

### Setup

```bash
cd frontend

# 1. Copy env template and fill in values
cp nodered-data/.env.example nodered-data/.env

# 2. Generate bcrypt hash for admin password
docker compose -f nodered.yml run --rm nodered node-red admin hash-pw

# 3. Paste the hash into nodered-data/.env as PASSWORD value, then start
docker compose -f nodered.yml up -d nodered
```

### Node-RED env (`nodered-data/.env`)

```env
PASSWORD="<bcrypt hash>"
CREDENTIAL_SECRET="<random secret for encrypting credentials>"
PORT=1880
```

---

## Desktop App

A Python CLI application (`desktop/main.py`) for provisioning IoT devices over a USB/serial connection.

- Scans COM ports and connects to a device via serial (configurable baudrate)
- Reads device identity (hardware/firmware version, serial number)
- Saves device configuration to local SQLite database
- Communicates with the backend REST API to register the device and obtain a long-term API key
- Configuration via environment variable: `BACKEND_URL` (default `http://localhost:3000`)

### Prerequisites

```bash
pip install pyserial requests
```

### Running

```bash
cd desktop
python main.py
```

---

## Device – MicroPython

Firmware for microcontroller devices (`device/micropython/`). Tested with Raspberry Pi Pico W.

### Features

- Wi-Fi connection and NTP time synchronization
- MQTT: sends sensor data to `devices/<serial_number>/status`, subscribes to `devices/<serial_number>/cmd`
- Sensors: SHT30, SHT40 (temperature/humidity), BME280 (temperature/humidity/pressure)
- I²C LCD display (2×16)
- USB serial communication for configuration via desktop app
- Periodic HTTP POST of data to backend REST API
- Configurable via `config.json`

### Configuration (`device/micropython/config.json`)

```json
{
	"hw_version": "",
	"sw_version": "",
	"serial_number": "",
	"device_id": 0,
	"wifi_ssid": "",
	"wifi_password": "",
	"mqtt_server": "",
	"mqtt_port": 1883,
	"mqtt_user": "",
	"mqtt_password": "",
	"server_ip": "",
	"server_port": 3000,
	"api_key": ""
}
```

---

## API Documentation (Postman)

The Postman collection is available in [docs/postman/collections/](docs/postman/collections/).

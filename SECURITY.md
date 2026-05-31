# Security - Security Guidelines

## 🔐 Checklist Before Production Deployment

### ✅ Environment Variables

- [ ] `.env` file is **NOT** committed to Git (check `.gitignore`)
- [ ] All secrets changed from default values:
  - [ ] `TOKEN` – unique, strong password (minimum 32 characters)
  - [ ] `TOKEN_SECRET_PERMISSION` – unique, strong password (minimum 32 characters)
  - [ ] `DBPASSWORD_PROD` – strong database password
  - [ ] `MQTT_PASS_PROD` – strong MQTT password
- [ ] `COOKIE_SECURE=true` set when running under HTTPS
- [ ] `NODE_ENV=production`
- [ ] `FRONTEND_ORIGIN_DEV` set to development frontend addresses
- [ ] `FRONTEND_ORIGIN_PROD` set to actual production frontend address

### ✅ Database

- [ ] Default MySQL user passwords changed (`root`)
- [ ] Database user has limited permissions (not `GRANT ALL`)
- [ ] Database is accessible only from backend (not public)
- [ ] Database backups enabled
- [ ] Database name changed from `szkolenie_3` to production name (default: `iot_manager`)

### ✅ HTTPS/TLS

- [ ] Backend running behind reverse proxy (e.g., Nginx) with SSL/TLS
- [ ] Frontend served via HTTPS
- [ ] Secure cookies enabled (flags `httpOnly`, `secure`, `sameSite`)

### ✅ Authentication & Authorization

- [ ] JWT token timeout set to appropriate value (default 5h)
- [ ] Registration endpoint protected against spam/brute-force (rate limiting)
- [ ] Passwords validated for minimum length and complexity
- [ ] 2FA/MFA considered for admin accounts

### ✅ MQTT

- [ ] MQTT Broker protected with password (`MQTT_USER`, `MQTT_PASS`)
- [ ] MQTT not publicly accessible (firewall)
- [ ] If MQTT over internet: TLS enabled (mqtts://)
- [ ] Device API Keys regularly rotated

### ✅ Logging & Monitoring

- [ ] Application logs collected and archived
- [ ] Monitoring active (alerts for errors, anomalies)
- [ ] Log access restricted
- [ ] Sensitive data NOT logged (passwords, tokens, IP addresses)

### ✅ Updates & Patching

- [ ] Node.js dependencies regularly updated
- [ ] `npm audit` run regularly
- [ ] Security incident response plan in place

### ✅ Network

- [ ] Firewall securing backend and database access
- [ ] VPN for admin access
- [ ] DDoS protection (if application is public)
- [ ] Rate limiting on API endpoints

---

## 🚨 Known Threats & Mitigation

### 1. SQL Injection

**Status**: ✅ **Protected** – Sequelize ORM with parameterized queries

- Never build queries via string concatenation
- Always use ORM or prepared statements

### 2. XSS (Cross-Site Scripting)

**Status**: ✅ **Protected** – React automatically escapes output

- Avoid using `dangerouslySetInnerHTML`
- Sanitize data from API

### 3. CSRF (Cross-Site Request Forgery)

**Status**: ⚠️ **Partially Protected** – CORS configured, but no CSRF tokens

- Add CSRF token middleware if needed

### 4. Brute-force on Login

**Status**: ⚠️ **NOT Protected** – no rate limiting

- Add rate limiting on login endpoints
- Implement exponential backoff

### 5. Session Hijacking

**Status**: ✅ **Protected** – Server-side sessions with HttpOnly cookies

- Session token is a random 32-byte value stored as SHA-256 hash in the database
- Cookie flags: `httpOnly`, `sameSite: lax`, `secure` (when `COOKIE_SECURE=true`)
- When running under HTTPS, cookie name uses `__Host-` prefix for extra binding
- Sessions have a 24-hour sliding expiry and are revoked on logout
- JWT tokens are used only for device config endpoints (Bearer), not user sessions
- Regularly rotate `TOKEN` and `TOKEN_SECRET_PERMISSION` secrets

### 6. Hardcoded Credentials

**Status**: ✅ **Fixed** – IP addresses and test passwords removed

- All sensitive data now in environment variables

---

## 📋 Security Audit - Change History

### Review Date: 2026-05-25

#### Issues Found:

1. ❌ **Hardcoded IP addresses in CORS** (HIGH)
   - ✅ Fixed: Environment variables (`FRONTEND_ORIGIN_DEV`, `FRONTEND_ORIGIN_PROD`)
   - Files: `backend/server/app.js`, `backend/server/middleware/socket.js`

2. ❌ **Test credentials in Postman Collection** (MEDIUM)
   - ✅ Fixed: Changed to placeholders `{{username}}`, `{{password}}`
   - File: `docs/postman/collections/`

3. ❌ **Test database name `szkolenie_3`** (LOW)
   - ✅ Fixed: Changed to `iot_manager`
   - Files: `docs/db.sql`, `README.md`

4. ❌ **Hardcoded backend URL in desktop app** (MEDIUM)
   - ✅ Fixed: Environment variables (`BACKEND_URL`)
   - File: `desktop/main.py`

5. ❌ **README described auth as Bearer JWT** (LOW)
   - ✅ Fixed: Corrected to session cookie auth in README
   - File: `README.md`

6. ❌ **Missing `COOKIE_SECURE` in env variables documentation** (LOW)
   - ✅ Fixed: Added to README environment variables and SECURITY checklist
   - Files: `README.md`, `SECURITY.md`

#### Recommendations for Future:

- Implement rate limiting on API (login, registration endpoints)
- Add CSRF token middleware
- Monitor logs for anomalies
- Regular security audits
- Implement HSTS headers
- Upgrade libraries with known vulnerabilities

---

## 🔗 Additional Resources

- [OWASP Top 10](https://owasp.org/Top10/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [React Security](https://react.dev/learn/security)

---

## 📞 Reporting Security Vulnerabilities

If you discover a security vulnerability, contact us via email instead of publicly reporting it on GitHub.

Do not publish vulnerability details until a patch is released.

---

## 📋 Security Audit - Change History

### Review Date: 2026-05-25

#### Issues Found:

1. ❌ **Hardcoded IP addresses in CORS** (HIGH)
   - ✅ Fixed: Environment variables (`FRONTEND_ORIGIN_DEV`, `FRONTEND_ORIGIN_PROD`)
   - Files: `backend/server/app.js`, `backend/server/middleware/socket.js`

2. ❌ **Test credentials in Postman Collection** (MEDIUM)
   - ✅ Fixed: Changed to placeholders `{{username}}`, `{{password}}`
   - File: `Docs/IoT.postman_collection.json`

3. ❌ **Test database name `szkolenie_3`** (LOW)
   - ✅ Fixed: Changed to `iot_manager`
   - Files: `Docs/db.sql`, `README.md`

4. ❌ **Hardcoded backend URL in desktop app** (MEDIUM)
   - ✅ Fixed: Environment variables (`BACKEND_URL`)
   - File: `desktop/main.py`

5. ❌ **README described auth as Bearer JWT** (LOW)
   - ✅ Fixed: Corrected to session cookie auth in README
   - File: `README.md`

6. ❌ **Missing `COOKIE_SECURE` in env variables documentation** (LOW)
   - ✅ Fixed: Added to README environment variables and SECURITY checklist
   - Files: `README.md`, `SECURITY.md`

- Implement rate limiting on API
- Add CSRF token middleware
- Monitor logs for anomalies
- Regular security audits
- Implement HSTS headers
- Upgrade libraries with known vulnerabilities

---

## 🔗 Additional Resources

- [OWASP Top 10](https://owasp.org/Top10/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [React Security](https://react.dev/learn/security)

---

## 📞 Reporting Security Vulnerabilities

If you discover a security vulnerability, contact us via email instead of publicly reporting it on GitHub.

Do not publish vulnerability details until a patch is released.

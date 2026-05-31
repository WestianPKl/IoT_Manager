import crypto from 'crypto'

export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000

export const isSecure = process.env.COOKIE_SECURE === 'true'

export const SESSION_COOKIE_NAME = isSecure ? '__Host-session' : 'session'

export function createSessionToken() {
	return crypto.randomBytes(32).toString('base64url')
}

export function hashSessionToken(token) {
	return crypto.createHash('sha256').update(token).digest('hex')
}

export function getSessionExpiresAt() {
	return new Date(Date.now() + SESSION_DURATION_MS)
}

export function getSessionCookieOptions() {
	return {
		httpOnly: true,
		secure: isSecure,
		sameSite: 'lax',
		path: '/',
		maxAge: SESSION_DURATION_MS,
	}
}

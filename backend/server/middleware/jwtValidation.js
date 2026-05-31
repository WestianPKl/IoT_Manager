import { unauthorized, internalServerError } from '../util/responseHelper.js'
import Session from '../api/model/user/session.model.js'
import Users from '../api/model/user/user.model.js'
import {
	SESSION_COOKIE_NAME,
	hashSessionToken,
	getSessionExpiresAt,
	getSessionCookieOptions,
	isSecure,
} from '../libs/session.js'
import { verifyToken } from '../libs/jwtToken.js'

export default async function validateToken(req, res, next) {
	try {
		const token = req.cookies[SESSION_COOKIE_NAME]

		if (!token) {
			return unauthorized(res, 'Unauthorized access - token missing.')
		}

		const tokenHash = hashSessionToken(token)

		const session = await Session.findOne({
			where: {
				tokenHash,
				revokedAt: null,
			},
			include: [
				{
					model: Users,
					as: 'user',
					attributes: ['id', 'username'],
				},
			],
		})

		if (!session) {
			return unauthorized(res, 'Unauthorized access - invalid session.')
		}

		if (new Date(session.expiresAt).getTime() <= Date.now()) {
			session.revokedAt = new Date()
			await session.save()

			res.clearCookie(SESSION_COOKIE_NAME, {
				httpOnly: true,
				secure: isSecure,
				sameSite: 'lax',
				path: '/',
			})

			return unauthorized(res, 'Unauthorized access - session expired.')
		}

		const user = session.get('user')

		if (!user) {
			return unauthorized(res, 'Unauthorized access - user not found.')
		}

		session.expiresAt = getSessionExpiresAt()
		await session.save()
		res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions())

		req.user = {
			id: user.id,
			username: user.username,
		}

		req.sessionId = session.id

		return next()
	} catch (err) {
		console.error('AUTH MIDDLEWARE ERROR:', err)

		return internalServerError(res, 'Authorization error.')
	}
}

export function validateTokenConfig(req, res, next) {
	const authHeader = req.get('Authorization')
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return unauthorized(res, 'Unauthorized access - token missing.')
	}
	const token = authHeader.split(' ')[1]
	if (!token) {
		return unauthorized(res, 'Unauthorized access - token does not exist.')
	}
	try {
		const decoded = verifyToken(token)
		req.user = decoded.user
		next()
	} catch (err) {
		console.error(err)
		return unauthorized(res, 'Unauthorized access - token is not valid.')
	}
}

import sequelize from '../../util/database.js'
import { Op } from 'sequelize'
import {
	badRequest,
	internalServerError,
	notFound,
	serviceUnavailable,
	success,
	unauthorized,
	wrongValidation,
} from '../../util/responseHelper.js'
import { decodeSequelizeQuery } from '../../util/sequelizeTools.js'
import { validationResult } from 'express-validator'
import Users from '../model/user/user.model.js'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { generateMail } from '../../util/nodemailer.js'
import Session from '../model/user/session.model.js'
import {
	SESSION_COOKIE_NAME,
	createSessionToken,
	getSessionCookieOptions,
	getSessionExpiresAt,
	hashSessionToken,
	isSecure,
} from '../../libs/session.js'
import { permissionCheck } from './admin.controller.js'
import Permissions from '../model/admin/permissions.model.js'
import { deleteFile } from '../../middleware/file.js'
import path from 'path'
import sharp from 'sharp'
import { generateAccessToken } from '../../libs/jwtToken.js'

export async function getUsers(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'users', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await Users.findAll({
			where: queryObject,
			attributes: { exclude: ['password'] },
		})

		return success(res, 'Users fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getUser(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'users', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { userId } = req.params
		const data = await Users.findByPk(userId, {
			attributes: { exclude: ['password'] },
		})

		if (!data) {
			return wrongValidation(res, 'User not found.')
		}

		return success(res, 'User fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createUser(req, res) {
	let t = await sequelize.transaction()
	try {
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const { username, password, name, surname, email } = req.body

		const hashedPassword = await bcrypt.hash(password, 10)

		const userCheck = await Users.findOne({ where: { username } })
		if (userCheck) {
			return wrongValidation(res, 'Username already exists.')
		}

		const emailCheck = await Users.findOne({
			where: { email: req.body.email },
		})
		if (emailCheck) {
			return wrongValidation(res, 'Email already exists.')
		}

		const data = await Users.create(
			{ username, password: hashedPassword, name, surname, email },
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create user.')
		}

		const user = await Users.findByPk(data.id, {
			attributes: { exclude: ['password'] },
			transaction: t,
		})

		await t.commit()
		return success(res, 'User created successfully.', user)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateUser(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'users', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const { userId } = req.params

		const { username, password, name, surname, email } = req.body

		const user = await Users.findByPk(userId)
		if (!user) {
			return wrongValidation(res, 'User not found.')
		}

		const userCheck = await Users.findOne({ where: { username } })
		if (userCheck) {
			return wrongValidation(res, 'Username already exists.')
		}

		const emailCheck = await Users.findOne({
			where: { email: req.body.email },
		})
		if (emailCheck) {
			return wrongValidation(res, 'Email already exists.')
		}

		if (password) {
			const hashedPassword = await bcrypt.hash(password, 10)
			await user.update(
				{ username, password: hashedPassword, name, surname, email },
				{ transaction: t }
			)
		} else {
			await user.update(
				{ username, name, surname, email },
				{ transaction: t }
			)
		}

		await t.commit()
		const cleanUser = {
			id: user.id,
			username: user.username,
			name: user.name,
			surname: user.surname,
			email: user.email,
		}
		return success(res, 'User updated successfully.', cleanUser)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateProfile(req, res) {
	let t = await sequelize.transaction()
	try {
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const user = req.user

		const { username, password, name, surname, email } = req.body

		const userRecord = await Users.findByPk(user.id)
		if (!userRecord) {
			return wrongValidation(res, 'User not found.')
		}

		if (username && username !== userRecord.username) {
			const userCheck = await Users.findOne({ where: { username } })
			if (userCheck) {
				return wrongValidation(res, 'Username already exists.')
			}
		}

		if (email && email !== userRecord.email) {
			const emailCheck = await Users.findOne({
				where: { email: req.body.email },
			})
			if (emailCheck) {
				return wrongValidation(res, 'Email already exists.')
			}
		}

		if (req.file !== undefined) {
			if (userRecord.avatar) {
				try {
					deleteFile(userRecord.avatar)
				} catch (err) {
					console.log('Avatar (thumb) delete error:', err)
				}
			}
			if (userRecord.avatarBig) {
				try {
					deleteFile(userRecord.avatarBig)
				} catch (err) {
					console.log('AvatarBig delete error:', err)
				}
			}
			userRecord.avatarBig = req.file.path
			const ext = path.extname(req.file.filename)
			const thumbPath = req.file.path.replace(ext, `.thumb${ext}`)
			await sharp(req.file.path)
				.resize({
					width: 200,
					height: 200,
					fit: 'inside',
					withoutEnlargement: true,
				})
				.toFile(thumbPath)

			userRecord.avatar = thumbPath
		}

		if (password) {
			const hashedPassword = await bcrypt.hash(password, 10)
			await userRecord.update(
				{
					username,
					password: hashedPassword,
					name,
					surname,
					email,
					avatar: userRecord.avatar,
					avatarBig: userRecord.avatarBig,
				},
				{ transaction: t }
			)
		} else {
			await userRecord.update(
				{
					username,
					name,
					surname,
					email,
					avatar: userRecord.avatar,
					avatarBig: userRecord.avatarBig,
				},
				{ transaction: t }
			)
		}

		await t.commit()
		const cleanUser = {
			id: userRecord.id,
			username: userRecord.username,
			name: userRecord.name,
			surname: userRecord.surname,
			email: userRecord.email,
			avatar: userRecord.avatar,
			avatarBig: userRecord.avatarBig,
		}
		return success(res, 'User updated successfully.', cleanUser)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteUser(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'users', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { userId } = req.params
		const user = await Users.findByPk(userId)

		if (!user) {
			return wrongValidation(res, 'User not found.')
		}

		if (user && user.avatar) {
			try {
				deleteFile(user.avatar)
			} catch (err) {
				console.log(err)
			}
		}
		if (user && user.avatarBig) {
			try {
				deleteFile(user.avatarBig)
			} catch (err) {
				console.log(err)
			}
		}

		await user.destroy({ transaction: t })

		await t.commit()
		const cleanUser = { id: user.id, username: user.username }
		return success(res, 'User deleted successfully.', cleanUser)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function loginUser(req, res) {
	try {
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { username, password } = req.body
		const user = await Users.findOne({ where: { username } })

		if (!user) {
			return unauthorized(res, 'Invalid username.')
		}

		const passwordMatch = await bcrypt.compare(password, user.password)
		if (!passwordMatch) {
			return unauthorized(res, 'Invalid password.')
		}

		const rawSessionToken = createSessionToken()
		const tokenHash = hashSessionToken(rawSessionToken)
		const expiresAt = getSessionExpiresAt()

		await Session.create({
			tokenHash,
			userId: user.id,
			expiresAt,
			revokedAt: null,
		})

		res.cookie(
			SESSION_COOKIE_NAME,
			rawSessionToken,
			getSessionCookieOptions()
		)

		return success(res, 'Login successful.', {
			user: {
				id: user.id,
				username: user.username,
				name: user.name,
				surname: user.surname,
				email: user.email,
				avatar: user.avatar,
				avatarBig: user.avatarBig,
			},
		})
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getData(req, res) {
	try {
		const user = await Users.findByPk(req.user.id, {
			attributes: { exclude: ['password'] },
			include: [
				{
					model: Permissions,
					as: 'permissions',
					attributes: [
						'id',
						'name',
						'functionalityId',
						'accessLevelId',
					],
					include: ['functionality', 'accessLevel'],
				},
			],
		})

		const data = {
			id: user.id,
			username: user.username,
			name: user.name,
			surname: user.surname,
			email: user.email,
			avatar: user.avatar,
			avatarBig: user.avatarBig,
			permissions: user.permissions.map((permission) => ({
				id: permission.id,
				name: permission.name,
				functionalityId: permission.functionalityId,
				accessLevelId: permission.accessLevelId,
				functionality: permission.functionality,
				accessLevel: permission.accessLevel,
			})),
		}

		return success(res, 'User info fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function logoutUser(req, res) {
	try {
		const token = req.cookies[SESSION_COOKIE_NAME]

		if (token) {
			const tokenHash = hashSessionToken(token)

			await Session.update(
				{ revokedAt: new Date() },
				{ where: { tokenHash, revokedAt: null } }
			)
		}

		res.clearCookie(SESSION_COOKIE_NAME, {
			path: '/',
			httpOnly: true,
			secure: isSecure,
			sameSite: 'lax',
		})

		return success(res, 'Logout successful.')
	} catch (err) {
		console.error('LOGOUT ERROR:', err)

		return internalServerError(res, 'Error has occurred.')
	}
}

export async function passwordResetLink(req, res) {
	const t = await sequelize.transaction()
	try {
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const email = req.body.email
		const user = await Users.findOne({
			where: { email: email },
		})
		if (!user) {
			return notFound(res, 'No such user.')
		}
		const token = crypto.randomBytes(32).toString('hex')
		const expires = Date.now() + 3600 * 1000

		user.resetPasswordToken = token
		user.resetPasswordExpires = new Date(expires)
		let resetLink = `${process.env.FRONTEND_URL_DEV}/password-reset/${token}`
		if (process.env.NODE_ENV === 'production') {
			resetLink = `${process.env.FRONTEND_URL_PROD}/password-reset/${token}`
		}
		const data = await user.save({ transaction: t })
		if (!data) {
			await t.rollback()
			return serviceUnavailable(res, 'Updating user failed.')
		}
		await t.commit()
		const resetEmailContent = `
			<h2 style="margin:0 0 10px;font-size:22px;font-weight:700;color:#111827;">Reset Your Password</h2>
			<p style="margin:0 0 28px;font-size:15px;color:#6b7280;line-height:1.6;">We received a request to reset the password for your IoT Monitor account. Click the button below to choose a new password.</p>

			<table cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto 28px;">
			  <tr>
			    <td align="center">
			      <a href="${resetLink}"
			         style="display:inline-block;background:#4f46e5;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;padding:14px 36px;border-radius:8px;letter-spacing:0.1px;">
			        Reset Password
			      </a>
			    </td>
			  </tr>
			</table>

			<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:14px 18px;margin-bottom:24px;">
			  <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#374151;text-transform:uppercase;letter-spacing:0.05em;">Or copy this link</p>
			  <a href="${resetLink}" style="font-size:12px;color:#4f46e5;word-break:break-all;line-height:1.5;">${resetLink}</a>
			</div>

			<table cellpadding="0" cellspacing="0" role="presentation" style="width:100%;">
			  <tr>
			    <td style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:14px 16px;">
			      <p style="margin:0;font-size:13px;color:#92400e;line-height:1.6;">
			        &#x23F1;&nbsp; This link will expire in <strong>1&nbsp;hour</strong>.<br/>
			        If you did not request a password reset, you can safely ignore this email.
			      </p>
			    </td>
			  </tr>
			</table>
		`

		if (process.env.NODE_ENV === 'production') {
			generateMail(email, 'Reset Your Password', resetEmailContent)
		} else {
			generateMail(email, 'Reset Your Password', resetEmailContent)
		}
		return success(res, 'Password reset link sent', {
			email: user.email,
		})
	} catch (err) {
		console.log(err)
		if (t) {
			await t.rollback()
		}
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function passwordReset(req, res) {
	const t = await sequelize.transaction()
	try {
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const token = req.params.token
		const password = req.body.password
		const user = await Users.findOne({
			where: {
				resetPasswordToken: token,
				resetPasswordExpires: { [Op.gt]: new Date() },
			},
		})
		if (!user) return badRequest(res, 'Token invalid or expired')
		const hashedPassword = await bcrypt.hash(password, 10)
		user.password = hashedPassword
		user.resetPasswordToken = null
		user.resetPasswordExpires = null
		const data = await user.save({ transaction: t })
		if (!data) {
			await t.rollback()
			return serviceUnavailable(res, 'Updating user failed.')
		}
		await t.commit()
		return success(res, 'Password updated', {
			email: user.email,
		})
	} catch (err) {
		console.log(err)
		if (t) {
			await t.rollback()
		}
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getToken(req, res) {
	try {
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { username, password } = req.body
		const user = await Users.findOne({ where: { username } })

		if (!user) {
			return unauthorized(res, 'Invalid username.')
		}

		const passwordMatch = await bcrypt.compare(password, user.password)
		if (!passwordMatch) {
			return unauthorized(res, 'Invalid password.')
		}

		const token = generateAccessToken({
			tokenType: 3,
			user: { id: user.id, username: username },
		})
		res.status(200).json({ token })
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

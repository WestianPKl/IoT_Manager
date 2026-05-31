import express from 'express'
import {
	getUsers,
	getUser,
	createUser,
	updateUser,
	deleteUser,
	updateProfile,
	loginUser,
	logoutUser,
	getData,
	passwordResetLink,
	passwordReset,
	getToken,
} from '../controller/user.controller.js'
import validateToken from '../../middleware/jwtValidation.js'
import { body } from 'express-validator'
import { imageUpload } from '../../middleware/file.js'

const router = express.Router()

router.post('/users', validateToken, getUsers)
router.get('/user/:userId', validateToken, getUser)
router.post(
	'/user',
	body('username').notEmpty().withMessage('Username is required.'),
	body('name').notEmpty().withMessage('Name is required.'),
	body('surname').notEmpty().withMessage('Surname is required.'),
	body('email')
		.notEmpty()
		.withMessage('Email is required.')
		.isEmail()
		.withMessage('Invalid email format.'),
	body('password').notEmpty().withMessage('Password is required.'),
	createUser
)
router.put(
	'/user/:userId',
	validateToken,
	body('username')
		.optional()
		.notEmpty()
		.withMessage('Username cannot be empty.'),
	body('name').optional().notEmpty().withMessage('Name is required.'),
	body('surname').optional().notEmpty().withMessage('Surname is required.'),
	body('email')
		.optional()
		.notEmpty()
		.withMessage('Email is required.')
		.isEmail()
		.withMessage('Invalid email format.'),
	body('password')
		.optional()
		.notEmpty()
		.withMessage('Password cannot be empty.'),
	updateUser
)

router.put(
	'/profile',
	validateToken,
	imageUpload.single('avatar'),
	body('email').optional().isEmail().withMessage('Invalid email format.'),
	updateProfile
)

router.post(
	'/login',
	body('username').notEmpty().withMessage('Username is required.'),
	body('password').notEmpty().withMessage('Password is required.'),
	loginUser
)
router.post('/logout', validateToken, logoutUser)
router.get('/data', validateToken, getData)
router.delete('/user/:userId', validateToken, deleteUser)

router.post(
	'/reset-password-request',
	body('email')
		.notEmpty()
		.withMessage('Email is required.')
		.isEmail()
		.withMessage('Invalid email format.'),
	passwordResetLink
)
router.post(
	'/reset-password/:token',
	body('password').notEmpty().withMessage('Password is required.'),
	passwordReset
)

router.post('/token', getToken)

export default router

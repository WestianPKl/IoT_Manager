import express from 'express'
import {
	getPermissions,
	getPermission,
	createPermission,
	updatePermission,
	deletePermission,
	createUserPermission,
	deleteUserPermission,
	getPermissionFunctionalities,
	getPermissionFunctionality,
	createPermissionFunctionality,
	updatePermissionFunctionality,
	deletePermissionFunctionality,
	getPermissionAccessLevels,
	getPermissionAccessLevel,
	createPermissionAccessLevel,
	updatePermissionAccessLevel,
	deletePermissionAccessLevel,
} from '../controller/admin.controller.js'
import validateToken from '../../middleware/jwtValidation.js'
import { body } from 'express-validator'

const router = express.Router()

router.post('/permissions', validateToken, getPermissions)
router.get('/permission/:permissionId', validateToken, getPermission)
router.post(
	'/permission',
	validateToken,
	body('name').notEmpty().withMessage('Name is required.'),
	body('functionalityId')
		.notEmpty()
		.withMessage('Functionality ID is required.')
		.isInt({ min: 1 })
		.withMessage('Functionality ID must be a positive integer.'),
	body('accessLevelId')
		.notEmpty()
		.withMessage('Access level ID is required.')
		.isInt({ min: 1 })
		.withMessage('Access level ID must be a positive integer.'),
	createPermission
)
router.put(
	'/permission/:permissionId',
	validateToken,
	body('name').optional().notEmpty().withMessage('Name cannot be empty.'),
	body('functionalityId')
		.optional()
		.isInt({ min: 1 })
		.withMessage('Functionality ID must be a positive integer.'),
	body('accessLevelId')
		.optional()
		.isInt({ min: 1 })
		.withMessage('Access level ID must be a positive integer.'),
	updatePermission
)
router.delete('/permission/:permissionId', validateToken, deletePermission)

router.post('/functionalities', validateToken, getPermissionFunctionalities)
router.get(
	'/functionality/:permissionFunctionalityId',
	validateToken,
	getPermissionFunctionality
)
router.post(
	'/functionality',

	validateToken,
	body('name').notEmpty().withMessage('Name is required.'),
	createPermissionFunctionality
)
router.put(
	'/functionality/:permissionFunctionalityId',
	validateToken,
	body('name').optional().notEmpty().withMessage('Name cannot be empty.'),
	updatePermissionFunctionality
)
router.delete(
	'/functionality/:permissionFunctionalityId',
	validateToken,
	deletePermissionFunctionality
)

router.post('/access-levels', validateToken, getPermissionAccessLevels)
router.get(
	'/access-level/:permissionAccessLevelId',
	validateToken,
	getPermissionAccessLevel
)
router.post(
	'/access-level',
	validateToken,
	body('name').notEmpty().withMessage('Name is required.'),
	body('accessLevel')
		.notEmpty()
		.withMessage('Access level is required.')
		.isInt({ min: 1 })
		.withMessage('Access level must be a positive integer.'),
	createPermissionAccessLevel
)
router.put(
	'/access-level/:permissionAccessLevelId',
	validateToken,
	body('name').optional().notEmpty().withMessage('Name cannot be empty.'),
	body('accessLevel')
		.optional()
		.isInt({ min: 1 })
		.withMessage('Access level must be a positive integer.'),
	updatePermissionAccessLevel
)
router.delete(
	'/access-level/:permissionAccessLevelId',
	validateToken,
	deletePermissionAccessLevel
)

router.post(
	'/user-permission',
	validateToken,
	body('userId').notEmpty().withMessage('User ID is required.'),
	body('permissionId').notEmpty().withMessage('Permission ID is required.'),
	createUserPermission
)
router.delete(
	'/user-permission/:userId',
	validateToken,
	body('permissionId').notEmpty().withMessage('Permission ID is required.'),
	deleteUserPermission
)

export default router

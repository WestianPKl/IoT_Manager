import sequelize from '../../util/database.js'
import { Op } from 'sequelize'
import {
	internalServerError,
	serviceUnavailable,
	success,
	unauthorized,
	wrongValidation,
} from '../../util/responseHelper.js'
import { decodeSequelizeQuery } from '../../util/sequelizeTools.js'
import { validationResult } from 'express-validator'
import Users from '../model/user/user.model.js'
import Permissions from '../model/admin/permissions.model.js'
import PermissionFunctionality from '../model/admin/permissionFunctionality.model.js'
import PermissionAccessLevel from '../model/admin/permissionAccessLevel.model.js'

export async function permissionCheck(req, requiredPermission, accessLevel) {
	try {
		if (!req.user) {
			return false
		}

		const functionality = await PermissionFunctionality.findOne({
			where: { name: requiredPermission },
		})

		if (!functionality) {
			return false
		}

		const accessLevelValue = await PermissionAccessLevel.findOne({
			where: { name: accessLevel },
		})

		if (!accessLevelValue) {
			return false
		}

		const user = await Users.findByPk(req.user.id, {
			include: [
				{
					model: Permissions,
					as: 'permissions',
					where: {
						functionalityId: functionality.id,
						accessLevelId: {
							[Op.gte]: accessLevelValue.accessLevel,
						},
					},
					attributes: ['id', 'functionalityId', 'accessLevelId'],
					required: false,
				},
			],
		})

		if (!user || user.permissions.length === 0) {
			return false
		}
		return true
	} catch (err) {
		return false
	}
}

export async function getPermissionFunctionalities(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'users', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await PermissionFunctionality.findAll({
			where: queryObject,
		})

		return success(
			res,
			'Permission functionalities fetched successfully.',
			data
		)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getPermissionFunctionality(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'users', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { permissionFunctionalityId } = req.params
		const data = await PermissionFunctionality.findByPk(
			permissionFunctionalityId
		)

		if (!data) {
			return wrongValidation(res, 'Permission functionality not found.')
		}

		return success(
			res,
			'Permission functionality fetched successfully.',
			data
		)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createPermissionFunctionality(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const { name, description } = req.body

		const permissionFunctionalityCheck =
			await PermissionFunctionality.findOne({ where: { name } })
		if (permissionFunctionalityCheck) {
			return wrongValidation(
				res,
				'Permission functionality already exists.'
			)
		}

		const data = await PermissionFunctionality.create(
			{
				name,
				description,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(
				res,
				'Failed to create permission functionality.'
			)
		}

		await t.commit()
		return success(
			res,
			'Permission functionality created successfully.',
			data
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updatePermissionFunctionality(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const { permissionFunctionalityId } = req.params

		const { name, description } = req.body

		const permissionFunctionality = await PermissionFunctionality.findByPk(
			permissionFunctionalityId
		)
		if (!permissionFunctionality) {
			return wrongValidation(res, 'Permission functionality not found.')
		}

		await permissionFunctionality.update(
			{ name, description },
			{ transaction: t }
		)

		await t.commit()
		return success(
			res,
			'Permission functionality updated successfully.',
			permissionFunctionality
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deletePermissionFunctionality(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { permissionFunctionalityId } = req.params
		const permissionFunctionality = await PermissionFunctionality.findByPk(
			permissionFunctionalityId
		)

		if (!permissionFunctionality) {
			return wrongValidation(res, 'Permission functionality not found.')
		}

		await permissionFunctionality.destroy({ transaction: t })

		await t.commit()
		return success(
			res,
			'Permission functionality deleted successfully.',
			permissionFunctionality
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getPermissionAccessLevels(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'users', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await PermissionAccessLevel.findAll({
			where: queryObject,
		})

		return success(
			res,
			'Permission access levels fetched successfully.',
			data
		)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getPermissionAccessLevel(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'users', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { permissionAccessLevelId } = req.params
		const data = await PermissionAccessLevel.findByPk(
			permissionAccessLevelId
		)

		if (!data) {
			return wrongValidation(res, 'Permission access level not found.')
		}

		return success(
			res,
			'Permission access level fetched successfully.',
			data
		)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createPermissionAccessLevel(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const { name, accessLevel } = req.body

		const permissionAccessLevelCheck = await PermissionAccessLevel.findOne({
			where: { name },
		})
		if (permissionAccessLevelCheck) {
			return wrongValidation(
				res,
				'Permission access level already exists.'
			)
		}

		const data = await PermissionAccessLevel.create(
			{
				name,
				accessLevel,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(
				res,
				'Failed to create permission access level.'
			)
		}

		await t.commit()
		return success(
			res,
			'Permission access level created successfully.',
			data
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updatePermissionAccessLevel(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const { permissionAccessLevelId } = req.params

		const { name, accessLevel } = req.body

		const permissionAccessLevel = await PermissionAccessLevel.findByPk(
			permissionAccessLevelId
		)
		if (!permissionAccessLevel) {
			return wrongValidation(res, 'Permission access level not found.')
		}

		await permissionAccessLevel.update(
			{ name, accessLevel },
			{ transaction: t }
		)

		await t.commit()
		return success(
			res,
			'Permission access level updated successfully.',
			permissionAccessLevel
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deletePermissionAccessLevel(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { permissionAccessLevelId } = req.params
		const permissionAccessLevel = await PermissionAccessLevel.findByPk(
			permissionAccessLevelId
		)

		if (!permissionAccessLevel) {
			return wrongValidation(res, 'Permission access level not found.')
		}

		await permissionAccessLevel.destroy({ transaction: t })

		await t.commit()
		return success(
			res,
			'Permission access level deleted successfully.',
			permissionAccessLevel
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getPermissions(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'users', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await Permissions.findAll({
			where: queryObject,
			include: [
				'functionality',
				'accessLevel',
				{
					model: Users,
					as: 'createdBy',
					attributes: ['id', 'username'],
				},
				{
					model: Users,
					as: 'updatedBy',
					attributes: ['id', 'username'],
				},
			],
		})

		return success(res, 'Permissions fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getPermission(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'users', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { permissionId } = req.params
		const data = await Permissions.findByPk(permissionId, {
			include: [
				'users',
				'functionality',
				'accessLevel',
				{
					model: Users,
					as: 'createdBy',
					attributes: ['id', 'username'],
				},
				{
					model: Users,
					as: 'updatedBy',
					attributes: ['id', 'username'],
				},
			],
		})

		if (!data) {
			return wrongValidation(res, 'Permission not found.')
		}

		return success(res, 'Permission fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createPermission(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const { name, functionalityId, accessLevelId } = req.body

		const user = req.user

		const permissionCheckData = await Permissions.findOne({
			where: { name },
		})
		if (permissionCheckData) {
			return wrongValidation(res, 'Permission already exists.')
		}

		const data = await Permissions.create(
			{
				name,
				functionalityId,
				accessLevelId,
				createdById: user.id,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create permission.')
		}

		await t.commit()
		return success(res, 'Permission created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updatePermission(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}
		const { permissionId } = req.params

		const { name, functionalityId, accessLevelId } = req.body

		const user = req.user

		const permission = await Permissions.findByPk(permissionId)
		if (!permission) {
			return wrongValidation(res, 'Permission not found.')
		}

		await permission.update(
			{ name, functionalityId, accessLevelId, updatedById: user.id },
			{ transaction: t }
		)

		await t.commit()
		return success(res, 'Permission updated successfully.', permission)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deletePermission(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { permissionId } = req.params
		const permission = await Permissions.findByPk(permissionId)

		if (!permission) {
			return wrongValidation(res, 'Permission not found.')
		}

		await permission.destroy({ transaction: t })

		await t.commit()
		return success(res, 'Permission deleted successfully.', permission)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createUserPermission(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { userId, permissionId } = req.body

		const user = await Users.findByPk(userId)
		if (!user) {
			return wrongValidation(res, 'User not found.')
		}

		const permission = await Permissions.findByPk(permissionId)
		if (!permission) {
			return wrongValidation(res, 'Permission not found.')
		}

		await user.addPermission(permission, { transaction: t })

		await t.commit()
		return success(res, 'Permission added to user successfully.')
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteUserPermission(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'admin', 'WRITE')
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
		const { permissionId } = req.body

		const user = await Users.findByPk(userId)
		if (!user) {
			return wrongValidation(res, 'User not found.')
		}

		const permission = await Permissions.findByPk(permissionId)
		if (!permission) {
			return wrongValidation(res, 'Permission not found.')
		}

		await user.removePermission(permission, { transaction: t })

		await t.commit()
		return success(res, 'Permission removed from user successfully.')
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

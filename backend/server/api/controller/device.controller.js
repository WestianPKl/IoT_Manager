import sequelize from '../../util/database.js'
import {
	internalServerError,
	serviceUnavailable,
	success,
	unauthorized,
	wrongValidation,
} from '../../util/responseHelper.js'
import { decodeSequelizeQuery } from '../../util/sequelizeTools.js'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { validationResult } from 'express-validator'
import Users from '../model/user/user.model.js'
import { permissionCheck } from './admin.controller.js'
import Device from '../model/device/device.model.js'
import DeviceAlertRule from '../model/device/deviceAlertRule.model.js'
import DeviceStatusLog from '../model/device/deviceStatusLog.model.js'
import DataParameter from '../model/data/dataParameter.model.js'
import DeviceAlerts from '../model/device/deviceAlerts.model.js'
import DataLog from '../model/data/dataLog.model.js'
import DeviceAlertsView from '../model/device/deviceAlertsView.model.js'
import DeviceSubscription from '../model/device/deviceSubscription.model.js'
import { getIo } from '../../middleware/socket.js'
import DeviceEvents from '../model/device/deviceEvents.model.js'
import DataLastValue from '../model/data/dataLastValue.model.js'
import DeviceGroups from '../model/device/deviceGroups.model.js'
import DeviceCameras from '../model/device/deviceCameras.model.js'
import DeviceRadars from '../model/device/deviceRadars.model.js'
import DeviceRadarTargets from '../model/device/deviceRadarTargets.model.js'

export async function getDevices(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await Device.findAll({
			where: queryObject,
			attributes: { exclude: ['apiKeyHash'] },
			include: [
				'group',
				'cameras',
				'radars',
				{
					model: DataLastValue,
					as: 'lastValues',
					include: ['parameter'],
				},
				{
					model: DeviceStatusLog,
					as: 'statusLog',
					attributes: ['id', 'ipAddress', 'seenAt'],
				},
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

		return success(res, 'Devices fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDevice(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params
		const data = await Device.findByPk(deviceId, {
			attributes: { exclude: ['apiKeyHash'] },
			include: [
				'group',
				'cameras',
				'radars',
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
			return wrongValidation(res, 'Device not found.')
		}

		return success(res, 'Device fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDevice(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const {
			name,
			icon,
			description,
			serialNumber,
			isActive,
			deviceGroupId,
			location,
			hasCamera,
			hasRadar,
			hasSensor,
			hasCharts,
		} = req.body

		const user = req.user

		let apiKey
		let apiKeyHash
		let exists = true

		while (exists) {
			apiKey = crypto.randomBytes(32).toString('hex')
			apiKeyHash = await bcrypt.hash(apiKey, 10)

			const existing = await Device.findOne({
				where: { apiKeyHash },
				transaction: t,
			})

			exists = !!existing
		}

		if (deviceGroupId) {
			const deviceGroup = await DeviceGroups.findByPk(deviceGroupId)
			if (!deviceGroup) {
				if (t) await t.rollback()
				return wrongValidation(res, 'Device group not found.')
			}
		}

		const data = await Device.create(
			{
				name,
				icon,
				description,
				serialNumber,
				apiKeyHash: isActive ? apiKeyHash : null,
				isActive,
				deviceGroupId,
				location,
				hasCamera,
				hasRadar,
				hasSensor,
				hasCharts,
				createdById: user.id,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		const events = await DeviceEvents.create(
			{
				deviceId: data.id,
				type: 'DEVICE_CREATED',
				severity: 'info',
				message: 'Device created successfully.',
				metadata: { userId: user.id },
			},
			{ transaction: t }
		)

		if (!data || !events) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create device.')
		}

		await t.commit()
		return success(res, 'Device created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDevice(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceId } = req.params
		const {
			name,
			icon,
			description,
			serialNumber,
			isActive,
			deviceGroupId,
			location,
			hasCamera,
			hasRadar,
			hasSensor,
			hasCharts,
		} = req.body

		const user = req.user

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		if (deviceGroupId) {
			const deviceGroup = await DeviceGroups.findByPk(deviceGroupId)
			if (!deviceGroup) {
				return wrongValidation(res, 'Device group not found.')
			}
		}

		let eventsMessages = []

		if (device.name !== name) {
			eventsMessages.push(`Name changed from ${device.name} to ${name}`)
		}

		if (device.icon !== icon) {
			eventsMessages.push(`Icon changed from ${device.icon} to ${icon}`)
		}

		if (device.description !== description) {
			eventsMessages.push(
				`Description changed from ${device.description} to ${description}`
			)
		}

		if (device.serialNumber !== serialNumber) {
			eventsMessages.push(
				`Serial number changed from ${device.serialNumber} to ${serialNumber}`
			)
		}

		if (device.isActive !== isActive) {
			if (isActive) {
				eventsMessages.push(`Device activated`)
			} else {
				eventsMessages.push(`Device deactivated`)
			}
		}

		if (device.hasCamera !== hasCamera) {
			if (hasCamera) {
				eventsMessages.push(`Device camera enabled`)
			} else {
				eventsMessages.push(`Device camera disabled`)
			}
		}
		if (device.hasRadar !== hasRadar) {
			if (hasRadar) {
				eventsMessages.push(`Device radar enabled`)
			} else {
				eventsMessages.push(`Device radar disabled`)
			}
		}

		if (device.hasSensor !== hasSensor) {
			if (hasSensor) {
				eventsMessages.push(`Device sensor enabled`)
			} else {
				eventsMessages.push(`Device sensor disabled`)
			}
		}

		if (device.hasCharts !== hasCharts) {
			if (hasCharts) {
				eventsMessages.push(`Device charts enabled`)
			} else {
				eventsMessages.push(`Device charts disabled`)
			}
		}

		if (deviceGroupId && device.deviceGroupId !== deviceGroupId) {
			const oldDeviceGroup = await DeviceGroups.findByPk(
				device.deviceGroupId
			)
			eventsMessages.push(
				'Device group changed from ' +
					(oldDeviceGroup ? oldDeviceGroup.name : 'None') +
					' to ' +
					(deviceGroupId
						? (await DeviceGroups.findByPk(deviceGroupId)).name
						: 'None')
			)
		}

		if (location && device.location !== location) {
			eventsMessages.push(
				`Location changed from ${device.location} to ${location}`
			)
		}

		await device.update(
			{
				name,
				icon,
				description,
				serialNumber,
				isActive,
				deviceGroupId,
				location,
				hasCamera,
				hasRadar,
				hasSensor,
				hasCharts,
				apiKeyHash: isActive ? device.apiKeyHash : null,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		for (const message of eventsMessages) {
			await DeviceEvents.create(
				{
					deviceId: device.id,
					type: 'DEVICE_UPDATED',
					severity: 'info',
					message,
					metadata: { userId: user.id },
				},
				{ transaction: t }
			)
		}

		await t.commit()
		return success(res, 'Device updated successfully.', device)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function resetDeviceApiKey(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const user = req.user

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		let apiKey
		let apiKeyHash
		let exists = true

		while (exists) {
			apiKey = crypto.randomBytes(32).toString('hex')
			apiKeyHash = await bcrypt.hash(apiKey, 10)

			const existing = await Device.findOne({
				where: { apiKeyHash },
				transaction: t,
			})

			exists = !!existing
		}

		await device.update(
			{ apiKeyHash, updatedById: user.id },
			{ transaction: t }
		)

		await DeviceEvents.create(
			{
				deviceId: device.id,
				type: 'DEVICE_API_KEY_RESET',
				severity: 'info',
				message: 'Device API key reset successfully.',
				metadata: { userId: user.id },
			},
			{ transaction: t }
		)

		await t.commit()
		return success(res, 'Device API key reset successfully.', { apiKey })
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDevice(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params
		const device = await Device.findByPk(deviceId)

		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}
		await device.update({ apiKeyHash: null }, { transaction: t })

		await DeviceEvents.create(
			{
				deviceId: device.id,
				type: 'DEVICE_DELETED',
				severity: 'info',
				message: 'Device deleted successfully.',
				metadata: { userId: req.user.id },
			},
			{ transaction: t }
		)

		await device.destroy({ transaction: t })

		await t.commit()
		return success(res, 'Device deleted successfully.', device)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceAlertRules(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceAlertRule.findAll({
			where: queryObject,
			include: [
				{
					model: Device,
					attributes: ['id', 'name', 'serialNumber'],
					as: 'device',
				},
				{
					model: DataParameter,
					attributes: ['id', 'name'],
					as: 'parameter',
				},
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

		return success(res, 'Device alert rules fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceIdAlertRules(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DeviceAlertRule.findAll({
			where: { deviceId },
			include: [
				{
					model: Device,
					attributes: ['id', 'name', 'serialNumber'],
					as: 'device',
				},
				{
					model: DataParameter,
					attributes: ['id', 'name'],
					as: 'parameter',
				},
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

		return success(res, 'Device alert rules fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceAlertRule(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceAlertRuleId } = req.params
		const data = await DeviceAlertRule.findByPk(deviceAlertRuleId, {
			include: [
				{
					model: Device,
					attributes: ['id', 'name', 'serialNumber'],
					as: 'device',
				},
				{
					model: DataParameter,
					attributes: ['id', 'name'],
					as: 'parameter',
				},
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
			return wrongValidation(res, 'Device alert rule not found.')
		}

		return success(res, 'Device alert rule fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceAlertRule(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceId, parameterId, operator, value, enabled } = req.body

		const user = req.user

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		if (parameterId) {
			const parameter = await DataParameter.findByPk(parameterId)
			if (!parameter) {
				return wrongValidation(res, 'Parameter not found.')
			}
		}

		const data = await DeviceAlertRule.create(
			{
				deviceId,
				parameterId,
				operator,
				value,
				enabled,
				createdById: user.id,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		const event = await DeviceEvents.create(
			{
				deviceId,
				type: 'DEVICE_ALERT_RULE_CREATED',
				severity: 'info',
				message: 'Device alert rule created successfully.',
				metadata: { userId: user.id },
			},
			{ transaction: t }
		)

		if (!data || !event) {
			if (t) await t.rollback()
			return serviceUnavailable(
				res,
				'Failed to create device alert rule.'
			)
		}

		await t.commit()
		return success(res, 'Device alert rule created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceAlertRule(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceAlertRuleId } = req.params
		const { parameterId, operator, value, enabled } = req.body

		const user = req.user

		const parameter = await DataParameter.findByPk(parameterId)
		if (!parameter) {
			return wrongValidation(res, 'Parameter not found.')
		}

		const deviceAlertRule =
			await DeviceAlertRule.findByPk(deviceAlertRuleId)
		if (!deviceAlertRule) {
			return wrongValidation(res, 'Device alert rule not found.')
		}

		let eventMessages = []

		if (deviceAlertRule.parameterId !== parameterId) {
			const oldParameter = await DataParameter.findByPk(
				deviceAlertRule.parameterId
			)
			eventMessages.push(
				`Parameter changed from ${oldParameter.name} to ${parameter.name}`
			)
		}

		if (deviceAlertRule.operator !== operator) {
			eventMessages.push(
				`Operator changed from ${deviceAlertRule.operator} to ${operator}`
			)
		}

		if (deviceAlertRule.value !== value) {
			eventMessages.push(
				`Value changed from ${deviceAlertRule.value} to ${value}`
			)
		}

		if (deviceAlertRule.enabled !== enabled) {
			if (enabled) {
				eventMessages.push(`Device alert rule enabled`)
			} else {
				eventMessages.push(`Device alert rule disabled`)
			}
		}

		await deviceAlertRule.update(
			{ parameterId, operator, value, enabled, updatedById: user.id },
			{ transaction: t }
		)

		for (const message of eventMessages) {
			await DeviceEvents.create(
				{
					deviceId: deviceAlertRule.deviceId,
					type: 'DEVICE_ALERT_RULE_UPDATED',
					severity: 'info',
					message,
					metadata: { userId: user.id },
				},
				{ transaction: t }
			)
		}

		await t.commit()
		return success(
			res,
			'Device alert rule updated successfully.',
			deviceAlertRule
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceAlertRule(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceAlertRuleId } = req.params
		const deviceAlertRule =
			await DeviceAlertRule.findByPk(deviceAlertRuleId)

		if (!deviceAlertRule) {
			return wrongValidation(res, 'Device alert rule not found.')
		}

		await deviceAlertRule.destroy({ transaction: t })

		await DeviceEvents.create(
			{
				deviceId: deviceAlertRule.deviceId,
				type: 'DEVICE_ALERT_RULE_DELETED',
				severity: 'info',
				message: 'Device alert rule deleted successfully.',
				metadata: { userId: req.user.id },
			},
			{ transaction: t }
		)

		await t.commit()
		return success(
			res,
			'Device alert rule deleted successfully.',
			deviceAlertRule
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceStatusLogs(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceStatusLog.findAll({
			where: queryObject,
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		return success(res, 'Device status logs fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceIdStatusLogs(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DeviceStatusLog.findAll({
			where: { deviceId },
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		return success(res, 'Device status logs fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceStatusLog(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceStatusLogId } = req.params
		const data = await DeviceStatusLog.findByPk(deviceStatusLogId, {
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		if (!data) {
			return wrongValidation(res, 'Device status log not found.')
		}

		return success(res, 'Device status log fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceIdStatusLog(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const data = await DeviceStatusLog.findOne({
			where: { deviceId },
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		if (!data) {
			return wrongValidation(res, 'Device status log not found.')
		}

		return success(res, 'Device status log fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceStatusLog(req, res) {
	let t = await sequelize.transaction()
	try {
		const { deviceId } = req.params
		const { apiKey } = req.body

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const isApiKeyValid = await bcrypt.compare(apiKey, device.apiKeyHash)
		if (!isApiKeyValid) {
			return unauthorized(res, 'Invalid API key.')
		}

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { ipAddress, swVersion, hwVersion, uptime, rssi, seenAt } =
			req.body

		const statusLog = await DeviceStatusLog.findOne({ where: { deviceId } })

		let data = null
		if (statusLog) {
			if (statusLog.ipAddress !== ipAddress) {
				await DeviceEvents.create(
					{
						deviceId,
						type: 'IP_ADDRESS_CHANGED',
						severity: 'warning',
						message: `IP address changed from ${statusLog.ipAddress} to ${ipAddress}`,
						metadata: {},
					},
					{ transaction: t }
				)
			}

			if (statusLog.swVersion !== swVersion) {
				await DeviceEvents.create(
					{
						deviceId,
						type: 'FIRMWARE_VERSION_CHANGED',
						severity: 'info',
						message: `Firmware version changed from ${statusLog.swVersion} to ${swVersion}`,
						metadata: {},
					},
					{ transaction: t }
				)
			}

			if (statusLog.hwVersion !== hwVersion) {
				await DeviceEvents.create(
					{
						deviceId,
						type: 'HARDWARE_VERSION_CHANGED',
						severity: 'info',
						message: `Hardware version changed from ${statusLog.hwVersion} to ${hwVersion}`,
						metadata: {},
					},
					{ transaction: t }
				)
			}

			if (statusLog.uptime > uptime) {
				await DeviceEvents.create(
					{
						deviceId,
						type: 'UPTIME_RESET_DETECTED',
						severity: 'warning',
						message: `Uptime reset detected from ${statusLog.uptime} to ${uptime}`,
						metadata: {},
					},
					{ transaction: t }
				)
			}

			if (rssi < -80) {
				await DeviceEvents.create(
					{
						deviceId,
						type: 'WEAK_RSSI',
						severity: 'info',
						message: `RSSI changed from ${statusLog.rssi} to ${rssi}`,
						metadata: {},
					},
					{ transaction: t }
				)
			}

			data = await statusLog.update(
				{ ipAddress, swVersion, hwVersion, uptime, rssi, seenAt },
				{ transaction: t }
			)
		} else {
			data = await DeviceStatusLog.create(
				{
					deviceId,
					ipAddress,
					swVersion,
					hwVersion,
					uptime,
					rssi,
					seenAt,
				},
				{ transaction: t }
			)
		}

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(
				res,
				'Failed to create device status log.'
			)
		}

		await t.commit()
		let io
		try {
			io = getIo()
		} catch {
			io = null
		}
		if (io) io.sockets.emit(`status_update_${deviceId}`, 'refresh')
		return success(res, 'Device status log created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceStatusLog(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceStatusLogId } = req.params
		const { ipAddress, swVersion, hwVersion, uptime, rssi, seenAt } =
			req.body

		const deviceStatusLog =
			await DeviceStatusLog.findByPk(deviceStatusLogId)
		if (!deviceStatusLog) {
			return wrongValidation(res, 'Device status log not found.')
		}

		await deviceStatusLog.update(
			{ ipAddress, swVersion, hwVersion, uptime, rssi, seenAt },
			{ transaction: t }
		)

		await t.commit()
		return success(
			res,
			'Device status log updated successfully.',
			deviceStatusLog
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceStatusLog(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceStatusLogId } = req.params
		const deviceStatusLog =
			await DeviceStatusLog.findByPk(deviceStatusLogId)

		if (!deviceStatusLog) {
			return wrongValidation(res, 'Device status log not found.')
		}

		await deviceStatusLog.destroy({ transaction: t })

		await t.commit()
		return success(
			res,
			'Device status log deleted successfully.',
			deviceStatusLog
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceAlerts(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceAlerts.findAll({
			where: queryObject,
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
				'dataLog',
				'deviceAlertRule',
			],
		})

		return success(res, 'Device alerts fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceIdAlerts(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DeviceAlerts.findAll({
			where: { deviceId },
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
				'dataLog',
				'deviceAlertRule',
			],
		})

		return success(res, 'Device alerts fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceIdAlertsView(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const user = req.user

		const data = await DeviceAlertsView.findAll({
			where: { deviceId, userId: user.id },
		})

		return success(res, 'Device alerts fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceAlert(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceAlertId } = req.params
		const data = await DeviceAlerts.findByPk(deviceAlertId, {
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
				'dataLog',
				'deviceAlertRule',
			],
		})

		if (!data) {
			return wrongValidation(res, 'Device alert not found.')
		}

		return success(res, 'Device alert fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceIdAlert(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const data = await DeviceAlerts.findOne({
			where: { deviceId },
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
				'dataLog',
				'deviceAlertRule',
			],
		})

		if (!data) {
			return wrongValidation(res, 'Device alert not found.')
		}

		return success(res, 'Device alert fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceAlert(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceId, deviceAlertRuleId, dataLogId, isReaded } = req.body

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const deviceAlertRule =
			await DeviceAlertRule.findByPk(deviceAlertRuleId)
		if (!deviceAlertRule) {
			return wrongValidation(res, 'Device alert rule not found.')
		}

		const dataLog = await DataLog.findByPk(dataLogId)
		if (!dataLog) {
			return wrongValidation(res, 'Data log not found.')
		}

		const user = req.user

		const data = await DeviceAlerts.create(
			{
				deviceId,
				deviceAlertRuleId,
				dataLogId,
				userId: user.id,
				isReaded,
				notifiedAt: new Date(),
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create device alert.')
		}

		await t.commit()
		return success(res, 'Device alert created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceAlert(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceAlertId } = req.params
		const { isReaded } = req.body

		const deviceAlert = await DeviceAlerts.findByPk(deviceAlertId)
		if (!deviceAlert) {
			return wrongValidation(res, 'Device alert not found.')
		}

		await deviceAlert.update({ isReaded }, { transaction: t })

		await t.commit()
		return success(res, 'Device alert updated successfully.', deviceAlert)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceAlert(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceAlertId } = req.params
		const deviceAlert = await DeviceAlerts.findByPk(deviceAlertId)

		if (!deviceAlert) {
			return wrongValidation(res, 'Device alert not found.')
		}

		await deviceAlert.destroy({ transaction: t })

		await t.commit()
		return success(res, 'Device alert deleted successfully.', deviceAlert)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceSubscriptions(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceSubscription.findAll({
			where: queryObject,
		})

		return success(res, 'Device subscriptions fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceSubscription(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceId } = req.params

		const user = req.user

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const data = await DeviceSubscription.create(
			{
				deviceId,
				userId: user.id,
			},
			{ transaction: t }
		)

		const event = await DeviceEvents.create(
			{
				deviceId: device.id,
				type: 'DEVICE_SUBSCRIPTION_CREATED',
				severity: 'info',
				message: 'Device subscription created successfully.',
				metadata: { userId: req.user.id },
			},
			{ transaction: t }
		)

		if (!data || !event) {
			if (t) await t.rollback()
			return serviceUnavailable(
				res,
				'Failed to create device subscription.'
			)
		}

		await t.commit()
		return success(res, 'Device subscription created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceSubscription(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params
		const user = req.user

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const deviceSubscription = await DeviceSubscription.findOne({
			where: { deviceId, userId: user.id },
		})

		if (!deviceSubscription) {
			return wrongValidation(res, 'Device subscription not found.')
		}

		await deviceSubscription.destroy({ transaction: t })

		const event = await DeviceEvents.create(
			{
				deviceId: device.id,
				type: 'DEVICE_SUBSCRIPTION_DELETED',
				severity: 'info',
				message: 'Device subscription deleted successfully.',
				metadata: { userId: req.user.id },
			},
			{ transaction: t }
		)

		if (!event) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create device event.')
		}

		await t.commit()
		return success(
			res,
			'Device subscription deleted successfully.',
			deviceSubscription
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceEvents(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceEvents.findAll({
			where: queryObject,
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		return success(res, 'Device events fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceIdEvents(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DeviceEvents.findAll({
			where: { deviceId },
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		return success(res, 'Device events fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceEvent(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceEventId } = req.params
		const data = await DeviceEvents.findByPk(deviceEventId, {
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		if (!data) {
			return wrongValidation(res, 'Device event not found.')
		}

		return success(res, 'Device event fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceIdEvent(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const data = await DeviceEvents.findOne({
			where: { deviceId },
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		if (!data) {
			return wrongValidation(res, 'Device event not found.')
		}

		return success(res, 'Device event fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceEvent(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceId, type, severity, message, metadata } = req.body

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const data = await DeviceEvents.create(
			{
				deviceId,
				type,
				severity,
				message,
				metadata,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create device event.')
		}

		await t.commit()
		return success(res, 'Device event created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceEvent(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceEventId } = req.params

		const { type, severity, message, metadata } = req.body

		const deviceEvent = await DeviceEvents.findByPk(deviceEventId)
		if (!deviceEvent) {
			return wrongValidation(res, 'Device event not found.')
		}

		await deviceEvent.update(
			{ type, severity, message, metadata },
			{ transaction: t }
		)

		await t.commit()
		return success(res, 'Device event updated successfully.', deviceEvent)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceEvent(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceEventId } = req.params
		const deviceEvent = await DeviceEvents.findByPk(deviceEventId)

		if (!deviceEvent) {
			return wrongValidation(res, 'Device event not found.')
		}

		await deviceEvent.destroy({ transaction: t })

		await t.commit()
		return success(res, 'Device event deleted successfully.', deviceEvent)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceGroups(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceGroups.findAll({
			where: queryObject,
			include: [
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
		return success(res, 'Device groups fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceGroup(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceGroupId } = req.params
		const data = await DeviceGroups.findByPk(deviceGroupId, {
			include: [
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
			return wrongValidation(res, 'Device group not found.')
		}

		return success(res, 'Device group fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceGroup(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(
			req,
			'devices_groups',
			'WRITE'
		)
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

		const user = req.user

		const data = await DeviceGroups.create(
			{
				name,
				description,
				createdById: user.id,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create device group.')
		}

		await t.commit()
		return success(res, 'Device group created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceGroup(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(
			req,
			'devices_groups',
			'WRITE'
		)
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceGroupId } = req.params
		const { name, description } = req.body

		const user = req.user

		const deviceGroup = await DeviceGroups.findByPk(deviceGroupId)
		if (!deviceGroup) {
			return wrongValidation(res, 'Device group not found.')
		}

		await deviceGroup.update(
			{
				name,
				description,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		await t.commit()
		return success(res, 'Device group updated successfully.', deviceGroup)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceGroup(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(
			req,
			'devices_groups',
			'DELETE'
		)
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceGroupId } = req.params
		const deviceGroup = await DeviceGroups.findByPk(deviceGroupId)

		if (!deviceGroup) {
			return wrongValidation(res, 'Device group not found.')
		}

		await deviceGroup.destroy({ transaction: t })

		await t.commit()
		return success(res, 'Device group deleted successfully.', deviceGroup)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function backendTest(req, res) {
	try {
		const { deviceId } = req.params
		const { apiKey } = req.body
		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		if (!device.apiKeyHash) {
			return unauthorized(res, 'Device is not active.')
		}

		const isApiKeyValid = await bcrypt.compare(apiKey, device.apiKeyHash)
		if (!isApiKeyValid) {
			return unauthorized(res, 'Invalid API key.')
		}

		return success(res, 'Data log created successfully.')
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function generateSerialNumber(req, res) {
	try {
		const uid = await generateSerial()
		return success(res, 'Serial number generated successfully.', { uid })
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

async function generateSerial(attempt = 0) {
	const maxAttempts = 100
	if (attempt >= maxAttempts) {
		throw new Error(
			'Failed to generate unique serial number after maximum attempts'
		)
	}
	const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
	const serialNumber = crypto.randomUUID().replace(/-/g, '').toUpperCase()
	let serial = ''
	for (let i = 0; i < 16; i++) {
		serial += chars.charAt(
			parseInt(serialNumber.substring(i * 2, i * 2 + 2), 16) %
				chars.length
		)
	}

	const devices = await Device.findOne({ where: { serialNumber: serial } })
	if (devices) {
		return await generateSerial(attempt + 1)
	}
	return serial
}

export async function registerDevice(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const {
			name,
			description,
			serialNumber: providedSerialNumber,
		} = req.body

		const user = req.user

		let serialNumber = providedSerialNumber
		if (!serialNumber) {
			serialNumber = await generateSerial()
		}

		let apiKey
		let apiKeyHash
		let exists = true

		while (exists) {
			apiKey = crypto.randomBytes(32).toString('hex')
			apiKeyHash = await bcrypt.hash(apiKey, 10)

			const existing = await Device.findOne({
				where: { apiKeyHash },
				transaction: t,
			})

			exists = !!existing
		}

		const data = await Device.create(
			{
				name,
				description,
				serialNumber,
				apiKeyHash: apiKeyHash,
				isActive: 1,
				createdById: user.id,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		const events = await DeviceEvents.create(
			{
				deviceId: data.id,
				type: 'DEVICE_CREATED',
				severity: 'info',
				message: 'Device created successfully.',
				metadata: { userId: user.id },
			},
			{ transaction: t }
		)

		if (!data || !events) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create device.')
		}
		const responseData = {
			id: data.id,
			apiKey,
		}

		await t.commit()
		return success(res, 'Device created successfully.', responseData)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceCameras(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceCameras.findAll({
			where: { ...queryObject, deviceId },
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		return success(res, 'Device cameras fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceCamera(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceCameraId } = req.params
		const data = await DeviceCameras.findByPk(deviceCameraId, {
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
			],
		})

		if (!data) {
			return wrongValidation(res, 'Device camera not found.')
		}

		return success(res, 'Device camera fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceCamera(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceId, enabled, streamType, streamUrl, snapshotUrl } =
			req.body

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const data = await DeviceCameras.create(
			{
				deviceId,
				enabled,
				streamType,
				streamUrl,
				snapshotUrl,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create device camera.')
		}

		await t.commit()
		return success(res, 'Device camera created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceCamera(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceCameraId } = req.params
		const { enabled, streamType, streamUrl, snapshotUrl } = req.body

		const deviceCamera = await DeviceCameras.findByPk(deviceCameraId)
		if (!deviceCamera) {
			return wrongValidation(res, 'Device camera not found.')
		}

		await deviceCamera.update(
			{ enabled, streamType, streamUrl, snapshotUrl },
			{ transaction: t }
		)

		await t.commit()
		return success(res, 'Device camera updated successfully.', deviceCamera)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceCameraSnapshot(req, res) {
	try {
		const { deviceId, deviceCameraId } = req.params
		const { apiKey } = req.body

		const device = await Device.findByPk(deviceId)

		if (!device) {
			if (req.file) deleteFile(req.file.path)
			return wrongValidation(res, 'Device not found.')
		}

		if (!device.isActive || !device.apiKeyHash) {
			if (req.file) deleteFile(req.file.path)
			return unauthorized(res, 'Device is not active.')
		}

		const isApiKeyValid = await bcrypt.compare(apiKey, device.apiKeyHash)

		if (!isApiKeyValid) {
			if (req.file) deleteFile(req.file.path)
			return unauthorized(res, 'Invalid API key.')
		}

		if (!device.hasCamera) {
			if (req.file) deleteFile(req.file.path)
			return wrongValidation(res, 'Device does not have camera enabled.')
		}

		const deviceCamera = await DeviceCameras.findOne({
			where: {
				id: deviceCameraId,
				deviceId,
			},
		})

		if (!deviceCamera) {
			if (req.file) deleteFile(req.file.path)
			return wrongValidation(res, 'Device camera not found.')
		}

		if (!req.file) {
			return wrongValidation(res, 'Snapshot file is required.')
		}

		const t = await sequelize.transaction()

		try {
			const oldSnapshotUrl = deviceCamera.snapshotUrl
			const snapshotUrl = req.file.path.replace(/\\/g, '/')

			await deviceCamera.update(
				{
					snapshotUrl,
					streamType: 'local',
				},
				{ transaction: t }
			)

			await t.commit()

			if (oldSnapshotUrl && oldSnapshotUrl !== snapshotUrl) {
				await deleteFile(oldSnapshotUrl)
			}

			let io
			try {
				io = getIo()
			} catch {
				io = null
			}

			if (io) io.sockets.emit(`camera_frame_${deviceId}`, 'refresh')

			return success(
				res,
				'Device camera snapshot updated successfully.',
				deviceCamera
			)
		} catch (err) {
			await t.rollback()

			if (req.file) {
				deleteFile(req.file.path)
			}

			return internalServerError(res, 'Error has occured.', err)
		}
	} catch (err) {
		if (req.file) {
			deleteFile(req.file.path)
		}

		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceCamera(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceCameraId } = req.params
		const deviceCamera = await DeviceCameras.findByPk(deviceCameraId)

		if (!deviceCamera) {
			return wrongValidation(res, 'Device camera not found.')
		}

		let t = await sequelize.transaction()
		try {
			if (deviceCamera.snapshotUrl) {
				try {
					deleteFile(deviceCamera.snapshotUrl)
				} catch (err) {
					console.log(err)
				}
			}

			await deviceCamera.destroy({ transaction: t })

			await t.commit()
			return success(
				res,
				'Device camera deleted successfully.',
				deviceCamera
			)
		} catch (err) {
			if (t) await t.rollback()
			return internalServerError(res, 'Error has occured.', err)
		}
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceRadars(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceRadars.findAll({
			where: { ...queryObject, deviceId },
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
				{ model: DeviceRadarTargets, as: 'targets' },
			],
		})

		return success(res, 'Device radars fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceRadar(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceRadarId } = req.params
		const data = await DeviceRadars.findByPk(deviceRadarId, {
			include: [
				{ model: Device, attributes: ['id', 'name'], as: 'device' },
				{ model: DeviceRadarTargets, as: 'targets' },
			],
		})

		if (!data) {
			return wrongValidation(res, 'Device radar not found.')
		}

		return success(res, 'Device radar fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceRadar(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const {
			deviceId,
			enabled,
			radarType,
			mqttTopic,
			maxDistance,
			angleRange,
			positionX,
			positionY,
			rotationDeg,
			config,
		} = req.body

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const data = await DeviceRadars.create(
			{
				deviceId,
				enabled,
				radarType,
				maxDistance,
				angleRange,
				positionX,
				positionY,
				rotationDeg,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create device radar.')
		}

		await t.commit()
		return success(res, 'Device radar created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceRadar(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceRadarId } = req.params
		const {
			enabled,
			radarType,
			maxDistance,
			angleRange,
			positionX,
			positionY,
			rotationDeg,
		} = req.body

		const deviceRadar = await DeviceRadars.findByPk(deviceRadarId)
		if (!deviceRadar) {
			return wrongValidation(res, 'Device radar not found.')
		}

		await deviceRadar.update(
			{
				enabled,
				radarType,
				maxDistance,
				angleRange,
				positionX,
				positionY,
				rotationDeg,
			},
			{ transaction: t }
		)

		await t.commit()
		return success(res, 'Device radar updated successfully.', deviceRadar)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceRadar(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceRadarId } = req.params
		const deviceRadar = await DeviceRadars.findByPk(deviceRadarId)

		if (!deviceRadar) {
			return wrongValidation(res, 'Device radar not found.')
		}

		await deviceRadar.destroy({ transaction: t })

		await t.commit()
		return success(res, 'Device radar deleted successfully.', deviceRadar)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceRadarTargets(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceRadarId } = req.params

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DeviceRadarTargets.findAll({
			where: { ...queryObject, deviceRadarId },
		})

		return success(res, 'Device radar targets fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDeviceRadarTarget(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceRadarId } = req.params
		const data = await DeviceRadarTargets.findByPk(deviceRadarId, {})

		if (!data) {
			return wrongValidation(res, 'Device radar target not found.')
		}

		return success(res, 'Device radar target fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDeviceRadarTarget(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const {
			deviceRadarId,
			targetNumber,
			x,
			y,
			speed,
			distance,
			resolution,
		} = req.body

		const deviceRadar = await DeviceRadars.findByPk(deviceRadarId)
		if (!deviceRadar) {
			return wrongValidation(res, 'Device radar not found.')
		}

		const data = await DeviceRadarTargets.create(
			{
				deviceRadarId,
				targetNumber,
				x,
				y,
				speed,
				distance,
				resolution,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(
				res,
				'Failed to create device radar target.'
			)
		}

		await t.commit()
		return success(res, 'Device radar target created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDeviceRadarTarget(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { deviceRadarTargetId } = req.params
		const { targetNumber, x, y, speed, distance, resolution } = req.body

		const deviceRadarTarget =
			await DeviceRadarTargets.findByPk(deviceRadarTargetId)
		if (!deviceRadarTarget) {
			return wrongValidation(res, 'Device radar target not found.')
		}

		await deviceRadarTarget.update(
			{
				targetNumber,
				x,
				y,
				speed,
				distance,
				resolution,
			},
			{ transaction: t }
		)

		await t.commit()
		return success(
			res,
			'Device radar target updated successfully.',
			deviceRadarTarget
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceRadarTarget(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceRadarTargetId } = req.params
		const deviceRadarTarget =
			await DeviceRadarTargets.findByPk(deviceRadarTargetId)

		if (!deviceRadarTarget) {
			return wrongValidation(res, 'Device radar target not found.')
		}

		await deviceRadarTarget.destroy({ transaction: t })

		await t.commit()
		return success(
			res,
			'Device radar target deleted successfully.',
			deviceRadarTarget
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDeviceRadarTargetBulk(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'devices', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceRadarId } = req.params
		const deviceRadarTarget = await DeviceRadarTargets.findAll({
			where: { deviceRadarId },
		})

		if (!deviceRadarTarget || deviceRadarTarget.length === 0) {
			return wrongValidation(res, 'Device radar targets not found.')
		}

		await DeviceRadarTargets.destroy({
			where: { deviceRadarId },
			transaction: t,
		})

		await t.commit()
		return success(
			res,
			'Device radar targets deleted successfully.',
			deviceRadarTarget
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

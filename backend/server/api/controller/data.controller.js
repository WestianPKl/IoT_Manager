import sequelize from '../../util/database.js'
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
import { permissionCheck } from './admin.controller.js'
import DataParameter from '../model/data/dataParameter.model.js'
import DataLog from '../model/data/dataLog.model.js'
import DataLastValue from '../model/data/dataLastValue.model.js'
import Device from '../model/device/device.model.js'
import DataLogView from '../model/data/dataLogView.model.js'
import DeviceAlertRule from '../model/device/deviceAlertRule.model.js'
import DeviceAlerts from '../model/device/deviceAlerts.model.js'
import ExcelJS from 'exceljs'
import DeviceSubscription from '../model/device/deviceSubscription.model.js'
import { generateMail } from '../../util/nodemailer.js'
import bcrypt from 'bcryptjs'
import { getIo } from '../../middleware/socket.js'
import { Op } from 'sequelize'
import DeviceEvents from '../model/device/deviceEvents.model.js'

const ALERT_COOLDOWN_MINUTES = 10

export async function getDataParameters(req, res) {
	try {
		const hasPermission = await permissionCheck(
			req,
			'data_parameters',
			'READ'
		)
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DataParameter.findAll({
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

		return success(res, 'Data parameters fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataParameter(req, res) {
	try {
		const hasPermission = await permissionCheck(
			req,
			'data_parameters',
			'READ'
		)
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { dataParameterId } = req.params
		const data = await DataParameter.findByPk(dataParameterId, {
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
			return wrongValidation(res, 'Data parameter not found.')
		}

		return success(res, 'Data parameter fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDataParameter(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(
			req,
			'data_parameters',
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

		const {
			key,
			name,
			description,
			unit,
			dataType,
			isVisible,
			icon,
			color,
			displayOrder,
			decimalPlaces,
		} = req.body

		const user = req.user

		const data = await DataParameter.create(
			{
				key,
				name,
				description,
				unit,
				dataType,
				isVisible: isVisible ?? true,
				icon: icon ?? null,
				color: color ?? null,
				displayOrder: displayOrder ?? 0,
				decimalPlaces: decimalPlaces ?? 0,
				createdById: user.id,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create data parameter.')
		}

		await t.commit()
		return success(res, 'Data parameter created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDataParameter(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(
			req,
			'data_parameters',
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

		const { dataParameterId } = req.params
		const {
			key,
			name,
			description,
			unit,
			dataType,
			isVisible,
			icon,
			color,
			displayOrder,
			decimalPlaces,
		} = req.body

		const user = req.user

		const dataParameter = await DataParameter.findByPk(dataParameterId)
		if (!dataParameter) {
			return wrongValidation(res, 'Data parameter not found.')
		}

		await dataParameter.update(
			{
				key,
				name,
				description,
				unit,
				dataType,
				isVisible,
				icon,
				color,
				displayOrder,
				decimalPlaces,
				updatedById: user.id,
			},
			{ transaction: t }
		)

		await t.commit()
		return success(
			res,
			'Data parameter updated successfully.',
			dataParameter
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDataParameter(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(
			req,
			'data_parameters',
			'DELETE'
		)
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { dataParameterId } = req.params
		const dataParameter = await DataParameter.findByPk(dataParameterId)

		if (!dataParameter) {
			return wrongValidation(res, 'Data parameter not found.')
		}

		await dataParameter.destroy({ transaction: t })

		await t.commit()
		return success(
			res,
			'Data parameter deleted successfully.',
			dataParameter
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataLogs(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DataLog.findAll({
			where: queryObject,
			include: [
				{
					model: Device,
					as: 'device',
					attributes: ['id', 'name', 'serialNumber'],
				},
				{
					model: DataParameter,
					as: 'parameter',
					attributes: [
						'id',
						'key',
						'name',
						'description',
						'unit',
						'dataType',
						'isVisible',
						'icon',
						'color',
						'displayOrder',
						'decimalPlaces',
					],
				},
			],
		})

		return success(res, 'Data logs fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataIdLogs(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DataLog.findAll({
			where: { deviceId },
			include: [
				{
					model: Device,
					as: 'device',
					attributes: ['id', 'name', 'serialNumber'],
				},
				{
					model: DataParameter,
					as: 'parameter',
					attributes: [
						'id',
						'key',
						'name',
						'description',
						'unit',
						'dataType',
						'isVisible',
						'icon',
						'color',
						'displayOrder',
						'decimalPlaces',
					],
				},
			],
		})

		return success(res, 'Data logs fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataIdLogsView(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DataLogView.findAll({
			where: { deviceId },
		})
		return success(res, 'Data logs fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataIdExcel(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DataLogView.findAll({
			where: { deviceId },
		})

		const workbook = new ExcelJS.Workbook()
		const worksheet = workbook.addWorksheet('Data Logs')

		worksheet.columns = [
			{ header: 'Date and time', key: 'recordedAt', width: 20 },
			{ header: 'Parameter Name', key: 'parameterName', width: 20 },
			{ header: 'Value', key: 'value', width: 15 },
			{ header: 'Device ID', key: 'deviceId', width: 15 },
			{ header: 'Unit', key: 'unit', width: 10 },
		]

		data.forEach((item) => {
			worksheet.addRow(item)
		})

		await workbook.xlsx.write(res)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataIdPdfReport(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DataLog.findAll({
			where: { deviceId },
			include: [
				{
					model: Device,
					as: 'device',
					attributes: ['id', 'name', 'serialNumber'],
				},
				{
					model: DataParameter,
					as: 'parameter',
					attributes: [
						'id',
						'key',
						'name',
						'description',
						'unit',
						'dataType',
						'isVisible',
						'icon',
						'color',
						'displayOrder',
						'decimalPlaces',
					],
				},
			],
		})

		const htmlPdf = `<!DOCTYPE html>
		<html>
		<head>
			<meta charset="utf-8">
			<title>Data Logs Report</title>
			<style>
				body {
					font-family: Arial, sans-serif;
					margin: 20px;
					}
					h1 {
					text-align: center;
					margin-bottom: 20px;
					}
					table {
					width: 100%;
					border-collapse: collapse;
					}
					th, td {
					border: 1px solid #ddd;
					padding: 8px;
					}
					th {
					background-color: #f2f2f2;
					text-align: left;
					}
			</style>
		</head>
		</html>`

		let browser

		browser = await puppeteer.launch({
			headless: true,
		})

		const page = await browser.newPage()

		await page.setContent(html, {
			waitUntil: 'networkidle0',
		})

		await page.emulateMediaType('screen')

		const pdfBuffer = await page.pdf({
			format: 'A4',
			printBackground: true,
			displayHeaderFooter: true,
			headerTemplate: `<div></div>`,
			footerTemplate: `
				<div style="font-size:10px; width:100%; text-align:center; color:#6b7280;">
				Strona <span class="pageNumber"></span> / <span class="totalPages"></span>
				</div>
			`,
			margin: {
				top: '20mm',
				right: '15mm',
				bottom: '20mm',
				left: '15mm',
			},
		})

		res.setHeader('Content-Type', 'application/pdf')
		res.setHeader(
			'Content-Disposition',
			'attachment; filename="iot-report.pdf"'
		)

		res.send(pdfBuffer)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	} finally {
		if (browser) {
			await browser.close()
		}
	}
}

export async function getDataLog(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { dataLogId } = req.params
		const data = await DataLog.findByPk(dataLogId, {
			include: [
				{
					model: Device,
					as: 'device',
					attributes: ['id', 'name', 'serialNumber'],
				},
				{
					model: DataParameter,
					as: 'parameter',
					attributes: [
						'id',
						'key',
						'name',
						'description',
						'unit',
						'dataType',
						'isVisible',
						'icon',
						'color',
						'displayOrder',
						'decimalPlaces',
					],
				},
			],
		})

		if (!data) {
			return wrongValidation(res, 'Data log not found.')
		}

		return success(res, 'Data log fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDataLog(req, res) {
	let t = await sequelize.transaction()
	try {
		const { deviceId } = req.params
		const { apiKey } = req.body

		const device = await Device.findByPk(deviceId)
		if (!device) {
			await t.rollback()
			return wrongValidation(res, 'Device not found.')
		}

		if (!device.apiKeyHash) {
			await t.rollback()
			return unauthorized(res, 'Device is not active.')
		}

		const isApiKeyValid = await bcrypt.compare(apiKey, device.apiKeyHash)
		if (!isApiKeyValid) {
			await DeviceEvents.create(
				{
					deviceId,
					type: 'DEVICE_AUTH_FAILED',
					severity: 'error',
					message:
						'Unauthorized access attempt with invalid API key.',
					metadata: { ip: req.ip },
				},
				{ transaction: t }
			)
			await t.commit()
			return unauthorized(res, 'Invalid API key.')
		}

		const errors = validationResult(req)

		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { parameterKey, value, recordedAt } = req.body

		const parameter = await DataParameter.findOne({
			where: { key: parameterKey },
		})
		if (!parameter) {
			return wrongValidation(res, 'Data parameter not found.')
		}

		const data = await DataLog.create(
			{
				deviceId,
				parameterId: parameter.id,
				value,
				recordedAt,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create data log.')
		}

		const lastValue = await DataLastValue.findOne({
			where: { deviceId, parameterId: parameter.id },
		})
		if (lastValue) {
			await lastValue.update(
				{
					value,
					dataLogId: data.id,
					recordedAt,
				},
				{ transaction: t }
			)
		} else {
			await DataLastValue.create(
				{
					deviceId,
					parameterId: parameter.id,
					value,
					dataLogId: data.id,
					recordedAt,
				},
				{ transaction: t }
			)
		}

		const alertRules = await DeviceAlertRule.findAll({
			where: { deviceId, parameterId: parameter.id, enabled: true },
		})

		const subscriptions = await DeviceSubscription.findAll({
			where: { deviceId },
		})
		const subscribedUserIds = [
			...new Set(subscriptions.map((s) => s.userId)),
		]

		const subscribedUsers =
			subscribedUserIds.length > 0
				? await Users.findAll({
						where: { id: subscribedUserIds },
						attributes: ['id', 'email'],
					})
				: []

		let createdAlerts = false
		const cooldownFrom = new Date(
			Date.now() - ALERT_COOLDOWN_MINUTES * 60 * 1000
		)
		for (const rule of alertRules) {
			if (
				evaluateAlertRule(
					rule.operator,
					value,
					rule.value,
					parameter.dataType
				)
			) {
				for (const user of subscribedUsers) {
					const recentAlert = await DeviceAlerts.findOne({
						where: {
							deviceId: device.id,
							deviceAlertRuleId: rule.id,
							userId: user.id,
							notifiedAt: {
								[Op.gte]: cooldownFrom,
							},
						},
						order: [['notifiedAt', 'DESC']],
						transaction: t,
					})
					if (recentAlert) {
						continue
					}
					await DeviceAlerts.create(
						{
							deviceId,
							deviceAlertRuleId: rule.id,
							dataLogId: data.id,
							userId: user.id,
							isReaded: false,
							notifiedAt: new Date(),
						},
						{ transaction: t }
					)
					createdAlerts = true
					const alertEmailContent = `
						<h2 style="margin:0 0 10px;font-size:22px;font-weight:700;color:#111827;">Device Alert Triggered</h2>
						<p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">An alert rule has been triggered on one of your monitored devices. Here are the details:</p>

						<table cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-bottom:24px;">
						  <tr style="background:#f9fafb;">
						    <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#374151;border-bottom:1px solid #e5e7eb;width:38%;">Device</td>
						    <td style="padding:11px 16px;font-size:13px;color:#111827;border-bottom:1px solid #e5e7eb;">${device.name}</td>
						  </tr>
						  <tr>
						    <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#374151;border-bottom:1px solid #e5e7eb;">Parameter</td>
						    <td style="padding:11px 16px;font-size:13px;color:#111827;border-bottom:1px solid #e5e7eb;">${parameter.name}</td>
						  </tr>
						  <tr style="background:#f9fafb;">
						    <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#374151;border-bottom:1px solid #e5e7eb;">Recorded Value</td>
						    <td style="padding:11px 16px;font-size:13px;color:#111827;border-bottom:1px solid #e5e7eb;">${value}${parameter.unit ? '&nbsp;' + parameter.unit : ''}</td>
						  </tr>
						  <tr>
						    <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#374151;">Alert Rule</td>
						    <td style="padding:11px 16px;font-size:13px;color:#111827;">${rule.operator}&nbsp;${rule.value}</td>
						  </tr>
						</table>

						<table cellpadding="0" cellspacing="0" role="presentation" style="width:100%;">
						  <tr>
						    <td style="background:#fef3c7;border:1px solid #fde68a;border-radius:8px;padding:14px 16px;">
						      <p style="margin:0;font-size:13px;color:#92400e;line-height:1.6;">
						        &#x26A0;&#xFE0F;&nbsp; Please review your device and take appropriate action if necessary.
						      </p>
						    </td>
						  </tr>
						</table>
					`
					if (process.env.NODE_ENV === 'production') {
						generateMail(
							user.email,
							'Device Alert Notification',
							alertEmailContent
						)
					} else {
						generateMail(
							user.email,
							'Device Alert Notification',
							alertEmailContent
						)
					}
				}
				if (createdAlerts) {
					let io
					try {
						io = getIo()
					} catch {
						io = null
					}
					if (io) io.sockets.emit('device_alerts', 'refresh')
				}
			}
		}

		await t.commit()
		return success(res, 'Data log created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export function evaluateAlertRule(operator, logValue, ruleValue, dataType) {
	let a = logValue
	let b = ruleValue

	if (dataType === 'number') {
		a = parseFloat(logValue)
		b = parseFloat(ruleValue)
		if (isNaN(a) || isNaN(b)) return false
	} else if (dataType === 'boolean') {
		a = logValue === 'true' || logValue === '1'
		b = ruleValue === 'true' || ruleValue === '1'
	}

	switch (operator) {
		case '>':
			return a > b
		case '>=':
			return a >= b
		case '<':
			return a < b
		case '<=':
			return a <= b
		case '==':
			return a == b
		case '!=':
			return a != b
		default:
			return false
	}
}

export async function updateDataLog(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'data', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { dataLogId } = req.params
		const { deviceId, parameterId, value, recordedAt } = req.body

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const parameter = await DataParameter.findByPk(parameterId)
		if (!parameter) {
			return wrongValidation(res, 'Data parameter not found.')
		}

		const dataLog = await DataLog.findByPk(dataLogId)
		if (!dataLog) {
			return wrongValidation(res, 'Data log not found.')
		}

		await dataLog.update(
			{ deviceId, parameterId, value, recordedAt },
			{ transaction: t }
		)

		await t.commit()
		return success(res, 'Data log updated successfully.', dataLog)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDataLog(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'data', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { dataLogId } = req.params
		const dataLog = await DataLog.findByPk(dataLogId)

		if (!dataLog) {
			return wrongValidation(res, 'Data log not found.')
		}

		await dataLog.destroy({ transaction: t })

		await t.commit()
		return success(res, 'Data log deleted successfully.', dataLog)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataLastValues(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const queryObject = decodeSequelizeQuery(req.body)
		const data = await DataLastValue.findAll({
			where: queryObject,
			include: [
				{
					model: Device,
					as: 'device',
					attributes: ['id', 'name', 'serialNumber'],
				},
				{
					model: DataParameter,
					as: 'parameter',
					attributes: [
						'id',
						'key',
						'name',
						'description',
						'unit',
						'dataType',
						'isVisible',
						'icon',
						'color',
						'displayOrder',
						'decimalPlaces',
					],
				},
			],
		})

		return success(res, 'Data last values fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataIdLastValues(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { deviceId } = req.params

		const data = await DataLastValue.findAll({
			where: { deviceId },
			include: [
				{
					model: Device,
					as: 'device',
					attributes: ['id', 'name', 'serialNumber'],
				},
				{
					model: DataParameter,
					as: 'parameter',
					attributes: [
						'id',
						'key',
						'name',
						'description',
						'unit',
						'dataType',
						'isVisible',
						'icon',
						'color',
						'displayOrder',
						'decimalPlaces',
					],
				},
			],
		})

		return success(res, 'Data last values fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function getDataLastValue(req, res) {
	try {
		const hasPermission = await permissionCheck(req, 'data', 'READ')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { dataLastValueId } = req.params
		const data = await DataLastValue.findByPk(dataLastValueId, {
			include: [
				{
					model: Device,
					as: 'device',
					attributes: ['id', 'name', 'serialNumber'],
				},
				{
					model: DataParameter,
					as: 'parameter',
					attributes: [
						'id',
						'key',
						'name',
						'description',
						'unit',
						'dataType',
						'isVisible',
						'icon',
						'color',
						'displayOrder',
						'decimalPlaces',
					],
				},
			],
		})

		if (!data) {
			return wrongValidation(res, 'Data last value not found.')
		}

		return success(res, 'Data last value fetched successfully.', data)
	} catch (err) {
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function createDataLastValue(req, res) {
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

		const { parameterId, dataLogId } = req.body

		const parameter = await DataParameter.findByPk(parameterId)
		if (!parameter) {
			return wrongValidation(res, 'Data parameter not found.')
		}

		const dataLog = await DataLog.findByPk(dataLogId)
		if (!dataLog) {
			return wrongValidation(res, 'Data log not found.')
		}

		const data = await DataLastValue.create(
			{
				deviceId,
				parameterId,
				dataLogId,
				value: dataLog.value,
				recordedAt: dataLog.recordedAt,
			},
			{ transaction: t }
		)

		if (!data) {
			if (t) await t.rollback()
			return serviceUnavailable(res, 'Failed to create data last value.')
		}

		await t.commit()
		return success(res, 'Data last value created successfully.', data)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function updateDataLastValue(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'data', 'WRITE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			return wrongValidation(res, 'Validation failed.', errors.array())
		}

		const { dataLastValueId } = req.params
		const { deviceId, parameterId, dataLogId } = req.body

		const device = await Device.findByPk(deviceId)
		if (!device) {
			return wrongValidation(res, 'Device not found.')
		}

		const parameter = await DataParameter.findByPk(parameterId)
		if (!parameter) {
			return wrongValidation(res, 'Data parameter not found.')
		}

		const dataLog = await DataLog.findByPk(dataLogId)
		if (!dataLog) {
			return wrongValidation(res, 'Data log not found.')
		}

		const dataLastValue = await DataLastValue.findByPk(dataLastValueId)
		if (!dataLastValue) {
			return wrongValidation(res, 'Data last value not found.')
		}

		await dataLastValue.update(
			{
				deviceId,
				parameterId,
				value: dataLog.value,
				recordedAt: dataLog.recordedAt,
			},
			{ transaction: t }
		)

		await t.commit()
		return success(
			res,
			'Data last value updated successfully.',
			dataLastValue
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

export async function deleteDataLastValue(req, res) {
	let t = await sequelize.transaction()
	try {
		const hasPermission = await permissionCheck(req, 'data', 'DELETE')
		if (!hasPermission)
			return unauthorized(
				res,
				'You do not have permission to perform this action.'
			)

		const { dataLastValueId } = req.params
		const dataLastValue = await DataLastValue.findByPk(dataLastValueId)

		if (!dataLastValue) {
			return wrongValidation(res, 'Data last value not found.')
		}

		await dataLastValue.destroy({ transaction: t })

		await t.commit()
		return success(
			res,
			'Data last value deleted successfully.',
			dataLastValue
		)
	} catch (err) {
		if (t) await t.rollback()
		return internalServerError(res, 'Error has occured.', err)
	}
}

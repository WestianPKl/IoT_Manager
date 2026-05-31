import mqtt from 'mqtt'
import sequelize from './util/database.js'
import Device from './api/model/device/device.model.js'
import DeviceEvents from './api/model/device/deviceEvents.model.js'
import DataLog from './api/model/data/dataLog.model.js'
import DataLastValue from './api/model/data/dataLastValue.model.js'
import DeviceAlertRule from './api/model/device/deviceAlertRule.model.js'
import DeviceSubscription from './api/model/device/deviceSubscription.model.js'
import { evaluateAlertRule } from './api/controller/data.controller.js'
import DeviceAlerts from './api/model/device/deviceAlerts.model.js'
import { getIo } from './middleware/socket.js'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { generateMail } from './util/nodemailer.js'
import DataParameter from './api/model/data/dataParameter.model.js'
import DeviceRadarTargets from './api/model/device/deviceRadarTargets.model.js'
import DeviceStatusLog from './api/model/device/deviceStatusLog.model.js'
import Users from './api/model/user/user.model.js'
import DeviceRadars from './api/model/device/deviceRadars.model.js'

const ALERT_COOLDOWN_MINUTES = 10

const MQTT_URL =
	process.env.NODE_ENV === 'production'
		? process.env.MQTT_URL_PROD
		: process.env.MQTT_URL_DEV
const MQTT_USER =
	process.env.NODE_ENV === 'production'
		? process.env.MQTT_USER_PROD
		: process.env.MQTT_USER_DEV
const MQTT_PASS =
	process.env.NODE_ENV === 'production'
		? process.env.MQTT_PASS_PROD
		: process.env.MQTT_PASS_DEV

export const mqttClient = mqtt.connect(MQTT_URL, {
	username: MQTT_USER,
	password: MQTT_PASS,
	reconnectPeriod: 2000,
	keepalive: 30,
	clean: true,
})

async function createDeviceStatusLog(data) {
	let t = await sequelize.transaction()
	try {
		const { deviceId, apiKey, ipAddress } = data
		const device = await Device.findByPk(deviceId)

		if (!device) throw new Error('Device not found')

		if (!device.apiKeyHash) throw new Error('Device is not active')

		const isApiKeyValid = await bcrypt.compare(apiKey, device.apiKeyHash)

		if (!isApiKeyValid) {
			await DeviceEvents.create(
				{
					deviceId,
					type: 'DEVICE_AUTH_FAILED',
					severity: 'error',
					message:
						'Unauthorized access attempt with invalid API key.',
					metadata: { ip: ipAddress },
				},
				{ transaction: t }
			)
			await t.commit()
			return unauthorized(res, 'Invalid API key.')
		}

		const { swVersion, hwVersion, uptime, rssi, seenAt } = data

		const statusLog = await DeviceStatusLog.findOne({ where: { deviceId } })

		let statusLogData = null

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

			statusLogData = await statusLog.update(
				{ ipAddress, swVersion, hwVersion, uptime, rssi, seenAt },
				{ transaction: t }
			)
		} else {
			statusLogData = await DeviceStatusLog.create(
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

		if (!statusLogData) {
			if (t) await t.rollback()
			throw new Error('No data provided for device status log')
		}
		await t.commit()
		let io
		try {
			io = getIo()
		} catch {
			io = null
		}
		if (io) io.sockets.emit(`status_update_${deviceId}`, 'refresh')
	} catch (err) {
		if (t) await t.rollback()
		console.error('Error creating device status log:', err)
	}
}

async function createDataLog(data) {
	let t = await sequelize.transaction()
	try {
		const { deviceId, apiKey, ipAddress } = data
		const device = await Device.findByPk(deviceId)
		if (!device) throw new Error('Device not found')

		if (!device.apiKeyHash) throw new Error('Device is not active')

		const isApiKeyValid = await bcrypt.compare(apiKey, device.apiKeyHash)

		if (!isApiKeyValid) {
			await DeviceEvents.create(
				{
					deviceId,
					type: 'DEVICE_AUTH_FAILED',
					severity: 'error',
					message:
						'Unauthorized access attempt with invalid API key.',
					metadata: { ip: ipAddress },
				},
				{ transaction: t }
			)
			await t.commit()
			return unauthorized(res, 'Invalid API key.')
		}

		const { parameterKey, value, recordedAt } = data

		const parameter = await DataParameter.findOne({
			where: { key: parameterKey },
		})
		if (!parameter) throw new Error('Parameter not found')

		const dataLog = await DataLog.create(
			{
				deviceId,
				parameterId: parameter.id,
				value,
				recordedAt,
			},
			{ transaction: t }
		)

		if (!dataLog) {
			if (t) await t.rollback()
			throw new Error('Failed to create data log')
		}

		const lastValue = await DataLastValue.findOne({
			where: { deviceId, parameterId: parameter.id },
		})
		if (lastValue) {
			await lastValue.update(
				{
					value,
					dataLogId: dataLog.id,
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
					dataLogId: dataLog.id,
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
	} catch (err) {
		if (t) await t.rollback()
		console.error('Error creating data log:', err)
	}
}

async function createDeviceRadarTarget(data) {
	let t = await sequelize.transaction()
	try {
		const { deviceId, targetNumber, x, y, speed, distance, resolution } =
			data

		const deviceRadarTarget = await DeviceRadars.findOne({
			where: { deviceId },
		})
		if (!deviceRadarTarget) throw new Error('Radar target not found')

		const deviceRadarTargetData = await DeviceRadarTargets.create(
			{
				deviceRadarId: deviceRadarTarget.id,
				targetNumber,
				x,
				y,
				speed,
				distance,
				resolution,
			},
			{ transaction: t }
		)

		if (!deviceRadarTargetData) {
			if (t) await t.rollback()
			throw new Error('Failed to create radar target')
		}

		await t.commit()
	} catch (err) {
		if (t) await t.rollback()
		console.error('Error creating radar target:', err)
	}
}

mqttClient.on('reconnect', () => console.log('[MQTT] reconnecting...'))
mqttClient.on('error', (e) => console.log('[MQTT] error:', e.message))

mqttClient.on('connect', () => {
	console.log('[MQTT] connected:', MQTT_URL)
	mqttClient.subscribe('devices/+/status', { qos: 0 }, (err) => {
		if (err) console.log('[MQTT] subscribe error:', err.message)
		else console.log('[MQTT] subscribed to devices/+/status')
	})
})

mqttClient.on('message', async (topic, payload) => {
	const s = payload.toString('utf8')
	try {
		const obj = JSON.parse(s)
		console.log(obj)
		if (obj.type === 'DATA') {
			if (obj.info) {
				const statusLogData = {
					deviceId: obj.info.device_id,
					apiKey: obj.info.api_key,
					ipAddress: obj.info.ip_address,
					swVersion: obj.info.sw_version,
					hwVersion: obj.info.hw_version,
					uptime: obj.info.uptime,
					rssi: obj.info.rssi,
					seenAt: new Date(),
				}
				await createDeviceStatusLog(statusLogData)

				const recordedAt = obj.info.rtc
					? typeof obj.info.rtc === 'string'
						? obj.info.rtc.replace('T', ' ').replace('Z', '')
						: `${obj.info.rtc[0]}-${String(obj.info.rtc[1]).padStart(2, '0')}-${String(obj.info.rtc[2]).padStart(2, '0')} ${String(obj.info.rtc[3]).padStart(2, '0')}:${String(obj.info.rtc[4]).padStart(2, '0')}:${String(obj.info.rtc[5]).padStart(2, '0')}`
					: null

				if (
					Array.isArray(obj.info.sensor_readings) &&
					obj.info.sensor_readings.length > 0
				) {
					for (const sensorReading of obj.info.sensor_readings) {
						const dataLogData = {
							deviceId: obj.info.device_id,
							apiKey: obj.info.api_key,
							ipAddress: obj.info.ip_address,
							parameterKey: sensorReading.parameter_key,
							value: sensorReading.value,
							recordedAt,
						}
						await createDataLog(dataLogData)
					}
				}

				if (
					Array.isArray(obj.info.radar) &&
					obj.info.radar.length > 0
				) {
					for (const radarTarget of obj.info.radar) {
						const radarTargetsData = {
							deviceId: obj.info.device_id,
							targetNumber: radarTarget.target,
							x: radarTarget.x,
							y: radarTarget.y,
							speed: radarTarget.speed,
							distance: radarTarget.distance,
							resolution: radarTarget.resolution,
						}
						await createDeviceRadarTarget(radarTargetsData)
					}
				}
			}
		}
	} catch (err) {
		console.error('[MQTT] Error processing message:', err)
	}
})

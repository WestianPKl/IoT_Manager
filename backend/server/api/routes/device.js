import express from 'express'
import {
	getDevices,
	getDevice,
	createDevice,
	updateDevice,
	resetDeviceApiKey,
	deleteDevice,
	getDeviceAlertRules,
	getDeviceAlertRule,
	createDeviceAlertRule,
	updateDeviceAlertRule,
	deleteDeviceAlertRule,
	getDeviceStatusLogs,
	getDeviceStatusLog,
	updateDeviceStatusLog,
	deleteDeviceStatusLog,
	getDeviceIdAlertRules,
	getDeviceIdStatusLogs,
	getDeviceIdStatusLog,
	createDeviceStatusLog,
	getDeviceAlerts,
	getDeviceIdAlerts,
	getDeviceIdAlertsView,
	getDeviceAlert,
	getDeviceIdAlert,
	createDeviceAlert,
	updateDeviceAlert,
	deleteDeviceAlert,
	getDeviceSubscriptions,
	createDeviceSubscription,
	deleteDeviceSubscription,
	getDeviceIdEvents,
	getDeviceIdEvent,
	getDeviceEvents,
	createDeviceEvent,
	updateDeviceEvent,
	deleteDeviceEvent,
	getDeviceEvent,
	getDeviceGroups,
	getDeviceGroup,
	createDeviceGroup,
	updateDeviceGroup,
	deleteDeviceGroup,
	backendTest,
	generateSerialNumber,
	registerDevice,
	getDeviceCameras,
	getDeviceCamera,
	createDeviceCamera,
	updateDeviceCamera,
	updateDeviceCameraSnapshot,
	deleteDeviceCamera,
	getDeviceRadars,
	getDeviceRadar,
	createDeviceRadar,
	updateDeviceRadar,
	deleteDeviceRadar,
	getDeviceRadarTargets,
	getDeviceRadarTarget,
	createDeviceRadarTarget,
	updateDeviceRadarTarget,
	deleteDeviceRadarTarget,
	deleteDeviceRadarTargetBulk,
} from '../controller/device.controller.js'
import validateToken, {
	validateTokenConfig,
} from '../../middleware/jwtValidation.js'
import { body } from 'express-validator'
import { cameraSnapshotUpload } from '../../middleware/file.js'

const router = express.Router()

router.post('/devices', validateToken, getDevices)
router.get('/device/:deviceId', validateToken, getDevice)
router.post(
	'/device',
	validateToken,
	body('name').notEmpty(),
	body('serialNumber').notEmpty(),
	createDevice
)
router.put(
	'/device/:deviceId',
	validateToken,
	body('name').optional().notEmpty(),
	body('serialNumber').optional().notEmpty(),
	updateDevice
)
router.post('/device-api-key/:deviceId', validateToken, resetDeviceApiKey)
router.delete('/device/:deviceId', validateToken, deleteDevice)

router.post('/device-groups', validateToken, getDeviceGroups)
router.get('/device-group/:deviceGroupId', validateToken, getDeviceGroup)
router.post(
	'/device-group',
	validateToken,
	body('name').notEmpty(),
	createDeviceGroup
)
router.put(
	'/device-group/:deviceGroupId',
	validateToken,
	body('name').optional().notEmpty(),
	updateDeviceGroup
)
router.delete('/device-group/:deviceGroupId', validateToken, deleteDeviceGroup)

router.post('/alert-rules', validateToken, getDeviceAlertRules)
router.get('/alert-rule/:deviceAlertRuleId', validateToken, getDeviceAlertRule)
router.post(
	'/alert-rule',
	validateToken,
	body('deviceId').notEmpty(),
	body('parameterId').optional().isNumeric(),
	body('operator').optional().isIn(['>', '>=', '<', '<=', '==', '!=']),
	createDeviceAlertRule
)
router.put(
	'/alert-rule/:deviceAlertRuleId',
	validateToken,
	body('deviceId').optional().isNumeric(),
	body('parameterId').optional().isNumeric(),
	body('operator').optional().isIn(['>', '>=', '<', '<=', '==', '!=']),
	updateDeviceAlertRule
)
router.delete(
	'/alert-rule/:deviceAlertRuleId',
	validateToken,
	deleteDeviceAlertRule
)

router.post('/status-logs', validateToken, getDeviceStatusLogs)
router.get('/status-log/:deviceStatusLogId', validateToken, getDeviceStatusLog)
router.put(
	'/status-log/:deviceStatusLogId',
	validateToken,
	body('deviceId').optional().notEmpty(),
	updateDeviceStatusLog
)
router.delete(
	'/status-log/:deviceStatusLogId',
	validateToken,
	deleteDeviceStatusLog
)

router.post('/alerts', validateToken, getDeviceAlerts)
router.get('/alert/:deviceAlertId', validateToken, getDeviceAlert)
router.post(
	'/alert',
	validateToken,
	body('deviceId').notEmpty(),
	createDeviceAlert
)
router.put(
	'/alert/:deviceAlertId',
	validateToken,
	body('deviceId').optional().notEmpty(),
	updateDeviceAlert
)
router.delete('/alert/:deviceAlertId', validateToken, deleteDeviceAlert)

router.post('/events', validateToken, getDeviceEvents)
router.get('/event/:deviceEventId', validateToken, getDeviceEvent)
router.post(
	'/event',
	validateToken,
	body('deviceId').notEmpty(),
	createDeviceEvent
)
router.put(
	'/event/:deviceEventId',
	validateToken,
	body('deviceId').optional().notEmpty(),
	updateDeviceEvent
)
router.delete('/event/:deviceEventId', validateToken, deleteDeviceEvent)

router.get('/subscriptions', validateToken, getDeviceSubscriptions)
router.post('/subscription/:deviceId', validateToken, createDeviceSubscription)
router.delete(
	'/subscription/:deviceId',
	validateToken,
	deleteDeviceSubscription
)

router.get('/:deviceId/alert-rules', validateToken, getDeviceIdAlertRules)
router.get('/:deviceId/status-logs', validateToken, getDeviceIdStatusLogs)
router.get('/:deviceId/status-log', validateToken, getDeviceIdStatusLog)

router.get('/:deviceId/alerts', validateToken, getDeviceIdAlerts)
router.get('/:deviceId/alerts-view', validateToken, getDeviceIdAlertsView)
router.get('/:deviceId/alert', validateToken, getDeviceIdAlert)

router.get('/:deviceId/events', validateToken, getDeviceIdEvents)
router.get('/:deviceId/event', validateToken, getDeviceIdEvent)

router.post(
	'/:deviceId/status-log',
	body('deviceId').notEmpty(),
	createDeviceStatusLog
)

router.post('/:deviceId/backend-test', backendTest)

router.get('/generate-serial', validateTokenConfig, generateSerialNumber)
router.post('/reset-api-key/:deviceId', validateTokenConfig, resetDeviceApiKey)
router.post('/register', validateTokenConfig, registerDevice)

router.post('/:deviceId/cameras', validateToken, getDeviceCameras)
router.get('/camera/:deviceCameraId', validateToken, getDeviceCamera)
router.post(
	'/camera',
	validateToken,
	body('deviceId').optional().notEmpty(),
	body('enabled').optional().isBoolean(),
	body('streamType')
		.optional()
		.isIn(['mjpeg', 'hls', 'webrtc', 'rtsp', 'local']),
	createDeviceCamera
)
router.put(
	'/camera/:deviceCameraId',
	validateToken,
	body('deviceId').optional().notEmpty(),
	body('enabled').optional().isBoolean(),
	body('streamType')
		.optional()
		.isIn(['mjpeg', 'hls', 'webrtc', 'rtsp', 'local']),
	updateDeviceCamera
)
router.put(
	'/:deviceId/camera/:deviceCameraId/snapshot',
	cameraSnapshotUpload.single('snapshot'),
	updateDeviceCameraSnapshot
)
router.delete('/camera/:deviceCameraId', validateToken, deleteDeviceCamera)

router.post('/:deviceId/radars', validateToken, getDeviceRadars)
router.get('/radar/:deviceRadarId', validateToken, getDeviceRadar)
router.post(
	'/radar',
	validateToken,
	body('deviceId').optional().notEmpty(),
	body('enabled').optional().isBoolean(),
	body('radarType').optional().isIn(['ld2450', 'ld2410', 'mmwave', 'custom']),
	createDeviceRadar
)
router.put(
	'/radar/:deviceRadarId',
	validateToken,
	body('deviceId').optional().notEmpty(),
	body('enabled').optional().isBoolean(),
	body('radarType').optional().isIn(['ld2450', 'ld2410', 'mmwave', 'custom']),
	updateDeviceRadar
)
router.delete('/radar/:deviceRadarId', validateToken, deleteDeviceRadar)

router.post(
	'/:deviceRadarId/radar-targets',
	validateToken,
	getDeviceRadarTargets
)
router.get(
	'/radar-target/:deviceRadarTargetId',
	validateToken,
	getDeviceRadarTarget
)
router.post(
	'/radar-target',
	validateToken,
	body('deviceRadarId').notEmpty(),
	body('x').notEmpty(),
	body('y').notEmpty(),
	body('speed').notEmpty(),
	body('distance').notEmpty(),
	body('resolution').notEmpty(),
	createDeviceRadarTarget
)
router.put(
	'/radar-target/:deviceRadarTargetId',
	validateToken,
	body('x').optional().notEmpty(),
	body('y').optional().notEmpty(),
	body('speed').optional().notEmpty(),
	body('distance').optional().notEmpty(),
	body('resolution').optional().notEmpty(),
	updateDeviceRadarTarget
)
router.delete(
	'/radar-target/:deviceRadarTargetId',
	validateToken,
	deleteDeviceRadarTarget
)

router.delete(
	'/radar-targets/:deviceRadarId',
	validateToken,
	deleteDeviceRadarTargetBulk
)

export default router

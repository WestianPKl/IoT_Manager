import express from 'express'
import {
	getDataParameters,
	getDataParameter,
	createDataParameter,
	updateDataParameter,
	deleteDataParameter,
	getDataLogs,
	getDataLog,
	createDataLog,
	updateDataLog,
	deleteDataLog,
	getDataLastValues,
	getDataLastValue,
	createDataLastValue,
	updateDataLastValue,
	deleteDataLastValue,
	getDataIdLogs,
	getDataIdLogsView,
	getDataIdLastValues,
	getDataIdExcel,
	getDataIdPdfReport,
} from '../controller/data.controller.js'
import validateToken from '../../middleware/jwtValidation.js'
import { body } from 'express-validator'

const router = express.Router()

router.post('/parameters', validateToken, getDataParameters)
router.get('/parameter/:dataParameterId', validateToken, getDataParameter)
router.post(
	'/parameter',
	validateToken,
	body('key').notEmpty(),
	body('name').notEmpty(),
	body('dataType').notEmpty(),
	createDataParameter
)
router.put(
	'/parameter/:dataParameterId',
	validateToken,
	body('key').optional().notEmpty(),
	body('name').optional().notEmpty(),
	body('dataType').optional().notEmpty(),
	updateDataParameter
)
router.delete('/parameter/:dataParameterId', validateToken, deleteDataParameter)

router.post('/logs', validateToken, getDataLogs)
router.get('/log/:dataLogId', validateToken, getDataLog)
router.put(
	'/log/:dataLogId',
	validateToken,
	body('deviceId').optional().notEmpty(),
	body('parameterId').optional().notEmpty(),
	body('value').optional().notEmpty(),
	body('recordedAt').optional().notEmpty(),
	updateDataLog
)
router.delete('/log/:dataLogId', validateToken, deleteDataLog)

router.post('/last-values', validateToken, getDataLastValues)
router.get('/last-value/:dataLastValueId', validateToken, getDataLastValue)
router.put(
	'/last-value/:dataLastValueId',
	validateToken,
	body('deviceId').optional().notEmpty(),
	body('parameterId').optional().notEmpty(),
	body('dataLogId').optional().notEmpty(),
	updateDataLastValue
)
router.delete(
	'/last-value/:dataLastValueId',
	validateToken,
	deleteDataLastValue
)

// DEVICE
router.get('/device/:deviceId/logs', validateToken, getDataIdLogs)
router.get('/device/:deviceId/logs-view', validateToken, getDataIdLogsView)
router.get('/device/:deviceId/excel', validateToken, getDataIdExcel)
router.get('/device/:deviceId/pdf-report', validateToken, getDataIdPdfReport)
router.get('/device/:deviceId/last-values', validateToken, getDataIdLastValues)

router.post(
	'/device/:deviceId/log',
	body('apiKey').notEmpty(),
	body('parameterKey').notEmpty(),
	body('value').notEmpty(),
	body('recordedAt').notEmpty(),
	createDataLog
)

router.post(
	'/device/:deviceId/last-value',
	validateToken,
	body('deviceId').notEmpty(),
	body('parameterId').notEmpty(),
	body('dataLogId').notEmpty(),
	createDataLastValue
)

export default router

import { DeviceClass } from './DeviceClass'
import { DataLogViewClass } from '../data/DataLogViewClass'
import { DeviceAlertRuleClass } from './DeviceAlertRuleClass'

export interface DeviceAlertsInput {
	id?: number | undefined
	deviceId?: number | undefined
	deviceAlertRuleId?: number | undefined
	dataLogId?: number | undefined
	userId?: number | undefined
	isReaded?: boolean | undefined
	updatedAt?: string | undefined
	device?: DeviceClass | undefined
	deviceAlertRule?: DeviceAlertRuleClass | undefined
	dataLog?: DataLogViewClass | undefined
}

export class DeviceAlertsClass implements DeviceAlertsInput {
	id: number | undefined
	deviceId: number | undefined
	deviceAlertRuleId: number | undefined
	dataLogId: number | undefined
	userId: number | undefined
	isReaded: boolean | undefined
	updatedAt: string | undefined
	device: DeviceClass | undefined
	deviceAlertRule: DeviceAlertRuleClass | undefined
	dataLog: DataLogViewClass | undefined

	constructor(model: DeviceAlertsInput = {}) {
		if (model) {
			Object.assign(this, model)
			if (model.device) {
				this.device = new DeviceClass(model.device)
			}
			if (model.deviceAlertRule) {
				this.deviceAlertRule = new DeviceAlertRuleClass(model.deviceAlertRule)
			}
			if (model.dataLog) {
				this.dataLog = new DataLogViewClass(model.dataLog)
			}
		}
	}
}

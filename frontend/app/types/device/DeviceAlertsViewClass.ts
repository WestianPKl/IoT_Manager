export interface DeviceAlertsViewInput {
	id?: number | undefined
	deviceId?: number | undefined
	deviceName?: string | undefined
	deviceAlertRuleId?: number | undefined
	parameterId?: number | undefined
	parameterName?: string | undefined
	ruleOperator?: '>' | '<' | '>=' | '<=' | '==' | '!=' | undefined
	ruleValue?: string | undefined
	dataLogId?: number | undefined
	userId?: number | undefined
	logValue?: string | undefined
	recordedAt?: string | undefined
	isReaded?: boolean | undefined
	updatedAt?: string | undefined
}

export class DeviceAlertsViewClass implements DeviceAlertsViewInput {
	id: number | undefined
	deviceId: number | undefined
	deviceName: string | undefined
	deviceAlertRuleId: number | undefined
	parameterId: number | undefined
	parameterName: string | undefined
	ruleOperator: '>' | '<' | '>=' | '<=' | '==' | '!=' | undefined
	ruleValue: string | undefined
	dataLogId: number | undefined
	userId: number | undefined
	logValue: string | undefined
	recordedAt: string | undefined
	isReaded: boolean | undefined
	updatedAt: string | undefined

	constructor(model: DeviceAlertsViewInput = {}) {
		if (model) {
			Object.assign(this, model)
		}
	}
}

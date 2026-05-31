import { UserClass } from '../user/UserClass'
import { DeviceClass } from './DeviceClass'
import { DataParameterClass } from '../data/DataParameterClass'

export interface DeviceAlertRuleInput {
	id?: number | undefined
	deviceId?: number | undefined
	parameterId?: number | undefined
	operator?: '>' | '<' | '>=' | '<=' | '==' | '!=' | undefined
	value?: string | undefined
	enabled?: boolean | undefined
	createdById?: number | undefined
	updatedById?: number | undefined
	createdAt?: string | undefined
	updatedAt?: string | undefined
	createdBy?: UserClass | undefined
	updatedBy?: UserClass | undefined
	device?: DeviceClass | undefined
	parameter?: DataParameterClass | undefined
}

export class DeviceAlertRuleClass implements DeviceAlertRuleInput {
	id: number | undefined
	deviceId: number | undefined
	parameterId: number | undefined
	operator: '>' | '<' | '>=' | '<=' | '==' | '!=' | undefined
	value: string | undefined
	enabled: boolean | undefined
	createdById: number | undefined
	updatedById: number | undefined
	createdAt: string | undefined
	updatedAt: string | undefined
	createdBy: UserClass | undefined
	updatedBy: UserClass | undefined
	device: DeviceClass | undefined
	parameter: DataParameterClass | undefined

	constructor(model: DeviceAlertRuleInput = {}) {
		if (model) {
			Object.assign(this, model)
			if (model.createdBy) {
				this.createdBy = new UserClass(model.createdBy)
			}
			if (model.updatedBy) {
				this.updatedBy = new UserClass(model.updatedBy)
			}
			if (model.device) {
				this.device = new DeviceClass(model.device)
			}
			if (model.parameter) {
				this.parameter = new DataParameterClass(model.parameter)
			}
		}
	}
}

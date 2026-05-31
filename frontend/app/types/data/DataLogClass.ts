import { DeviceClass } from '../device/DeviceClass'
import { DataParameterClass } from './DataParameterClass'

export interface DataLogInput {
	id?: number | undefined
	deviceId?: number | undefined
	parameterId?: number | undefined
	value?: string | undefined
	recordedAt?: string | undefined
	createdAt?: string | undefined
	device?: DeviceClass | undefined
	parameter?: DataParameterClass | undefined
}

export class DataLogClass implements DataLogInput {
	id: number | undefined
	deviceId: number | undefined
	parameterId: number | undefined
	value: string | undefined
	recordedAt: string | undefined
	createdAt: string | undefined
	device: DeviceClass | undefined
	parameter: DataParameterClass | undefined

	constructor(model: DataLogInput = {}) {
		if (model) {
			Object.assign(this, model)
			if (model.device) {
				this.device = new DeviceClass(model.device)
			}
			if (model.parameter) {
				this.parameter = new DataParameterClass(model.parameter)
			}
		}
	}
}

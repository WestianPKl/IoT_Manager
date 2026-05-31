import { DeviceClass } from '../device/DeviceClass'
import { DataParameterClass } from './DataParameterClass'

export interface DataLastValueInput {
	id?: number | undefined
	deviceId?: number | undefined
	parameterId?: number | undefined
	dataLogId?: number | undefined
	value?: string | undefined
	recordedAt?: string | undefined
	updatedAt?: string | undefined
	device?: DeviceClass | undefined
	parameter?: DataParameterClass | undefined
}

export class DataLastValueClass implements DataLastValueInput {
	id: number | undefined
	deviceId: number | undefined
	parameterId: number | undefined
	dataLogId: number | undefined
	value: string | undefined
	recordedAt: string | undefined
	updatedAt: string | undefined
	device: DeviceClass | undefined
	parameter: DataParameterClass | undefined

	constructor(model: DataLastValueInput = {}) {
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

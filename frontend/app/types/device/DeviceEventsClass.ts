import { DeviceClass } from './DeviceClass'

export interface DeviceEventsInput {
	id?: number | undefined
	deviceId?: number | undefined
	type?: string | undefined
	severity?: 'info' | 'warning' | 'error' | 'critical' | undefined
	message?: string | undefined
	metadata?: Record<string, any> | undefined
	createdAt?: string | undefined
	device?: DeviceClass | undefined
}

export class DeviceEventsClass implements DeviceEventsInput {
	id: number | undefined
	deviceId: number | undefined
	type: string | undefined
	severity: 'info' | 'warning' | 'error' | 'critical' | undefined
	message: string | undefined
	metadata: Record<string, any> | undefined
	createdAt: string | undefined
	device: DeviceClass | undefined

	constructor(model: DeviceEventsInput = {}) {
		if (model) {
			Object.assign(this, model)
			if (model.device) {
				this.device = new DeviceClass(model.device)
			}
		}
	}
}

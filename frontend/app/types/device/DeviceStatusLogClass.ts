import { DeviceClass } from './DeviceClass'

export interface DeviceStatusLogInput {
	id?: number | undefined
	deviceId?: number | undefined
	ipAddress?: string | undefined
	swVersion?: string | undefined
	hwVersion?: string | undefined
	uptime?: number | undefined
	rssi?: number | undefined
	seenAt?: string | undefined
	createdAt?: string | undefined
	device?: DeviceClass | undefined
}

export class DeviceStatusLogClass implements DeviceStatusLogInput {
	id: number | undefined
	deviceId: number | undefined
	ipAddress: string | undefined
	swVersion: string | undefined
	hwVersion: string | undefined
	uptime: number | undefined
	rssi: number | undefined
	seenAt: string | undefined
	createdAt: string | undefined
	device: DeviceClass | undefined

	constructor(model: DeviceStatusLogInput = {}) {
		if (model) {
			Object.assign(this, model)
			if (model.device) {
				this.device = new DeviceClass(model.device)
			}
		}
	}
}

import { DeviceClass } from './DeviceClass'
import { DeviceRadarTargetsClass } from './DeviceRadarTargetsClass'

export interface DeviceRadarsInput {
	id?: number | undefined
	deviceId?: number | undefined
	enabled?: boolean | undefined
	radarType?: 'ld2450' | 'ld2410' | 'mmwave' | 'custom' | undefined
	maxDistance?: number | undefined
	angleRange?: number | undefined
	positionX?: number | undefined
	positionY?: number | undefined
	rotationDeg?: number | undefined
	createdAt?: string | undefined
	updatedAt?: string | undefined
	device?: DeviceClass | undefined
	targets?: DeviceRadarTargetsClass[] | undefined
}

export class DeviceRadarsClass implements DeviceRadarsInput {
	id: number | undefined
	deviceId: number | undefined
	enabled: boolean | undefined
	radarType: 'ld2450' | 'ld2410' | 'mmwave' | 'custom' | undefined
	maxDistance: number | undefined
	angleRange: number | undefined
	positionX: number | undefined
	positionY: number | undefined
	rotationDeg: number | undefined
	createdAt: string | undefined
	updatedAt: string | undefined
	device: DeviceClass | undefined
	targets: DeviceRadarTargetsClass[] | undefined

	constructor(model: DeviceRadarsInput = {}) {
		if (model) {
			Object.assign(this, model)

			if (model.device) {
				this.device = new DeviceClass(model.device)
			}

			if (model.targets && Array.isArray(model.targets)) {
				this.targets = model.targets.map(target => new DeviceRadarTargetsClass(target))
			}
		}
	}
}

export interface DeviceRadarTargetsInput {
	id?: number | undefined
	deviceRadarId?: number | undefined
	targetNumber?: number | undefined
	x?: number | undefined
	y?: number | undefined
	speed?: number | undefined
	distance?: number | undefined
	resolution?: number | undefined
	detectedAt?: string | undefined
}

export class DeviceRadarTargetsClass implements DeviceRadarTargetsInput {
	id: number | undefined
	deviceRadarId: number | undefined
	targetNumber: number | undefined
	x: number | undefined
	y: number | undefined
	speed: number | undefined
	distance: number | undefined
	resolution: number | undefined
	detectedAt: string | undefined

	constructor(model: DeviceRadarTargetsInput = {}) {
		if (model) {
			Object.assign(this, model)
		}
	}
}

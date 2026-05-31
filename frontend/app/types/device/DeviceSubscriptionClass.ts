export interface DeviceSubscriptionInput {
	id?: number | undefined
	deviceId?: number | undefined
	userId?: number | undefined
}

export class DeviceSubscriptionClass implements DeviceSubscriptionInput {
	id: number | undefined
	deviceId: number | undefined
	userId: number | undefined

	constructor(model: DeviceSubscriptionInput = {}) {
		if (model) {
			Object.assign(this, model)
		}
	}
}

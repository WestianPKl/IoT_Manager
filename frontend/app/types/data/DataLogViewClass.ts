export interface DataLogViewInput {
	id?: number | undefined
	deviceId?: number | undefined
	parameterId?: number | undefined
	parameterName?: string | undefined
	unit?: string | undefined
	value?: string | undefined
	recordedAt?: string | undefined
	createdAt?: string | undefined
}

export class DataLogViewClass implements DataLogViewInput {
	id: number | undefined
	deviceId: number | undefined
	parameterId: number | undefined
	parameterName: string | undefined
	unit: string | undefined
	value: string | undefined
	recordedAt: string | undefined
	createdAt: string | undefined

	constructor(model: DataLogViewInput = {}) {
		if (model) {
			Object.assign(this, model)
		}
	}
}

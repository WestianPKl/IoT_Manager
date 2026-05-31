import { UserClass } from '../user/UserClass'

export interface DataParameterInput {
	id?: number | undefined
	key?: string | undefined
	name?: string | undefined
	description?: string | undefined
	unit?: string | undefined
	dataType?: 'number' | 'text' | 'boolean' | undefined
	isVisible?: boolean | undefined
	icon?: string | undefined
	color?: string | undefined
	displayOrder?: number | undefined
	decimalPlaces?: number | undefined
	createdById?: number | undefined
	updatedById?: number | undefined
	createdAt?: string | undefined
	updatedAt?: string | undefined
	createdBy?: UserClass | undefined
	updatedBy?: UserClass | undefined
}

export class DataParameterClass implements DataParameterInput {
	id: number | undefined
	key: string | undefined
	name: string | undefined
	description: string | undefined
	unit: string | undefined
	dataType: 'number' | 'text' | 'boolean' | undefined
	isVisible: boolean | undefined
	icon: string | undefined
	color: string | undefined
	displayOrder: number | undefined
	decimalPlaces: number | undefined
	createdById: number | undefined
	updatedById: number | undefined
	createdAt: string | undefined
	updatedAt: string | undefined
	createdBy: UserClass | undefined
	updatedBy: UserClass | undefined

	constructor(model: DataParameterInput = {}) {
		if (model) {
			Object.assign(this, model)
			if (model.createdBy) {
				this.createdBy = new UserClass(model.createdBy)
			}
			if (model.updatedBy) {
				this.updatedBy = new UserClass(model.updatedBy)
			}
		}
	}
}

import { UserClass } from '../user/UserClass'
import { PermissionFunctionalityClass } from './PermissionFunctionalityClass'
import { PermissionAccessLevelClass } from './PermissionAccessLevelClass'

export interface PermissionInput {
	id?: number | undefined
	name?: string | undefined
	functionalityId?: number | undefined
	accessLevelId?: number | undefined
	createdById?: number | undefined
	updatedById?: number | undefined
	createdAt?: string | undefined
	updatedAt?: string | undefined
	createdBy?: UserClass | undefined
	updatedBy?: UserClass | undefined
	functionality?: PermissionFunctionalityClass | undefined
	accessLevel?: PermissionAccessLevelClass | undefined
	users?: UserClass[] | undefined
}

export class PermissionClass implements PermissionInput {
	id: number | undefined
	name: string | undefined
	functionalityId: number | undefined
	accessLevelId: number | undefined
	createdById: number | undefined
	updatedById: number | undefined
	createdAt: string | undefined
	updatedAt: string | undefined
	createdBy: UserClass | undefined
	updatedBy: UserClass | undefined
	functionality: PermissionFunctionalityClass | undefined
	accessLevel: PermissionAccessLevelClass | undefined
	users: UserClass[] | undefined

	constructor(model: PermissionInput = {}) {
		if (model) {
			Object.assign(this, model)
			if (model.createdBy) {
				this.createdBy = new UserClass(model.createdBy)
			}
			if (model.updatedBy) {
				this.updatedBy = new UserClass(model.updatedBy)
			}
			if (model.functionality) {
				this.functionality = new PermissionFunctionalityClass(model.functionality)
			}
			if (model.accessLevel) {
				this.accessLevel = new PermissionAccessLevelClass(model.accessLevel)
			}
		}
	}
}

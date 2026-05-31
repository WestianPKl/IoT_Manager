export interface UserPermissionClassInput {
	userId?: number | undefined
	permissionId?: number | undefined
}

export class UserPermissionClass implements UserPermissionClassInput {
	userId: number | undefined
	permissionId: number | undefined

	constructor(model: UserPermissionClassInput = {}) {
		if (model) {
			Object.assign(this, model)
		}
	}
}

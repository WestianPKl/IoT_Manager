export interface PermissionAccessLevelInput {
	id?: number | undefined
	accessLevel?: number | undefined
	name?: string | undefined
}

export class PermissionAccessLevelClass implements PermissionAccessLevelInput {
	id: number | undefined
	accessLevel: number | undefined
	name: string | undefined

	constructor(model: PermissionAccessLevelInput = {}) {
		if (model) {
			Object.assign(this, model)
		}
	}
}

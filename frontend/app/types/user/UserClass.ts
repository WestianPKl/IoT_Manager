import { PermissionClass } from '../admin/PermissionClass'

export interface UserPublic {
	id?: number | undefined
	username?: string | undefined
	permissions?: PermissionClass[]
	name?: string | undefined
	surname?: string | undefined
	email?: string | undefined
	avatar?: string | undefined
	avatarBig?: string | undefined
}

export interface UserInput extends UserPublic {
	password?: string | undefined
}

export class UserClass implements UserInput {
	id: number | undefined
	username: string | undefined
	password?: string | undefined
	name: string | undefined
	surname: string | undefined
	email: string | undefined
	avatar: string | undefined
	avatarBig: string | undefined
	permissions?: PermissionClass[]

	constructor(model: UserInput = {}) {
		Object.assign(this, model)

		if (model.permissions) {
			this.permissions = model.permissions.map(permission => new PermissionClass(permission))
		}
	}
}

import type { DataLastValueClass } from '../data/DataLastValueClass'
import { UserClass } from '../user/UserClass'
import { DeviceEventsClass } from './DeviceEventsClass'
import { DeviceStatusLogClass } from './DeviceStatusLogClass'
import { DeviceGroupClass } from './DeviceGroupClass'
import { DeviceCamerasClass } from './DeviceCamerasClass'
import { DeviceRadarsClass } from './DeviceRadarsClass'

export interface DeviceInput {
	id?: number | undefined
	name?: string | undefined
	icon?: string | undefined
	description?: string | undefined
	serialNumber?: string | undefined
	isActive?: boolean | undefined
	deviceGroupId?: number | undefined
	location?: string | undefined
	hasCamera?: boolean | undefined
	hasRadar?: boolean | undefined
	createdById?: number | undefined
	updatedById?: number | undefined
	createdAt?: string | undefined
	updatedAt?: string | undefined
	createdBy?: UserClass | undefined
	updatedBy?: UserClass | undefined
	deletedAt?: string | undefined
	statusLog?: DeviceStatusLogClass | undefined
	lastValues?: DataLastValueClass[]
	events?: DeviceEventsClass[] | undefined
	deviceGroup?: DeviceGroupClass | undefined
	cameras?: DeviceCamerasClass[] | undefined
	radars?: DeviceRadarsClass[] | undefined
}

export class DeviceClass implements DeviceInput {
	id: number | undefined
	name: string | undefined
	icon: string | undefined
	description: string | undefined
	serialNumber: string | undefined
	isActive: boolean | undefined
	deviceGroupId: number | undefined
	location: string | undefined
	hasCamera: boolean | undefined
	hasRadar: boolean | undefined
	hasSensor: boolean | undefined
	hasCharts: boolean | undefined
	createdById: number | undefined
	updatedById: number | undefined
	createdAt: string | undefined
	updatedAt: string | undefined
	deletedAt: string | undefined
	createdBy: UserClass | undefined
	updatedBy: UserClass | undefined
	statusLog: DeviceStatusLogClass | undefined
	lastValues: DataLastValueClass[] = []
	events: DeviceEventsClass[] | undefined
	group: DeviceGroupClass | undefined
	cameras: DeviceCamerasClass[] | undefined
	radars: DeviceRadarsClass[] | undefined

	constructor(model: DeviceInput = {}) {
		if (model) {
			Object.assign(this, model)
			if (model.createdBy) {
				this.createdBy = new UserClass(model.createdBy)
			}
			if (model.updatedBy) {
				this.updatedBy = new UserClass(model.updatedBy)
			}
			if (model.statusLog) {
				this.statusLog = new DeviceStatusLogClass(model.statusLog)
			}
			if (model.deviceGroup) {
				this.group = new DeviceGroupClass(model.deviceGroup)
			}
			if (model.cameras) {
				this.cameras = model.cameras.map(camera => new DeviceCamerasClass(camera))
			}
			if (model.radars) {
				this.radars = model.radars.map(radar => new DeviceRadarsClass(radar))
			}
		}
	}
}

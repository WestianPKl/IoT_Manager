import { DeviceClass } from './DeviceClass'

export interface DeviceCamerasInput {
	id?: number | undefined
	deviceId?: number | undefined
	enabled?: boolean | undefined
	streamType?: 'mjpeg' | 'hls' | 'webrtc' | 'rtsp' | 'local' | undefined
	streamUrl?: string | undefined
	snapshotUrl?: string | undefined
	createdAt?: string | undefined
	updatedAt?: string | undefined
	device?: DeviceClass | undefined
}

export class DeviceCamerasClass implements DeviceCamerasInput {
	id: number | undefined
	deviceId: number | undefined
	enabled: boolean | undefined
	streamType: 'mjpeg' | 'hls' | 'webrtc' | 'rtsp' | 'local' | undefined
	streamUrl: string | undefined
	snapshotUrl: string | undefined
	createdAt: string | undefined
	updatedAt: string | undefined
	device: DeviceClass | undefined

	constructor(model: DeviceCamerasInput = {}) {
		if (model) {
			Object.assign(this, model)

			if (model.device) {
				this.device = new DeviceClass(model.device)
			}
		}
	}
}

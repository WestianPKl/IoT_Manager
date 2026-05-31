import { useState } from 'react'
import { Icon } from '@mdi/react'
import { mdiTrashCanOutline } from '@mdi/js'
import type { CreateDeviceCamerasInput, DeviceCamerasStreamType } from '~/api/deviceApi'
import type { DeviceCamerasClass } from '~/types/device/DeviceCamerasClass'
import ConfirmDialog from '~/components/ui/confirm-dialog'

interface DeviceCamerasRowProps {
	camera: DeviceCamerasClass
	deviceId: number
	addDeviceCameras: (
		data: { body: CreateDeviceCamerasInput; id: number | undefined },
		isAddDeviceCameras?: boolean,
	) => void
	deleteDeviceCameras: (id: number) => void
	canWrite: boolean
	canDelete: boolean
	readOnly?: boolean
}

export default function DeviceCamerasRow({
	camera,
	deviceId,
	addDeviceCameras,
	deleteDeviceCameras,
	canWrite,
	canDelete,
	readOnly = false,
}: DeviceCamerasRowProps) {
	const [enabled, setEnabled] = useState<boolean | undefined>(camera.enabled)
	const [streamType, setStreamType] = useState<DeviceCamerasStreamType>(camera.streamType)
	const [streamUrl, setStreamUrl] = useState<string | undefined>(camera.streamUrl)
	const [snapshotUrl, setSnapshotUrl] = useState<string | undefined>(camera.snapshotUrl)
	const [showConfirm, setShowConfirm] = useState(false)

	function save(overrides: Partial<CreateDeviceCamerasInput> = {}) {
		addDeviceCameras(
			{ body: { deviceId, enabled, streamType, streamUrl, snapshotUrl, ...overrides }, id: camera.id },
			false,
		)
	}

	return (
		<>
			<tr className='bg-white transition-colors hover:bg-red-50 group'>
				<td className='px-5 py-3 text-slate-400'>{camera.id}</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='checkbox'
							name='Enabled'
							className='h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500'
							checked={enabled}
							onChange={e => {
								const newEnabled = e.target.checked
								setEnabled(newEnabled)
								save({ enabled: newEnabled })
							}}
							disabled={readOnly}
						/>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<select
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={streamType}
							disabled={readOnly}
							onChange={e => {
								const newStreamType = e.target.value as DeviceCamerasStreamType
								setStreamType(newStreamType)
								save({ streamType: newStreamType })
							}}>
							<option value='mjpeg'>MJPEG</option>
							<option value='hls'>HLS</option>
							<option value='webrtc'>WebRTC</option>
							<option value='rtsp'>RTSP</option>
							<option value='local'>Local</option>
						</select>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='text'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={streamUrl || ''}
							onChange={e => setStreamUrl(e.target.value)}
							onBlur={() => save({ streamUrl })}
							disabled={readOnly}
						/>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='text'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={snapshotUrl || ''}
							onChange={e => setSnapshotUrl(e.target.value)}
							onBlur={() => save({ snapshotUrl })}
							disabled={readOnly}
						/>
					</span>
				</td>
				{!readOnly && canDelete && (
					<td className='px-5 py-3 text-right'>
						<span className='font-medium text-slate-800'>
							<div className='inline-flex overflow-hidden rounded-lg border border-slate-200'>
								<button
									title='Delete camera'
									onClick={() => setShowConfirm(true)}
									className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer'>
									<Icon path={mdiTrashCanOutline} size={0.65} />
								</button>
							</div>
						</span>
					</td>
				)}
			</tr>
			{showConfirm && (
				<ConfirmDialog
					onConfirm={() => {
						if (camera.id !== undefined) deleteDeviceCameras(camera.id)
						setShowConfirm(false)
					}}
					onCancel={() => setShowConfirm(false)}
				/>
			)}
		</>
	)
}

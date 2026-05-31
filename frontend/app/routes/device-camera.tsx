import { useState, useEffect } from 'react'
import type { Route } from './+types/device-camera'
import { Icon } from '@mdi/react'
import {
	mdiCamera,
	mdiCheckCircle,
	mdiCloseCircle,
	mdiOpenInNew,
	mdiClose,
	mdiVideoOff,
	mdiRadioboxMarked,
} from '@mdi/js'
import { deviceApi, useGetDeviceCamerasQuery } from '~/api/deviceApi'
import type { DeviceCamerasClass } from '~/types/device/DeviceCamerasClass'
import { checkPermissionAction } from '~/stores/account-actions'
import LoadingSpinner from '~/components/ui/loading-spinner'
import NoPermission from '~/components/ui/no-permission'
import PageHeader from '~/components/ui/page-header'
import EmptyState from '~/components/ui/empty-state'
import { useAppDispatch } from '~/stores/hooks'
import { socket } from '~/socket/socket'

const STREAM_TYPE_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
	mjpeg: { label: 'MJPEG', bg: 'bg-violet-100', text: 'text-violet-700' },
	hls: { label: 'HLS', bg: 'bg-blue-100', text: 'text-blue-700' },
	webrtc: { label: 'WebRTC', bg: 'bg-green-100', text: 'text-green-700' },
	rtsp: { label: 'RTSP', bg: 'bg-amber-100', text: 'text-amber-700' },
	local: { label: 'Local', bg: 'bg-slate-100', text: 'text-slate-600' },
}

export function meta({ params }: Route.MetaArgs) {
	return [
		{ title: `IoT Manager - Cameras ID${params.deviceId}` },
		{
			name: 'description',
			content: 'IoT Manager description',
		},
	]
}

export default function DeviceCamera({ params }: Route.ComponentProps) {
	const deviceId = Number(params.deviceId)
	const dispatch = useAppDispatch()

	const [activeCamera, setActiveCamera] = useState<DeviceCamerasClass | null>(null)
	const [snapshotTimestamp, setSnapshotTimestamp] = useState(() => Date.now())

	const { data: deviceCameras = [], isLoading: isDeviceCamerasLoading } = useGetDeviceCamerasQuery({
		deviceId,
	})

	const canRead = dispatch(checkPermissionAction('devices', 'READ'))

	useEffect(() => {
		if (!deviceId) return

		function onRefreshDataEvent() {
			setSnapshotTimestamp(Date.now())
			dispatch(deviceApi.util.invalidateTags(['DeviceCameras']))
		}

		const eventName = `camera_frame_${deviceId}`

		socket.on(eventName, onRefreshDataEvent)

		return () => {
			socket.off(eventName, onRefreshDataEvent)
		}
	}, [dispatch, deviceId])

	if (isDeviceCamerasLoading) {
		return <LoadingSpinner />
	}

	if (!canRead) {
		return <NoPermission />
	}

	return (
		<div>
			<PageHeader title='Device Cameras' subtitle='Browse available device cameras.' />
			{deviceCameras.length === 0 ? (
				<EmptyState message='No device cameras found.' />
			) : (
				<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
					{deviceCameras.map(camera => {
						const streamConf = STREAM_TYPE_CONFIG[camera.streamType ?? ''] ?? {
							label: camera.streamType ?? '—',
							bg: 'bg-slate-100',
							text: 'text-slate-600',
						}
						return (
							<button
								key={camera.deviceId}
								onClick={() => setActiveCamera(camera)}
								className='group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:shadow-md hover:border-violet-300 text-left cursor-pointer'>
								<div className='relative flex h-36 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 overflow-hidden'>
									{camera.snapshotUrl ? (
										<img
											src={`${import.meta.env.VITE_API_URL}/${camera.snapshotUrl}?w=150&h=150&format=webp&t=${snapshotTimestamp}`}
											alt='snapshot'
											className='h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100'
										/>
									) : (
										<Icon
											path={mdiCamera}
											size={2.5}
											className={
												camera.streamUrl
													? 'text-slate-500 transition-colors group-hover:text-violet-400'
													: 'text-slate-700'
											}
										/>
									)}
									{camera.streamUrl && !camera.snapshotUrl && (
										<span className='absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-red-600/90 px-2.5 py-0.5 text-xs font-bold text-white'>
											<Icon path={mdiRadioboxMarked} size={0.5} />
											LIVE
										</span>
									)}
									<span
										className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${camera.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
										<Icon path={camera.enabled ? mdiCheckCircle : mdiCloseCircle} size={0.5} />
										{camera.enabled ? 'Enabled' : 'Disabled'}
									</span>
									<span
										className={`absolute left-3 top-3 rounded-full px-2 py-0.5 text-xs font-semibold ${streamConf.bg} ${streamConf.text}`}>
										{streamConf.label}
									</span>
								</div>
								<div className='flex flex-1 flex-col gap-1 px-4 py-3'>
									<p className='text-xs font-semibold uppercase tracking-wide text-slate-400'>
										Camera #{camera.deviceId}
									</p>
									<p className='truncate text-sm font-medium text-slate-800'>
										{camera.device?.name ?? `Device #${camera.deviceId}`}
									</p>
									{camera.streamUrl && <p className='truncate text-xs text-slate-400'>{camera.streamUrl}</p>}
								</div>
							</button>
						)
					})}
				</div>
			)}

			{activeCamera && (
				<div
					className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm'
					onClick={() => setActiveCamera(null)}>
					<div
						className='relative flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-slate-900 shadow-2xl'
						onClick={e => e.stopPropagation()}>
						<div className='flex items-center justify-between px-5 py-3 border-b border-slate-700'>
							<div className='flex items-center gap-2'>
								<Icon path={mdiCamera} size={0.75} className='text-violet-400' />
								<span className='text-sm font-semibold text-white'>
									{activeCamera.device?.name ?? `Device #${activeCamera.deviceId}`} — Camera #{activeCamera.deviceId}
								</span>
							</div>
							<div className='flex items-center gap-2'>
								{activeCamera.streamUrl && (
									<a
										href={activeCamera.streamUrl}
										target='_blank'
										rel='noopener noreferrer'
										className='inline-flex items-center gap-1 rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-violet-500 hover:text-violet-300'>
										<Icon path={mdiOpenInNew} size={0.55} />
										Open stream
									</a>
								)}
								<button
									onClick={() => setActiveCamera(null)}
									className='rounded-lg border border-slate-600 p-1.5 text-slate-400 transition-colors hover:border-slate-500 hover:text-white cursor-pointer'>
									<Icon path={mdiClose} size={0.65} />
								</button>
							</div>
						</div>
						<div className='flex min-h-64 items-center justify-center bg-black'>
							<CameraViewer camera={activeCamera} timestamp={snapshotTimestamp} />
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

function CameraViewer({ camera, timestamp }: { camera: DeviceCamerasClass; timestamp: number }) {
	if (!camera.snapshotUrl && !camera.streamUrl) {
		return (
			<div className='flex flex-col items-center gap-3 text-slate-500'>
				<Icon path={mdiVideoOff} size={2} />
				<p className='text-sm'>No camera source configured</p>
			</div>
		)
	}

	if (camera.streamUrl) {
		if (camera.streamType === 'mjpeg') {
			return <img src={camera.streamUrl} alt='Live MJPEG stream' className='max-h-[60vh] w-full object-contain' />
		}

		if (camera.streamType === 'hls' || camera.streamType === 'local') {
			return <video src={camera.streamUrl} autoPlay muted controls className='max-h-[60vh] w-full' />
		}

		return (
			<div className='flex flex-col items-center gap-4 text-slate-400 px-6 py-8 text-center'>
				<Icon path={mdiVideoOff} size={1.8} />
				<p className='text-sm'>
					<span className='font-semibold text-slate-300 uppercase'>{camera.streamType}</span> streams cannot be played
					directly in the browser.
				</p>
				<a
					href={camera.streamUrl}
					target='_blank'
					rel='noopener noreferrer'
					className='inline-flex items-center gap-1.5 rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 transition-colors hover:border-violet-500 hover:text-violet-300'>
					<Icon path={mdiOpenInNew} size={0.6} />
					Open stream externally
				</a>
			</div>
		)
	}

	return (
		<img
			src={`${import.meta.env.VITE_API_URL}/${camera.snapshotUrl}?t=${timestamp}`}
			alt={`Camera ${camera.deviceId} snapshot`}
			className='max-h-[60vh] w-full object-contain'
		/>
	)
}

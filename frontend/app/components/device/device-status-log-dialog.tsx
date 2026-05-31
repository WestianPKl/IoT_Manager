import { deviceApi, useGetDeviceIdStatusLogQuery } from '~/api/deviceApi'
import { DeviceStatusLogClass } from '~/types/device/DeviceStatusLogClass'
import { Icon } from '@mdi/react'
import { mdiInformationOff } from '@mdi/js'
import LoadingSpinner from '../ui/loading-spinner'
import { socket } from '~/socket/socket'
import { useEffect } from 'react'
import { useAppDispatch } from '~/stores/hooks'
import { formatLocalDateTime } from '../time'

interface DeviceStatusLogDialogProps {
	deviceId: number
}

export default function DeviceStatusLogDialog({ deviceId }: DeviceStatusLogDialogProps) {
	const dispatch = useAppDispatch()
	const { data: devicesStatusLog = new DeviceStatusLogClass(), isLoading: isDevicesStatusLogLoading } =
		useGetDeviceIdStatusLogQuery(deviceId)

	useEffect(() => {
		if (!deviceId) return

		function onRefreshDataEvent() {
			dispatch(deviceApi.util.invalidateTags(['DeviceStatusLog']))
		}

		const eventName = `status_update_${deviceId}`

		socket.on(eventName, onRefreshDataEvent)

		return () => {
			socket.off(eventName, onRefreshDataEvent)
		}
	}, [deviceId, dispatch])

	if (isDevicesStatusLogLoading) {
		return <LoadingSpinner />
	}

	return (
		<>
			{!devicesStatusLog.id ? (
				<div className='flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 py-14 text-center text-slate-400'>
					<Icon path={mdiInformationOff} size={2} className='text-slate-300' />
					<p className='text-sm font-medium'>No device status logs available for this device.</p>
				</div>
			) : (
				<div className='rounded-xl border border-slate-200 shadow-sm bg-white p-6 space-y-4'>
					<div className='grid grid-cols-2 gap-4 sm:grid-cols-3'>
						<div className='rounded-lg bg-slate-50 px-4 py-3'>
							<p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>IP Address</p>
							<p className='mt-1 text-sm font-medium text-slate-800'>{devicesStatusLog.ipAddress ?? '—'}</p>
						</div>
						<div className='rounded-lg bg-slate-50 px-4 py-3'>
							<p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>HW Version</p>
							<p className='mt-1 text-sm font-medium text-slate-800'>{devicesStatusLog.hwVersion ?? '—'}</p>
						</div>
						<div className='rounded-lg bg-slate-50 px-4 py-3'>
							<p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>SW Version</p>
							<p className='mt-1 text-sm font-medium text-slate-800'>{devicesStatusLog.swVersion ?? '—'}</p>
						</div>
						<div className='rounded-lg bg-slate-50 px-4 py-3'>
							<p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>Uptime</p>
							<p className='mt-1 text-sm font-medium text-slate-800'>{devicesStatusLog.uptime ?? '—'}</p>
						</div>
						<div className='rounded-lg bg-slate-50 px-4 py-3'>
							<p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>RSSI</p>
							<p className='mt-1 text-sm font-medium text-slate-800'>{devicesStatusLog.rssi ?? '—'}</p>
						</div>
					</div>
					<div className='flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-400 tabular-nums'>
						<span>
							<span className='font-semibold uppercase tracking-wider'>Seen at:</span>
							{formatLocalDateTime(devicesStatusLog.seenAt, true)}
						</span>
						<span>
							<span className='font-semibold uppercase tracking-wider'>Created at:</span>
							{formatLocalDateTime(devicesStatusLog.createdAt, true)}
						</span>
					</div>
				</div>
			)}
		</>
	)
}

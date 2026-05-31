import {
	mdiChartLine,
	mdiCog,
	mdiEye,
	mdiWifi,
	mdiWifiOff,
	mdiBell,
	mdiBellOff,
	mdiHistory,
	mdiFlash,
	mdiMapMarker,
	mdiTag,
	mdiCamera,
	mdiRadar,
} from '@mdi/js'
import { Icon } from '@mdi/react'
import { useNavigate } from 'react-router'
import {
	deviceApi,
	useCreateDeviceSubscriptionMutation,
	useDeleteDeviceSubscriptionMutation,
	useGetDeviceAlertsQuery,
} from '~/api/deviceApi'
import LoadingSpinner from './ui/loading-spinner'
import type { DeviceClass } from '~/types/device/DeviceClass'
import { DEVICE_ICON_MAP } from './device/device-icons'
import { showAlert } from '~/stores/application-store'
import { useAppDispatch } from '~/stores/hooks'
import type { ApiError } from '~/api/api'
import { socket } from '~/socket/socket'
import { useEffect } from 'react'
import { formatLocalDateTime } from './time'

interface MainLoggerFormProps {
	device: DeviceClass
	isSubscribed?: boolean
	onShowDeviceAlertRules: (id: number) => void
	onShowDeviceStatusLog: (id: number) => void
	onShowDeviceEvents: (id: number) => void
}

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>
	if (apiError.message) return apiError.message
	return 'Alert operation failed'
}

function isSeenWithinHour(seenAt: string | undefined): boolean {
	if (!seenAt) return false
	const seen = new Date(seenAt)
	return Date.now() - seen.getTime() < 60 * 60 * 1000
}

function resolveIcon(iconKey: string | undefined, isOnline: boolean): string {
	if (iconKey && DEVICE_ICON_MAP[iconKey]) return DEVICE_ICON_MAP[iconKey]
	return isOnline ? mdiWifi : mdiWifiOff
}

export default function MainLogger({
	device,
	isSubscribed = false,
	onShowDeviceAlertRules,
	onShowDeviceStatusLog,
	onShowDeviceEvents,
}: MainLoggerFormProps) {
	const dispatch = useAppDispatch()
	const navigate = useNavigate()

	const { data: deviceAlerts = [], isLoading: isDeviceAlertsLoading } = useGetDeviceAlertsQuery(
		{
			deviceId: device.id,
			isReaded: false,
		},
		{ skip: device.id === undefined },
	)

	const [createSubscription] = useCreateDeviceSubscriptionMutation()
	const [deleteSubscription] = useDeleteDeviceSubscriptionMutation()

	useEffect(() => {
		if (!device.id) return

		function onRefreshDataEvent() {
			dispatch(deviceApi.util.invalidateTags(['Device', 'DeviceStatusLog', 'DeviceAlerts']))
		}

		const eventName = `status_update_${device.id}`

		socket.on(eventName, onRefreshDataEvent)

		return () => {
			socket.off(eventName, onRefreshDataEvent)
		}
	}, [device.id, dispatch])

	if (isDeviceAlertsLoading) {
		return <LoadingSpinner />
	}

	const isOnline = isSeenWithinHour(device.statusLog?.seenAt)
	const hasAlerts = deviceAlerts.length > 0
	const iconPath = resolveIcon(device.icon, isOnline)

	const buttonCount =
		4 + (device.hasSensor ? 1 : 0) + (device.hasCharts ? 1 : 0) + (device.hasCamera ? 1 : 0) + (device.hasRadar ? 1 : 0)

	const gridStyle: React.CSSProperties = {
		display: 'grid',
		gridTemplateColumns: `repeat(${buttonCount}, minmax(0, 1fr))`,
	}

	function handleSubscription(deviceId: number, shouldDelete: boolean) {
		if (deviceId === undefined) return
		if (!shouldDelete) {
			createSubscription(deviceId)
				.unwrap()
				.then(() => dispatch(showAlert({ message: 'Subscription created', severity: 'success' })))
				.catch((error: any) => dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' })))
		} else {
			deleteSubscription(deviceId)
				.unwrap()
				.then(() => dispatch(showAlert({ message: 'Subscription deleted', severity: 'success' })))
				.catch((error: any) => dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' })))
		}
	}

	return (
		<div className='flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:shadow-lg'>
			<div className='relative bg-gradient-to-br from-violet-600 to-violet-800 px-5 py-5'>
				<div className='absolute right-4 top-4'>
					{hasAlerts ? (
						<span className='inline-flex items-center gap-1 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white shadow'>
							<span className='h-1.5 w-1.5 rounded-full bg-white animate-pulse' />
							Alert
						</span>
					) : isOnline ? (
						<span className='inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow'>
							<span className='h-1.5 w-1.5 rounded-full bg-white animate-pulse' />
							Online
						</span>
					) : (
						<span className='inline-flex items-center gap-1 rounded-full bg-slate-500 px-2 py-0.5 text-[10px] font-bold text-white shadow'>
							<span className='h-1.5 w-1.5 rounded-full bg-white/60' />
							Offline
						</span>
					)}
				</div>

				<div className='flex items-start gap-3'>
					<div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15'>
						<Icon path={iconPath} size={0.85} className='text-white' />
					</div>
					<div className='min-w-0 pr-14'>
						<p className='truncate text-sm font-bold text-white'>{device.name}</p>
						<p className='mt-0.5 truncate text-xs text-violet-200'>{device.description}</p>
					</div>
				</div>

				{(device.location || device.group?.name) && (
					<div className='mt-3 flex flex-wrap gap-1.5'>
						{device.location && (
							<span className='inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-violet-100'>
								<Icon path={mdiMapMarker} size={0.4} />
								<span className='truncate max-w-[120px]'>{device.location}</span>
							</span>
						)}
						{device.group?.name && (
							<span className='inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-violet-100'>
								<Icon path={mdiTag} size={0.4} />
								<span className='truncate max-w-[120px]'>{device.group.name}</span>
							</span>
						)}
					</div>
				)}

				<div className='mt-4 flex items-center justify-between'>
					<div>
						<p className='text-[9px] uppercase tracking-wider text-violet-300'>IP Address</p>
						<p className='text-xs font-semibold text-white'>{device.statusLog?.ipAddress ?? '—'}</p>
					</div>
					<div className='text-right'>
						<p className='text-[9px] uppercase tracking-wider text-violet-300'>Serial Number</p>
						<p className='text-xs font-semibold text-white'>{device.serialNumber ?? '—'}</p>
					</div>
				</div>
			</div>

			{device.hasSensor && (
				<div className='px-5 py-3 border-b border-slate-100'>
					{device.lastValues.length > 0 ? (
						<>
							<p className='mb-2 text-[9px] uppercase tracking-wider text-slate-400'>Last Data</p>
							<div className='flex flex-wrap gap-2'>
								{[...device.lastValues]
									.sort((a, b) => (a.parameter?.displayOrder ?? 0) - (b.parameter?.displayOrder ?? 0))
									.map(value => {
										const paramColor = value.parameter?.color
										const paramIconPath = value.parameter?.icon ? DEVICE_ICON_MAP[value.parameter.icon] : undefined
										return (
											<span
												key={value.id}
												style={
													paramColor
														? { borderColor: paramColor, color: paramColor }
														: { borderColor: '#e0e7ff', color: '#4338ca' }
												}
												className='inline-flex items-center gap-1 rounded-lg border bg-white px-2.5 py-1 text-xs font-medium'>
												{paramIconPath && <Icon path={paramIconPath} size={0.5} />}
												<span className='font-bold'>{value.value ?? '—'}</span>
												{value.parameter?.unit && <span className='opacity-60'>{value.parameter.unit}</span>}
											</span>
										)
									})}
							</div>
						</>
					) : (
						<>
							<p className='mb-2 text-[9px] uppercase tracking-wider text-slate-400'>Last Data</p>
							<div className='flex flex-wrap gap-2'>
								<span className='inline-flex items-center gap-1 rounded-lg border bg-white px-2.5 py-1 text-xs font-medium'>
									No data available
								</span>
							</div>
						</>
					)}
				</div>
			)}

			{!device.hasSensor && (
				<div className='px-5 py-3 border-b border-slate-100'>
					<p className='mb-2 text-[9px] uppercase tracking-wider text-slate-400'>Capabilities</p>
					<div className='flex flex-wrap gap-2'>
						{device.hasCamera && (
							<span className='inline-flex items-center gap-1 rounded-lg border border-violet-100 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600'>
								<Icon path={mdiCamera} size={0.5} />
								Camera
							</span>
						)}
						{device.hasRadar && (
							<span className='inline-flex items-center gap-1 rounded-lg border border-violet-100 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600'>
								<Icon path={mdiRadar} size={0.5} />
								Radar
							</span>
						)}
						{device.hasCharts && (
							<span className='inline-flex items-center gap-1 rounded-lg border border-violet-100 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600'>
								<Icon path={mdiChartLine} size={0.5} />
								Charts
							</span>
						)}
						{!device.hasCamera && !device.hasRadar && !device.hasCharts && (
							<span className='inline-flex items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-400'>
								No sensor module
							</span>
						)}
					</div>
				</div>
			)}

			{device.events && device.events.length > 0 && (
				<div className='border-b border-slate-100 px-5 py-3'>
					<p className='mb-2 text-[9px] uppercase tracking-wider text-slate-400'>Recent Events</p>
					<div className='flex flex-col gap-1.5'>
						{device.events.slice(0, 3).map(event => (
							<div key={event.id} className='flex items-start gap-2'>
								<span
									className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
										event.severity === 'critical'
											? 'bg-rose-100 text-rose-700'
											: event.severity === 'error'
												? 'bg-red-100 text-red-600'
												: event.severity === 'warning'
													? 'bg-amber-100 text-amber-600'
													: 'bg-blue-100 text-blue-600'
									}`}>
									{event.severity ?? 'info'}
								</span>
								<span className='text-[11px] leading-tight text-slate-600'>{event.message ?? event.type ?? '—'}</span>
							</div>
						))}
					</div>
				</div>
			)}

			<div className='flex items-center justify-between bg-slate-50 px-5 py-2 border-b border-slate-100'>
				<span className='text-[10px] text-slate-400'>Last seen</span>
				<span className={`text-[10px] font-medium ${isOnline ? 'text-emerald-600' : 'text-slate-500'}`}>
					{device.statusLog?.seenAt ? formatLocalDateTime(device.statusLog.seenAt, true) : '—'}
				</span>
			</div>

			<div style={gridStyle} className='divide-x divide-slate-100 border-t border-slate-100'>
				{device.hasSensor && (
					<button
						title='View data log'
						className='flex flex-col items-center gap-1 py-3 text-slate-400 transition-colors duration-200 hover:bg-violet-50 hover:text-violet-600 cursor-pointer'
						onClick={() => navigate(`/data-log/${device.id}`)}>
						<Icon path={mdiEye} size={0.8} />
						<span className='text-[10px] font-medium'>View</span>
					</button>
				)}
				{device.hasCharts && (
					<button
						title='Charts'
						className='flex flex-col items-center gap-1 py-3 text-slate-400 transition-colors duration-200 hover:bg-violet-50 hover:text-violet-600 cursor-pointer'
						onClick={() => navigate(`/data-chart/${device.id}`)}>
						<Icon path={mdiChartLine} size={0.8} />
						<span className='text-[10px] font-medium'>Charts</span>
					</button>
				)}
				<button
					title='Status Log'
					className='flex flex-col items-center gap-1 py-3 text-slate-400 transition-colors duration-200 hover:bg-violet-50 hover:text-violet-600 cursor-pointer'
					onClick={() => onShowDeviceStatusLog(device.id ?? 0)}>
					<Icon path={mdiHistory} size={0.8} />
					<span className='text-[10px] font-medium'>Status</span>
				</button>
				<button
					title='Device Events'
					className='flex flex-col items-center gap-1 py-3 text-slate-400 transition-colors duration-200 hover:bg-violet-50 hover:text-violet-600 cursor-pointer'
					onClick={() => onShowDeviceEvents(device.id ?? 0)}>
					<Icon path={mdiFlash} size={0.8} />
					<span className='text-[10px] font-medium'>Events</span>
				</button>
				<button
					title='Alerts & Settings'
					className={`flex flex-col items-center gap-1 py-3 transition-colors duration-200 cursor-pointer ${
						hasAlerts ? 'text-rose-500 hover:bg-rose-50' : 'text-slate-400 hover:bg-violet-50 hover:text-violet-600'
					}`}
					onClick={() => onShowDeviceAlertRules(device.id ?? 0)}>
					<div className='relative'>
						<Icon path={mdiCog} size={0.8} />
						{hasAlerts && (
							<span className='absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white ring-1 ring-white'>
								{deviceAlerts.length}
							</span>
						)}
					</div>
					<span className='text-[10px] font-medium'>Settings</span>
				</button>
				{device.hasCamera && (
					<button
						title='Camera'
						className='flex flex-col items-center gap-1 py-3 text-slate-400 transition-colors duration-200 hover:bg-violet-50 hover:text-violet-600 cursor-pointer'
						onClick={() => navigate(`/device/${device.id}/camera`)}>
						<Icon path={mdiCamera} size={0.8} />
						<span className='text-[10px] font-medium'>Camera</span>
					</button>
				)}
				{device.hasRadar && (
					<button
						title='Radar'
						className='flex flex-col items-center gap-1 py-3 text-slate-400 transition-colors duration-200 hover:bg-violet-50 hover:text-violet-600 cursor-pointer'
						onClick={() => navigate(`/device/${device.id}/radar`)}>
						<Icon path={mdiRadar} size={0.8} />
						<span className='text-[10px] font-medium'>Radar</span>
					</button>
				)}
				<button
					title={isSubscribed ? 'Unsubscribe from alerts' : 'Subscribe to alerts'}
					className={`flex flex-col items-center gap-1 py-3 transition-colors duration-200 cursor-pointer ${
						isSubscribed
							? 'text-violet-600 hover:bg-rose-50 hover:text-rose-500'
							: 'text-slate-400 hover:bg-violet-50 hover:text-violet-600'
					}`}
					onClick={() => handleSubscription(device.id ?? 0, isSubscribed)}>
					<Icon path={isSubscribed ? mdiBell : mdiBellOff} size={0.8} />
					<span className='text-[10px] font-medium'>{isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
				</button>
			</div>
		</div>
	)
}

import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { mdiAccessPoint, mdiAccessPointOff, mdiBell, mdiPlus, mdiTag } from '@mdi/js'
import { Icon } from '@mdi/react'
import {
	useCreateDeviceAlertRuleMutation,
	useDeleteDeviceAlertRuleMutation,
	useGetDevicesQuery,
	useGetDeviceSubscriptionsQuery,
	useUpdateDeviceAlertRuleMutation,
	type CreateDeviceAlertRuleInput,
} from '~/api/deviceApi'
import { useAppDispatch, useAppSelector } from '~/stores/hooks'
import MainLogger from './main-logger'
import DeviceAlertRulesDialog from './device/device-rules-dialog'
import DeviceStatusLogDialog from './device/device-status-log-dialog'
import LoadingSpinner from './ui/loading-spinner'
import Dialog from './ui/dialog'
import EmptyState from './ui/empty-state'
import { selectUser } from '~/stores/account-store'
import { showAlert } from '~/stores/application-store'
import type { ApiError } from '~/api/api'
import DeviceEventsDialog from './device/device-events-dialog'

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Device operation failed'
}

export default function MainPage() {
	const dispatch = useAppDispatch()
	const [showDeviceStatusLog, setShowDeviceStatusLog] = useState(false)
	const [showDeviceAlertRules, setShowDeviceAlertRules] = useState(false)
	const [showDeviceEvents, setShowDeviceEvents] = useState(false)
	const [deviceId, setDeviceId] = useState<number | undefined>(undefined)
	const [searchParams] = useSearchParams()
	const searchQuery = searchParams.get('q') ?? ''
	const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null)

	const userFromStore = useAppSelector(selectUser)

	const { data: devices = [], isLoading: isDevicesLoading } = useGetDevicesQuery({ isActive: true })
	const { data: subscriptions = [] } = useGetDeviceSubscriptionsQuery()
	const subscribedIds = new Set(subscriptions.map(s => s.deviceId))

	const [createDeviceAlertRule] = useCreateDeviceAlertRuleMutation()
	const [updateDeviceAlertRule] = useUpdateDeviceAlertRuleMutation()
	const [deleteDeviceAlertRule] = useDeleteDeviceAlertRuleMutation()

	if (isDevicesLoading) {
		return <LoadingSpinner />
	}

	const totalDevices = devices.length
	const onlineDevices = devices.filter(d => {
		if (!d.statusLog?.seenAt) return false
		return Date.now() - new Date(d.statusLog.seenAt).getTime() < 60 * 60 * 1000
	}).length
	const offlineDevices = totalDevices - onlineDevices

	// Unique groups extracted from device list
	const availableGroups = Array.from(
		new Map(devices.filter(d => d.group?.id !== undefined).map(d => [d.group!.id, d.group!])).values(),
	)

	const filteredDevices = devices.filter(d => {
		const q = searchQuery.trim().toLowerCase()
		const matchesSearch =
			!q ||
			d.name?.toLowerCase().includes(q) ||
			d.description?.toLowerCase().includes(q) ||
			d.location?.toLowerCase().includes(q) ||
			d.serialNumber?.toLowerCase().includes(q)
		const matchesGroup = selectedGroupId === null || d.group?.id === selectedGroupId
		return matchesSearch && matchesGroup
	})

	function handleShowDeviceAlertRules(id: number) {
		setDeviceId(id)
		setShowDeviceAlertRules(true)
	}

	function handleShowDeviceStatusLog(id: number) {
		setDeviceId(id)
		setShowDeviceStatusLog(true)
	}

	function handleShowDeviceEvents(id: number) {
		setDeviceId(id)
		setShowDeviceEvents(true)
	}

	function handleDeviceAlertRules(
		{ body, id }: { id?: number; body: CreateDeviceAlertRuleInput },
		isAddDeviceAlertRule?: boolean,
	) {
		if (isAddDeviceAlertRule) {
			createDeviceAlertRule(body)
				.unwrap()
				.then(() => {
					dispatch(showAlert({ message: 'Device alert rule added successfully', severity: 'success' }))
				})
				.catch((error: any) => {
					dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
				})
		} else {
			if (id === undefined) {
				return
			}
			updateDeviceAlertRule({ body, id })
				.unwrap()
				.then(() => {
					dispatch(showAlert({ message: 'Device alert rule updated successfully', severity: 'success' }))
				})
				.catch((error: any) => {
					dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
				})
		}
	}

	function handleDeleteDeviceAlertRule(id: number) {
		deleteDeviceAlertRule(id)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device alert rule deleted successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	return (
		<div>
			<div className='mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
				<div className='border-l-4 border-violet-500 pl-4'>
					<h1 className='text-2xl font-bold text-slate-900'>Dashboard</h1>
					<p className='mt-1 text-sm text-slate-500'>Active devices overview.</p>
				</div>
				{userFromStore?.id && (
					<div className='flex flex-wrap items-center gap-2'>
						<div className='flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm'>
							<Icon path={mdiAccessPoint} size={0.7} className='text-violet-400' />
							<div>
								<p className='text-[9px] uppercase tracking-wider text-slate-400'>Total Devices</p>
								<p className='text-lg font-bold leading-none text-slate-900'>{totalDevices}</p>
							</div>
						</div>
						<div className='flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 shadow-sm'>
							<Icon path={mdiAccessPoint} size={0.7} className='text-emerald-500' />
							<div>
								<p className='text-[9px] uppercase tracking-wider text-emerald-600'>Online</p>
								<p className='text-lg font-bold leading-none text-emerald-700'>{onlineDevices}</p>
							</div>
						</div>
						<div className='flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 shadow-sm'>
							<Icon path={mdiAccessPointOff} size={0.7} className='text-slate-400' />
							<div>
								<p className='text-[9px] uppercase tracking-wider text-slate-500'>Offline</p>
								<p className='text-lg font-bold leading-none text-slate-600'>{offlineDevices}</p>
							</div>
						</div>
						<Link
							to='/devices'
							className='inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-violet-700 active:scale-95'>
							<Icon path={mdiPlus} size={0.75} />
							Add Device
						</Link>
					</div>
				)}
			</div>

			{userFromStore?.id && availableGroups.length > 0 && (
				<div className='mb-6 flex flex-wrap items-center gap-2'>
					<span className='flex items-center gap-1 text-[11px] text-slate-400 uppercase tracking-wider'>
						<Icon path={mdiTag} size={0.5} />
						Group:
					</span>
					<button
						onClick={() => setSelectedGroupId(null)}
						className={`rounded-full px-3 py-1 text-xs font-medium transition ${
							selectedGroupId === null
								? 'bg-violet-600 text-white shadow-sm'
								: 'bg-slate-100 text-slate-600 hover:bg-slate-200'
						}`}>
						All
					</button>
					{availableGroups.map(group => (
						<button
							key={group.id}
							onClick={() => setSelectedGroupId(group.id === selectedGroupId ? null : group.id!)}
							className={`rounded-full px-3 py-1 text-xs font-medium transition ${
								selectedGroupId === group.id
									? 'bg-violet-600 text-white shadow-sm'
									: 'bg-slate-100 text-slate-600 hover:bg-slate-200'
							}`}>
							{group.name}
						</button>
					))}
				</div>
			)}

			{!userFromStore?.id && (
				<div className='overflow-hidden rounded-2xl border border-violet-200 shadow-md'>
					<div className='relative h-48 w-full bg-violet-900'>
						<img src='/banner.png' alt='IoT Manager banner' className='h-full w-full object-cover opacity-80' />
						<div className='absolute inset-0 bg-gradient-to-t from-violet-900/80 to-transparent' />
					</div>
					<div className='bg-gradient-to-br from-violet-50 to-violet-100 px-8 py-7 text-center'>
						<h2 className='text-2xl font-bold text-violet-900 mb-2'>Welcome to IoT Manager</h2>
						<p className='text-violet-700 mb-6'>
							Sign in to monitor your devices and real-time data in one central location.
						</p>
						<div className='flex gap-3 justify-center'>
							<Link
								to='/login'
								className='inline-flex items-center gap-2 rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-violet-700 active:scale-95'>
								Sign In
							</Link>
							<Link
								to='/register'
								className='inline-flex items-center gap-2 rounded-lg border-2 border-violet-600 px-6 py-2.5 text-sm font-semibold text-violet-600 transition-all hover:bg-violet-50'>
								Sign Up
							</Link>
						</div>
					</div>
				</div>
			)}

			{userFromStore?.id && devices.length === 0 ? (
				<EmptyState message='No active devices available.' />
			) : userFromStore?.id && filteredDevices.length === 0 ? (
				<EmptyState message='No devices match your search.' />
			) : (
				<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
					{filteredDevices.map(device => (
						<MainLogger
							key={device.id}
							device={device}
							isSubscribed={subscribedIds.has(device.id)}
							onShowDeviceAlertRules={handleShowDeviceAlertRules}
							onShowDeviceStatusLog={handleShowDeviceStatusLog}
							onShowDeviceEvents={handleShowDeviceEvents}
						/>
					))}
				</div>
			)}

			{showDeviceAlertRules && deviceId && (
				<Dialog title='Device Alert Rules' onClose={() => setShowDeviceAlertRules(false)} size='xl'>
					<DeviceAlertRulesDialog
						deviceId={deviceId}
						addDeviceAlertRule={handleDeviceAlertRules}
						deleteDeviceAlertRule={handleDeleteDeviceAlertRule}
					/>
				</Dialog>
			)}

			{showDeviceStatusLog && deviceId && (
				<Dialog title='Device Status Log' onClose={() => setShowDeviceStatusLog(false)} size='xl'>
					<DeviceStatusLogDialog deviceId={deviceId} />
				</Dialog>
			)}

			{showDeviceEvents && deviceId && (
				<Dialog title='Device Events' onClose={() => setShowDeviceEvents(false)} size='xl'>
					<DeviceEventsDialog deviceId={deviceId} />
				</Dialog>
			)}
		</div>
	)
}

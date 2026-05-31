import type { Route } from './+types/alerts'
import { Icon } from '@mdi/react'
import { mdiBell, mdiBellOff, mdiCheckAll, mdiCheck, mdiTrashCanOutline } from '@mdi/js'
import {
	useGetDeviceAlertsQuery,
	useUpdateDeviceAlertMutation,
	useDeleteDeviceAlertMutation,
	deviceApi,
} from '~/api/deviceApi'
import { useAppDispatch, useAppSelector } from '~/stores/hooks'
import { showAlert } from '~/stores/application-store'
import type { ApiError } from '~/api/api'
import { checkPermissionAction } from '~/stores/account-actions'
import LoadingSpinner from '~/components/ui/loading-spinner'
import NoPermission from '~/components/ui/no-permission'
import PageHeader from '~/components/ui/page-header'
import DataTable from '~/components/ui/data-table'
import { useTableControls } from '~/components/ui/use-table-controls'
import DeleteButton from '~/components/ui/delete-button'
import type { DeviceAlertsClass } from '~/types/device/DeviceAlertsClass'
import { selectUser } from '~/stores/account-store'
import { useEffect } from 'react'
import { socket } from '~/socket/socket'
import { formatLocalDateTime } from '~/components/time'

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>
	if (apiError.message) return apiError.message
	return 'Alert operation failed'
}

export function meta({}: Route.MetaArgs) {
	return [{ title: 'IoT Manager - alerts' }, { name: 'description', content: 'IoT Manager alerts' }]
}

export default function Alerts() {
	const dispatch = useAppDispatch()
	const userFromStore = useAppSelector(selectUser)

	const { data: alerts = [], isLoading } = useGetDeviceAlertsQuery({ userId: userFromStore?.id })
	const [updateAlert] = useUpdateDeviceAlertMutation()
	const [deleteAlert] = useDeleteDeviceAlertMutation()

	const tc = useTableControls(alerts)

	const canWrite = dispatch(checkPermissionAction('devices', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('devices', 'DELETE'))

	useEffect(() => {
		function onRefreshDataEvent() {
			dispatch(deviceApi.util.invalidateTags(['DeviceAlerts']))
		}

		socket.on('device_alerts', onRefreshDataEvent)

		return () => {
			socket.off('device_alerts', onRefreshDataEvent)
		}
	}, [dispatch])

	if (!dispatch(checkPermissionAction('devices', 'READ'))) return <NoPermission />
	if (isLoading) return <LoadingSpinner />

	const unreadCount = alerts.filter(a => !a.isReaded).length

	function handleMarkRead(alert: DeviceAlertsClass) {
		updateAlert({ body: { isReaded: true }, id: alert.id ?? 0 })
			.unwrap()
			.then(() => dispatch(showAlert({ message: 'Alert marked as read', severity: 'success' })))
			.catch((error: any) => dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' })))
	}

	function handleMarkAllRead() {
		const unread = alerts.filter(a => !a.isReaded)
		Promise.all(unread.map(a => updateAlert({ body: { isReaded: true }, id: a.id ?? 0 }).unwrap()))
			.then(() => dispatch(showAlert({ message: `${unread.length} alerts marked as read`, severity: 'success' })))
			.catch((error: any) => dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' })))
	}

	function handleDelete(id: number | undefined) {
		if (id === undefined) return
		deleteAlert(id)
			.unwrap()
			.then(() => dispatch(showAlert({ message: 'Alert deleted', severity: 'success' })))
			.catch((error: any) => dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' })))
	}

	return (
		<div>
			<PageHeader title='Alerts' subtitle='Monitor and manage device alerts.' />

			<div className='mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3'>
				<div className='flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm'>
					<div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100'>
						<Icon path={mdiBell} size={0.85} className='text-violet-600' />
					</div>
					<div>
						<p className='text-2xl font-bold text-slate-900'>{alerts.length}</p>
						<p className='text-xs text-slate-500'>Total</p>
					</div>
				</div>
				<div className='flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 shadow-sm'>
					<div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100'>
						<Icon path={mdiBell} size={0.85} className='text-red-500' />
					</div>
					<div>
						<p className='text-2xl font-bold text-red-600'>{unreadCount}</p>
						<p className='text-xs text-red-400'>Unread</p>
					</div>
				</div>
				<div className='flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 shadow-sm'>
					<div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100'>
						<Icon path={mdiCheckAll} size={0.85} className='text-emerald-600' />
					</div>
					<div>
						<p className='text-2xl font-bold text-emerald-600'>{alerts.length - unreadCount}</p>
						<p className='text-xs text-emerald-500'>Read</p>
					</div>
				</div>
			</div>

			{canWrite && unreadCount > 0 && (
				<div className='mb-4 flex justify-end'>
					<button
						onClick={handleMarkAllRead}
						className='inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 transition-all hover:bg-emerald-600 hover:text-white active:scale-95 cursor-pointer'>
						<Icon path={mdiCheckAll} size={0.75} />
						Mark all as read
					</button>
				</div>
			)}

			{alerts.length === 0 ? (
				<div className='flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 py-20 text-center'>
					<Icon path={mdiBellOff} size={2.5} className='text-slate-300' />
					<p className='text-sm font-medium text-slate-400'>No alerts found.</p>
				</div>
			) : (
				<DataTable
					columns={[
						{ label: 'ID', key: 'id', sortable: true },
						{ label: 'Device', key: 'deviceId', sortable: true },
						{ label: 'Parameter', key: 'deviceAlertRule', sortable: false },
						{ label: 'Operator', key: 'deviceAlertRule', sortable: false },
						{ label: 'Alert value', key: 'deviceAlertRule', sortable: false },
						{ label: 'Measured value', key: 'dataLog', sortable: false },
						{ label: 'Recorded at', key: 'updatedAt', sortable: true },
						{ label: 'Status', key: 'isReaded', sortable: true },
						...(canWrite || canDelete ? [{ label: 'Actions', align: 'right' as const }] : []),
					]}
					rowCount={tc.paginatedData.length}
					filterQuery={tc.filterQuery}
					onFilterChange={tc.setFilterQuery}
					sortKey={tc.sortKey}
					sortDir={tc.sortDir}
					onSort={tc.toggleSort}
					page={tc.page}
					totalPages={tc.totalPages}
					totalCount={tc.totalCount}
					onPageChange={tc.setPage}>
					{tc.paginatedData.map(alert => (
						<tr
							key={alert.id}
							className={`transition-colors ${
								!alert.isReaded ? 'bg-red-50/60 hover:bg-red-50' : 'bg-white hover:bg-violet-50'
							}`}>
							<td className='px-5 py-3 text-slate-600'>{alert.id}</td>
							<td className='px-5 py-3 font-medium text-slate-800'>{alert.device?.name ?? `#${alert.deviceId}`}</td>
							<td className='px-5 py-3 text-slate-600'>{alert.deviceAlertRule?.parameter?.name ?? '�'}</td>
							<td className='px-5 py-3 text-slate-600'>
								<span className='inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono font-semibold text-slate-700'>
									{alert.deviceAlertRule?.operator ?? '�'}
								</span>
							</td>
							<td className='px-5 py-3 text-slate-600'>{alert.deviceAlertRule?.value ?? '�'}</td>
							<td className='px-5 py-3 font-semibold text-slate-800'>{alert.dataLog?.value ?? '�'}</td>
							<td className='px-5 py-3 text-slate-500 tabular-nums'>{formatLocalDateTime(alert.updatedAt, true)}</td>
							<td className='px-5 py-3'>
								{alert.isReaded ? (
									<span className='inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700'>
										<Icon path={mdiCheck} size={0.55} />
										Read
									</span>
								) : (
									<span className='inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-600'>
										<span className='h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse' />
										Unread
									</span>
								)}
							</td>
							{(canWrite || canDelete) && (
								<td className='px-5 py-3'>
									<div className='flex items-center justify-end gap-1.5'>
										{canWrite && !alert.isReaded && (
											<button
												title='Mark as read'
												onClick={() => handleMarkRead(alert)}
												className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 active:scale-95 cursor-pointer'>
												<Icon path={mdiCheck} size={0.65} />
												Read
											</button>
										)}
										{canDelete && (
											<button
												title='Delete alert'
												onClick={() => handleDelete(alert.id)}
												className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer rounded-lg border border-slate-200'>
													<Icon path={mdiTrashCanOutline} size={0.65} />
											</button>
										)}
									</div>
								</td>
							)}
						</tr>
					))}
				</DataTable>
			)}
		</div>
	)
}

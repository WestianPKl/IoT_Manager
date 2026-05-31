import {
	type CreateDeviceAlertsInput,
	deviceApi,
	useDeleteDeviceAlertMutation,
	useGetDeviceIdAlertsViewQuery,
	useUpdateDeviceAlertMutation,
} from '~/api/deviceApi'
import { useAppDispatch } from '~/stores/hooks'
import { checkPermissionAction } from '~/stores/account-actions'
import { Icon } from '@mdi/react'
import { mdiBellOff, mdiCheckCircleOutline, mdiTrashCanOutline } from '@mdi/js'
import { useEffect } from 'react'
import { DeviceAlertsViewClass } from '~/types/device/DeviceAlertsViewClass'
import { showAlert } from '~/stores/application-store'
import type { ApiError } from '~/api/api'
import LoadingSpinner from '../ui/loading-spinner'
import { socket } from '~/socket/socket'
import { formatLocalDateTime } from '../time'
import DataTable from '../ui/data-table'
import { useTableControls } from '../ui/use-table-controls'

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Device alerts operation failed'
}

interface DeviceAlertsDialogProps {
	deviceId: number
	updateDeviceAlertRule?: (data: { body: CreateDeviceAlertsInput; id: number | undefined }) => void
	deleteDeviceAlertRule?: (id: number) => void
}

export default function DeviceAlertsDialog({
	deviceId,
	updateDeviceAlertRule = () => {},
	deleteDeviceAlertRule = () => {},
}: DeviceAlertsDialogProps) {
	const dispatch = useAppDispatch()

	const { data: devicesAlerts = [], isLoading: isDevicesAlertsLoading } = useGetDeviceIdAlertsViewQuery({
		deviceId,
	})

	const [updateAlert] = useUpdateDeviceAlertMutation()
	const [deleteAlert] = useDeleteDeviceAlertMutation()

	const canWrite = dispatch(checkPermissionAction('devices', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('devices', 'DELETE'))

	const {
		filterQuery,
		setFilterQuery,
		sortKey,
		sortDir,
		toggleSort,
		page,
		setPage,
		totalCount,
		totalPages,
		paginatedData,
	} = useTableControls<DeviceAlertsViewClass>(devicesAlerts, { pageSize: 10 })

	useEffect(() => {
		function onRefreshDataEvent() {
			dispatch(deviceApi.util.invalidateTags(['DeviceAlerts']))
		}

		socket.on('device_alerts', onRefreshDataEvent)

		return () => {
			socket.off('device_alerts', onRefreshDataEvent)
		}
	}, [dispatch])

	if (isDevicesAlertsLoading) {
		return <LoadingSpinner />
	}

	function handleEdit(data: DeviceAlertsViewClass) {
		const deviceAlertId = data.id
		updateAlert({ body: { isReaded: true }, id: deviceAlertId ?? 0 })
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Alert marked as read', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleDelete(id: number | undefined) {
		if (id === undefined) {
			return
		}

		deleteAlert(id)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Alert deleted successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	const columns = [
		{ label: 'Parameter', key: 'parameterName', sortable: true },
		{ label: 'Operator', key: 'ruleOperator', sortable: true },
		{ label: 'Alert Value', key: 'ruleValue', sortable: true, align: 'right' as const },
		{ label: 'Date and time', key: 'recordedAt', sortable: true, align: 'right' as const },
		{ label: 'Measured Value', key: 'logValue', sortable: true, align: 'right' as const },
		{ label: 'Read', key: 'isReaded', sortable: true, align: 'right' as const },
		...(canWrite || canDelete ? [{ label: 'Actions', align: 'right' as const }] : []),
	]

	return (
		<>
			<div className='mb-8 flex items-center justify-between'>
				<div className='border-l-4 border-violet-500 pl-4'>
					<h1 className='text-2xl font-bold text-slate-900'>Device Alerts</h1>
					<p className='mt-1 text-sm text-slate-500'>Browse and manage available device alerts.</p>
				</div>
			</div>

			<DataTable
				columns={columns}
				rowCount={paginatedData.length}
				emptyText='No device alerts found.'
				filterQuery={filterQuery}
				onFilterChange={setFilterQuery}
				filterPlaceholder='Search alerts...'
				sortKey={sortKey}
				sortDir={sortDir}
				onSort={toggleSort}
				page={page}
				totalPages={totalPages}
				totalCount={totalCount}
				onPageChange={setPage}>
				{devicesAlerts.length === 0 ? (
					<tr>
						<td colSpan={columns.length} className='py-14 text-center'>
							<div className='flex flex-col items-center gap-2 text-slate-300'>
								<Icon path={mdiBellOff} size={2} />
								<p className='text-sm font-medium text-slate-400'>No device alerts.</p>
							</div>
						</td>
					</tr>
				) : (
					paginatedData.map(alert => (
						<tr key={alert.id} className='bg-white transition-colors hover:bg-violet-50'>
							<td className='px-5 py-3 font-medium text-slate-800'>{alert.parameterName}</td>
							<td className='px-5 py-3 text-slate-600'>{alert.ruleOperator}</td>
							<td className='px-5 py-3 text-right text-slate-600'>{alert.ruleValue}</td>
							<td className='px-5 py-3 text-right text-slate-500 tabular-nums'>
								{formatLocalDateTime(alert.recordedAt, true)}
							</td>
							<td className='px-5 py-3 text-right text-slate-600'>{alert.logValue}</td>
							<td className='px-5 py-3 text-right'>
								<span
									className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
										alert.isReaded ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
									}`}>
									{alert.isReaded ? 'Read' : 'Unread'}
								</span>
							</td>
							{(canWrite || canDelete) && (
								<td className='px-5 py-3 text-right'>
									<div className='inline-flex divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200'>
										{canWrite && (
											<button
												title='Mark as read'
												onClick={() => handleEdit(alert)}
												className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-green-50 hover:text-green-600 cursor-pointer'>
												<Icon path={mdiCheckCircleOutline} size={0.65} />
											</button>
										)}
										{canDelete && (
											<button
												title='Delete alert'
												onClick={() => handleDelete(alert.id)}
												className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer'>
												<Icon path={mdiTrashCanOutline} size={0.65} />
											</button>
										)}
									</div>
								</td>
							)}
						</tr>
					))
				)}
			</DataTable>
		</>
	)
}

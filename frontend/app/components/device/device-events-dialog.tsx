import {
	type CreateDeviceEventsInput,
	deviceApi,
	useDeleteDeviceEventMutation,
	useGetDeviceIdEventsQuery,
	useUpdateDeviceEventMutation,
} from '~/api/deviceApi'
import { useAppDispatch } from '~/stores/hooks'
import { checkPermissionAction } from '~/stores/account-actions'
import { Icon } from '@mdi/react'
import { mdiBellOff, mdiCheckCircleOutline, mdiTrashCanOutline } from '@mdi/js'
import { useEffect, useState } from 'react'
import { DeviceEventsClass } from '~/types/device/DeviceEventsClass'
import { showAlert } from '~/stores/application-store'
import type { ApiError } from '~/api/api'
import ConfirmDialog from '../ui/confirm-dialog'
import LoadingSpinner from '../ui/loading-spinner'
import { socket } from '~/socket/socket'
import { formatLocalDateTime } from '../time'
import DataTable from '../ui/data-table'
import { useTableControls } from '../ui/use-table-controls'

const SEVERITY_CLASSES: Record<string, string> = {
	critical: 'bg-rose-100 text-rose-700',
	error: 'bg-red-100 text-red-600',
	warning: 'bg-amber-100 text-amber-600',
	info: 'bg-blue-100 text-blue-600',
}

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>
	if (apiError.message) return apiError.message
	return 'Device events operation failed'
}

interface DeviceEventsDialogProps {
	deviceId: number
	updateDeviceEvent?: (data: { body: CreateDeviceEventsInput; id: number | undefined }) => void
	deleteDeviceEvent?: (id: number) => void
}

export default function DeviceEventsDialog({
	deviceId,
	updateDeviceEvent = () => {},
	deleteDeviceEvent = () => {},
}: DeviceEventsDialogProps) {
	const dispatch = useAppDispatch()

	const { data: devicesEvents = [], isLoading: isDevicesEventsLoading } = useGetDeviceIdEventsQuery({
		deviceId,
	})

	const [updateEvent] = useUpdateDeviceEventMutation()
	const [deleteEvent] = useDeleteDeviceEventMutation()

	const canWrite = dispatch(checkPermissionAction('devices', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('devices', 'DELETE'))

	const [confirmDeleteId, setConfirmDeleteId] = useState<number | undefined>(undefined)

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
	} = useTableControls<DeviceEventsClass>(devicesEvents, { pageSize: 10 })

	useEffect(() => {
		function onRefreshDataEvent() {
			dispatch(deviceApi.util.invalidateTags(['DeviceEvents']))
		}

		socket.on('device_events', onRefreshDataEvent)

		return () => {
			socket.off('device_events', onRefreshDataEvent)
		}
	}, [dispatch])

	if (isDevicesEventsLoading) {
		return <LoadingSpinner />
	}

	function handleEdit(data: DeviceEventsClass) {
		const deviceEventId = data.id
		updateEvent({
			body: { type: data.type, severity: data.severity, message: data.message, metadata: data.metadata },
			id: deviceEventId ?? 0,
		})
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Event marked as read', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleDelete(id: number | undefined) {
		if (id === undefined) {
			return
		}

		deleteEvent(id)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Event deleted successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	const columns = [
		{ label: 'Type', key: 'type', sortable: true },
		{ label: 'Severity', key: 'severity', sortable: true },
		{ label: 'Message', key: 'message', sortable: true },
		{ label: 'Metadata' },
		{ label: 'Created at', key: 'createdAt', sortable: true, align: 'right' as const },
		...(canWrite || canDelete ? [{ label: 'Actions', align: 'right' as const }] : []),
	]

	return (
		<>
			<div className='mb-8 flex items-center justify-between'>
				<div className='border-l-4 border-violet-500 pl-4'>
					<h1 className='text-2xl font-bold text-slate-900'>Device Events</h1>
					<p className='mt-1 text-sm text-slate-500'>Browse and manage available device events.</p>
				</div>
			</div>

			<DataTable
				columns={columns}
				rowCount={paginatedData.length}
				emptyText='No device events found.'
				filterQuery={filterQuery}
				onFilterChange={setFilterQuery}
				filterPlaceholder='Search events...'
				sortKey={sortKey}
				sortDir={sortDir}
				onSort={toggleSort}
				page={page}
				totalPages={totalPages}
				totalCount={totalCount}
				onPageChange={setPage}>
				{devicesEvents.length === 0 ? (
					<tr>
						<td colSpan={columns.length} className='py-14 text-center'>
							<div className='flex flex-col items-center gap-2 text-slate-300'>
								<Icon path={mdiBellOff} size={2} />
								<p className='text-sm font-medium text-slate-400'>No device events.</p>
							</div>
						</td>
					</tr>
				) : (
					paginatedData.map(event => (
						<tr key={event.id} className='bg-white transition-colors hover:bg-violet-50'>
							<td className='px-5 py-3 font-medium text-slate-800'>{event.type}</td>
							<td className='px-5 py-3'>
								<span
									className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
										SEVERITY_CLASSES[event.severity ?? ''] ?? 'bg-slate-100 text-slate-500'
									}`}>
									{event.severity}
								</span>
							</td>
							<td className='max-w-xs px-5 py-3 text-slate-600'>{event.message ?? '—'}</td>
							<td className='max-w-xs truncate px-5 py-3 font-mono text-xs text-slate-500'>
								{event.metadata ? JSON.stringify(event.metadata) : '—'}
							</td>
							<td className='px-5 py-3 text-right text-slate-500 tabular-nums'>
								{formatLocalDateTime(event.createdAt, true)}
							</td>
							{(canWrite || canDelete) && (
								<td className='px-5 py-3 text-right'>
									<div className='inline-flex divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200'>
										{canDelete && (
											<button
												title='Delete event'
												onClick={() => setConfirmDeleteId(event.id)}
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
			{confirmDeleteId !== undefined && (
				<ConfirmDialog
					onConfirm={() => {
						handleDelete(confirmDeleteId)
						setConfirmDeleteId(undefined)
					}}
					onCancel={() => setConfirmDeleteId(undefined)}
				/>
			)}
		</>
	)
}

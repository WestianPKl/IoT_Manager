import type { Route } from './+types/data-log'
import { DataLogClass } from '~/types/data/DataLogClass'
import {
	useGetDataIdLogsViewQuery,
	useUpdateDataLogMutation,
	useDeleteDataLogMutation,
	type CreateDataLogInput,
} from '~/api/dataApi'
import { useAppDispatch } from '~/stores/hooks'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import DataLogForm from '~/components/data/data-log-form'
import { showAlert } from '~/stores/application-store'
import type { ApiError } from '~/api/api'
import { checkPermissionAction } from '~/stores/account-actions'
import { Icon } from '@mdi/react'
import { mdiFileExcel, mdiLoading, mdiPencilOutline, mdiTrashCanOutline } from '@mdi/js'
import Dialog from '~/components/ui/dialog'
import ConfirmDialog from '~/components/ui/confirm-dialog'
import LoadingSpinner from '~/components/ui/loading-spinner'
import NoPermission from '~/components/ui/no-permission'
import EmptyState from '~/components/ui/empty-state'
import DataTable from '~/components/ui/data-table'
import { useTableControls } from '~/components/ui/use-table-controls'
import { deviceApi } from '~/api/deviceApi'
import { socket } from '~/socket/socket'
import { formatLocalDateTime } from '~/components/time'

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Data log operation failed'
}

export function meta({ params }: Route.MetaArgs) {
	return [
		{ title: `IoT Manager - data logs` },
		{
			name: 'description',
			content: 'IoT Manager description',
		},
	]
}

export default function DataLogPage({ params }: Route.ComponentProps) {
	const deviceId = Number(params.deviceId)
	const navigate = useNavigate()

	const [updateDataLogRecord, setUpdateDataLogRecord] = useState<DataLogClass>(new DataLogClass())
	const [isUpdate, setIsUpdate] = useState(false)
	const [confirmDeleteId, setConfirmDeleteId] = useState<number | undefined>(undefined)
	const [isDownloading, setIsDownloading] = useState(false)

	const dispatch = useAppDispatch()

	const [updateDataLog] = useUpdateDataLogMutation()
	const [deleteDataLog] = useDeleteDataLogMutation()

	const { data: dataLogs = [], isLoading: isDataLogsLoading } = useGetDataIdLogsViewQuery({ deviceId })
	const tc = useTableControls(dataLogs)

	const canRead = dispatch(checkPermissionAction('data', 'READ'))
	const canWrite = dispatch(checkPermissionAction('data', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('data', 'DELETE'))

	useEffect(() => {
		if (!deviceId) return

		function onRefreshDataEvent() {
			dispatch(deviceApi.util.invalidateTags(['DataLog']))
		}

		const eventName = `status_update_${deviceId}`

		socket.on(eventName, onRefreshDataEvent)

		return () => {
			socket.off(eventName, onRefreshDataEvent)
		}
	}, [deviceId, dispatch])

	if (isDataLogsLoading) {
		return <LoadingSpinner />
	}

	function handleEdit(data: CreateDataLogInput, dataLogId: number | undefined) {
		updateDataLog({ body: data, id: dataLogId ?? 0 })
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Data log updated successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	async function handleDownloadExcel() {
		setIsDownloading(true)
		try {
			const baseUrl = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:3000/api'
			const response = await fetch(`${baseUrl}/data/device/${deviceId}/excel`, {
				credentials: 'include',
			})
			if (!response.ok) {
				dispatch(showAlert({ message: 'Failed to download Excel file', severity: 'error' }))
				return
			}
			const blob = await response.blob()
			const url = URL.createObjectURL(blob)
			const a = document.createElement('a')
			a.href = url
			a.download = `logs-device-${deviceId}.xlsx`
			document.body.appendChild(a)
			a.click()
			document.body.removeChild(a)
			URL.revokeObjectURL(url)
		} catch {
			dispatch(showAlert({ message: 'Failed to download Excel file', severity: 'error' }))
		} finally {
			setIsDownloading(false)
		}
	}

	function handleDelete(id: number | undefined) {
		if (id === undefined) {
			return
		}

		deleteDataLog(id)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Data log deleted successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	if (!canRead) {
		return <NoPermission />
	}

	return (
		<div>
			<div className='mb-8 flex items-center justify-between'>
				<div className='flex items-center gap-3'>
					<button
						className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50 active:scale-95 transition-all cursor-pointer'
						onClick={() => navigate(-1)}>
						� Back
					</button>
					<div className='border-l-4 border-violet-500 pl-4'>
						<h1 className='text-2xl font-bold text-slate-900'>Data Logs</h1>
						<p className='mt-1 text-sm text-slate-500'>{`Device #${deviceId} � browse and manage data logs.`}</p>
					</div>
				</div>
				<button
					className='inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 shadow-sm hover:bg-green-600 hover:text-white active:scale-95 transition-all cursor-pointer disabled:opacity-50'
					onClick={handleDownloadExcel}
					disabled={isDownloading}>
					<Icon
						path={isDownloading ? mdiLoading : mdiFileExcel}
						size={0.8}
						className={isDownloading ? 'animate-spin' : ''}
					/>
					{isDownloading ? 'Downloading...' : 'Export Excel'}
				</button>
			</div>

			{dataLogs.length === 0 ? (
				<EmptyState message='No data logs found.' />
			) : (
				<DataTable
					columns={[
						{ label: 'ID', key: 'id', sortable: true },
						{ label: 'Date and time', key: 'recordedAt', sortable: true },
						{ label: 'Parameter', key: 'parameterName', sortable: true },
						{ label: 'Value', key: 'value', sortable: true },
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
					{tc.paginatedData.map(dataLog => (
						<tr key={dataLog.id} className='bg-white transition-colors hover:bg-violet-50'>
							<td className='px-5 py-3 text-slate-600'>{dataLog.id}</td>
							<td className='px-5 py-3 text-slate-500 tabular-nums'>{formatLocalDateTime(dataLog.recordedAt, true)}</td>
							<td className='px-5 py-3 text-slate-600'>
								{dataLog.parameterName} {dataLog.unit ? `(${dataLog.unit})` : '-'}
							</td>
							<td className='px-5 py-3 text-slate-600'>{dataLog.value}</td>
							{(canWrite || canDelete) && (
								<td className='px-5 py-3 text-right'>
									<div className='inline-flex divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200'>
										{canWrite && (
											<button
												title='Edit log'
												onClick={() => {
													setUpdateDataLogRecord(new DataLogClass(dataLog))
													setIsUpdate(true)
												}}
												className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600 cursor-pointer'>
												<Icon path={mdiPencilOutline} size={0.65} />
											</button>
										)}
										{canDelete && (
											<button
												title='Delete log'
												onClick={() => setConfirmDeleteId(dataLog.id)}
												className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer'>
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

			{isUpdate && (
				<Dialog title='Update data log' onClose={() => setIsUpdate(false)}>
					<DataLogForm
						onSubmit={async data => {
							handleEdit(data, updateDataLogRecord.id)
							setIsUpdate(false)
						}}
						dataLog={updateDataLogRecord}
					/>
				</Dialog>
			)}
			{confirmDeleteId !== undefined && (
				<ConfirmDialog
					onConfirm={() => {
						handleDelete(confirmDeleteId)
						setConfirmDeleteId(undefined)
					}}
					onCancel={() => setConfirmDeleteId(undefined)}
				/>
			)}
		</div>
	)
}

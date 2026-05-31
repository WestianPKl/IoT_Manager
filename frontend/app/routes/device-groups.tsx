import type { Route } from './+types/device-groups'
import { DeviceGroupClass } from '~/types/device/DeviceGroupClass'
import {
	useCreateDeviceGroupMutation,
	useDeleteDeviceGroupMutation,
	useGetDeviceGroupsQuery,
	useUpdateDeviceGroupMutation,
	type CreateDeviceGroupInput,
} from '~/api/deviceApi'
import { useAppDispatch } from '~/stores/hooks'
import { useState } from 'react'
import DeviceGroupForm from '~/components/device/device-group-form'
import { showAlert } from '~/stores/application-store'
import type { ApiError } from '~/api/api'
import { checkPermissionAction } from '~/stores/account-actions'
import Dialog from '~/components/ui/dialog'
import ConfirmDialog from '~/components/ui/confirm-dialog'
import LoadingSpinner from '~/components/ui/loading-spinner'
import NoPermission from '~/components/ui/no-permission'
import PageHeader from '~/components/ui/page-header'
import EmptyState from '~/components/ui/empty-state'
import DataTable from '~/components/ui/data-table'
import { Icon } from '@mdi/react'
import { mdiPencilOutline, mdiTrashCanOutline } from '@mdi/js'
import { useTableControls } from '~/components/ui/use-table-controls'
import { formatLocalDateTime } from '~/components/time'

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Device group operation failed'
}

export function meta({}: Route.MetaArgs) {
	return [
		{ title: 'IoT Manager - device groups' },
		{
			name: 'description',
			content: 'IoT Manager description',
		},
	]
}

export default function DeviceGroups() {
	const [isAdd, setIsAdd] = useState(false)
	const [updateDeviceGroup, setUpdateDeviceGroup] = useState<DeviceGroupClass>(new DeviceGroupClass())
	const [isUpdate, setIsUpdate] = useState(false)
	const [confirmDeleteId, setConfirmDeleteId] = useState<number | undefined>(undefined)
	const dispatch = useAppDispatch()

	const [createDeviceGroup] = useCreateDeviceGroupMutation()
	const [updateDeviceGroupMutation] = useUpdateDeviceGroupMutation()
	const [deleteDeviceGroup] = useDeleteDeviceGroupMutation()

	const { data: deviceGroups = [], isLoading: isDeviceGroupsLoading } = useGetDeviceGroupsQuery({})
	const tc = useTableControls(deviceGroups)

	const canRead = dispatch(checkPermissionAction('devices_groups', 'READ'))
	const canWrite = dispatch(checkPermissionAction('devices_groups', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('devices_groups', 'DELETE'))

	if (isDeviceGroupsLoading) {
		return <LoadingSpinner />
	}

	function handleAdd(data: CreateDeviceGroupInput) {
		createDeviceGroup(data)
			.unwrap()
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
			.finally(() => {
				dispatch(showAlert({ message: 'Device group added successfully', severity: 'success' }))
			})
	}

	function handleEdit(data: CreateDeviceGroupInput, deviceGroupId: number | undefined) {
		updateDeviceGroupMutation({ body: data, id: deviceGroupId ?? 0 })
			.unwrap()
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
			.finally(() => {
				dispatch(showAlert({ message: 'Device group updated successfully', severity: 'success' }))
			})
	}

	function handleDelete(id: number | undefined) {
		if (id === undefined) {
			return
		}

		deleteDeviceGroup(id)
			.unwrap()
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
			.finally(() => {
				dispatch(showAlert({ message: 'Device group deleted successfully', severity: 'success' }))
			})
	}

	if (!canRead) {
		return <NoPermission />
	}

	return (
		<div>
			<PageHeader
				title='Device Groups'
				subtitle='Browse and manage available device groups.'
				onAdd={canWrite ? () => setIsAdd(true) : undefined}
				addLabel='+ Add Device Group'
			/>

			{deviceGroups.length === 0 ? (
				<EmptyState message='No device groups found.' />
			) : (
				<DataTable
					columns={[
						{ label: 'ID', key: 'id', sortable: true },
						{ label: 'Name', key: 'name', sortable: true },
						{ label: 'Description', key: 'description', sortable: true },
						'Created by',
						'Updated by',
						{ label: 'Created at', key: 'createdAt', sortable: true },
						{ label: 'Updated at', key: 'updatedAt', sortable: true },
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
					{tc.paginatedData.map(dataParameter => (
						<tr key={dataParameter.id} className='bg-white transition-colors hover:bg-violet-50/50'>
							<td className='px-5 py-3 font-medium text-slate-800'>{dataParameter.id}</td>
							<td className='px-5 py-3 text-slate-600'>{dataParameter.name}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.description}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.createdBy?.username ?? '—'}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.updatedBy?.username ?? '—'}</td>
							<td className='px-5 py-3 text-slate-500 tabular-nums'>
								{formatLocalDateTime(dataParameter.createdAt, true)}
							</td>
							<td className='px-5 py-3 text-slate-500 tabular-nums'>
								{formatLocalDateTime(dataParameter.updatedAt, true)}
							</td>
							{(canWrite || canDelete) && (
								<td className='px-5 py-3 text-right'>
									<div className='inline-flex divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200'>
										{canWrite && (
											<button
												title='Edit device group'
												onClick={() => {
													setUpdateDeviceGroup(dataParameter)
													setIsUpdate(true)
												}}
												className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600 cursor-pointer'>
												<Icon path={mdiPencilOutline} size={0.65} />
											</button>
										)}
										{canDelete && (
											<button
												title='Delete device group'
												onClick={() => setConfirmDeleteId(dataParameter.id)}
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

			{isAdd && (
				<Dialog title='Add device group' onClose={() => setIsAdd(false)}>
					<DeviceGroupForm
						onSubmit={async data => {
							handleAdd(data)
							setIsAdd(false)
						}}
					/>
				</Dialog>
			)}

			{isUpdate && (
				<Dialog title='Update device group' onClose={() => setIsUpdate(false)}>
					<DeviceGroupForm
						onSubmit={async data => {
							handleEdit(data, updateDeviceGroup.id)
							setIsUpdate(false)
						}}
						deviceGroup={updateDeviceGroup}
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

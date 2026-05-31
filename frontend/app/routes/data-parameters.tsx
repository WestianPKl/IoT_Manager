import type { Route } from './+types/data-parameters'
import { DataParameterClass } from '~/types/data/DataParameterClass'
import {
	useCreateDataParameterMutation,
	useDeleteDataParameterMutation,
	useGetDataParametersQuery,
	useUpdateDataParameterMutation,
	type CreateDataParameterInput,
} from '~/api/dataApi'
import { useAppDispatch } from '~/stores/hooks'
import { useState } from 'react'
import DataParameterForm from '~/components/data/data-parameter-form'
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
import DeleteButton from '~/components/ui/delete-button'
import EditButton from '~/components/ui/edit-button'

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Data parameter operation failed'
}

export function meta({}: Route.MetaArgs) {
	return [
		{ title: 'IoT Manager - data parameters' },
		{
			name: 'description',
			content: 'IoT Manager description',
		},
	]
}

export default function DataParameters() {
	const [isAdd, setIsAdd] = useState(false)
	const [updateDataParameter, setUpdateDataParameter] = useState<DataParameterClass>(new DataParameterClass())
	const [isUpdate, setIsUpdate] = useState(false)
	const [confirmDeleteId, setConfirmDeleteId] = useState<number | undefined>(undefined)
	const dispatch = useAppDispatch()

	const [createDataParameter] = useCreateDataParameterMutation()
	const [updateDataParameterMutation] = useUpdateDataParameterMutation()
	const [deleteDataParameter] = useDeleteDataParameterMutation()

	const { data: dataParameters = [], isLoading: isDataParametersLoading } = useGetDataParametersQuery({})
	const tc = useTableControls(dataParameters)

	const canRead = dispatch(checkPermissionAction('data_parameters', 'READ'))
	const canWrite = dispatch(checkPermissionAction('data_parameters', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('data_parameters', 'DELETE'))

	if (isDataParametersLoading) {
		return <LoadingSpinner />
	}

	function handleAdd(data: CreateDataParameterInput) {
		createDataParameter(data)
			.unwrap()
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
			.finally(() => {
				dispatch(showAlert({ message: 'Data parameter added successfully', severity: 'success' }))
			})
	}

	function handleEdit(data: CreateDataParameterInput, dataParameterId: number | undefined) {
		updateDataParameterMutation({ body: data, id: dataParameterId ?? 0 })
			.unwrap()
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
			.finally(() => {
				dispatch(showAlert({ message: 'Data parameter updated successfully', severity: 'success' }))
			})
	}

	function handleDelete(id: number | undefined) {
		if (id === undefined) {
			return
		}

		deleteDataParameter(id)
			.unwrap()
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
			.finally(() => {
				dispatch(showAlert({ message: 'Data parameter deleted successfully', severity: 'success' }))
			})
	}

	if (!canRead) {
		return <NoPermission />
	}

	return (
		<div>
			<PageHeader
				title='Data Parameters'
				subtitle='Browse and manage available data parameters.'
				onAdd={canWrite ? () => setIsAdd(true) : undefined}
				addLabel='+ Add Data Parameter'
			/>

			{dataParameters.length === 0 ? (
				<EmptyState message='No data parameters found.' />
			) : (
				<DataTable
					columns={[
						{ label: 'ID', key: 'id', sortable: true },
						{ label: 'Key', key: 'key', sortable: true },
						{ label: 'Name', key: 'name', sortable: true },
						{ label: 'Description', key: 'description', sortable: true },
						{ label: 'Unit', key: 'unit', sortable: true },
						{ label: 'Data type', key: 'dataType', sortable: true },
						{ label: 'Is visible', key: 'isVisible', sortable: true },
						{ label: 'Icon', key: 'icon', sortable: true },
						{ label: 'Color', key: 'color', sortable: true },
						{ label: 'Display Order', key: 'displayOrder', sortable: true },
						{ label: 'Decimal Places', key: 'decimalPlaces', sortable: true },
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
							<td className='px-5 py-3 font-medium text-slate-800'>{dataParameter.key}</td>
							<td className='px-5 py-3 text-slate-600'>{dataParameter.name}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.description}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.unit}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.dataType}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.isVisible ? 'Yes' : 'No'}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.icon}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.color}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.displayOrder}</td>
							<td className='px-5 py-3 text-slate-500'>{dataParameter.decimalPlaces}</td>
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
												title='Edit parameter'
												onClick={() => {
													setUpdateDataParameter(dataParameter)
													setIsUpdate(true)
												}}
												className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600 cursor-pointer'>
												<Icon path={mdiPencilOutline} size={0.65} />
											</button>
										)}
										{canDelete && (
											<button
												title='Delete parameter'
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
				<Dialog title='Add data parameter' onClose={() => setIsAdd(false)}>
					<DataParameterForm
						onSubmit={async data => {
							handleAdd(data)
							setIsAdd(false)
						}}
					/>
				</Dialog>
			)}

			{isUpdate && (
				<Dialog title='Update data parameter' onClose={() => setIsUpdate(false)}>
					<DataParameterForm
						onSubmit={async data => {
							handleEdit(data, updateDataParameter.id)
							setIsUpdate(false)
						}}
						dataParameter={updateDataParameter}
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

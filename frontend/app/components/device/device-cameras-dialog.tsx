import { type CreateDeviceCamerasInput, useGetDeviceCamerasQuery } from '~/api/deviceApi'
import { useAppDispatch } from '~/stores/hooks'
import { checkPermissionAction } from '~/stores/account-actions'
import DeviceCamerasRow from './device-cameras-row'
import LoadingSpinner from '../ui/loading-spinner'
import PageHeader from '../ui/page-header'
import EmptyState from '../ui/empty-state'
import DataTable from '../ui/data-table'
import type { DeviceCamerasClass } from '~/types/device/DeviceCamerasClass'
import { useTableControls } from '../ui/use-table-controls'

interface DeviceCamerasDialogProps {
	deviceId: number
	addDeviceCameras?: (
		data: { body: CreateDeviceCamerasInput; id: number | undefined },
		isAddDeviceCameras?: boolean,
	) => void
	deleteDeviceCameras?: (id: number) => void
	readOnly?: boolean
}

export default function DeviceCamerasDialog({
	deviceId,
	addDeviceCameras = () => {},
	deleteDeviceCameras = () => {},
	readOnly = false,
}: DeviceCamerasDialogProps) {
	const dispatch = useAppDispatch()

	const { data: devicesCameras = [], isLoading: isDevicesCamerasLoading } = useGetDeviceCamerasQuery({
		deviceId,
	})

	const canWrite = dispatch(checkPermissionAction('devices', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('devices', 'DELETE'))

	const tc = useTableControls<DeviceCamerasClass>(devicesCameras, { pageSize: 10 })

	if (isDevicesCamerasLoading) {
		return <LoadingSpinner />
	}

	const showActions = (canWrite || canDelete) && !readOnly
	const columns = [
		'ID',
		{ label: 'Enabled', align: 'right' as const },
		{ label: 'Stream Type', align: 'right' as const },
		{ label: 'Stream URL', align: 'right' as const },
		{ label: 'Snapshot URL', align: 'right' as const },
		...(showActions ? [{ label: 'Actions', align: 'right' as const }] : []),
	]

	return (
		<>
			<PageHeader
				title='Device Cameras'
				subtitle='Browse and manage available device cameras.'
				onAdd={
					canWrite && !readOnly
						? () =>
								addDeviceCameras(
									{
										body: { deviceId, enabled: true, streamType: 'mjpeg' },
										id: undefined,
									},
									true,
								)
						: undefined
				}
				addLabel='+ Add camera'
			/>

			{devicesCameras.length === 0 ? (
				<EmptyState message='No device cameras assigned to this device.' />
			) : (
				<DataTable
					columns={columns}
					rowCount={tc.paginatedData.length}
					emptyText='No device cameras match the filter.'
					filterQuery={tc.filterQuery}
					onFilterChange={tc.setFilterQuery}
					page={tc.page}
					totalPages={tc.totalPages}
					totalCount={tc.totalCount}
					onPageChange={tc.setPage}>
					{tc.paginatedData.map(camera => (
						<DeviceCamerasRow
							key={camera.id}
							camera={camera}
							deviceId={deviceId}
							addDeviceCameras={addDeviceCameras}
							deleteDeviceCameras={deleteDeviceCameras}
							canWrite={canWrite && !readOnly}
							canDelete={canDelete && !readOnly}
							readOnly={readOnly}
						/>
					))}
				</DataTable>
			)}
		</>
	)
}

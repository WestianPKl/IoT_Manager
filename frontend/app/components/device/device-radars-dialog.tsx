import { type CreateDeviceRadarsInput, useGetDeviceRadarsQuery } from '~/api/deviceApi'
import { useAppDispatch } from '~/stores/hooks'
import { checkPermissionAction } from '~/stores/account-actions'
import DeviceRadarsRow from './device-radars-row'
import LoadingSpinner from '../ui/loading-spinner'
import PageHeader from '../ui/page-header'
import EmptyState from '../ui/empty-state'
import DataTable from '../ui/data-table'
import type { DeviceRadarsClass } from '~/types/device/DeviceRadarsClass'
import { useTableControls } from '../ui/use-table-controls'

interface DeviceRadarsDialogProps {
	deviceId: number
	addDeviceRadars?: (
		data: { body: CreateDeviceRadarsInput; id: number | undefined },
		isAddDeviceRadars?: boolean,
	) => void
	deleteDeviceRadars?: (id: number) => void
	readOnly?: boolean
}

export default function DeviceRadarsDialog({
	deviceId,
	addDeviceRadars = () => {},
	deleteDeviceRadars = () => {},
	readOnly = false,
}: DeviceRadarsDialogProps) {
	const dispatch = useAppDispatch()

	const { data: devicesRadars = [], isLoading: isDevicesRadarsLoading } = useGetDeviceRadarsQuery({
		deviceId,
	})

	const canWrite = dispatch(checkPermissionAction('devices', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('devices', 'DELETE'))

	const tc = useTableControls<DeviceRadarsClass>(devicesRadars, { pageSize: 10 })

	if (isDevicesRadarsLoading) {
		return <LoadingSpinner />
	}

	const showActions = (canWrite || canDelete) && !readOnly
	const columns = [
		'ID',
		{ label: 'Enabled', align: 'right' as const },
		{ label: 'Radar Type', align: 'right' as const },
		{ label: 'Max Distance', align: 'right' as const },
		{ label: 'Angle Range', align: 'right' as const },
		{ label: 'Position X', align: 'right' as const },
		{ label: 'Position Y', align: 'right' as const },
		{ label: 'Rotation Deg', align: 'right' as const },
		...(showActions ? [{ label: 'Actions', align: 'right' as const }] : []),
	]

	return (
		<>
			<PageHeader
				title='Device Radars'
				subtitle='Browse and manage available device radars.'
				onAdd={
					canWrite && !readOnly
						? () =>
								addDeviceRadars(
									{
										body: { deviceId, enabled: true, radarType: 'custom' },
										id: undefined,
									},
									true,
								)
						: undefined
				}
				addLabel='+ Add radar'
			/>

			{devicesRadars.length === 0 ? (
				<EmptyState message='No device radars assigned to this device.' />
			) : (
				<DataTable
					columns={columns}
					rowCount={tc.paginatedData.length}
					emptyText='No device radars match the filter.'
					filterQuery={tc.filterQuery}
					onFilterChange={tc.setFilterQuery}
					page={tc.page}
					totalPages={tc.totalPages}
					totalCount={tc.totalCount}
					onPageChange={tc.setPage}>
					{tc.paginatedData.map(radar => (
						<DeviceRadarsRow
							key={radar.id}
							radar={radar}
							deviceId={deviceId}
							addDeviceRadars={addDeviceRadars}
							deleteDeviceRadars={deleteDeviceRadars}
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

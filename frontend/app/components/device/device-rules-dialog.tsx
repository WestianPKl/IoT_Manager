import { type CreateDeviceAlertRuleInput, useGetDeviceIdAlertRulesQuery } from '~/api/deviceApi'
import { useAppDispatch } from '~/stores/hooks'
import type { DataParameterClass } from '~/types/data/DataParameterClass'
import { checkPermissionAction } from '~/stores/account-actions'
import DeviceAlertRulesRow from './device-rules-row'
import { useGetDataParametersQuery } from '~/api/dataApi'
import LoadingSpinner from '../ui/loading-spinner'
import PageHeader from '../ui/page-header'
import EmptyState from '../ui/empty-state'
import DataTable from '../ui/data-table'
import type { DeviceAlertRuleClass } from '~/types/device/DeviceAlertRuleClass'
import { useTableControls } from '../ui/use-table-controls'

interface DeviceAlertRulesDialogProps {
	deviceId: number
	addDeviceAlertRule?: (
		data: { body: CreateDeviceAlertRuleInput; id: number | undefined },
		isAddDeviceAlertRule?: boolean,
	) => void
	deleteDeviceAlertRule?: (id: number) => void
	readOnly?: boolean
}

export default function DeviceAlertRulesDialog({
	deviceId,
	addDeviceAlertRule = () => {},
	deleteDeviceAlertRule = () => {},
	readOnly = false,
}: DeviceAlertRulesDialogProps) {
	const dispatch = useAppDispatch()

	const { data: devicesAlertRules = [], isLoading: isDevicesAlertRulesLoading } = useGetDeviceIdAlertRulesQuery({
		deviceId,
	})

	const { data: dataParameters = [], isLoading: isDataParametersLoading } = useGetDataParametersQuery({})

	const canWrite = dispatch(checkPermissionAction('devices', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('devices', 'DELETE'))

	const tc = useTableControls<DeviceAlertRuleClass>(devicesAlertRules, { pageSize: 10 })

	if (isDevicesAlertRulesLoading || isDataParametersLoading) {
		return <LoadingSpinner />
	}

	const showActions = (canWrite || canDelete) && !readOnly
	const columns = [
		'ID',
		'Parameter',
		{ label: 'Operator', align: 'right' as const },
		{ label: 'Value', align: 'right' as const },
		{ label: 'Enabled', align: 'right' as const },
		...(showActions ? [{ label: 'Actions', align: 'right' as const }] : []),
	]

	return (
		<>
			<PageHeader
				title='Device Alert Rules'
				subtitle='Browse and manage available device alert rules.'
				onAdd={
					canWrite && !readOnly
						? () =>
								addDeviceAlertRule(
									{
										body: { deviceId, parameterId: undefined, operator: '==', value: '', enabled: true },
										id: undefined,
									},
									true,
								)
						: undefined
				}
				addLabel='+ Add rule'
			/>

			{devicesAlertRules.length === 0 ? (
				<EmptyState message='No device alert rules assigned to this device.' />
			) : (
				<DataTable
					columns={columns}
					rowCount={tc.paginatedData.length}
					emptyText='No alert rules match the filter.'
					filterQuery={tc.filterQuery}
					onFilterChange={tc.setFilterQuery}
					page={tc.page}
					totalPages={tc.totalPages}
					totalCount={tc.totalCount}
					onPageChange={tc.setPage}>
					{tc.paginatedData.map(rule => (
						<DeviceAlertRulesRow
							key={rule.id}
							rule={rule}
							deviceId={deviceId}						parameters={dataParameters}							addDeviceAlertRule={addDeviceAlertRule}
							deleteDeviceAlertRule={deleteDeviceAlertRule}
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

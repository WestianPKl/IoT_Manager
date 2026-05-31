import { DeviceGroupClass } from '~/types/device/DeviceGroupClass'
import { useGetDeviceGroupsQuery } from '~/api/deviceApi'
import LoadingSpinner from '~/components/ui/loading-spinner'

interface DeviceGroupSelectProps {
	getItem?: (item: DeviceGroupClass | undefined) => void
	item: DeviceGroupClass | null | undefined
	disabled?: boolean
}

export default function DeviceGroupSelect({ getItem, item, disabled }: DeviceGroupSelectProps) {
	const { data: DeviceGroups = [], isLoading: isDeviceGroupsLoading } = useGetDeviceGroupsQuery({})

	if (isDeviceGroupsLoading) {
		return <LoadingSpinner />
	}

	return (
		<div>
			<label className='mb-1 block text-xs font-medium text-slate-600'>Device Group</label>
			<select
				className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
				value={item?.id ?? ''}
				onChange={e => {
					const groupId = Number(e.target.value)
					const selectedGroup = DeviceGroups?.find(p => p.id === groupId)
					if (getItem) {
						getItem(selectedGroup)
					}
				}}>
				<option value=''>No device group</option>
				{DeviceGroups?.map(p => (
					<option key={p.id} value={p.id}>
						{p.name}
					</option>
				))}
			</select>
		</div>
	)
}

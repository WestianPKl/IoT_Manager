import { DeviceClass } from '~/types/device/DeviceClass'
import { useGetDevicesQuery } from '~/api/deviceApi'
import LoadingSpinner from '~/components/ui/loading-spinner'

interface DeviceSelectProps {
	getItem?: (item: DeviceClass | undefined) => void
	item: DeviceClass | null | undefined
	disabled?: boolean
}

export default function DeviceSelect({ getItem, item, disabled }: DeviceSelectProps) {
	const { data: Devices = [], isLoading: isDevicesLoading } = useGetDevicesQuery({})

	if (isDevicesLoading) {
		return <LoadingSpinner />
	}

	return (
		<div>
			<label className='mb-1 block text-xs font-medium text-slate-600'>Device</label>
			<select
				className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
				value={item?.id ?? ''}
				onChange={e => {
					const deviceId = Number(e.target.value)
					const selectedDevice = Devices?.find(p => p.id === deviceId)
					if (getItem) {
						getItem(selectedDevice)
					}
				}}
				disabled={disabled}>
				<option value=''>No device</option>
				{Devices?.map(p => (
					<option key={p.id} value={p.id}>
						{p.name}
					</option>
				))}
			</select>
		</div>
	)
}

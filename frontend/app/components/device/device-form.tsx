import { useEffect, useState, type FormEvent } from 'react'
import { Icon } from '@mdi/react'
import type { CreateDeviceInput } from '~/api/deviceApi'
import { showAlert } from '~/stores/application-store'
import { useAppDispatch } from '~/stores/hooks'
import type { ApiError } from '~/api/api'
import type { DeviceClass } from '~/types/device/DeviceClass'
import { DEVICE_ICONS } from './device-icons'
import { mdiWifi } from '@mdi/js'
import type { DeviceGroupClass } from '~/types/device/DeviceGroupClass'
import DeviceGroupSelect from '~/components/device/device-group-select'

interface DeviceFormProps {
	device?: DeviceClass
	onSubmit: (data: CreateDeviceInput) => Promise<unknown>
}

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>
	if (apiError.message) return apiError.message
	return 'Device could not be created'
}

export default function DeviceForm({ device, onSubmit }: DeviceFormProps) {
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [name, setName] = useState<string>('')
	const [description, setDescription] = useState<string>('')
	const [serialNumber, setSerialNumber] = useState<string>('')
	const [isActive, setIsActive] = useState<boolean>(true)
	const [icon, setIcon] = useState<string>('mdiWifi')
	const [isEdit, setIsEdit] = useState(false)
	const [group, setGroup] = useState<DeviceGroupClass | undefined>(undefined)
	const [location, setLocation] = useState<string>('')
	const [hasCamera, setHasCamera] = useState<boolean>(false)
	const [hasRadar, setHasRadar] = useState<boolean>(false)
	const [hasSensor, setHasSensor] = useState<boolean>(false)
	const [hasCharts, setHasCharts] = useState<boolean>(false)
	const [errors, setErrors] = useState<{ name?: string }>({})
	const dispatch = useAppDispatch()

	useEffect(() => {
		if (device) {
			setName(device.name ?? '')
			setDescription(device.description ?? '')
			setSerialNumber(device.serialNumber ?? '')
			setIsActive(device.isActive ?? true)
			setIcon(device.icon ?? 'mdiWifi')
			setGroup(device.group)
			setLocation(device.location ?? '')
			setHasCamera(device.hasCamera ?? false)
			setHasRadar(device.hasRadar ?? false)
			setHasSensor(device.hasSensor ?? false)
			setHasCharts(device.hasCharts ?? false)
			setIsEdit(true)
		}
	}, [device])

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()

		if (!name.trim()) {
			setErrors({ name: 'Name is required' })
			return
		}

		setErrors({})
		setIsSubmitting(true)

		try {
			await onSubmit({
				name: name.trim(),
				description: description.trim(),
				serialNumber: serialNumber.trim(),
				deviceGroupId: group?.id,
				location: location.trim(),
				isActive,
				hasCamera,
				hasRadar,
				hasSensor,
				hasCharts,
				icon,
			})

			dispatch(
				showAlert({
					message: isEdit ? 'Device updated successfully' : 'Device created successfully',
					severity: 'success',
				}),
			)
		} catch (error) {
			dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
		} finally {
			setIsSubmitting(false)
		}
	}

	const selectedIconDef = DEVICE_ICONS.find(d => d.key === icon)

	return (
		<form onSubmit={handleSubmit} className='flex flex-col gap-4'>
			<div>
				<label className='mb-1 block text-xs font-medium text-slate-600'>Name</label>
				<input
					type='text'
					placeholder='Device name'
					className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
					aria-invalid={Boolean(errors.name)}
					value={name}
					onChange={e => setName(e.target.value)}
					required
				/>
				{errors.name && <p className='mt-1 text-xs text-red-500'>{errors.name}</p>}
			</div>

			<div>
				<label className='mb-1 block text-xs font-medium text-slate-600'>Description</label>
				<textarea
					placeholder='Device description'
					className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
					value={description}
					onChange={e => setDescription(e.target.value)}
				/>
			</div>

			<div>
				<label className='mb-1 block text-xs font-medium text-slate-600'>Serial Number</label>
				<input
					type='text'
					placeholder='Device serial number'
					className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
					value={serialNumber}
					onChange={e => setSerialNumber(e.target.value)}
				/>
			</div>

			<DeviceGroupSelect item={group} getItem={setGroup} disabled={isSubmitting} />

			<div>
				<label className='mb-1 block text-xs font-medium text-slate-600'>Location</label>
				<input
					type='text'
					placeholder='Device location'
					className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
					value={location}
					onChange={e => setLocation(e.target.value)}
				/>
			</div>

			<div>
				<div className='mb-2 flex items-center gap-2'>
					<label className='text-xs font-medium text-slate-600'>Has Camera</label>
				</div>
				<div className='flex items-center gap-4'>
					<input
						type='checkbox'
						id='device-has-camera'
						className='h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500'
						checked={hasCamera}
						onChange={e => setHasCamera(e.target.checked)}
					/>
					<label htmlFor='device-has-camera' className='text-xs font-medium text-slate-600'>
						This device has a camera
					</label>
				</div>
			</div>

			<div>
				<div className='mb-2 flex items-center gap-2'>
					<label className='text-xs font-medium text-slate-600'>Has Radar</label>
				</div>
				<div className='flex items-center gap-4'>
					<input
						type='checkbox'
						id='device-has-radar'
						className='h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500'
						checked={hasRadar}
						onChange={e => setHasRadar(e.target.checked)}
					/>
					<label htmlFor='device-has-radar' className='text-xs font-medium text-slate-600'>
						This device has a radar
					</label>
				</div>
			</div>

			<div>
				<div className='mb-2 flex items-center gap-2'>
					<label className='text-xs font-medium text-slate-600'>Has Sensor</label>
				</div>
				<div className='flex items-center gap-4'>
					<input
						type='checkbox'
						id='device-has-sensor'
						className='h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500'
						checked={hasSensor}
						onChange={e => setHasSensor(e.target.checked)}
					/>
					<label htmlFor='device-has-sensor' className='text-xs font-medium text-slate-600'>
						This device has a sensor
					</label>
				</div>
			</div>

			<div>
				<div className='mb-2 flex items-center gap-2'>
					<label className='text-xs font-medium text-slate-600'>Has Charts</label>
				</div>
				<div className='flex items-center gap-4'>
					<input
						type='checkbox'
						id='device-has-charts'
						className='h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500'
						checked={hasCharts}
						onChange={e => setHasCharts(e.target.checked)}
					/>
					<label htmlFor='device-has-charts' className='text-xs font-medium text-slate-600'>
						This device has charts
					</label>
				</div>
			</div>

			<div>
				<div className='mb-2 flex items-center gap-2'>
					<label className='text-xs font-medium text-slate-600'>Icon</label>
					<span className='inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700'>
						<Icon path={selectedIconDef?.path ?? mdiWifi} size={0.6} />
						{selectedIconDef?.label ?? 'WiFi'}
					</span>
				</div>
				<div className='max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2'>
					<div className='grid grid-cols-8 gap-1.5'>
						{DEVICE_ICONS.map(def => (
							<button
								key={def.key}
								type='button'
								title={def.label}
								onClick={() => setIcon(def.key)}
								className={`flex flex-col items-center gap-0.5 rounded-lg p-1.5 transition-all cursor-pointer ${
									icon === def.key
										? 'bg-violet-600 text-white shadow-sm shadow-violet-300'
										: 'text-slate-500 hover:bg-white hover:text-violet-600 hover:shadow-sm'
								}`}>
								<Icon path={def.path} size={0.75} />
								<span className='max-w-full truncate text-[8px] leading-tight'>{def.label}</span>
							</button>
						))}
					</div>
				</div>
			</div>

			<div className='flex items-center gap-2'>
				<input
					type='checkbox'
					id='device-active'
					className='h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500'
					checked={isActive}
					onChange={e => setIsActive(e.target.checked)}
				/>
				<label htmlFor='device-active' className='text-xs font-medium text-slate-600'>
					Active
				</label>
			</div>

			<button
				type='submit'
				className='mt-1 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 active:scale-95 transition-all cursor-pointer disabled:opacity-50'
				disabled={isSubmitting}>
				{isSubmitting ? (isEdit ? 'Updating...' : 'Adding...') : isEdit ? 'Update Device' : 'Add Device'}
			</button>
		</form>
	)
}

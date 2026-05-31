import { useEffect, useState, type FormEvent } from 'react'
import type { CreateDeviceGroupInput } from '~/api/deviceApi'
import { showAlert } from '~/stores/application-store'
import { useAppDispatch } from '~/stores/hooks'
import type { ApiError } from '~/api/api'
import type { DeviceGroupClass } from '~/types/device/DeviceGroupClass'

interface DeviceGroupFormProps {
	deviceGroup?: DeviceGroupClass
	onSubmit: (data: CreateDeviceGroupInput) => Promise<unknown>
}

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>
	if (apiError.message) return apiError.message
	return 'Device group could not be created'
}

export default function DeviceGroupForm({ deviceGroup, onSubmit }: DeviceGroupFormProps) {
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [name, setName] = useState<string>('')
	const [description, setDescription] = useState<string>('')
	const [isEdit, setIsEdit] = useState(false)
	const [errors, setErrors] = useState<{ name?: string }>({})
	const dispatch = useAppDispatch()

	useEffect(() => {
		if (deviceGroup) {
			setName(deviceGroup.name ?? '')
			setDescription(deviceGroup.description ?? '')
			setIsEdit(true)
		}
	}, [deviceGroup])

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
			})

			dispatch(
				showAlert({
					message: isEdit ? 'Device group updated successfully' : 'Device group created successfully',
					severity: 'success',
				}),
			)
		} catch (error) {
			dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<form onSubmit={handleSubmit} className='flex flex-col gap-4'>
			<div>
				<label className='mb-1 block text-xs font-medium text-slate-600'>Name</label>
				<input
					type='text'
					placeholder='Device group name'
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
					placeholder='Device group description'
					className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
					value={description}
					onChange={e => setDescription(e.target.value)}
				/>
			</div>

			<button
				type='submit'
				className='mt-1 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 active:scale-95 transition-all cursor-pointer disabled:opacity-50'
				disabled={isSubmitting}>
				{isSubmitting ? (isEdit ? 'Updating...' : 'Adding...') : isEdit ? 'Update Device Group' : 'Add Device Group'}
			</button>
		</form>
	)
}

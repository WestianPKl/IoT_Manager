import { useEffect, useState, type FormEvent } from 'react'
import { type CreateDataLogInput } from '~/api/dataApi'
import { showAlert } from '~/stores/application-store'
import { useAppDispatch } from '~/stores/hooks'
import type { ApiError } from '~/api/api'
import type { DataLogClass } from '~/types/data/DataLogClass'
import DataParameterSelect from '~/components/data/data-parameter-select'
import type { DataParameterClass } from '~/types/data/DataParameterClass'

interface DataLogFormProps {
	dataLog?: DataLogClass
	onSubmit: (data: CreateDataLogInput) => Promise<unknown>
}

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Data log could not be created'
}

export default function DataLogForm({ dataLog, onSubmit }: DataLogFormProps) {
	const [isSubmitting, setIsSubmitting] = useState(false)

	const [parameter, setParameter] = useState<DataParameterClass | undefined>()
	const [value, setValue] = useState<string | undefined>()
	const [recordedAt, setRecordedAt] = useState<string | undefined>()
	const [edit, isEdit] = useState(false)

	const [errors, setErrors] = useState<{ name?: string }>({})
	const dispatch = useAppDispatch()

	useEffect(() => {
		if (dataLog) {
			setParameter(dataLog.parameterId ? ({ id: dataLog.parameterId } as DataParameterClass) : undefined)
			setValue(dataLog.value)
			setRecordedAt(dataLog.recordedAt?.slice(0, 16))
			isEdit(true)
		}
	}, [dataLog])

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()

		const form = event.currentTarget
		const formData = new FormData(form)

		const parameterId = parameter?.id
		const value = String(formData.get('value') ?? '').trim()
		const recordedAt = String(formData.get('recordedAt') ?? '').trim()

		if (!parameterId) {
			setErrors({ name: 'Parameter is required' })
			return
		}

		if (!value) {
			setErrors({ name: 'Value is required' })
			return
		}

		if (!recordedAt) {
			setErrors({ name: 'Recorded at is required' })
			return
		}

		setErrors({})
		setIsSubmitting(true)

		if (!dataLog?.deviceId) {
			return
		}

		try {
			const data = {
				deviceId: dataLog.deviceId,
				parameterId,
				value,
				recordedAt,
			}

			await onSubmit(data)

			dispatch(
				showAlert({
					message: edit ? 'Data log updated successfully' : 'Data log created successfully',
					severity: 'success',
				}),
			)
			form.reset()
		} catch (error) {
			dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<>
			<form onSubmit={handleSubmit} className='flex flex-col gap-3'>
				<DataParameterSelect item={parameter} getItem={setParameter} disabled={isSubmitting} />
				{errors.name && !parameter && <p className='-mt-2 text-xs text-red-500'>{errors.name}</p>}

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Value</label>
					<input
						type='text'
						name='value'
						placeholder='Data log value'
						className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
						aria-invalid={Boolean(errors.name)}
						value={value}
						onChange={e => setValue(e.target.value)}
						required
					/>
					{errors.name && <p className='mt-1 text-xs text-red-500'>{errors.name}</p>}
				</div>

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Recorded at</label>
					<input
						type='datetime-local'
						name='recordedAt'
						className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
						aria-invalid={Boolean(errors.name)}
						value={recordedAt}
						onChange={e => setRecordedAt(e.target.value)}
						required
					/>
					{errors.name && <p className='mt-1 text-xs text-red-500'>{errors.name}</p>}
				</div>

				<button
					type='submit'
					className='mt-1 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 active:scale-95 transition-all cursor-pointer disabled:opacity-50'
					disabled={isSubmitting}>
					{isSubmitting ? (edit ? 'Updating...' : 'Adding...') : edit ? 'Update Data Log' : 'Add Data Log'}
				</button>
			</form>
		</>
	)
}

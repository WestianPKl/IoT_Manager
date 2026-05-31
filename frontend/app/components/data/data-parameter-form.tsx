import { useEffect, useState, type FormEvent } from 'react'
import type { CreateDataParameterInput, DataParameterType } from '~/api/dataApi'
import { showAlert } from '~/stores/application-store'
import { useAppDispatch } from '~/stores/hooks'
import type { ApiError } from '~/api/api'
import type { DataParameterClass } from '~/types/data/DataParameterClass'
import { DEVICE_ICONS } from '../device/device-icons'
import { Icon } from '@mdi/react'

interface DataParameterFormProps {
	dataParameter?: DataParameterClass
	onSubmit: (data: CreateDataParameterInput) => Promise<unknown>
}

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Data parameter could not be created'
}

const PRESET_COLORS = [
	'#ef4444',
	'#f97316',
	'#f59e0b',
	'#22c55e',
	'#10b981',
	'#06b6d4',
	'#3b82f6',
	'#6366f1',
	'#8b5cf6',
	'#ec4899',
	'#64748b',
	'#374151',
	'#fca5a5',
	'#86efac',
	'#93c5fd',
	'#c4b5fd',
	'#f9a8d4',
	'#fde68a',
	'#a7f3d0',
	'#bae6fd',
]

export default function DataParameterForm({ dataParameter, onSubmit }: DataParameterFormProps) {
	const [isSubmitting, setIsSubmitting] = useState(false)

	const [key, setKey] = useState<string | undefined>()
	const [name, setName] = useState<string | undefined>()
	const [description, setDescription] = useState<string | undefined>()
	const [unit, setUnit] = useState<string | undefined>()
	const [dataType, setDataType] = useState<DataParameterType>()
	const [isVisible, setIsVisible] = useState<boolean>(false)
	const [icon, setIcon] = useState<string | undefined>()
	const [color, setColor] = useState<string | undefined>()
	const [displayOrder, setDisplayOrder] = useState<number | undefined>(0)
	const [decimalPlaces, setDecimalPlaces] = useState<number | undefined>(0)
	const [edit, setEdit] = useState(false)

	const [errors, setErrors] = useState<{ key?: string; name?: string; unit?: string; dataType?: string }>({})
	const dispatch = useAppDispatch()

	useEffect(() => {
		if (dataParameter) {
			setKey(dataParameter.key)
			setName(dataParameter.name)
			setDescription(dataParameter.description)
			setUnit(dataParameter.unit)
			setDataType(dataParameter.dataType)
			setIsVisible(dataParameter.isVisible ?? false)
			setIcon(dataParameter.icon)
			setColor(dataParameter.color)
			setDisplayOrder(dataParameter.displayOrder ?? 0)
			setDecimalPlaces(dataParameter.decimalPlaces ?? 0)
			setEdit(true)
		}
	}, [dataParameter])

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()

		const form = event.currentTarget
		const formData = new FormData(form)

		const key = String(formData.get('key') ?? '').trim()
		const name = String(formData.get('name') ?? '').trim()
		const description = String(formData.get('description') ?? '').trim()
		const unit = String(formData.get('unit') ?? '').trim()
		const dataType = String(formData.get('dataType') ?? '').trim() as DataParameterType
		const isVisible = formData.get('isVisible') === 'on'
		const icon = String(formData.get('icon') ?? '').trim()
		const color = String(formData.get('color') ?? '').trim()
		const displayOrder = Number(formData.get('displayOrder') ?? 0)
		const decimalPlaces = Number(formData.get('decimalPlaces') ?? 0)

		if (!key) {
			setErrors({ key: 'Key is required' })
			return
		}

		if (!name) {
			setErrors({ name: 'Name is required' })
			return
		}

		if (!dataType) {
			setErrors({ dataType: 'Data type is required' })
			return
		}

		setErrors({})
		setIsSubmitting(true)

		try {
			const data = {
				key,
				name,
				description,
				unit,
				dataType,
				isVisible,
				icon,
				color,
				displayOrder,
				decimalPlaces,
			}

			await onSubmit(data)

			dispatch(
				showAlert({
					message: edit ? 'Data parameter updated successfully' : 'Data parameter created successfully',
					severity: 'success',
				}),
			)
			setKey(undefined)
			setName(undefined)
			setDescription(undefined)
			setUnit(undefined)
			setDataType(undefined)
			setIsVisible(false)
			setIcon(undefined)
			setColor(undefined)
			setDisplayOrder(0)
			setDecimalPlaces(0)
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
				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Key</label>
					<input
						type='text'
						name='key'
						placeholder='Data parameter key'
						className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
						aria-invalid={Boolean(errors.key)}
						value={key}
						onChange={e => setKey(e.target.value)}
						required
					/>
					{errors.key && <p className='mt-1 text-xs text-red-500'>{errors.key}</p>}
				</div>

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Name</label>
					<input
						type='text'
						name='name'
						placeholder='Data parameter name'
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
						name='description'
						placeholder='Data parameter description'
						className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
						value={description}
						onChange={e => setDescription(e.target.value)}
					/>
				</div>

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Unit</label>
					<input
						type='text'
						name='unit'
						placeholder='Data parameter unit'
						className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
						aria-invalid={Boolean(errors.unit)}
						value={unit}
						onChange={e => setUnit(e.target.value)}
						required
					/>
					{errors.unit && <p className='mt-1 text-xs text-red-500'>{errors.unit}</p>}
				</div>

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Data Type</label>
					<select
						name='dataType'
						className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
						value={dataType}
						onChange={e => setDataType(e.target.value as DataParameterType)}
						aria-invalid={Boolean(errors.dataType)}
						required>
						<option value=''>Select data type</option>
						<option value='number'>Number</option>
						<option value='text'>Text</option>
						<option value='boolean'>Boolean</option>
					</select>
					{errors.dataType && <p className='mt-1 text-xs text-red-500'>{errors.dataType}</p>}
				</div>

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Is Visible</label>
					<input
						type='checkbox'
						name='isVisible'
						className='h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500'
						checked={isVisible}
						onChange={e => setIsVisible(e.target.checked)}
					/>
				</div>

				<div className='max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2'>
					<div className='grid grid-cols-8 gap-1.5'>
						{DEVICE_ICONS.map(def => (
							<button
								key={def.key}
								type='button'
								title={def.label}
								onClick={() => setIcon(def.key)}
								className={`flex h-8 w-8 items-center justify-center rounded-lg ${
									icon === def.key ? 'bg-violet-600 text-white' : 'text-slate-500 hover:bg-slate-200'
								}`}>
								<Icon path={def.path} size={0.75} />
							</button>
						))}
					</div>
				</div>
				<input type='hidden' name='icon' value={icon ?? ''} />

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Color</label>
					<div className='mb-2 grid grid-cols-10 gap-1'>
						{PRESET_COLORS.map(c => (
							<button
								key={c}
								type='button'
								title={c}
								onClick={() => setColor(c)}
								className={`h-6 w-6 rounded-md border-2 transition-transform ${
									color === c ? 'border-slate-600 scale-110' : 'border-transparent hover:scale-105'
								}`}
								style={{ backgroundColor: c }}
							/>
						))}
					</div>
					<div className='flex items-center gap-2'>
						<input
							type='color'
							value={color ?? '#6366f1'}
							onChange={e => setColor(e.target.value)}
							className='h-9 w-9 cursor-pointer rounded-lg border border-slate-200 p-0.5'
						/>
						<span className='font-mono text-sm text-slate-700'>{color ?? '—'}</span>
						{color && (
							<button
								type='button'
								onClick={() => setColor(undefined)}
								className='ml-auto text-xs text-slate-400 hover:text-red-500'>
								Clear
							</button>
						)}
					</div>
					<input type='hidden' name='color' value={color ?? ''} />
				</div>

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Display Order</label>
					<input
						type='number'
						name='displayOrder'
						placeholder='Data parameter display order'
						className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
						value={displayOrder ?? 0}
						onChange={e => setDisplayOrder(Number(e.target.value))}
					/>
				</div>

				<div>
					<label className='mb-1 block text-xs font-medium text-slate-600'>Decimal Places</label>
					<input
						type='number'
						name='decimalPlaces'
						placeholder='Data parameter decimal places'
						className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
						value={decimalPlaces ?? 0}
						onChange={e => setDecimalPlaces(Number(e.target.value))}
					/>
				</div>

				<button
					type='submit'
					className='mt-1 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 active:scale-95 transition-all cursor-pointer disabled:opacity-50'
					disabled={isSubmitting}>
					{isSubmitting ? (edit ? 'Updating...' : 'Adding...') : edit ? 'Update Data Parameter' : 'Add Data Parameter'}
				</button>
			</form>
		</>
	)
}

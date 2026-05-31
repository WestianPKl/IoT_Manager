import { DataParameterClass } from '~/types/data/DataParameterClass'
import { useGetDataParametersQuery } from '~/api/dataApi'
import LoadingSpinner from '~/components/ui/loading-spinner'

interface DataParameterSelectProps {
	getItem?: (item: DataParameterClass | undefined) => void
	item: DataParameterClass | null | undefined
	disabled?: boolean
}

export default function DataParameterSelect({ getItem, item, disabled }: DataParameterSelectProps) {
	const { data: DataParameters = [], isLoading: isDataParametersLoading } = useGetDataParametersQuery({})

	if (isDataParametersLoading) {
		return <LoadingSpinner />
	}

	return (
		<div>
			<label className='mb-1 block text-xs font-medium text-slate-600'>Data Parameter</label>
			<select
				className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
				value={item?.id ?? ''}
				onChange={e => {
					const parameterId = Number(e.target.value)
					const selectedParameter = DataParameters?.find(p => p.id === parameterId)
					if (getItem) {
						getItem(selectedParameter)
					}
				}}>
				<option value=''>No data parameter</option>
				{DataParameters?.map(p => (
					<option key={p.id} value={p.id}>
						{p.name}
					</option>
				))}
			</select>
		</div>
	)
}

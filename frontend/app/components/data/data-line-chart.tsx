import { useState, useMemo } from 'react'
import type { DataLogViewClass } from '~/types/data/DataLogViewClass'
import type { DeviceAlertRuleClass } from '~/types/device/DeviceAlertRuleClass'
import {
	CartesianGrid,
	Legend,
	Line,
	LineChart,
	ReferenceLine,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts'
import { formatLocalDateTime } from '../time'

type Range = '1h' | '6h' | '24h' | '7d' | 'all'

const RANGE_MS: Record<Range, number> = {
	'1h': 60 * 60 * 1000,
	'6h': 6 * 60 * 60 * 1000,
	'24h': 24 * 60 * 60 * 1000,
	'7d': 7 * 24 * 60 * 60 * 1000,
	all: 0,
}

const BUCKET_MS: Record<Range, number> = {
	'1h': 0,
	'6h': 15 * 60 * 1000,
	'24h': 60 * 60 * 1000,
	'7d': 6 * 60 * 60 * 1000,
	all: 24 * 60 * 60 * 1000,
}

const RANGES: Range[] = ['1h', '6h', '24h', '7d', 'all']
const CHART_COLOR = '#2563eb'
const PARAM_COLORS = ['#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed', '#0891b2', '#db2777']

const THRESHOLD_STROKE: Record<string, string> = {
	'>': '#ef4444',
	'>=': '#ef4444',
	'<': '#3b82f6',
	'<=': '#3b82f6',
	'==': '#f59e0b',
	'!=': '#8b5cf6',
}

function aggregate(logs: DataLogViewClass[], bucketMs: number): Array<{ time: string; value: number }> {
	const toPoint = (l: DataLogViewClass) => ({
		time: formatLocalDateTime(l.recordedAt, true),
		value: parseFloat(l.value ?? ''),
	})

	if (bucketMs === 0) {
		return logs.map(toPoint).filter(d => !isNaN(d.value))
	}

	const buckets = new Map<number, number[]>()
	for (const log of logs) {
		if (!log.recordedAt) continue
		const t = new Date(log.recordedAt).getTime()
		const bucket = Math.floor(t / bucketMs) * bucketMs
		if (!buckets.has(bucket)) buckets.set(bucket, [])
		const v = parseFloat(log.value ?? '')
		if (!isNaN(v)) buckets.get(bucket)!.push(v)
	}

	return Array.from(buckets.entries())
		.sort(([a], [b]) => a - b)
		.map(([ts, vals]) => ({
			time: formatLocalDateTime(new Date(ts).toISOString(), true),
			value: Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 1000) / 1000,
		}))
}

interface DataLineChartProps {
	dataLogs?: DataLogViewClass[]
	alertRules?: DeviceAlertRuleClass[]
}

export default function DataLineChart({ dataLogs = [], alertRules = [] }: DataLineChartProps) {
	const [selectedParamId, setSelectedParamId] = useState<number | 'all' | null>(null)
	const [range, setRange] = useState<Range>('24h')

	const parameters = useMemo(
		() => [
			...new Map(
				dataLogs
					.filter(d => d.parameterId && d.parameterName)
					.map(d => [d.parameterId, { id: d.parameterId!, name: d.parameterName!, unit: d.unit ?? '' }]),
			).values(),
		],
		[dataLogs],
	)

	const effectiveParamId = selectedParamId === null ? (parameters[0]?.id ?? null) : selectedParamId
	const isAll = effectiveParamId === 'all'
	const selectedParam = isAll ? null : parameters.find(p => p.id === effectiveParamId)
	const unit = selectedParam?.unit ?? ''

	const cutoff = useMemo(() => {
		const rangeMs = RANGE_MS[range]
		return rangeMs === 0 ? 0 : Date.now() - rangeMs
	}, [range])

	const filteredLogs = useMemo(() => {
		if (isAll || !effectiveParamId) return []
		return dataLogs.filter(l => {
			if (l.parameterId !== effectiveParamId || !l.recordedAt) return false
			return cutoff === 0 || new Date(l.recordedAt).getTime() >= cutoff
		})
	}, [dataLogs, effectiveParamId, isAll, cutoff])

	const chartData = useMemo(() => aggregate(filteredLogs, BUCKET_MS[range]), [filteredLogs, range])

	const multiChartData = useMemo(() => {
		if (!isAll) return []
		const bucketMs = BUCKET_MS[range]
		const perParam = parameters.map(p => {
			const logs = dataLogs.filter(
				l => l.parameterId === p.id && l.recordedAt && (cutoff === 0 || new Date(l.recordedAt).getTime() >= cutoff),
			)
			return { param: p, data: aggregate(logs, bucketMs) }
		})
		const timeSet = new Set<string>()
		perParam.forEach(({ data }) => data.forEach(d => timeSet.add(d.time)))
		const times = Array.from(timeSet).sort()
		return times.map(time => {
			const row: Record<string, unknown> = { time }
			perParam.forEach(({ param, data }) => {
				const point = data.find(d => d.time === time)
				if (point !== undefined) row[String(param.id)] = point.value
			})
			return row
		})
	}, [dataLogs, parameters, range, isAll, cutoff])

	const stats = useMemo(() => {
		if (isAll) return null
		const values = chartData.map(d => d.value)
		if (values.length === 0) return null
		const min = Math.min(...values)
		const max = Math.max(...values)
		const avg = values.reduce((s, v) => s + v, 0) / values.length
		return { min, max, avg }
	}, [chartData, isAll])

	const thresholds = useMemo(
		() =>
			isAll
				? []
				: alertRules
						.filter(r => r.parameterId === effectiveParamId && r.enabled && r.value != null)
						.map(r => ({ id: r.id!, operator: r.operator ?? '==', value: parseFloat(r.value ?? '') }))
						.filter(r => !isNaN(r.value)),
		[alertRules, effectiveParamId, isAll],
	)

	const hasData = isAll ? multiChartData.length > 0 : chartData.length > 0

	if (parameters.length === 0) {
		return <div className='flex items-center justify-center py-20 text-slate-400'>No data to display.</div>
	}

	return (
		<div className='space-y-4'>
			<div className='flex flex-wrap items-center justify-between gap-3'>
				<select
					value={effectiveParamId === null ? '' : String(effectiveParamId)}
					onChange={e => setSelectedParamId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
					className='rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100'>
					{parameters.map(p => (
						<option key={p.id} value={p.id}>
							{p.name}
							{p.unit ? ` (${p.unit})` : ''}
						</option>
					))}
					<option value='all'>All parameters</option>
				</select>

				<div className='inline-flex divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200'>
					{RANGES.map(r => (
						<button
							key={r}
							onClick={() => setRange(r)}
							className={`cursor-pointer px-3 py-1.5 text-sm font-medium transition-colors ${
								range === r
									? 'bg-violet-600 text-white'
									: 'bg-white text-slate-600 hover:bg-violet-50 hover:text-violet-600'
							}`}>
							{r}
						</button>
					))}
				</div>
			</div>

			{stats ? (
				<div className='grid grid-cols-3 gap-3'>
					<div className='rounded-lg bg-blue-50 px-4 py-2 text-center'>
						<p className='text-xs font-semibold uppercase tracking-wider text-blue-400'>Min</p>
						<p className='mt-0.5 text-lg font-bold text-blue-700'>
							{stats.min.toFixed(2)}
							{unit ? ` ${unit}` : ''}
						</p>
					</div>
					<div className='rounded-lg bg-green-50 px-4 py-2 text-center'>
						<p className='text-xs font-semibold uppercase tracking-wider text-green-400'>Avg</p>
						<p className='mt-0.5 text-lg font-bold text-green-700'>
							{stats.avg.toFixed(2)}
							{unit ? ` ${unit}` : ''}
						</p>
					</div>
					<div className='rounded-lg bg-rose-50 px-4 py-2 text-center'>
						<p className='text-xs font-semibold uppercase tracking-wider text-rose-400'>Max</p>
						<p className='mt-0.5 text-lg font-bold text-rose-700'>
							{stats.max.toFixed(2)}
							{unit ? ` ${unit}` : ''}
						</p>
					</div>
				</div>
			) : !isAll ? (
				<div className='flex items-center justify-center rounded-lg bg-slate-50 py-6 text-sm text-slate-400'>
					No data in selected range.
				</div>
			) : null}

			{hasData && (
				<ResponsiveContainer width='100%' height={380}>
					{isAll ? (
						<LineChart data={multiChartData} margin={{ top: 8, right: 72, left: 0, bottom: 5 }}>
							<CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
							<XAxis dataKey='time' stroke='#6b7280' tick={{ fontSize: 10 }} />
							{parameters.map((p, i) => (
								<YAxis
									key={p.id}
									yAxisId={String(p.id)}
									orientation={i % 2 === 0 ? 'left' : 'right'}
									stroke={PARAM_COLORS[i % PARAM_COLORS.length]}
									tick={{ fontSize: 10, fill: PARAM_COLORS[i % PARAM_COLORS.length] }}
									width={55}
									unit={p.unit ? ` ${p.unit}` : ''}
								/>
							))}
							<Tooltip
								contentStyle={{
									backgroundColor: '#fff',
									borderColor: '#e5e7eb',
									borderRadius: '8px',
									fontSize: '12px',
								}}
							/>
							<Legend />
							{parameters.map((p, i) => (
								<Line
									key={p.id}
									type='monotone'
									dataKey={String(p.id)}
									yAxisId={String(p.id)}
									stroke={PARAM_COLORS[i % PARAM_COLORS.length]}
									strokeWidth={2}
									dot={false}
									activeDot={{ r: 4 }}
									name={p.name + (p.unit ? ` (${p.unit})` : '')}
									connectNulls={false}
								/>
							))}
						</LineChart>
					) : (
						<LineChart data={chartData} margin={{ top: 8, right: 32, left: 0, bottom: 5 }}>
							<CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
							<XAxis dataKey='time' stroke='#6b7280' tick={{ fontSize: 10 }} />
							<YAxis
								stroke={CHART_COLOR}
								tick={{ fontSize: 11, fill: CHART_COLOR }}
								width={60}
								unit={unit ? ` ${unit}` : ''}
							/>
							<Tooltip
								contentStyle={{
									backgroundColor: '#fff',
									borderColor: '#e5e7eb',
									borderRadius: '8px',
									fontSize: '12px',
								}}
								formatter={(v: unknown) => [
									`${Number(v).toFixed(2)}${unit ? ' ' + unit : ''}`,
									selectedParam?.name ?? 'Value',
								]}
							/>
							<Line
								type='monotone'
								dataKey='value'
								stroke={CHART_COLOR}
								strokeWidth={2}
								dot={false}
								activeDot={{ r: 4 }}
								name={selectedParam?.name ?? 'Value'}
							/>
							{thresholds.map(t => (
								<ReferenceLine
									key={t.id}
									y={t.value}
									stroke={THRESHOLD_STROKE[t.operator] ?? '#ef4444'}
									strokeDasharray='5 3'
									strokeWidth={1.5}
									label={{
										value: `${t.operator} ${t.value}${unit ? ' ' + unit : ''}`,
										fill: THRESHOLD_STROKE[t.operator] ?? '#ef4444',
										fontSize: 10,
										position: 'insideTopRight',
									}}
								/>
							))}
						</LineChart>
					)}
				</ResponsiveContainer>
			)}
			{!hasData && isAll && (
				<div className='flex items-center justify-center rounded-lg bg-slate-50 py-6 text-sm text-slate-400'>
					No data in selected range.
				</div>
			)}
		</div>
	)
}

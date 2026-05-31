import { useState, useEffect } from 'react'
import type { Route } from './+types/device-radar'
import { Icon } from '@mdi/react'
import {
	mdiRadar,
	mdiClose,
	mdiCheckCircle,
	mdiCloseCircle,
	mdiArrowExpandAll,
	mdiRotateRight,
	mdiAngleAcute,
	mdiCrosshairsGps,
	mdiTarget,
	mdiRefresh,
	mdiTrashCanOutline,
} from '@mdi/js'
import {
	deviceApi,
	useDeleteDeviceRadarTargetsMutation,
	useGetDeviceRadarsQuery,
	useGetDeviceRadarTargetsQuery,
} from '~/api/deviceApi'
import type { DeviceRadarsClass } from '~/types/device/DeviceRadarsClass'
import type { DeviceRadarTargetsClass } from '~/types/device/DeviceRadarTargetsClass'
import { checkPermissionAction } from '~/stores/account-actions'
import LoadingSpinner from '~/components/ui/loading-spinner'
import NoPermission from '~/components/ui/no-permission'
import PageHeader from '~/components/ui/page-header'
import EmptyState from '~/components/ui/empty-state'
import { useAppDispatch } from '~/stores/hooks'
import { socket } from '~/socket/socket'

const RADAR_TYPE_CONFIG: Record<
	string,
	{ label: string; bg: string; text: string; headerFrom: string; headerTo: string; accent: string }
> = {
	custom: {
		label: 'Custom',
		bg: 'bg-violet-100',
		text: 'text-violet-700',
		headerFrom: 'from-violet-900',
		headerTo: 'to-slate-900',
		accent: '#7c3aed',
	},
	ld2450: {
		label: 'LD2450',
		bg: 'bg-blue-100',
		text: 'text-blue-700',
		headerFrom: 'from-blue-900',
		headerTo: 'to-slate-900',
		accent: '#2563eb',
	},
	ld2410: {
		label: 'LD2410',
		bg: 'bg-green-100',
		text: 'text-green-700',
		headerFrom: 'from-green-900',
		headerTo: 'to-slate-900',
		accent: '#16a34a',
	},
	mmwave: {
		label: 'MMWave',
		bg: 'bg-amber-100',
		text: 'text-amber-700',
		headerFrom: 'from-amber-900',
		headerTo: 'to-slate-900',
		accent: '#d97706',
	},
}

const DEFAULT_RADAR_CONF = {
	label: 'Unknown',
	bg: 'bg-slate-100',
	text: 'text-slate-600',
	headerFrom: 'from-slate-800',
	headerTo: 'to-slate-900',
	accent: '#64748b',
}

export function meta({ params }: Route.MetaArgs) {
	return [
		{ title: `IoT Manager - Radars ID${params.deviceId}` },
		{ name: 'description', content: 'IoT Manager description' },
	]
}

export default function DeviceRadar({ params }: Route.ComponentProps) {
	const deviceId = Number(params.deviceId)
	const dispatch = useAppDispatch()

	const [activeRadar, setActiveRadar] = useState<DeviceRadarsClass | null>(null)

	const [deleteRadarTargets, { isLoading: isClearingTargets }] = useDeleteDeviceRadarTargetsMutation()

	const { data: deviceRadars = [], isLoading: isDeviceRadarsLoading } = useGetDeviceRadarsQuery({
		deviceId,
	})
	const {
		data: activeRadarTargets = [],
		isFetching: isRadarTargetsFetching,
		refetch: refetchRadarTargets,
	} = useGetDeviceRadarTargetsQuery({ deviceRadarId: activeRadar?.id }, { skip: activeRadar == null })

	const canRead = dispatch(checkPermissionAction('devices', 'READ'))

	useEffect(() => {
		if (!deviceId) return

		function onRefreshDataEvent() {
			dispatch(deviceApi.util.invalidateTags(['DeviceRadarTargets', 'DeviceRadars']))
		}

		const eventName = `radar_target_update_${deviceId}`

		socket.on(eventName, onRefreshDataEvent)

		return () => {
			socket.off(eventName, onRefreshDataEvent)
		}
	}, [dispatch, deviceId])

	if (isDeviceRadarsLoading) return <LoadingSpinner />
	if (!canRead) return <NoPermission />

	return (
		<div>
			<PageHeader title='Radar Settings' subtitle='Browse radar configuration settings.' />

			{deviceRadars.length === 0 ? (
				<EmptyState message='No device radars found.' />
			) : (
				<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
					{deviceRadars.map(radar => {
						const conf = RADAR_TYPE_CONFIG[radar.radarType ?? ''] ?? DEFAULT_RADAR_CONF
						return (
							<button
								key={radar.id ?? radar.deviceId}
								onClick={() => setActiveRadar(radar)}
								className='group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:shadow-md hover:border-violet-300 text-left cursor-pointer'>
								<div
									className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${conf.headerFrom} ${conf.headerTo} overflow-hidden`}>
									<Icon
										path={mdiRadar}
										size={3}
										className='text-white/10 absolute -bottom-3 -right-3 transition-transform duration-300 group-hover:scale-110'
									/>
									<Icon
										path={mdiRadar}
										size={2}
										className='text-white/70 z-10 transition-transform duration-300 group-hover:scale-105'
									/>

									<span
										className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
											radar.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
										}`}>
										<Icon path={radar.enabled ? mdiCheckCircle : mdiCloseCircle} size={0.45} />
										{radar.enabled ? 'Enabled' : 'Disabled'}
									</span>

									<span
										className={`absolute left-3 top-3 rounded-full px-2 py-0.5 text-xs font-semibold ${conf.bg} ${conf.text}`}>
										{conf.label}
									</span>
								</div>

								<div className='flex flex-1 flex-col gap-2 px-4 py-3'>
									<p className='text-xs font-semibold uppercase tracking-wide text-slate-400'>
										Radar Setting #{radar.id ?? radar.deviceId}
									</p>
									<p className='truncate text-sm font-medium text-slate-800'>
										{radar.device?.name ?? `Device #${radar.deviceId}`}
									</p>
									<div className='mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-500'>
										{radar.maxDistance != null && (
											<span className='flex items-center gap-1'>
												<Icon path={mdiArrowExpandAll} size={0.45} />
												{radar.maxDistance} m
											</span>
										)}
										{radar.angleRange != null && (
											<span className='flex items-center gap-1'>
												<Icon path={mdiAngleAcute} size={0.45} />
												{radar.angleRange}°
											</span>
										)}
										{radar.rotationDeg != null && (
											<span className='flex items-center gap-1'>
												<Icon path={mdiRotateRight} size={0.45} />
												{radar.rotationDeg}° rot
											</span>
										)}
										{(radar.positionX != null || radar.positionY != null) && (
											<span className='flex items-center gap-1'>
												<Icon path={mdiCrosshairsGps} size={0.45} />({radar.positionX ?? 0}, {radar.positionY ?? 0})
											</span>
										)}
									</div>
									<p className='mt-1 inline-flex items-center gap-1 text-xs text-slate-500'>
										<Icon path={mdiTarget} size={0.45} />
										Open to preview targets detections
									</p>
								</div>
							</button>
						)
					})}
				</div>
			)}

			{activeRadar && (
				<div
					className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4'
					onClick={() => setActiveRadar(null)}>
					<div
						className='relative flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-slate-900 shadow-2xl'
						onClick={e => e.stopPropagation()}>
						<div className='flex items-center justify-between px-5 py-3 border-b border-slate-700'>
							<div className='flex items-center gap-2'>
								<Icon path={mdiRadar} size={0.75} className='text-violet-400' />
								<span className='text-sm font-semibold text-white'>
									{activeRadar.device?.name ?? `Device #${activeRadar.deviceId}`} — Radar Setting #
									{activeRadar.id ?? activeRadar.deviceId}
								</span>
								<span
									className={`ml-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
										(RADAR_TYPE_CONFIG[activeRadar.radarType ?? ''] ?? DEFAULT_RADAR_CONF).bg
									} ${(RADAR_TYPE_CONFIG[activeRadar.radarType ?? ''] ?? DEFAULT_RADAR_CONF).text}`}>
									{(RADAR_TYPE_CONFIG[activeRadar.radarType ?? ''] ?? DEFAULT_RADAR_CONF).label}
								</span>
							</div>
							<div className='flex items-center gap-2'>
								<button
									onClick={() => refetchRadarTargets()}
									className='inline-flex items-center gap-1 rounded-lg border border-slate-600 px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white cursor-pointer'>
									<Icon path={mdiRefresh} size={0.55} /> Refresh
								</button>{' '}
								{activeRadar.id != null && (
									<button
										disabled={isClearingTargets}
										onClick={() => activeRadar.id != null && deleteRadarTargets(activeRadar.id)}
										className='inline-flex items-center gap-1 rounded-lg border border-slate-600 px-2 py-1 text-xs font-medium text-red-400 transition-colors hover:border-red-500 hover:bg-red-950 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer'>
										<Icon path={mdiTrashCanOutline} size={0.55} /> Clear
									</button>
								)}{' '}
								<button
									onClick={() => setActiveRadar(null)}
									className='rounded-lg border border-slate-600 p-1.5 text-slate-400 transition-colors hover:border-slate-500 hover:text-white cursor-pointer'>
									<Icon path={mdiClose} size={0.65} />
								</button>
							</div>
						</div>

						<div className='bg-slate-950 p-4'>
							<RadarVisualization radar={activeRadar} targets={activeRadarTargets} />
						</div>

						<div className='grid grid-cols-5 divide-x divide-slate-700 border-t border-slate-700'>
							{[
								{
									label: 'Max Distance',
									value: activeRadar.maxDistance != null ? `${activeRadar.maxDistance} m` : '—',
								},
								{ label: 'Angle Range', value: activeRadar.angleRange != null ? `${activeRadar.angleRange}°` : '—' },
								{ label: 'Rotation', value: activeRadar.rotationDeg != null ? `${activeRadar.rotationDeg}°` : '—' },
								{
									label: 'Targets',
									value: isRadarTargetsFetching ? 'Loading…' : String(activeRadarTargets.length),
								},
								{
									label: 'Position',
									value:
										activeRadar.positionX != null || activeRadar.positionY != null
											? `(${activeRadar.positionX ?? 0}, ${activeRadar.positionY ?? 0})`
											: '—',
								},
							].map(({ label, value }) => (
								<div key={label} className='flex flex-col items-center gap-0.5 px-3 py-3'>
									<span className='text-xs text-slate-500'>{label}</span>
									<span className='text-sm font-semibold text-white'>{value}</span>
								</div>
							))}
						</div>

						<div className='border-t border-slate-700 p-4'>
							<div className='mb-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-400'>
								<Icon path={mdiTarget} size={0.5} />
								Targets Detections
							</div>

							{isRadarTargetsFetching ? (
								<p className='text-sm text-slate-400'>Loading detections...</p>
							) : activeRadarTargets.length === 0 ? (
								<p className='text-sm text-slate-500'>No detections in targets for this radar.</p>
							) : (
								<div className='max-h-56 overflow-auto rounded-lg border border-slate-800'>
									<table className='w-full text-left text-xs text-slate-300'>
										<thead className='bg-slate-900/90 text-slate-400'>
											<tr>
												<th className='px-3 py-2'>#</th>
												<th className='px-3 py-2'>X</th>
												<th className='px-3 py-2'>Y</th>
												<th className='px-3 py-2'>Distance</th>
												<th className='px-3 py-2'>Speed</th>
												<th className='px-3 py-2'>Resolution</th>
												<th className='px-3 py-2'>Detected At</th>
											</tr>
										</thead>
										<tbody>
											{activeRadarTargets.map(target => (
												<tr key={target.id} className='border-t border-slate-800/80'>
													<td className='px-3 py-2'>{target.targetNumber ?? target.id ?? '—'}</td>
													<td className='px-3 py-2'>{formatValue(target.x)}</td>
													<td className='px-3 py-2'>{formatValue(target.y)}</td>
													<td className='px-3 py-2'>{formatValue(target.distance)}</td>
													<td className='px-3 py-2'>{formatValue(target.speed)}</td>
													<td className='px-3 py-2'>{formatValue(target.resolution)}</td>
													<td className='px-3 py-2'>{formatDate(target.detectedAt)}</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

function RadarVisualization({ radar, targets }: { radar: DeviceRadarsClass; targets: DeviceRadarTargetsClass[] }) {
	const W = 560
	const H = 460
	const cx = W / 2
	const cy = H / 2

	const fallbackMaxDistance =
		targets.reduce((acc, target) => {
			if (typeof target.distance === 'number') return Math.max(acc, target.distance)
			return acc
		}, 0) || 5
	const maxDist = Math.max(radar.maxDistance ?? 0, fallbackMaxDistance)
	const angleRange = Math.min(radar.angleRange ?? 120, 360)
	const rotDeg = radar.rotationDeg ?? 0
	const rotRad = (rotDeg * Math.PI) / 180

	const padding = 48
	const maxRadius = Math.min(W, H) / 2 - padding
	const scale = maxRadius / maxDist

	const halfAngle = ((angleRange / 2) * Math.PI) / 180
	const leftRad = rotRad - halfAngle
	const rightRad = rotRad + halfAngle

	const dir = (a: number) => ({ x: Math.sin(a), y: -Math.cos(a) })

	const p1 = dir(leftRad)
	const p2 = dir(rightRad)

	const r = maxDist * scale
	const x1 = cx + r * p1.x
	const y1 = cy + r * p1.y
	const x2 = cx + r * p2.x
	const y2 = cy + r * p2.y

	const largeArc = angleRange > 180 ? 1 : 0
	const conePath = `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`

	const ringCount = 4
	const rings = Array.from({ length: ringCount }, (_, i) => ({
		r: ((i + 1) / ringCount) * r,
		dist: (((i + 1) / ringCount) * maxDist).toFixed(1),
	}))

	const tickAngles: number[] = []
	const step = 30
	for (let deg = -180; deg <= 180; deg += step) {
		const a = rotDeg + deg
		const aRad = (a * Math.PI) / 180
		const half = angleRange / 2
		const relDeg = ((deg % 360) + 360) % 360
		const relSigned = relDeg > 180 ? relDeg - 360 : relDeg
		if (Math.abs(relSigned) <= half) tickAngles.push(aRad)
	}

	const midDir = dir(rotRad)

	const plottedTargets = targets
		.filter(target => typeof target.x === 'number' && typeof target.y === 'number')
		.map(target => {
			const x = cx + target.x! * scale
			const y = cy - target.y! * scale
			const inView = x > padding / 2 && x < W - padding / 2 && y > padding / 2 && y < H - padding / 2
			return { target, x, y, inView }
		})
		.filter(item => item.inView)

	return (
		<svg viewBox={`0 0 ${W} ${H}`} className='w-full rounded-lg' style={{ background: '#020617' }}>
			<line x1={cx} y1={padding / 2} x2={cx} y2={H - padding / 2} stroke='#1e293b' strokeWidth='1' />
			<line x1={padding / 2} y1={cy} x2={W - padding / 2} y2={cy} stroke='#1e293b' strokeWidth='1' />

			{rings.map(({ r: ri }) => (
				<circle key={ri} cx={cx} cy={cy} r={ri} fill='none' stroke='#1e293b' strokeWidth='1' strokeDasharray='4 3' />
			))}

			<path d={conePath} fill='rgba(139,92,246,0.10)' />

			{rings.map(({ r: ri, dist }) => {
				const x1r = cx + ri * p1.x
				const y1r = cy + ri * p1.y
				const x2r = cx + ri * p2.x
				const y2r = cy + ri * p2.y
				const arcPath = `M ${cx} ${cy} L ${x1r.toFixed(1)} ${y1r.toFixed(1)} A ${ri.toFixed(1)} ${ri.toFixed(1)} 0 ${largeArc} 1 ${x2r.toFixed(1)} ${y2r.toFixed(1)} Z`

				const lx = cx + ri * midDir.x
				const ly = cy + ri * midDir.y
				return (
					<g key={ri}>
						<path d={arcPath} fill='none' stroke='rgba(139,92,246,0.35)' strokeWidth='1' />
						<text
							x={(lx + cx * 0.04).toFixed(1)}
							y={(ly + cy * 0.04 - 4).toFixed(1)}
							fill='rgba(148,163,184,0.6)'
							fontSize='10'
							textAnchor='middle'
							dominantBaseline='auto'>
							{dist} m
						</text>
					</g>
				)
			})}

			{tickAngles.map((a, i) => {
				const d = dir(a)
				return (
					<line
						key={i}
						x1={cx}
						y1={cy}
						x2={(cx + r * d.x).toFixed(1)}
						y2={(cy + r * d.y).toFixed(1)}
						stroke='rgba(139,92,246,0.20)'
						strokeWidth='1'
						strokeDasharray='3 4'
					/>
				)
			})}

			<path d={conePath} fill='none' stroke='rgba(139,92,246,0.7)' strokeWidth='1.5' />

			<text x={cx + 4} y={padding / 2 + 2} fill='#475569' fontSize='10' textAnchor='start'>
				N
			</text>

			<circle cx={cx} cy={cy} r={12} fill='none' stroke='rgba(139,92,246,0.4)' strokeWidth='1.5' />
			<circle cx={cx} cy={cy} r={5} fill='#7c3aed' />
			<circle cx={cx} cy={cy} r={3} fill='#c4b5fd' />

			{plottedTargets.map(({ target, x, y }) => (
				<g key={target.id}>
					<circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={7} fill='rgba(248,113,113,0.18)' />
					<circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={3.5} fill='#f43f5e' />
					<text
						x={(x + 8).toFixed(1)}
						y={(y - 8).toFixed(1)}
						fill='#fda4af'
						fontSize='9'
						textAnchor='start'
						dominantBaseline='middle'>
						T#{target.id}
					</text>
				</g>
			))}

			{(() => {
				const arrowLen = 22
				const ax = cx + arrowLen * midDir.x
				const ay = cy + arrowLen * midDir.y
				return (
					<line
						x1={cx}
						y1={cy}
						x2={ax.toFixed(1)}
						y2={ay.toFixed(1)}
						stroke='#a78bfa'
						strokeWidth='2'
						strokeLinecap='round'
					/>
				)
			})()}

			<text x={cx} y={H - 12} fill='#334155' fontSize='11' textAnchor='middle'>
				Targets detections overlay ({plottedTargets.length}/{targets.length} with XY).
			</text>
		</svg>
	)
}

function formatValue(value?: number) {
	if (typeof value !== 'number' || Number.isNaN(value)) return '—'
	return value.toFixed(2)
}

function formatDate(value?: string) {
	if (!value) return '—'
	const parsed = new Date(value)
	if (Number.isNaN(parsed.getTime())) return value
	return parsed.toLocaleString()
}

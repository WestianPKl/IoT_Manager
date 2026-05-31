import { useState } from 'react'
import { Icon } from '@mdi/react'
import { mdiTrashCanOutline } from '@mdi/js'
import type { CreateDeviceRadarsInput, DeviceRadarsType } from '~/api/deviceApi'
import type { DeviceRadarsClass } from '~/types/device/DeviceRadarsClass'
import ConfirmDialog from '~/components/ui/confirm-dialog'

interface DeviceRadarsRowProps {
	radar: DeviceRadarsClass
	deviceId: number
	addDeviceRadars: (
		data: { body: CreateDeviceRadarsInput; id: number | undefined },
		isAddDeviceRadars?: boolean,
	) => void
	deleteDeviceRadars: (id: number) => void
	canWrite: boolean
	canDelete: boolean
	readOnly?: boolean
}

export default function DeviceRadarsRow({
	radar,
	deviceId,
	addDeviceRadars,
	deleteDeviceRadars,
	canWrite,
	canDelete,
	readOnly = false,
}: DeviceRadarsRowProps) {
	const [enabled, setEnabled] = useState<boolean | undefined>(radar.enabled)
	const [radarType, setRadarType] = useState<DeviceRadarsType>(radar.radarType)
	const [maxDistance, setMaxDistance] = useState<number | undefined>(radar.maxDistance)
	const [angleRange, setAngleRange] = useState<number | undefined>(radar.angleRange)
	const [positionX, setPositionX] = useState<number | undefined>(radar.positionX)
	const [positionY, setPositionY] = useState<number | undefined>(radar.positionY)
	const [rotationDeg, setRotationDeg] = useState<number | undefined>(radar.rotationDeg)
	const [showConfirm, setShowConfirm] = useState(false)

	function save(overrides: Partial<CreateDeviceRadarsInput> = {}) {
		addDeviceRadars(
			{
				body: {
					deviceId,
					enabled,
					radarType,
					maxDistance,
					angleRange,
					positionX,
					positionY,
					rotationDeg,
					...overrides,
				},
				id: radar.id,
			},
			false,
		)
	}

	return (
		<>
			<tr className='bg-white transition-colors hover:bg-red-50 group'>
				<td className='px-5 py-3 text-slate-400'>{radar.id}</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='checkbox'
							name='Enabled'
							className='h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500'
							checked={enabled}
							onChange={e => {
								const newEnabled = e.target.checked
								setEnabled(newEnabled)
								save({ enabled: newEnabled })
							}}
							disabled={readOnly}
						/>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<select
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={radarType}
							disabled={readOnly}
							onChange={e => {
								const newRadarType = e.target.value as DeviceRadarsType
								setRadarType(newRadarType)
								save({ radarType: newRadarType })
							}}>
							<option value='custom'>Custom</option>
							<option value='ld2450'>LD2450</option>
							<option value='ld2410'>LD2410</option>
							<option value='mmwave'>MMWave</option>
						</select>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='text'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={maxDistance || ''}
							onChange={e => setMaxDistance(Number(e.target.value))}
							onBlur={() => save({ maxDistance })}
							disabled={readOnly}
						/>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='text'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={angleRange || ''}
							onChange={e => setAngleRange(Number(e.target.value))}
							onBlur={() => save({ angleRange })}
							disabled={readOnly}
						/>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='text'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={positionX || ''}
							onChange={e => setPositionX(Number(e.target.value))}
							onBlur={() => save({ positionX })}
							disabled={readOnly}
						/>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='text'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={positionY || ''}
							onChange={e => setPositionY(Number(e.target.value))}
							onBlur={() => save({ positionY })}
							disabled={readOnly}
						/>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='text'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={rotationDeg || ''}
							onChange={e => setRotationDeg(Number(e.target.value))}
							onBlur={() => save({ rotationDeg })}
							disabled={readOnly}
						/>
					</span>
				</td>
				{!readOnly && canDelete && (
					<td className='px-5 py-3 text-right'>
						<span className='font-medium text-slate-800'>
							<div className='inline-flex overflow-hidden rounded-lg border border-slate-200'>
								<button
									title='Delete radar'
									onClick={() => setShowConfirm(true)}
									className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer'>
									<Icon path={mdiTrashCanOutline} size={0.65} />
								</button>
							</div>
						</span>
					</td>
				)}
			</tr>
			{showConfirm && (
				<ConfirmDialog
					onConfirm={() => {
						if (radar.id !== undefined) deleteDeviceRadars(radar.id)
						setShowConfirm(false)
					}}
					onCancel={() => setShowConfirm(false)}
				/>
			)}
		</>
	)
}

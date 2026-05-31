import { useState } from 'react'
import { Icon } from '@mdi/react'
import { mdiTrashCanOutline } from '@mdi/js'
import type { CreateDeviceAlertRuleInput, DeviceAlertRuleOperator } from '~/api/deviceApi'
import type { DataParameterClass } from '~/types/data/DataParameterClass'
import type { DeviceAlertRuleClass } from '~/types/device/DeviceAlertRuleClass'
import ConfirmDialog from '~/components/ui/confirm-dialog'

interface DeviceAlertRulesRowProps {
	rule: DeviceAlertRuleClass
	deviceId: number
	parameters?: DataParameterClass[]
	addDeviceAlertRule: (
		data: { body: CreateDeviceAlertRuleInput; id: number | undefined },
		isAddDeviceAlertRule?: boolean,
	) => void
	deleteDeviceAlertRule: (id: number) => void
	canWrite: boolean
	canDelete: boolean
	readOnly?: boolean
}

export default function DeviceAlertRulesRow({
	rule,
	deviceId,
	parameters,
	addDeviceAlertRule,
	deleteDeviceAlertRule,
	canWrite,
	canDelete,
	readOnly = false,
}: DeviceAlertRulesRowProps) {
	const [parameterId, setParameterId] = useState<number | undefined>(rule.parameterId)
	const [operator, setOperator] = useState<DeviceAlertRuleOperator>(rule.operator)
	const [value, setValue] = useState<string | undefined>(rule.value)
	const [enabled, setEnabled] = useState<boolean | undefined>(rule.enabled)
	const [showConfirm, setShowConfirm] = useState(false)

	function save(overrides: Partial<CreateDeviceAlertRuleInput> = {}) {
		addDeviceAlertRule({ body: { deviceId, parameterId, operator, value, enabled, ...overrides }, id: rule.id }, false)
	}

	return (
		<>
			<tr className='bg-white transition-colors hover:bg-red-50 group'>
				<td className='px-5 py-3 text-slate-400'>{rule.id}</td>
				<td className='px-5 py-3'>
					<div className='flex items-center gap-2'>
						<span className='flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700'>
							{rule.parameter?.name?.charAt(0).toUpperCase()}
						</span>
						<span className='font-medium text-slate-800'>
							<select
								name='parameterId'
								className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
								value={parameterId}
								onChange={e => setParameterId(Number(e.target.value))}
								onBlur={() => save()}
								disabled={readOnly}>
								<option value=''>Select a parameter</option>
								{parameters?.map(param => (
									<option key={param.id} value={param.id}>
										{param.name}
									</option>
								))}
							</select>
						</span>
					</div>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<select
							name='operator'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={operator}
							onChange={e => setOperator(e.target.value as DeviceAlertRuleOperator)}
							onBlur={() => save()}
							disabled={readOnly}>
							<option value='=='>==</option>
							<option value='!='>!=</option>
							<option value='>'>&gt;</option>
							<option value='>='>&gt;=</option>
							<option value='<'>&lt;</option>
							<option value='<='>&lt;=</option>
						</select>
					</span>
				</td>
				<td className='px-5 py-3 text-right'>
					<span className='font-medium text-slate-800'>
						<input
							type='text'
							name='value'
							placeholder='Value'
							className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							value={value}
							onChange={e => setValue(e.target.value)}
							onBlur={() => save()}
							disabled={readOnly}
						/>
					</span>
				</td>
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
				{!readOnly && canDelete && (
					<td className='px-5 py-3 text-right'>
						<div className='inline-flex overflow-hidden rounded-lg border border-slate-200'>
							<button
								title='Delete rule'
								onClick={() => setShowConfirm(true)}
								className='flex items-center px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer'>
								<Icon path={mdiTrashCanOutline} size={0.65} />
							</button>
						</div>
					</td>
				)}
			</tr>
			{showConfirm && (
				<ConfirmDialog
					onConfirm={() => {
						if (rule.id !== undefined) deleteDeviceAlertRule(rule.id)
						setShowConfirm(false)
					}}
					onCancel={() => setShowConfirm(false)}
				/>
			)}
		</>
	)
}

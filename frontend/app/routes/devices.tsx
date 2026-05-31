import type { Route } from './+types/devices'
import { Icon } from '@mdi/react'
import {
	mdiBell,
	mdiBellAlert,
	mdiAccessPoint,
	mdiKeyVariant,
	mdiContentCopy,
	mdiCheckCircleOutline,
	mdiAlertCircleOutline,
	mdiPencilOutline,
	mdiCloseCircleOutline,
	mdiTrashCanOutline,
	mdiCamera,
	mdiRadar,
	mdiChartLineVariant,
	mdiWaveform,
} from '@mdi/js'
import { DeviceClass } from '~/types/device/DeviceClass'
import { useNavigate } from 'react-router'
import {
	useGetDevicesQuery,
	useCreateDeviceMutation,
	useUpdateDeviceMutation,
	useDeleteDeviceMutation,
	type CreateDeviceInput,
	useCreateDeviceAlertRuleMutation,
	useUpdateDeviceAlertRuleMutation,
	useDeleteDeviceAlertRuleMutation,
	type CreateDeviceAlertRuleInput,
	useResetDeviceApiKeyMutation,
	useCreateDeviceCameraMutation,
	useUpdateDeviceCameraMutation,
	useDeleteDeviceCameraMutation,
	type CreateDeviceCamerasInput,
	useCreateDeviceRadarMutation,
	useUpdateDeviceRadarMutation,
	useDeleteDeviceRadarMutation,
	type CreateDeviceRadarsInput,
} from '~/api/deviceApi'
import { useAppDispatch } from '~/stores/hooks'
import { useState } from 'react'
import Dialog from '~/components/ui/dialog'
import ConfirmDialog from '~/components/ui/confirm-dialog'
import DeviceForm from '~/components/device/device-form'
import DeviceAlertRulesDialog from '~/components/device/device-rules-dialog'
import DeviceCamerasDialog from '~/components/device/device-cameras-dialog'
import DeviceRadarsDialog from '~/components/device/device-radars-dialog'
import DeviceAlertsDialog from '~/components/device/device-alerts-dialog'
import DeviceStatusLogDialog from '~/components/device/device-status-log-dialog'
import { showAlert } from '~/stores/application-store'
import type { ApiError } from '~/api/api'
import { checkPermissionAction } from '~/stores/account-actions'
import LoadingSpinner from '~/components/ui/loading-spinner'
import NoPermission from '~/components/ui/no-permission'
import PageHeader from '~/components/ui/page-header'
import EmptyState from '~/components/ui/empty-state'
import DataTable from '~/components/ui/data-table'

import { useTableControls } from '~/components/ui/use-table-controls'
import { DEVICE_ICON_MAP } from '~/components/device/device-icons'
import { formatLocalDateTime } from '~/components/time'

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Device operation failed'
}

export function meta({}: Route.MetaArgs) {
	return [
		{ title: 'IoT Manager - devices' },
		{
			name: 'description',
			content: 'IoT Manager description',
		},
	]
}

export default function Devices() {
	const [isAdd, setIsAdd] = useState(false)
	const [updateDeviceData, setUpdateDeviceData] = useState<DeviceClass>(new DeviceClass())
	const [showDeviceStatusLog, setShowDeviceStatusLog] = useState(false)
	const [showDeviceAlertRules, setShowDeviceAlertRules] = useState(false)
	const [showDeviceCameras, setShowDeviceCameras] = useState(false)
	const [showDeviceRadars, setShowDeviceRadars] = useState(false)
	const [showDeviceAlerts, setShowDeviceAlerts] = useState(false)
	const [deviceId, setDeviceId] = useState<number | undefined>(undefined)
	const [apiKey, setApiKey] = useState<string | undefined>(undefined)
	const [showResetApiKeyCheck, setShowResetApiKeyCheck] = useState(false)
	const [showResetApiKey, setShowResetApiKey] = useState(false)
	const [resetConfirmText, setResetConfirmText] = useState('')
	const [copied, setCopied] = useState(false)
	const [isUpdate, setIsUpdate] = useState(false)
	const [confirmDeleteId, setConfirmDeleteId] = useState<number | undefined>(undefined)
	const [confirmToggleActiveDevice, setConfirmToggleActiveDevice] = useState<DeviceClass | undefined>(undefined)

	const dispatch = useAppDispatch()
	const navigate = useNavigate()

	const [createDevice] = useCreateDeviceMutation()
	const [updateDevice] = useUpdateDeviceMutation()
	const [deleteDevice] = useDeleteDeviceMutation()
	const [resetDeviceApiKey] = useResetDeviceApiKeyMutation()
	const [createDeviceAlertRule] = useCreateDeviceAlertRuleMutation()
	const [updateDeviceAlertRule] = useUpdateDeviceAlertRuleMutation()
	const [deleteDeviceAlertRule] = useDeleteDeviceAlertRuleMutation()
	const [createDeviceCamera] = useCreateDeviceCameraMutation()
	const [updateDeviceCamera] = useUpdateDeviceCameraMutation()
	const [deleteDeviceCamera] = useDeleteDeviceCameraMutation()
	const [createDeviceRadar] = useCreateDeviceRadarMutation()
	const [updateDeviceRadar] = useUpdateDeviceRadarMutation()
	const [deleteDeviceRadar] = useDeleteDeviceRadarMutation()

	const { data: devices = [], isLoading: isDevicesLoading } = useGetDevicesQuery({})
	const tc = useTableControls(devices)

	const canRead = dispatch(checkPermissionAction('devices', 'READ'))
	const canWrite = dispatch(checkPermissionAction('devices', 'WRITE'))
	const canDelete = dispatch(checkPermissionAction('devices', 'DELETE'))

	if (isDevicesLoading) {
		return <LoadingSpinner />
	}

	function handleAdd(data: CreateDeviceInput) {
		createDevice(data)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device added successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleEdit(data: CreateDeviceInput, deviceId: number | undefined) {
		updateDevice({ body: data, id: deviceId ?? 0 })
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device updated successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleDeactivate(device: DeviceClass) {
		if (device.id === undefined) {
			return
		}
		updateDevice({ body: { isActive: false }, id: device.id })
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device deactivated successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleActivate(device: DeviceClass) {
		if (device.id === undefined) {
			return
		}
		updateDevice({ body: { isActive: true }, id: device.id })
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device activated successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleDelete(id: number | undefined) {
		if (id === undefined) {
			return
		}

		deleteDevice(id)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device deleted successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleDeviceAlertRules(
		{ body, id }: { id?: number; body: CreateDeviceAlertRuleInput },
		isAddDeviceAlertRule?: boolean,
	) {
		if (isAddDeviceAlertRule) {
			createDeviceAlertRule(body)
				.unwrap()
				.then(() => {
					dispatch(showAlert({ message: 'Device alert rule added successfully', severity: 'success' }))
				})
				.catch((error: any) => {
					dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
				})
		} else {
			if (id === undefined) {
				return
			}
			updateDeviceAlertRule({ body, id })
				.unwrap()
				.then(() => {
					dispatch(showAlert({ message: 'Device alert rule updated successfully', severity: 'success' }))
				})
				.catch((error: any) => {
					dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
				})
		}
	}

	function handleDeleteDeviceAlertRule(id: number) {
		deleteDeviceAlertRule(id)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device alert rule deleted successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleDeviceCameras(
		{ body, id }: { id?: number; body: CreateDeviceCamerasInput },
		isAddDeviceCamera?: boolean,
	) {
		if (isAddDeviceCamera) {
			createDeviceCamera(body)
				.unwrap()
				.then(() => {
					dispatch(showAlert({ message: 'Device camera added successfully', severity: 'success' }))
				})
				.catch((error: any) => {
					dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
				})
		} else {
			if (id === undefined) {
				return
			}
			updateDeviceCamera({ body, id })
				.unwrap()
				.then(() => {
					dispatch(showAlert({ message: 'Device camera updated successfully', severity: 'success' }))
				})
				.catch((error: any) => {
					dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
				})
		}
	}

	function handleDeleteDeviceCamera(id: number) {
		deleteDeviceCamera(id)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device camera deleted successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleDeviceRadars(
		{ body, id }: { id?: number; body: CreateDeviceRadarsInput },
		isAddDeviceRadar?: boolean,
	) {
		if (isAddDeviceRadar) {
			createDeviceRadar(body)
				.unwrap()
				.then(() => {
					dispatch(showAlert({ message: 'Device radar added successfully', severity: 'success' }))
				})
				.catch((error: any) => {
					dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
				})
		} else {
			if (id === undefined) {
				return
			}
			updateDeviceRadar({ body, id })
				.unwrap()
				.then(() => {
					dispatch(showAlert({ message: 'Device radar updated successfully', severity: 'success' }))
				})
				.catch((error: any) => {
					dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
				})
		}
	}

	function handleDeleteDeviceRadar(id: number) {
		deleteDeviceRadar(id)
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Device radar deleted successfully', severity: 'success' }))
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	function handleResetDeviceApiKeyCheck(text: string | undefined, deviceId: number | undefined) {
		if (text === undefined) {
			return
		}

		if (text.toLocaleUpperCase() === 'RESET') {
			setShowResetApiKeyCheck(false)
			handleResetDeviceApiKey(deviceId)
		}
	}

	function handleResetDeviceApiKey(id: number | undefined) {
		if (id === undefined) {
			return
		}

		resetDeviceApiKey(id)
			.unwrap()
			.then(response => {
				dispatch(
					showAlert({
						message: 'Device API key reset successfully',
						severity: 'success',
					}),
				)
				setApiKey(response.apiKey)
				setShowResetApiKey(true)
				setTimeout(() => {
					setShowResetApiKey(false)
					setApiKey(undefined)
				}, 10000)
			})
			.catch((error: any) => {
				dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
			})
	}

	if (!canRead) {
		return <NoPermission />
	}

	return (
		<div>
			<PageHeader
				title='Devices'
				subtitle='Browse and manage available devices.'
				onAdd={canWrite ? () => setIsAdd(true) : undefined}
				addLabel='+ Add device'
			/>

			{devices.length === 0 ? (
				<EmptyState message='No devices found.' />
			) : (
				<DataTable
					columns={[
						'Status',
						{ label: 'ID', key: 'id', sortable: true },
						{ label: 'Name', key: 'name', sortable: true },
						{ label: 'Icon', key: 'icon', sortable: false },
						{ label: 'Description', key: 'description', sortable: true },
						{ label: 'Serial number', key: 'serialNumber', sortable: true },
						{ label: 'Group', key: 'group.name', sortable: true },
						{ label: 'Location', key: 'location', sortable: true },
						{ label: 'Special', sortable: true },
						{ label: 'Active', key: 'isActive', sortable: true },
						'Created by',
						'Updated by',
						{ label: 'Created at', key: 'createdAt', sortable: true },
						{ label: 'Updated at', key: 'updatedAt', sortable: true },
						'Rules',
						'Alerts',
						...(canWrite || canDelete ? [{ label: 'Actions', align: 'right' as const }] : []),
					]}
					rowCount={tc.paginatedData.length}
					filterQuery={tc.filterQuery}
					onFilterChange={tc.setFilterQuery}
					sortKey={tc.sortKey}
					sortDir={tc.sortDir}
					onSort={tc.toggleSort}
					page={tc.page}
					totalPages={tc.totalPages}
					totalCount={tc.totalCount}
					onPageChange={tc.setPage}>
					{tc.paginatedData.map(device => (
						<tr key={device.id} className='bg-white transition-colors hover:bg-violet-50'>
							<td className='px-5 py-3 text-slate-500'>
								<button
									className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-violet-300 hover:bg-violet-50 hover:text-violet-600 active:scale-95 cursor-pointer'
									onClick={() => {
										setShowDeviceStatusLog(true)
										setDeviceId(device.id)
									}}>
									<Icon path={mdiAccessPoint} size={0.7} />
									Status
								</button>
							</td>
							<td className='px-5 py-3 text-slate-600'>{device.id}</td>
							<td className='px-5 py-3 font-medium text-slate-800'>{device.name}</td>
							<td className='px-5 py-3 text-slate-600'>
								{device.icon && DEVICE_ICON_MAP[device.icon] ? (
									<span className='inline-flex items-center gap-1.5 text-violet-600'>
										<Icon path={DEVICE_ICON_MAP[device.icon]} size={0.8} />
										<span className='text-xs text-slate-400'>{device.icon}</span>
									</span>
								) : (
									'—'
								)}
							</td>
							<td className='px-5 py-3 text-slate-600'>{device.description}</td>
							<td className='px-5 py-3 text-slate-600'>{device.serialNumber}</td>
							<td className='px-5 py-3 text-slate-600'>{device.group?.name ?? '—'}</td>
							<td className='px-5 py-3 text-slate-600'>{device.location ?? '—'}</td>
							<td className='px-5 py-3 text-slate-600'>
								<div className='flex items-center gap-1'>
									{device.hasSensor && (
										<button
											title='View data log'
											className='inline-flex items-center justify-center p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600 rounded cursor-pointer'
											onClick={() => navigate(`/data-log/${device.id}`)}>
											<Icon path={mdiWaveform} size={0.7} />
										</button>
									)}
									{device.hasCharts && (
										<button
											title='Charts'
											className='inline-flex items-center justify-center p-1.5 text-slate-500 transition-colors hover:bg-green-50 hover:text-green-600 rounded cursor-pointer'
											onClick={() => navigate(`/data-chart/${device.id}`)}>
											<Icon path={mdiChartLineVariant} size={0.7} />
										</button>
									)}
									{device.hasCamera && (
										<button
											title='Camera'
											className='inline-flex items-center justify-center p-1.5 text-slate-500 transition-colors hover:bg-amber-50 hover:text-amber-600 rounded cursor-pointer'
											onClick={() => {
												setShowDeviceCameras(true)
												setDeviceId(device.id)
											}}>
											<Icon path={mdiCamera} size={0.7} />
										</button>
									)}
									{device.hasRadar && (
										<button
											title='Radar'
											className='inline-flex items-center justify-center p-1.5 text-slate-500 transition-colors hover:bg-purple-50 hover:text-purple-600 rounded cursor-pointer'
											onClick={() => {
												setShowDeviceRadars(true)
												setDeviceId(device.id)
											}}>
											<Icon path={mdiRadar} size={0.7} />
										</button>
									)}
									{!device.hasSensor && !device.hasCharts && !device.hasCamera && !device.hasRadar && (
										<span className='text-xs text-slate-400'>—</span>
									)}
								</div>
							</td>
							<td className='px-5 py-3 text-slate-600'>{device.isActive ? 'Yes' : 'No'}</td>
							<td className='px-5 py-3 text-slate-500'>{device.createdBy?.username ?? '—'}</td>
							<td className='px-5 py-3 text-slate-500'>{device.updatedBy?.username ?? '—'}</td>
							<td className='px-5 py-3 text-slate-500 tabular-nums'>{formatLocalDateTime(device.createdAt, true)}</td>
							<td className='px-5 py-3 text-slate-500 tabular-nums'>{formatLocalDateTime(device.updatedAt, true)}</td>
							<td className='px-5 py-3 text-slate-500'>
								<button
									className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600 active:scale-95 cursor-pointer'
									onClick={() => {
										setShowDeviceAlertRules(true)
										setDeviceId(device.id)
									}}>
									<Icon path={mdiBell} size={0.7} />
									Rules
								</button>
							</td>
							<td className='px-5 py-3 text-slate-500'>
								<button
									className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-600 active:scale-95 cursor-pointer'
									onClick={() => {
										setShowDeviceAlerts(true)
										setDeviceId(device.id)
									}}>
									<Icon path={mdiBellAlert} size={0.7} />
									Alerts
								</button>
							</td>

							<td className='px-5 py-3'>
								<div className='flex items-center justify-end'>
									<div className='inline-flex divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200'>
										{canWrite && (
											<button
												title='Reset API key'
												className='flex items-center justify-center px-2.5 py-1.5 text-slate-500 transition-colors hover:bg-violet-50 hover:text-violet-600 cursor-pointer'
												onClick={() => {
													setDeviceId(device.id)
													setResetConfirmText('')
													setShowResetApiKeyCheck(true)
												}}>
												<Icon path={mdiKeyVariant} size={0.65} />
											</button>
										)}
										{canWrite && (
											<button
												title='Edit device'
												className='flex items-center justify-center px-2.5 py-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600 cursor-pointer'
												onClick={() => {
													setUpdateDeviceData(device)
													setIsUpdate(true)
												}}>
												<Icon path={mdiPencilOutline} size={0.65} />
											</button>
										)}
										{canDelete && device.isActive && (
											<button
												title='Deactivate device'
												className='flex items-center justify-center px-2.5 py-1.5 text-slate-500 transition-colors hover:bg-amber-50 hover:text-amber-600 cursor-pointer'
												onClick={() => setConfirmToggleActiveDevice(device)}>
												<Icon path={mdiCloseCircleOutline} size={0.65} />
											</button>
										)}
										{canDelete && !device.isActive && (
											<button
												title='Activate device'
												className='flex items-center justify-center px-2.5 py-1.5 text-slate-500 transition-colors hover:bg-green-50 hover:text-green-600 cursor-pointer'
												onClick={() => setConfirmToggleActiveDevice(device)}>
												<Icon path={mdiCheckCircleOutline} size={0.65} />
											</button>
										)}
										{canDelete && (
											<button
												title='Delete device'
												className='flex items-center justify-center px-2.5 py-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer'
												onClick={() => setConfirmDeleteId(device.id)}>
												<Icon path={mdiTrashCanOutline} size={0.65} />
											</button>
										)}
									</div>
								</div>
							</td>
						</tr>
					))}
				</DataTable>
			)}
			{isAdd && (
				<Dialog title='Add device' onClose={() => setIsAdd(false)}>
					<DeviceForm
						onSubmit={async data => {
							handleAdd(data)
							setIsAdd(false)
						}}
					/>
				</Dialog>
			)}
			{isUpdate && (
				<Dialog title='Update device' onClose={() => setIsUpdate(false)}>
					<DeviceForm
						onSubmit={async data => {
							handleEdit(data, updateDeviceData.id)
							setIsUpdate(false)
						}}
						device={updateDeviceData}
					/>
				</Dialog>
			)}
			{showDeviceAlertRules && deviceId && (
				<Dialog title='Device Alert Rules' onClose={() => setShowDeviceAlertRules(false)} size='xl'>
					<DeviceAlertRulesDialog
						deviceId={deviceId}
						addDeviceAlertRule={handleDeviceAlertRules}
						deleteDeviceAlertRule={handleDeleteDeviceAlertRule}
					/>
				</Dialog>
			)}
			{showDeviceCameras && deviceId && (
				<Dialog title='Device Cameras' onClose={() => setShowDeviceCameras(false)} size='xl'>
					<DeviceCamerasDialog
						deviceId={deviceId}
						addDeviceCameras={handleDeviceCameras}
						deleteDeviceCameras={handleDeleteDeviceCamera}
					/>
				</Dialog>
			)}
			{showDeviceRadars && deviceId && (
				<Dialog title='Device Radars' onClose={() => setShowDeviceRadars(false)} size='xl'>
					<DeviceRadarsDialog
						deviceId={deviceId}
						addDeviceRadars={handleDeviceRadars}
						deleteDeviceRadars={handleDeleteDeviceRadar}
					/>
				</Dialog>
			)}
			{showDeviceAlerts && deviceId && (
				<Dialog title='Device Alerts' onClose={() => setShowDeviceAlerts(false)} size='xl'>
					<DeviceAlertsDialog deviceId={deviceId} />
				</Dialog>
			)}
			{showDeviceStatusLog && deviceId && (
				<Dialog title='Device Status Log' onClose={() => setShowDeviceStatusLog(false)} size='xl'>
					<DeviceStatusLogDialog deviceId={deviceId} />
				</Dialog>
			)}
			{showResetApiKeyCheck && (
				<Dialog
					title='Confirm API Key Reset'
					onClose={() => {
						setShowResetApiKeyCheck(false)
					}}>
					<div className='space-y-4'>
						<div className='flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800'>
							<Icon path={mdiAlertCircleOutline} size={0.85} className='mt-0.5 shrink-0 text-amber-500' />
							<p>
								This action will permanently invalidate the current API key. <strong>Type RESET to confirm.</strong>
							</p>
						</div>
						<div>
							<label className='mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500'>
								Confirmation
							</label>
							<input
								type='text'
								placeholder='Type RESET'
								value={resetConfirmText}
								onChange={e => setResetConfirmText(e.target.value)}
								className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
							/>
						</div>
						<div className='flex justify-end gap-2'>
							<button
								className='rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:bg-slate-50 active:scale-95 cursor-pointer'
								onClick={() => setShowResetApiKeyCheck(false)}>
								Cancel
							</button>
							<button
								className='rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-red-700 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'
								disabled={resetConfirmText.toLocaleUpperCase() !== 'RESET'}
								onClick={() => handleResetDeviceApiKeyCheck(resetConfirmText, deviceId)}>
								Reset API key
							</button>
						</div>
					</div>
				</Dialog>
			)}
			{showResetApiKey && apiKey && (
				<Dialog
					title='API Key Reset'
					onClose={() => {
						setShowResetApiKey(false)
						setApiKey(undefined)
					}}>
					<div className='space-y-4'>
						<div className='flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800'>
							<Icon path={mdiAlertCircleOutline} size={0.85} className='mt-0.5 shrink-0 text-amber-500' />
							<p>
								Save this key in a safe place. <strong>It will not be possible to view it again.</strong>
							</p>
						</div>
						<div>
							<p className='mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500'>New API key</p>
							<div className='flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3'>
								<code className='flex-1 break-all font-mono text-sm text-slate-900 select-all'>{apiKey}</code>
								<button
									className='ml-2 shrink-0 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition-all hover:border-violet-300 hover:bg-violet-50 hover:text-violet-600 active:scale-95 cursor-pointer'
									title='Copy to clipboard'
									onClick={() => {
										navigator.clipboard.writeText(apiKey)
										setCopied(true)
										setTimeout(() => setCopied(false), 2000)
									}}>
									<Icon
										path={copied ? mdiCheckCircleOutline : mdiContentCopy}
										size={0.75}
										className={copied ? 'text-green-500' : ''}
									/>
								</button>
							</div>
						</div>
						<div className='flex justify-end'>
							<button
								className='rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-violet-700 active:scale-95 cursor-pointer'
								onClick={() => {
									setShowResetApiKey(false)
									setApiKey(undefined)
								}}>
								Close
							</button>
						</div>
					</div>
				</Dialog>
			)}
			{confirmDeleteId !== undefined && (
				<ConfirmDialog
					onConfirm={() => {
						handleDelete(confirmDeleteId)
						setConfirmDeleteId(undefined)
					}}
					onCancel={() => setConfirmDeleteId(undefined)}
				/>
			)}
			{confirmToggleActiveDevice !== undefined && (
				<ConfirmDialog
					title={confirmToggleActiveDevice.isActive ? 'Confirm deactivation' : 'Confirm activation'}
					message={
						confirmToggleActiveDevice.isActive
							? `Are you sure you want to deactivate "${confirmToggleActiveDevice.name}"?`
							: `Are you sure you want to activate "${confirmToggleActiveDevice.name}"?`
					}
					confirmLabel={confirmToggleActiveDevice.isActive ? 'Deactivate' : 'Activate'}
					confirmClassName={
						confirmToggleActiveDevice.isActive ? 'bg-amber-500 hover:bg-amber-600' : 'bg-green-600 hover:bg-green-700'
					}
					onConfirm={() => {
						if (confirmToggleActiveDevice.isActive) {
							handleDeactivate(confirmToggleActiveDevice)
						} else {
							handleActivate(confirmToggleActiveDevice)
						}
						setConfirmToggleActiveDevice(undefined)
					}}
					onCancel={() => setConfirmToggleActiveDevice(undefined)}
				/>
			)}
		</div>
	)
}

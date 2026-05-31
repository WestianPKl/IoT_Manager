import type { Route } from './+types/data-chart'
import { useGetDataIdLogsViewQuery } from '~/api/dataApi'
import { useAppDispatch } from '~/stores/hooks'
import { useNavigate } from 'react-router'
import { checkPermissionAction } from '~/stores/account-actions'
import LoadingSpinner from '~/components/ui/loading-spinner'
import NoPermission from '~/components/ui/no-permission'
import EmptyState from '~/components/ui/empty-state'
import DataLineChart from '~/components/data/data-line-chart'
import { showAlert } from '~/stores/application-store'
import { useEffect, useState } from 'react'
import { mdiFileExcel, mdiLoading } from '@mdi/js'
import { Icon } from '@mdi/react'
import { deviceApi, useGetDeviceIdAlertRulesQuery } from '~/api/deviceApi'
import { socket } from '~/socket/socket'

export function meta({ params }: Route.MetaArgs) {
	return [
		{ title: `IoT Manager - data chart` },
		{
			name: 'description',
			content: 'IoT Manager description',
		},
	]
}

export default function DataChartPage({ params }: Route.ComponentProps) {
	const deviceId = Number(params.deviceId)
	const navigate = useNavigate()
	const dispatch = useAppDispatch()
	const [isDownloading, setIsDownloading] = useState(false)

	const { data: dataLogs = [], isLoading: isDataLogsLoading } = useGetDataIdLogsViewQuery({ deviceId })
	const { data: alertRules = [] } = useGetDeviceIdAlertRulesQuery({ deviceId })

	const canRead = dispatch(checkPermissionAction('data', 'READ'))

	useEffect(() => {
		if (!deviceId) return

		function onRefreshDataEvent() {
			dispatch(deviceApi.util.invalidateTags(['DataLog']))
		}

		const eventName = `status_update_${deviceId}`

		socket.on(eventName, onRefreshDataEvent)

		return () => {
			socket.off(eventName, onRefreshDataEvent)
		}
	}, [deviceId, dispatch])

	if (isDataLogsLoading) {
		return <LoadingSpinner />
	}

	if (!canRead) {
		return <NoPermission />
	}

	async function handleDownloadExcel() {
		setIsDownloading(true)
		try {
			const baseUrl = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:3000/api'
			const response = await fetch(`${baseUrl}/data/device/${deviceId}/excel`, {
				credentials: 'include',
			})
			if (!response.ok) {
				dispatch(showAlert({ message: 'Failed to download Excel file', severity: 'error' }))
				return
			}
			const blob = await response.blob()
			const url = URL.createObjectURL(blob)
			const a = document.createElement('a')
			a.href = url
			a.download = `logs-device-${deviceId}.xlsx`
			document.body.appendChild(a)
			a.click()
			document.body.removeChild(a)
			URL.revokeObjectURL(url)
		} catch {
			dispatch(showAlert({ message: 'Failed to download Excel file', severity: 'error' }))
		} finally {
			setIsDownloading(false)
		}
	}

	return (
		<div>
			<div className='mb-8 flex items-center justify-between'>
				<div className='flex items-center gap-3'>
					<button
						className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50 active:scale-95 transition-all cursor-pointer'
						onClick={() => navigate(-1)}>
						← Back
					</button>
					<div className='border-l-4 border-violet-500 pl-4'>
						<h1 className='text-2xl font-bold text-slate-900'>Data Chart</h1>
						<p className='mt-1 text-sm text-slate-500'>{`Device #${deviceId} — sensor readings over time.`}</p>
					</div>
				</div>
				<button
					className='inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 shadow-sm hover:bg-green-600 hover:text-white active:scale-95 transition-all cursor-pointer disabled:opacity-50'
					onClick={handleDownloadExcel}
					disabled={isDownloading}>
					<Icon
						path={isDownloading ? mdiLoading : mdiFileExcel}
						size={0.8}
						className={isDownloading ? 'animate-spin' : ''}
					/>
					{isDownloading ? 'Downloading...' : 'Export Excel'}
				</button>
			</div>

			{dataLogs.length === 0 ? (
				<EmptyState message='No data logs found.' />
			) : (
				<div className='overflow-hidden rounded-xl border border-slate-200 p-4 shadow-sm'>
					<DataLineChart dataLogs={dataLogs} alertRules={alertRules} />
				</div>
			)}
		</div>
	)
}

import { Form, NavLink, Outlet, useNavigation, useLocation, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import { Icon } from '@mdi/react'
import {
	mdiHome,
	mdiAccessPoint,
	mdiShieldLock,
	mdiShieldAccount,
	mdiCog,
	mdiShieldCheck,
	mdiLogin,
	mdiAccountPlus,
	mdiLogout,
	mdiChevronDown,
	mdiDatabase,
	mdiPulse,
	mdiBell,
	mdiMenu,
	mdiCheckCircle,
	mdiGroup,
	mdiMagnify,
	mdiClose,
	mdiRobot,
} from '@mdi/js'
import { selectUser } from '~/stores/account-store'
import { useAppDispatch, useAppSelector } from '~/stores/hooks'
import { hideAlert, selectIsActive, selectMessage, selectSeverity, selectTimeout } from '~/stores/application-store'
import { checkPermissionAction } from '~/stores/account-actions'
import { useGetDeviceAlertsQuery } from '~/api/deviceApi'

const navLink = (isActive: boolean) =>
	isActive
		? 'flex items-center gap-3 rounded-xl bg-white/20 px-3 py-2.5 text-sm font-semibold text-white transition-colors'
		: 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-violet-200 hover:bg-white/10 hover:text-white transition-colors'

export default function AppLayout() {
	const navigation = useNavigation()
	const navigate = useNavigate()
	const isRouteLoading = navigation.state !== 'idle'
	const isLoggingOut = navigation.state !== 'idle' && navigation.formAction === '/logout'

	const userFromStore = useAppSelector(selectUser)
	const { data: alerts = [], isLoading } = useGetDeviceAlertsQuery({ userId: userFromStore?.id, isReaded: false })

	const location = useLocation()

	const [sidebarOpen, setSidebarOpen] = useState(false)
	const isHomePage = location.pathname === '/'
	const [searchParams, setSearchParams] = useSearchParams()

	const permissionsRoutes = ['/permissions', '/permission-functionalities', '/permission-access-levels']
	const [permissionsOpen, setPermissionsOpen] = useState(() =>
		permissionsRoutes.some(r => location.pathname.startsWith(r)),
	)

	const dispatch = useAppDispatch()

	const isActive = useAppSelector(selectIsActive)
	const timeout = useAppSelector(selectTimeout)
	const message = useAppSelector(selectMessage)
	const severity = useAppSelector(selectSeverity)

	const alertTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

	useEffect(() => {
		if (!isActive) return
		if (alertTimeout.current) clearTimeout(alertTimeout.current)
		alertTimeout.current = setTimeout(() => dispatch(hideAlert()), timeout)
		return () => {
			if (alertTimeout.current) clearTimeout(alertTimeout.current)
		}
	}, [isActive, timeout, dispatch])

	const sidebarContent = (
		<>
			<div className='flex items-center gap-3 border-b border-violet-600/40 px-5 py-5'>
				<div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 shadow-lg'>
					<Icon path={mdiPulse} size={0.85} className='text-white' />
				</div>
				<div>
					<p className='text-sm font-bold text-white'>IoT Manager</p>
					<p className='text-[10px] uppercase tracking-widest text-violet-300'>Monitoring Platform</p>
				</div>
			</div>

			<nav className='flex-1 overflow-y-auto px-3 py-4'>
				<ul className='space-y-0.5'>
					<li>
						<NavLink to='/' end className={({ isActive }) => navLink(isActive)}>
							<Icon path={mdiHome} size={0.75} /> Dashboard
						</NavLink>
					</li>

					{userFromStore && dispatch(checkPermissionAction('devices_groups', 'READ')) && (
						<li>
							<NavLink to='/device-groups' className={({ isActive }) => navLink(isActive)}>
								<Icon path={mdiGroup} size={0.75} /> Device Groups
							</NavLink>
						</li>
					)}

					{userFromStore && dispatch(checkPermissionAction('devices', 'READ')) && (
						<li>
							<NavLink to='/automations' className={({ isActive }) => navLink(isActive)}>
							<Icon path={mdiRobot} size={0.75} /> Automations
							</NavLink>
						</li>
					)}

					{userFromStore && dispatch(checkPermissionAction('devices', 'READ')) && (
						<li>
							<NavLink to='/devices' className={({ isActive }) => navLink(isActive)}>
								<Icon path={mdiAccessPoint} size={0.75} /> Devices
							</NavLink>
						</li>
					)}

					{userFromStore && dispatch(checkPermissionAction('data_parameters', 'READ')) && (
						<li>
							<NavLink to='/data-parameters' className={({ isActive }) => navLink(isActive)}>
								<Icon path={mdiDatabase} size={0.75} /> Data Parameters
							</NavLink>
						</li>
					)}

					{userFromStore && dispatch(checkPermissionAction('admin', 'READ')) && (
						<li>
							<button
								type='button'
								onClick={() => setPermissionsOpen(o => !o)}
								className='flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-violet-200 hover:bg-white/10 hover:text-white transition-colors'>
								<span className='flex items-center gap-3'>
									<Icon path={mdiShieldLock} size={0.75} /> Admin
								</span>
								<Icon
									path={mdiChevronDown}
									size={0.7}
									className={`transition-transform duration-200 ${permissionsOpen ? 'rotate-180' : ''}`}
								/>
							</button>

							{permissionsOpen && (
								<ul className='ml-3 mt-1 space-y-0.5 border-l border-violet-500/40 pl-3'>
									<li>
										<NavLink to='/permissions' className={({ isActive }) => navLink(isActive)}>
											<Icon path={mdiShieldAccount} size={0.7} /> Permissions
										</NavLink>
									</li>
									<li>
										<NavLink to='/permission-functionalities' className={({ isActive }) => navLink(isActive)}>
											<Icon path={mdiCog} size={0.7} /> Functionalities
										</NavLink>
									</li>
									<li>
										<NavLink to='/permission-access-levels' className={({ isActive }) => navLink(isActive)}>
											<Icon path={mdiShieldCheck} size={0.7} /> Access Levels
										</NavLink>
									</li>
								</ul>
							)}
						</li>
					)}

					{!userFromStore && (
						<>
							<li>
								<NavLink to='/login' className={({ isActive }) => navLink(isActive)}>
									<Icon path={mdiLogin} size={0.75} /> Login
								</NavLink>
							</li>
							<li>
								<NavLink to='/register' className={({ isActive }) => navLink(isActive)}>
									<Icon path={mdiAccountPlus} size={0.75} /> Register
								</NavLink>
							</li>
						</>
					)}
				</ul>
			</nav>

			{userFromStore && (
				<div className='px-4 pb-3'>
					<div className='rounded-xl bg-white/5 px-3 py-2.5 border border-white/10'>
						<div className='flex items-center gap-2'>
							<Icon path={mdiCheckCircle} size={0.6} className='text-emerald-400' />
							<p className='text-xs font-semibold text-white'>System Status</p>
						</div>
						<p className='mt-0.5 text-[10px] text-emerald-400'>All systems operational</p>
					</div>
				</div>
			)}

			{userFromStore && (
				<div className='border-t border-violet-600/40 p-3'>
					<div className='flex items-center gap-2.5 rounded-xl px-3 py-2'>
						<div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white overflow-hidden'>
							{userFromStore.avatar ? (
								<img
									src={`${import.meta.env.VITE_API_URL}/${userFromStore.avatar}`}
									alt='Avatar'
									width={32}
									height={32}
									className='h-full w-full object-cover'
								/>
							) : (
								<>
									{userFromStore.name?.charAt(0).toUpperCase()}
									{userFromStore.surname?.charAt(0).toUpperCase()}
								</>
							)}
						</div>
						<div className='min-w-0 flex-1'>
							<p className='truncate text-xs font-semibold text-white'>
								{userFromStore.name && userFromStore.surname
									? userFromStore.name + ' ' + userFromStore.surname
									: userFromStore.username}
							</p>
						</div>
					</div>
					<Form method='post' action='/logout'>
						<button
							type='submit'
							disabled={isLoggingOut}
							className='mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-violet-300 hover:bg-red-500/20 hover:text-red-300 disabled:opacity-50 cursor-pointer transition-colors'>
							<Icon path={mdiLogout} size={0.7} />
							{isLoggingOut ? 'Logging out' : 'Logout'}
						</button>
					</Form>
				</div>
			)}
		</>
	)

	return (
		<div className='flex min-h-screen bg-slate-50'>
			<aside className='hidden lg:flex w-64 shrink-0 flex-col bg-gradient-to-b from-violet-800 via-violet-900 to-violet-950 shadow-2xl'>
				{sidebarContent}
			</aside>

			{sidebarOpen && (
				<div className='fixed inset-0 z-40 flex lg:hidden'>
					<div className='absolute inset-0 bg-black/50 backdrop-blur-sm' onClick={() => setSidebarOpen(false)} />
					<aside className='relative z-10 flex w-64 flex-col bg-gradient-to-b from-violet-800 via-violet-900 to-violet-950 shadow-2xl'>
						{sidebarContent}
					</aside>
				</div>
			)}

			<div className='flex flex-1 flex-col overflow-hidden'>
				<header className='flex h-16 shrink-0 items-center gap-4 border-b border-slate-200 bg-white px-6 shadow-sm'>
					<button
						type='button'
						className='rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors lg:hidden'
						onClick={() => setSidebarOpen(true)}>
						<Icon path={mdiMenu} size={0.85} />
					</button>

					{userFromStore && isHomePage && (
						<div className='relative max-w-sm flex-1'>
							<Icon
								path={mdiMagnify}
								size={0.65}
								className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
							/>
							<input
								type='text'
								placeholder='Search devices...'
								value={searchParams.get('q') ?? ''}
								onChange={e => {
									setSearchParams(
										prev => {
											const next = new URLSearchParams(prev)
											if (e.target.value) next.set('q', e.target.value)
											else next.delete('q')
											return next
										},
										{ replace: true },
									)
								}}
								className='w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100 transition-all'
							/>
							{searchParams.get('q') && (
								<button
									onClick={() =>
										setSearchParams(
											prev => {
												const next = new URLSearchParams(prev)
												next.delete('q')
												return next
											},
											{ replace: true },
										)
									}
									className='absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600'
									title='Clear'>
									<Icon path={mdiClose} size={0.6} />
								</button>
							)}
						</div>
					)}

					<div className='flex flex-1 items-center justify-end gap-3'>
						{isRouteLoading && <span className='text-xs font-medium text-violet-500 animate-pulse'>Loading...</span>}
						{userFromStore && (
							<button
								type='button'
								className='relative rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors'
								onClick={() => navigate('/alerts')}>
								<Icon path={mdiBell} size={0.85} className={alerts.length > 0 ? 'animate-wiggle' : ''} />
								{alerts.length > 0 && (
									<span className='absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white'>
										{alerts.length > 99 ? '99+' : alerts.length}
									</span>
								)}
							</button>
						)}

						{userFromStore && (
							<div
								className='flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 hover:bg-slate-50 cursor-pointer transition-colors'
								onClick={() => navigate('/user-profile')}>
								<div className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-500 text-xs font-bold text-white overflow-hidden'>
									{userFromStore.avatar ? (
										<img
											src={`${import.meta.env.VITE_API_URL}/${userFromStore.avatar}`}
											alt='Avatar'
											className='h-full w-full object-cover'
										/>
									) : (
										`${userFromStore.name?.charAt(0).toUpperCase() || ''}${userFromStore.surname?.charAt(0).toUpperCase() || ''}`
									)}
								</div>
								<div className='hidden sm:block'>
									<p className='text-xs font-semibold text-slate-900 leading-tight'>
										{userFromStore.name && userFromStore.surname
											? userFromStore.name + ' ' + userFromStore.surname
											: userFromStore.username}
									</p>
								</div>
							</div>
						)}
					</div>
				</header>

				{isRouteLoading && (
					<div className='h-0.5 w-full bg-slate-100'>
						<div className='h-full w-1/3 animate-[slide_1s_ease-in-out_infinite] bg-violet-500' />
					</div>
				)}

				<main className='flex-1 overflow-y-auto p-6 lg:p-8'>
					<Outlet />
				</main>

				<footer className='shrink-0 border-t border-slate-200 bg-white px-8 py-3'>
					<p className='text-xs text-slate-400'>
						IoT Manager &copy; {new Date().getFullYear()} &nbsp; All rights reserved
					</p>
				</footer>
			</div>

			{isActive && (
				<div
					role='alert'
					className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-xl px-5 py-4 text-sm font-medium text-white shadow-2xl ring-1 ring-black/10 backdrop-blur-sm ${
						severity === 'success'
							? 'bg-emerald-600'
							: severity === 'error'
								? 'bg-rose-600'
								: severity === 'warning'
									? 'bg-amber-500'
									: 'bg-violet-600'
					}`}>
					{Array.isArray(message) ? message.map((msg, i) => <p key={i}>{msg}</p>) : <p>{message}</p>}
				</div>
			)}
		</div>
	)
}

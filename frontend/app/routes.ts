import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'

export default [
	layout('./routes/app-layout.tsx', [
		index('./routes/home.tsx'),

		layout('./routes/unprotected-layout.tsx', [
			route('login', './routes/login.tsx'),
			route('register', './routes/register.tsx'),
			route('password-reset-link', './routes/user-password-reset-link.tsx'),
			route('password-reset/:token', './routes/user-password-reset.tsx'),
		]),

		layout('./routes/protected-layout.tsx', [
			route('logout', './routes/logout.tsx'),
			route('device-groups', './routes/device-groups.tsx'),
			route('automations', './routes/automations.tsx'),
			route('devices', './routes/devices.tsx'),
			route('device/:deviceId/camera', './routes/device-camera.tsx'),
			route('device/:deviceId/radar', './routes/device-radar.tsx'),
			route('alerts', './routes/alerts.tsx'),
			route('data-parameters', './routes/data-parameters.tsx'),
			route('data-log/:deviceId', './routes/data-log.tsx'),
			route('data-chart/:deviceId', './routes/data-chart.tsx'),
			route('user-profile', './routes/user-profile.tsx'),

			layout('./routes/admin-layout.tsx', [
				route('permission-access-levels', './routes/permission-access-levels.tsx'),
				route('permission-functionalities', './routes/permission-functionalities.tsx'),
				route('permissions', './routes/permissions.tsx'),
			]),
		]),
	]),
] satisfies RouteConfig

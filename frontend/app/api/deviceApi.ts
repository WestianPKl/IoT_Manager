import { api, transformApiError } from './api'
import { DeviceClass } from '~/types/device/DeviceClass'
import { DeviceAlertRuleClass } from '~/types/device/DeviceAlertRuleClass'
import { DeviceStatusLogClass } from '~/types/device/DeviceStatusLogClass'
import { DeviceAlertsClass } from '~/types/device/DeviceAlertsClass'
import { DeviceAlertsViewClass } from '~/types/device/DeviceAlertsViewClass'
import type { DeviceSubscriptionClass } from '~/types/device/DeviceSubscriptionClass'
import type { DeviceEventsClass } from '~/types/device/DeviceEventsClass'
import { DeviceGroupClass } from '~/types/device/DeviceGroupClass'
import type { DeviceCamerasClass } from '~/types/device/DeviceCamerasClass'
import type { DeviceRadarsClass } from '~/types/device/DeviceRadarsClass'
import type { DeviceRadarTargetsClass } from '~/types/device/DeviceRadarTargetsClass'

export type DeviceAlertRuleOperator = '>' | '>=' | '<' | '<=' | '==' | '!=' | undefined
export type DeviceEventSeverities = 'info' | 'warning' | 'error' | 'critical' | undefined
export type DeviceCamerasStreamType = 'mjpeg' | 'hls' | 'webrtc' | 'rtsp' | 'local' | undefined
export type DeviceRadarsType = 'ld2450' | 'ld2410' | 'mmwave' | 'custom' | undefined

export type CreateDeviceInput = {
	name?: string
	description?: string
	serialNumber?: string
	isActive?: boolean
	icon?: string
	deviceGroupId?: number
	location?: string
	hasCamera?: boolean
	hasRadar?: boolean
	hasSensor?: boolean
	hasCharts?: boolean
}

export type UpdateDeviceInput = Partial<CreateDeviceInput>

export type CreateDeviceGroupInput = {
	name?: string
	description?: string
}

export type UpdateDeviceGroupInput = Partial<CreateDeviceGroupInput>

export type CreateDeviceAlertRuleInput = {
	deviceId?: number
	parameterId?: number
	operator?: DeviceAlertRuleOperator
	value?: string
	enabled?: boolean
}

export type UpdateDeviceAlertRuleInput = Partial<CreateDeviceAlertRuleInput>

export type CreateDeviceStatusLogInput = {
	deviceId?: number
	ipAddress?: string
	swVersion?: string
	hwVersion?: string
	uptime?: number
	rssi?: number
	seenAt?: string
}

export type UpdateDeviceStatusLogInput = Partial<CreateDeviceStatusLogInput>

export type CreateDeviceAlertsInput = {
	deviceId?: number
	dataLogId?: number
	isReaded?: boolean
}

export type UpdateDeviceAlertsInput = Partial<CreateDeviceAlertsInput>

export type CreateDeviceEventsInput = {
	deviceId?: number
	type?: string
	severity?: DeviceEventSeverities
	message?: string
	metadata?: Record<string, any>
}

export type UpdateDeviceEventsInput = Partial<CreateDeviceEventsInput>

export type CreateDeviceCamerasInput = {
	deviceId?: number
	enabled?: boolean
	streamType?: DeviceCamerasStreamType
	streamUrl?: string
	snapshotUrl?: string
}

export type UpdateDeviceCamerasInput = Partial<CreateDeviceCamerasInput>

export type CreateDeviceRadarsInput = {
	deviceId?: number
	enabled?: boolean
	radarType?: DeviceRadarsType
	maxDistance?: number
	angleRange?: number
	positionX?: number
	positionY?: number
	rotationDeg?: number
}

export type UpdateDeviceRadarsInput = Partial<CreateDeviceRadarsInput>

export type CreateDeviceRadarTargetsInput = {
	deviceRadarId?: number
	targetNumber?: number
	x?: number
	y?: number
	speed?: number
	distance?: number
	resolution?: number
}

export type UpdateDeviceRadarTargetsInput = Partial<CreateDeviceRadarTargetsInput>

type ApiResponse<T> = {
	data: T
}

export const deviceApi = api.injectEndpoints({
	endpoints: build => ({
		getDeviceGroups: build.query<DeviceGroupClass[], any>({
			query: body => ({
				url: 'device/device-groups',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceGroupClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceGroup'],
		}),

		getDeviceGroup: build.query<DeviceGroupClass, number>({
			query: id => ({
				url: `device/device-group/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceGroupClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceGroup'],
		}),

		createDeviceGroup: build.mutation<DeviceGroupClass, CreateDeviceGroupInput>({
			query: body => ({
				url: 'device/device-group',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceGroupClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceGroup'],
		}),

		updateDeviceGroup: build.mutation<DeviceGroupClass, { body: UpdateDeviceGroupInput; id: number }>({
			query: ({ body, id }) => ({
				url: `device/device-group/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceGroupClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceGroup'],
		}),

		deleteDeviceGroup: build.mutation<DeviceGroupClass, number>({
			query: id => ({
				url: `device/device-group/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceGroupClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceGroup'],
		}),

		getDevices: build.query<DeviceClass[], any>({
			query: body => ({
				url: 'device/devices',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['Device'],
		}),

		getDevice: build.query<DeviceClass, number>({
			query: id => ({
				url: `device/device/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['Device'],
		}),

		createDevice: build.mutation<DeviceClass, CreateDeviceInput>({
			query: body => ({
				url: 'device/device',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['Device'],
		}),

		updateDevice: build.mutation<DeviceClass, { body: UpdateDeviceInput; id: number }>({
			query: ({ body, id }) => ({
				url: `device/device/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['Device'],
		}),

		deleteDevice: build.mutation<DeviceClass, number>({
			query: id => ({
				url: `device/device/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['Device'],
		}),

		resetDeviceApiKey: build.mutation<{ apiKey: string }, number>({
			query: id => ({
				url: `device/device-api-key/${id}`,
				method: 'POST',
			}),
			transformResponse: (response: ApiResponse<{ apiKey: string }>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['Device'],
		}),

		getDeviceAlertRules: build.query<DeviceAlertRuleClass[], any>({
			query: body => ({
				url: 'device/alert-rules',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceAlertRuleClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceAlertRule'],
		}),

		getDeviceIdAlertRules: build.query<DeviceAlertRuleClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `device/${deviceId}/alert-rules/`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceAlertRuleClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceAlertRule'],
		}),

		getDeviceAlertRule: build.query<DeviceAlertRuleClass, number>({
			query: id => ({
				url: `device/alert-rule/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceAlertRuleClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceAlertRule'],
		}),

		createDeviceAlertRule: build.mutation<DeviceAlertRuleClass, CreateDeviceAlertRuleInput>({
			query: body => ({
				url: 'device/alert-rule',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceAlertRuleClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceAlertRule'],
		}),

		updateDeviceAlertRule: build.mutation<DeviceAlertRuleClass, { body: UpdateDeviceAlertRuleInput; id: number }>({
			query: ({ body, id }) => ({
				url: `device/alert-rule/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceAlertRuleClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceAlertRule'],
		}),

		deleteDeviceAlertRule: build.mutation<DeviceAlertRuleClass, number>({
			query: id => ({
				url: `device/alert-rule/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceAlertRuleClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceAlertRule'],
		}),

		getDeviceStatusLogs: build.query<DeviceStatusLogClass[], any>({
			query: body => ({
				url: 'device/status-logs',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceStatusLogClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceStatusLog'],
		}),

		getDeviceIdStatusLogs: build.query<DeviceStatusLogClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `device/${deviceId}/status-logs`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceStatusLogClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceStatusLog'],
		}),

		getDeviceStatusLog: build.query<DeviceStatusLogClass, number>({
			query: id => ({
				url: `device/status-log/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceStatusLogClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceStatusLog'],
		}),

		getDeviceIdStatusLog: build.query<DeviceStatusLogClass, number>({
			query: id => ({
				url: `device/${id}/status-log`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceStatusLogClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceStatusLog'],
		}),

		updateDeviceStatusLog: build.mutation<DeviceStatusLogClass, { body: UpdateDeviceStatusLogInput; id: number }>({
			query: ({ body, id }) => ({
				url: `device/status-log/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceStatusLogClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceStatusLog'],
		}),

		deleteDeviceStatusLog: build.mutation<DeviceStatusLogClass, number>({
			query: id => ({
				url: `device/status-log/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceStatusLogClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceStatusLog'],
		}),

		getDeviceAlerts: build.query<DeviceAlertsClass[], any>({
			query: body => ({
				url: 'device/alerts',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceAlertsClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceAlerts'],
		}),

		getDeviceIdAlerts: build.query<DeviceAlertsClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `device/${deviceId}/alerts`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceAlertsClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceAlerts'],
		}),

		getDeviceIdAlertsView: build.query<DeviceAlertsViewClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `device/${deviceId}/alerts-view`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceAlertsViewClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceAlerts'],
		}),

		getDeviceAlert: build.query<DeviceAlertsClass, number>({
			query: id => ({
				url: `device/alert/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceAlertsClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceAlerts'],
		}),

		getDeviceIdAlert: build.query<DeviceAlertsClass, number>({
			query: id => ({
				url: `device/${id}/alert`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceAlertsClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceAlerts'],
		}),

		createDeviceAlert: build.mutation<DeviceAlertsClass, CreateDeviceAlertRuleInput>({
			query: body => ({
				url: 'device/alert',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceAlertsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceAlerts'],
		}),

		updateDeviceAlert: build.mutation<DeviceAlertsClass, { body: UpdateDeviceAlertsInput; id: number }>({
			query: ({ body, id }) => ({
				url: `device/alert/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceAlertsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceAlerts'],
		}),

		deleteDeviceAlert: build.mutation<DeviceAlertsClass, number>({
			query: id => ({
				url: `device/alert/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceAlertsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceAlerts'],
		}),

		getDeviceSubscriptions: build.query<DeviceSubscriptionClass[], void>({
			query: () => ({
				url: 'device/subscriptions',
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceSubscriptionClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceSubscription'],
		}),

		createDeviceSubscription: build.mutation<DeviceSubscriptionClass, number>({
			query: id => ({
				url: `device/subscription/${id}`,
				method: 'POST',
			}),
			transformResponse: (response: ApiResponse<DeviceSubscriptionClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceSubscription'],
		}),

		deleteDeviceSubscription: build.mutation<DeviceSubscriptionClass, number>({
			query: id => ({
				url: `device/subscription/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceSubscriptionClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceSubscription'],
		}),

		getDeviceEvents: build.query<DeviceEventsClass[], any>({
			query: body => ({
				url: 'device/events',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceEventsClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceEvents'],
		}),

		getDeviceIdEvents: build.query<DeviceEventsClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `device/${deviceId}/events`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceEventsClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceEvents'],
		}),

		getDeviceEvent: build.query<DeviceEventsClass, number>({
			query: id => ({
				url: `device/event/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceEventsClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceEvents'],
		}),

		getDeviceIdEvent: build.query<DeviceEventsClass, number>({
			query: id => ({
				url: `device/${id}/event`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceEventsClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceEvents'],
		}),

		createDeviceEvent: build.mutation<DeviceEventsClass, CreateDeviceEventsInput>({
			query: body => ({
				url: 'device/event',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceEventsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceEvents'],
		}),

		updateDeviceEvent: build.mutation<DeviceEventsClass, { body: UpdateDeviceEventsInput; id: number }>({
			query: ({ body, id }) => ({
				url: `device/event/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceEventsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceEvents'],
		}),

		deleteDeviceEvent: build.mutation<DeviceEventsClass, number>({
			query: id => ({
				url: `device/event/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceEventsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceEvents'],
		}),

		getDeviceCameras: build.query<DeviceCamerasClass[], any>({
			query: body => ({
				url: `device/${body.deviceId}/cameras`,
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceCamerasClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceCameras'],
		}),

		getDeviceCamera: build.query<DeviceCamerasClass, number>({
			query: id => ({
				url: `device/camera/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceCamerasClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceCameras'],
		}),

		createDeviceCamera: build.mutation<DeviceCamerasClass, CreateDeviceCamerasInput>({
			query: body => ({
				url: 'device/camera',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceCamerasClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceCameras'],
		}),

		updateDeviceCamera: build.mutation<DeviceCamerasClass, { body: UpdateDeviceCamerasInput; id: number }>({
			query: ({ body, id }) => ({
				url: `device/camera/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceCamerasClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceCameras'],
		}),

		deleteDeviceCamera: build.mutation<DeviceCamerasClass, number>({
			query: id => ({
				url: `device/camera/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceCamerasClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceCameras'],
		}),

		getDeviceRadarTargets: build.query<DeviceRadarTargetsClass[], any>({
			query: body => ({
				url: `device/${body.deviceRadarId}/radar-targets`,
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceRadarTargetsClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceRadarTargets'],
		}),

		getDeviceRadarTarget: build.query<DeviceRadarTargetsClass, number>({
			query: id => ({
				url: `device/radar-target/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceRadarTargetsClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceRadarTargets'],
		}),

		createDeviceRadarTarget: build.mutation<DeviceRadarTargetsClass, CreateDeviceRadarTargetsInput>({
			query: body => ({
				url: 'device/radar-target',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceRadarTargetsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceRadarTargets'],
		}),

		updateDeviceRadarTarget: build.mutation<
			DeviceRadarTargetsClass,
			{ body: UpdateDeviceRadarTargetsInput; id: number }
		>({
			query: ({ body, id }) => ({
				url: `device/radar-target/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceRadarTargetsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceRadarTargets'],
		}),

		deleteDeviceRadarTarget: build.mutation<DeviceRadarTargetsClass, number>({
			query: deviceRadarTargetId => ({
				url: `device/radar-target/${deviceRadarTargetId}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceRadarTargetsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceRadarTargets'],
		}),

		deleteDeviceRadarTargets: build.mutation<DeviceRadarTargetsClass, number>({
			query: deviceRadarId => ({
				url: `device/radar-targets/${deviceRadarId}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceRadarTargetsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceRadarTargets'],
		}),

		getDeviceRadars: build.query<DeviceRadarsClass[], any>({
			query: body => ({
				url: `device/${body.deviceId}/radars`,
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceRadarsClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceRadars'],
		}),

		getDeviceRadar: build.query<DeviceRadarsClass, number>({
			query: id => ({
				url: `device/radar/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DeviceRadarsClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DeviceRadars'],
		}),

		createDeviceRadar: build.mutation<DeviceRadarsClass, CreateDeviceRadarsInput>({
			query: body => ({
				url: 'device/radar',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceRadarsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceRadars'],
		}),

		updateDeviceRadar: build.mutation<DeviceRadarsClass, { body: UpdateDeviceRadarsInput; id: number }>({
			query: ({ body, id }) => ({
				url: `device/radar/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DeviceRadarsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceRadars'],
		}),

		deleteDeviceRadar: build.mutation<DeviceRadarsClass, number>({
			query: id => ({
				url: `device/radar/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DeviceRadarsClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DeviceRadars'],
		}),
	}),
})

export const {
	useGetDevicesQuery,
	useGetDeviceQuery,
	useCreateDeviceMutation,
	useUpdateDeviceMutation,
	useDeleteDeviceMutation,
	useGetDeviceGroupsQuery,
	useGetDeviceGroupQuery,
	useCreateDeviceGroupMutation,
	useUpdateDeviceGroupMutation,
	useDeleteDeviceGroupMutation,
	useResetDeviceApiKeyMutation,
	useGetDeviceAlertRulesQuery,
	useGetDeviceIdAlertRulesQuery,
	useGetDeviceAlertRuleQuery,
	useCreateDeviceAlertRuleMutation,
	useUpdateDeviceAlertRuleMutation,
	useDeleteDeviceAlertRuleMutation,
	useGetDeviceStatusLogsQuery,
	useGetDeviceIdStatusLogsQuery,
	useGetDeviceStatusLogQuery,
	useGetDeviceIdStatusLogQuery,
	useUpdateDeviceStatusLogMutation,
	useDeleteDeviceStatusLogMutation,
	useGetDeviceAlertsQuery,
	useGetDeviceIdAlertsQuery,
	useGetDeviceIdAlertsViewQuery,
	useGetDeviceAlertQuery,
	useGetDeviceIdAlertQuery,
	useCreateDeviceAlertMutation,
	useUpdateDeviceAlertMutation,
	useDeleteDeviceAlertMutation,
	useGetDeviceSubscriptionsQuery,
	useCreateDeviceSubscriptionMutation,
	useDeleteDeviceSubscriptionMutation,
	useGetDeviceEventsQuery,
	useGetDeviceIdEventsQuery,
	useGetDeviceEventQuery,
	useGetDeviceIdEventQuery,
	useCreateDeviceEventMutation,
	useUpdateDeviceEventMutation,
	useDeleteDeviceEventMutation,
	useGetDeviceCamerasQuery,
	useGetDeviceCameraQuery,
	useCreateDeviceCameraMutation,
	useUpdateDeviceCameraMutation,
	useDeleteDeviceCameraMutation,
	useGetDeviceRadarsQuery,
	useGetDeviceRadarQuery,
	useCreateDeviceRadarMutation,
	useUpdateDeviceRadarMutation,
	useDeleteDeviceRadarMutation,
	useGetDeviceRadarTargetsQuery,
	useGetDeviceRadarTargetQuery,
	useCreateDeviceRadarTargetMutation,
	useUpdateDeviceRadarTargetMutation,
	useDeleteDeviceRadarTargetMutation,
	useDeleteDeviceRadarTargetsMutation,
} = deviceApi

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react'
import { clearUser } from '~/stores/account-store'

export type ApiError = {
	status: number | string
	message: string | string[]
}

type ApiErrorResponseData =
	| {
			message?: string | string[]
			errors?: Array<{ msg?: string; message?: string }>
	  }
	| string
	| string[]

const getErrorMessage = (data: unknown): string | string[] => {
	const responseData = data as ApiErrorResponseData

	if (typeof responseData === 'string') {
		return responseData
	}

	if (Array.isArray(responseData)) {
		return responseData
	}

	if (responseData?.message) {
		return responseData.message
	}

	if (responseData?.errors && Array.isArray(responseData.errors)) {
		return responseData.errors.map(error => error.msg || error.message || 'Unknown error')
	}

	return 'Something went wrong'
}

export const transformApiError = (response: FetchBaseQueryError): ApiError => {
	return {
		status: response.status,
		message: getErrorMessage(response.data),
	}
}

const rawBaseQuery = fetchBaseQuery({
	baseUrl: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:3000/api',
	credentials: 'include',
})

export const api = createApi({
	reducerPath: 'splitApi',
	baseQuery: async (args, api, extraOptions) => {
		const result = await rawBaseQuery(args, api, extraOptions)
		if (result.error?.status === 401) {
			api.dispatch(clearUser())
		}
		return result
	},
	tagTypes: [
		'DataParameter',
		'DataLog',
		'DataLastValue',
		'Device',
		'DeviceGroup',
		'DeviceAlertRule',
		'DeviceStatusLog',
		'DeviceAlerts',
		'DeviceEvents',
		'DeviceSubscription',
		'DeviceCameras',
		'DeviceRadars',
		'DeviceRadarTargets',
		'User',
		'Permission',
		'PermissionFunctionality',
		'PermissionAccessLevel',
		'UserPermission',
	],
	endpoints: () => ({}),
})

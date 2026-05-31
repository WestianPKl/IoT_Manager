import { api, transformApiError } from './api'
import { DataParameterClass } from '~/types/data/DataParameterClass'
import { DataLogClass } from '~/types/data/DataLogClass'
import { DataLastValueClass } from '~/types/data/DataLastValueClass'
import type { DataLogViewClass } from '~/types/data/DataLogViewClass'

export type DataParameterType = 'number' | 'text' | 'boolean' | undefined

export type CreateDataParameterInput = {
	key?: string
	name?: string
	description?: string
	unit?: string
	dataType?: DataParameterType
	isVisible?: boolean
	icon?: string
	color?: string
	displayOrder?: number
	decimalPlaces?: number
}

export type UpdateDataParameterInput = Partial<CreateDataParameterInput>

export type CreateDataLogInput = {
	deviceId?: number
	parameterId?: number
	value?: string
	recordedAt?: string
}

export type UpdateDataLogInput = Partial<CreateDataLogInput>

export type CreateDataLastValueInput = {
	deviceId?: number
	parameterId?: number
	dataLogId?: number
	value?: string
	recordedAt?: string
}

export type UpdateDataLastValueInput = Partial<CreateDataLastValueInput>

type ApiResponse<T> = {
	data: T
}

export const dataApi = api.injectEndpoints({
	endpoints: build => ({
		getDataParameters: build.query<DataParameterClass[], any>({
			query: body => ({
				url: 'data/parameters',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DataParameterClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataParameter'],
		}),

		getDataParameter: build.query<DataParameterClass, number>({
			query: id => ({
				url: `data/parameter/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DataParameterClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataParameter'],
		}),

		createDataParameter: build.mutation<DataParameterClass, CreateDataParameterInput>({
			query: body => ({
				url: 'data/parameter',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DataParameterClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DataParameter'],
		}),

		updateDataParameter: build.mutation<DataParameterClass, { body: UpdateDataParameterInput; id: number }>({
			query: ({ body, id }) => ({
				url: `data/parameter/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DataParameterClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DataParameter'],
		}),

		deleteDataParameter: build.mutation<DataParameterClass, number>({
			query: id => ({
				url: `data/parameter/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DataParameterClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DataParameter'],
		}),

		getDataLogs: build.query<DataLogClass[], any>({
			query: body => ({
				url: 'data/logs',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DataLogClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLog'],
		}),

		getDataIdLogs: build.query<DataLogClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `data/device/${deviceId}/logs`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DataLogClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLog'],
		}),

		getDataIdLogsView: build.query<DataLogViewClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `data/device/${deviceId}/logs-view`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DataLogViewClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLog'],
		}),

		getDataIdLogsExcel: build.query<DataLogViewClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `data/device/${deviceId}/excel`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DataLogViewClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLog'],
		}),

		getDataIdLogsPdfReport: build.query<DataLogViewClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `data/device/${deviceId}/pdf-report`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DataLogViewClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLog'],
		}),

		getDataLog: build.query<DataLogClass, number>({
			query: id => ({
				url: `data/log/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DataLogClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLog'],
		}),

		updateDataLog: build.mutation<DataLogClass, { body: UpdateDataLogInput; id: number }>({
			query: ({ body, id }) => ({
				url: `data/log/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DataLogClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DataLog'],
		}),

		deleteDataLog: build.mutation<DataLogClass, number>({
			query: id => ({
				url: `data/log/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DataLogClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DataLog'],
		}),

		getDataLastValues: build.query<DataLastValueClass[], any>({
			query: body => ({
				url: 'data/last-values',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<DataLastValueClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLastValue'],
		}),

		getDataIdLastValues: build.query<DataLastValueClass[], { deviceId: number }>({
			query: ({ deviceId }) => ({
				url: `data/device/${deviceId}/last-values`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DataLastValueClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLastValue'],
		}),

		getDataLastValue: build.query<DataLastValueClass, number>({
			query: id => ({
				url: `data/last-value/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<DataLastValueClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['DataLastValue'],
		}),

		updateDataLastValue: build.mutation<DataLastValueClass, { body: UpdateDataLastValueInput; id: number }>({
			query: ({ body, id }) => ({
				url: `data/last-value/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<DataLastValueClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DataLastValue'],
		}),

		deleteDataLastValue: build.mutation<DataLastValueClass, number>({
			query: id => ({
				url: `data/last-value/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<DataLastValueClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['DataLastValue'],
		}),
	}),
})

export const {
	useGetDataParametersQuery,
	useGetDataParameterQuery,
	useCreateDataParameterMutation,
	useUpdateDataParameterMutation,
	useDeleteDataParameterMutation,
	useGetDataLogsQuery,
	useGetDataIdLogsQuery,
	useGetDataIdLogsViewQuery,
	useGetDataIdLogsExcelQuery,
	useGetDataIdLogsPdfReportQuery,
	useGetDataLogQuery,
	useUpdateDataLogMutation,
	useDeleteDataLogMutation,
	useGetDataLastValuesQuery,
	useGetDataIdLastValuesQuery,
	useGetDataLastValueQuery,
	useUpdateDataLastValueMutation,
	useDeleteDataLastValueMutation,
} = dataApi

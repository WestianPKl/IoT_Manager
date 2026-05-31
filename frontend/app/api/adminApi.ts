import { api, transformApiError } from './api'
import { PermissionFunctionalityClass } from '~/types/admin/PermissionFunctionalityClass'
import { PermissionAccessLevelClass } from '~/types/admin/PermissionAccessLevelClass'
import { UserPermissionClass } from '~/types/admin/UserPermissionsClass'
import { PermissionClass } from '~/types/admin/PermissionClass'

export type CreatePermissionFunctionalityInput = {
	name?: string
	description?: string
}

export type UpdatePermissionFunctionalityInput = Partial<CreatePermissionFunctionalityInput>

export type CreatePermissionAccessLevelInput = {
	accessLevel?: number
	name?: string
}

export type UpdatePermissionAccessLevelInput = Partial<CreatePermissionAccessLevelInput>

export type CreatePermissionInput = {
	name?: string
	functionalityId?: number
	accessLevelId?: number
}

export type UpdatePermissionInput = Partial<CreatePermissionInput>

export type CreateUserPermissionInput = {
	userId?: number
	permissionId?: number
}

export type UpdateUserPermissionInput = Partial<CreateUserPermissionInput>

type ApiResponse<T> = {
	data: T
}

export const adminApi = api.injectEndpoints({
	endpoints: build => ({
		getPermissionFunctionalities: build.query<PermissionFunctionalityClass[], any>({
			query: body => ({
				url: 'admin/functionalities',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionFunctionalityClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['PermissionFunctionality'],
		}),

		getPermissionFunctionality: build.query<PermissionFunctionalityClass, number>({
			query: id => ({
				url: `admin/functionality/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<PermissionFunctionalityClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['PermissionFunctionality'],
		}),

		createPermissionFunctionality: build.mutation<PermissionFunctionalityClass, CreatePermissionFunctionalityInput>({
			query: body => ({
				url: 'admin/functionality',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionFunctionalityClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['PermissionFunctionality'],
		}),

		updatePermissionFunctionality: build.mutation<
			PermissionFunctionalityClass,
			{ body: UpdatePermissionFunctionalityInput; id: number }
		>({
			query: ({ body, id }) => ({
				url: `admin/functionality/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionFunctionalityClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['PermissionFunctionality'],
		}),

		deletePermissionFunctionality: build.mutation<PermissionFunctionalityClass, number>({
			query: id => ({
				url: `admin/functionality/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<PermissionFunctionalityClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['PermissionFunctionality'],
		}),

		getPermissionAccessLevels: build.query<PermissionAccessLevelClass[], any>({
			query: body => ({
				url: 'admin/access-levels',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionAccessLevelClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['PermissionAccessLevel'],
		}),

		getPermissionAccessLevel: build.query<PermissionAccessLevelClass, number>({
			query: id => ({
				url: `admin/access-level/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<PermissionAccessLevelClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['PermissionAccessLevel'],
		}),

		createPermissionAccessLevel: build.mutation<PermissionAccessLevelClass, CreatePermissionAccessLevelInput>({
			query: body => ({
				url: 'admin/access-level',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionAccessLevelClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['PermissionAccessLevel'],
		}),

		updatePermissionAccessLevel: build.mutation<
			PermissionAccessLevelClass,
			{ body: UpdatePermissionAccessLevelInput; id: number }
		>({
			query: ({ body, id }) => ({
				url: `admin/access-level/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionAccessLevelClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['PermissionAccessLevel'],
		}),

		deletePermissionAccessLevel: build.mutation<PermissionAccessLevelClass, number>({
			query: id => ({
				url: `admin/access-level/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<PermissionAccessLevelClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['PermissionAccessLevel'],
		}),

		getPermissions: build.query<PermissionClass[], any>({
			query: body => ({
				url: 'admin/permissions',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionClass[]>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['Permission'],
		}),

		getPermission: build.query<PermissionClass, number>({
			query: id => ({
				url: `admin/permission/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<PermissionClass>) => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['Permission'],
		}),

		createPermission: build.mutation<PermissionClass, CreatePermissionInput>({
			query: body => ({
				url: 'admin/permission',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['Permission'],
		}),

		updatePermission: build.mutation<PermissionClass, { body: UpdatePermissionInput; id: number }>({
			query: ({ body, id }) => ({
				url: `admin/permission/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<PermissionClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['Permission'],
		}),

		deletePermission: build.mutation<PermissionClass, number>({
			query: id => ({
				url: `admin/permission/${id}`,
				method: 'DELETE',
			}),
			transformResponse: (response: ApiResponse<PermissionClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['Permission'],
		}),

		assignPermission: build.mutation<UserPermissionClass, CreateUserPermissionInput>({
			query: body => ({
				url: 'admin/user-permission',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<UserPermissionClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['UserPermission'],
		}),
		removePermission: build.mutation<UserPermissionClass, CreateUserPermissionInput>({
			query: body => ({
				url: `admin/user-permission/${body.userId}`,
				method: 'DELETE',
				body,
			}),
			transformResponse: (response: ApiResponse<UserPermissionClass>) => response.data,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['UserPermission'],
		}),
	}),
})

export const {
	useGetPermissionFunctionalitiesQuery,
	useGetPermissionFunctionalityQuery,
	useCreatePermissionFunctionalityMutation,
	useUpdatePermissionFunctionalityMutation,
	useDeletePermissionFunctionalityMutation,
	useGetPermissionAccessLevelsQuery,
	useGetPermissionAccessLevelQuery,
	useCreatePermissionAccessLevelMutation,
	useUpdatePermissionAccessLevelMutation,
	useDeletePermissionAccessLevelMutation,
	useGetPermissionsQuery,
	useGetPermissionQuery,
	useCreatePermissionMutation,
	useUpdatePermissionMutation,
	useDeletePermissionMutation,
	useAssignPermissionMutation,
	useRemovePermissionMutation,
} = adminApi

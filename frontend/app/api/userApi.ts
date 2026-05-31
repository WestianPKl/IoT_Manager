import { api, transformApiError } from './api'
import type { UserClass, UserPublic } from '~/types/user/UserClass'

export type UserCredentials = {
	username: string
	password: string
	name?: string
	surname?: string
	email?: string
}

export type UpdateUserInput = Partial<{
	username: string
	password: string
	name: string
	surname: string
	email: string
	avatar?: string | Blob | File
}>

type ApiResponse<T> = {
	data: T
}

export const userApi = api.injectEndpoints({
	endpoints: build => ({
		logout: build.mutation<void, void>({
			query: () => ({
				url: 'user/logout',
				method: 'POST',
			}),
			transformResponse: () => undefined,
			transformErrorResponse: transformApiError,
			invalidatesTags: ['User'],
		}),

		login: build.mutation<UserPublic, UserCredentials>({
			query: credentials => ({
				url: 'user/login',
				method: 'POST',
				body: credentials,
			}),
			transformResponse: (response: ApiResponse<UserClass>): UserPublic => ({
				id: response.data.id,
				username: response.data.username,
				name: response.data.name,
				surname: response.data.surname,
				email: response.data.email,
			}),
			transformErrorResponse: transformApiError,
			invalidatesTags: ['User'],
		}),

		register: build.mutation<UserPublic, UserCredentials>({
			query: credentials => ({
				url: 'user/user',
				method: 'POST',
				body: credentials,
			}),
			transformResponse: (response: ApiResponse<UserClass>): UserPublic => ({
				id: response.data.id,
				username: response.data.username,
				name: response.data.name,
				surname: response.data.surname,
				email: response.data.email,
			}),
			transformErrorResponse: transformApiError,
			invalidatesTags: ['User'],
		}),

		getUsers: build.query<UserPublic[], Record<string, unknown> | void>({
			query: body => ({
				url: 'user/users',
				method: 'POST',
				body: body ?? {},
			}),
			transformResponse: (response: ApiResponse<UserClass[]>): UserPublic[] =>
				response.data.map(user => ({
					id: user.id,
					username: user.username,
					name: user.name,
					surname: user.surname,
					email: user.email,
				})),
			transformErrorResponse: transformApiError,
			providesTags: ['User'],
		}),

		getUser: build.query<UserPublic, number>({
			query: id => ({
				url: `user/user/${id}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<UserClass>): UserPublic => ({
				id: response.data.id,
				username: response.data.username,
				name: response.data.name,
				surname: response.data.surname,
				email: response.data.email,
			}),
			transformErrorResponse: transformApiError,
			providesTags: ['User'],
		}),

		getData: build.query<UserClass, void>({
			query: () => ({
				url: 'user/data',
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<UserClass>): UserClass => response.data,
			transformErrorResponse: transformApiError,
			providesTags: ['User'],
		}),

		updateUser: build.mutation<UserPublic, { body: UpdateUserInput; id: number }>({
			query: ({ body, id }) => ({
				url: `user/user/${id}`,
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<UserClass>): UserPublic => ({
				id: response.data.id,
				username: response.data.username,
				name: response.data.name,
				surname: response.data.surname,
				email: response.data.email,
			}),
			transformErrorResponse: transformApiError,
			invalidatesTags: ['User'],
		}),

		updateProfile: build.mutation<UserPublic, { body: FormData }>({
			query: ({ body }) => ({
				url: 'user/profile',
				method: 'PUT',
				body,
			}),
			transformResponse: (response: ApiResponse<UserClass>): UserPublic => ({
				id: response.data.id,
				username: response.data.username,
				name: response.data.name,
				surname: response.data.surname,
				email: response.data.email,
			}),
			transformErrorResponse: transformApiError,
			invalidatesTags: ['User'],
		}),

		passwordResetToken: build.mutation<{ email: string }, any>({
			query: (body: any) => ({
				url: 'user/reset-password-request',
				method: 'POST',
				body,
			}),
			transformResponse: (response: { data: { email: string } }) => response.data,
			transformErrorResponse: (response: { status: number; data: { message: string } }) => {
				return { status: response.status, message: response.data.message }
			},
			invalidatesTags: ['User'],
		}),

		passwordReset: build.mutation<{ email: string }, any>({
			query: (body: any) => ({
				url: `user/reset-password/${body.token}`,
				method: 'POST',
				body,
			}),
			transformResponse: (response: { data: { email: string } }) => response.data,
			transformErrorResponse: (response: { status: number; data: { message: string } }) => {
				return { status: response.status, message: response.data.message }
			},
			invalidatesTags: ['User'],
		}),
	}),
})

export const {
	useLoginMutation,
	useRegisterMutation,
	useLogoutMutation,
	useUpdateProfileMutation,
	useGetDataQuery,
	useGetUsersQuery,
	useGetUserQuery,
	useUpdateUserMutation,
	usePasswordResetTokenMutation,
	usePasswordResetMutation,
} = userApi

export const {
	endpoints: { login, register, getData, logout },
} = userApi

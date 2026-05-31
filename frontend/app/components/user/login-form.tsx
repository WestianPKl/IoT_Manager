import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useLoginMutation } from '~/api/userApi'
import { loginAction } from '~/stores/account-actions'
import { showAlert } from '~/stores/application-store'
import { useAppDispatch } from '~/stores/hooks'
import type { ApiError } from '~/api/api'

type LocationState = {
	from?: string
}

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>

	if (apiError.message) {
		return apiError.message
	}

	return 'Login failed'
}

export default function LoginForm() {
	const [isLoading, setIsLoading] = useState(false)
	const navigate = useNavigate()
	const location = useLocation()
	const dispatch = useAppDispatch()
	const [login] = useLoginMutation()

	const state = location.state as LocationState | null
	const redirectTo = state?.from || '/'

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()

		const form = event.currentTarget
		const formData = new FormData(form)

		const username = String(formData.get('username') ?? '').trim()
		const password = String(formData.get('password') ?? '').trim()

		if (!username || !password) {
			dispatch(showAlert({ message: 'Username and password are required', severity: 'error' }))
			return
		}

		setIsLoading(true)

		try {
			const user = await login({ username, password }).unwrap()

			dispatch(loginAction(user))
			dispatch(showAlert({ message: 'User logged in', severity: 'success' }))

			form.reset()
			navigate(redirectTo, { replace: true })
		} catch (error) {
			dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' }))
		} finally {
			setIsLoading(false)
		}
	}

	function handlePasswordReset() {
		navigate('/password-reset-link', {
			state: {
				from: redirectTo,
			},
		})
	}

	return (
		<div className='w-96 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-100'>
			<form onSubmit={handleSubmit} className='space-y-5 p-8'>
				<div>
					<label htmlFor='login-username' className='mb-1 block text-xs font-medium text-slate-600'>
						Username
					</label>

					<input
						type='text'
						name='username'
						id='login-username'
						required
						autoComplete='username'
						className='block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
					/>
				</div>

				<div>
					<label htmlFor='login-password' className='mb-1 block text-xs font-medium text-slate-600'>
						Password
					</label>

					<input
						type='password'
						name='password'
						id='login-password'
						required
						autoComplete='current-password'
						className='block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
					/>
				</div>

				<button
					type='submit'
					disabled={isLoading}
					className='flex w-full justify-center rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 active:scale-95 transition-all disabled:opacity-50 cursor-pointer'>
					{isLoading ? 'Logging in...' : 'Login'}
				</button>
			</form>
			<div className='border-t border-slate-100 px-8 py-4 text-center text-sm text-slate-500'>
				Forgot your password?{' '}
				<button className='cursor-pointer text-violet-600 hover:underline' onClick={handlePasswordReset}>
					Reset it here
				</button>
			</div>
		</div>
	)
}

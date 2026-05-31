import type { Route } from './+types/user-profile'
import { Icon } from '@mdi/react'
import { mdiAccount, mdiAt, mdiLock, mdiPencil, mdiContentSave, mdiEmailOutline } from '@mdi/js'
import { UserClass } from '~/types/user/UserClass'
import { useGetDataQuery, useUpdateProfileMutation } from '~/api/userApi'
import { useAppDispatch } from '~/stores/hooks'
import { useState, useEffect } from 'react'
import { showAlert } from '~/stores/application-store'
import type { ApiError } from '~/api/api'
import LoadingSpinner from '~/components/ui/loading-spinner'
import PageHeader from '~/components/ui/page-header'
import { initStore } from '~/stores/account-actions'

const getErrorMessage = (error: unknown): string | string[] => {
	const apiError = error as Partial<ApiError>
	if (apiError.message) return apiError.message
	return 'Profile operation failed'
}

export function meta({}: Route.MetaArgs) {
	return [{ title: 'IoT Manager - profile' }, { name: 'description', content: 'IoT Manager description' }]
}

function Field({
	label,
	icon,
	type = 'text',
	value,
	onChange,
	placeholder,
}: {
	label: string
	icon: string
	type?: string
	value: string
	onChange: (v: string) => void
	placeholder?: string
}) {
	return (
		<div>
			<label className='mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500'>{label}</label>
			<div className='relative'>
				<span className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'>
					<Icon path={icon} size={0.7} />
				</span>
				<input
					type={type}
					value={value}
					onChange={e => onChange(e.target.value)}
					placeholder={placeholder}
					className='w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100'
				/>
			</div>
		</div>
	)
}

export default function UserProfile() {
	const { data: userProfileData = new UserClass(), isLoading: isUserLoading } = useGetDataQuery()

	const [previewImg, setPreviewImg] = useState<string | null>(
		userProfileData.avatar ? `${import.meta.env.VITE_API_URL}/${userProfileData.avatar}?w=150&h=150&format=webp` : null,
	)

	const [avatar, setAvatar] = useState<File | null>(null)
	const [form, setForm] = useState<UserClass>(new UserClass())

	const dispatch = useAppDispatch()
	const [updateProfile] = useUpdateProfileMutation()

	useEffect(() => {
		if (userProfileData) setForm(userProfileData)
	}, [userProfileData])

	if (isUserLoading) return <LoadingSpinner />

	const set = (field: keyof UserClass) => (v: string) => setForm(f => ({ ...f, [field]: v }))

	const initials =
		((userProfileData.name?.charAt(0) ?? '') + (userProfileData.surname?.charAt(0) ?? '') ||
			userProfileData.username?.charAt(0)) ??
		'?'

	function handleSave() {
		const formData = new FormData()
		formData.append('name', form.name ?? '')
		formData.append('surname', form.surname ?? '')
		formData.append('username', form.username ?? '')
		formData.append('email', form.email ?? '')
		if (form.password) formData.append('password', form.password)
		if (avatar) formData.append('avatar', avatar)
		updateProfile({ body: formData })
			.unwrap()
			.then(() => {
				dispatch(showAlert({ message: 'Profile updated successfully', severity: 'success' }))
				dispatch(initStore())
			})
			.catch((error: any) => dispatch(showAlert({ message: getErrorMessage(error), severity: 'error' })))
	}

	function handleAvatarChange(newAvatar: File): void {
		setAvatar(newAvatar)
	}

	return (
		<div>
			<PageHeader title='User Profile' subtitle='View and update your account details.' />

			<div className='mx-auto max-w-2xl space-y-6'>
				<div className='overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>
					<div className='bg-gradient-to-r from-violet-600 to-violet-800 px-6 py-8'>
						<div className='flex items-center gap-5'>
							<div className='relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold text-white shadow-lg ring-4 ring-white/20'>
								{previewImg ? (
									<img src={previewImg} alt='Avatar' className='h-full w-full rounded-2xl object-cover' />
								) : (
									initials.toUpperCase()
								)}
								<input
									type='file'
									accept='image/*'
									className='absolute inset-0 opacity-0 cursor-pointer rounded-2xl'
									onChange={e => {
										const file = e.target.files?.[0]
										if (file) {
											handleAvatarChange(file)
											setPreviewImg(URL.createObjectURL(file))
										}
									}}
								/>
							</div>
							<div>
								<p className='text-xl font-bold text-white'>
									{userProfileData.name && userProfileData.surname
										? `${userProfileData.name} ${userProfileData.surname}`
										: userProfileData.username}
								</p>
								<p className='mt-0.5 text-sm text-violet-200'>@{userProfileData.username}</p>
								{userProfileData.email && <p className='mt-1 text-xs text-violet-300'>{userProfileData.email}</p>}
							</div>
						</div>
					</div>
				</div>

				<div className='rounded-2xl border border-slate-200 bg-white shadow-sm'>
					<div className='flex items-center gap-2 border-b border-slate-100 px-6 py-4'>
						<Icon path={mdiPencil} size={0.75} className='text-violet-500' />
						<h2 className='text-sm font-semibold text-slate-900'>Edit Profile</h2>
					</div>

					<div className='px-6 py-5 space-y-4'>
						<div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
							<Field
								label='First Name'
								icon={mdiAccount}
								value={form.name || ''}
								onChange={set('name')}
								placeholder='John'
							/>
							<Field
								label='Surname'
								icon={mdiAccount}
								value={form.surname || ''}
								onChange={set('surname')}
								placeholder='Doe'
							/>
						</div>

						<Field
							label='Username'
							icon={mdiAt}
							value={form.username || ''}
							onChange={set('username')}
							placeholder='johndoe'
						/>

						<Field
							label='Email'
							icon={mdiEmailOutline}
							type='email'
							value={form.email || ''}
							onChange={set('email')}
							placeholder='john@example.com'
						/>

						<div className='border-t border-slate-100 pt-4'>
							<Field
								label='New Password'
								icon={mdiLock}
								type='password'
								value={form.password || ''}
								onChange={set('password')}
								placeholder='Leave blank to keep current password'
							/>
						</div>
					</div>

					<div className='flex justify-end border-t border-slate-100 px-6 py-4'>
						<button
							onClick={handleSave}
							className='inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-violet-700 active:scale-95 cursor-pointer'>
							<Icon path={mdiContentSave} size={0.75} />
							Save Changes
						</button>
					</div>
				</div>
			</div>
		</div>
	)
}

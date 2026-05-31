import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import { Provider } from 'react-redux'
import type { ReactNode } from 'react'
import { store } from './stores/store'
import { initStore } from './stores/account-actions'
import type { Route } from './+types/root'
import './app.css'

export const links: Route.LinksFunction = () => [{ rel: 'icon', href: '/favicon.ico', type: 'image/x-icon' }]

let initPromise: Promise<unknown> | null = null

export async function clientLoader() {
	initPromise ??= store.dispatch(initStore())
	await initPromise

	return null
}

clientLoader.hydrate = true as const

export function HydrateFallback() {
	return (
		<div
			style={{
				display: 'flex',
				minHeight: '100vh',
				alignItems: 'center',
				justifyContent: 'center',
				backgroundColor: '#f5f3ff',
				flexDirection: 'column',
				gap: '20px',
			}}>
			<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
				<div
					style={{
						width: '56px',
						height: '56px',
						background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
						borderRadius: '16px',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						boxShadow: '0 8px 24px rgba(124,58,237,0.3)',
					}}>
					<div
						style={{
							width: '24px',
							height: '24px',
							borderRadius: '50%',
							border: '3px solid rgba(255,255,255,0.4)',
							borderTopColor: '#fff',
							animation: 'spin 0.8s linear infinite',
						}}
					/>
				</div>
				<div style={{ textAlign: 'center' }}>
					<p style={{ color: '#7c3aed', fontSize: '15px', fontWeight: 600, margin: '0 0 4px' }}>IoT Manager</p>
					<p style={{ color: '#9ca3af', fontSize: '12px', margin: 0 }}>Loading application...</p>
				</div>
			</div>
			<style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
		</div>
	)
}

export function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang='en'>
			<head>
				<meta charSet='utf-8' />
				<meta name='viewport' content='width=device-width, initial-scale=1' />
				<Meta />
				<Links />
			</head>
			<body style={{ backgroundColor: '#f8fafc', margin: 0 }}>
				{children}
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	)
}

export default function App() {
	return (
		<Provider store={store}>
			<Outlet />
		</Provider>
	)
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	let message = 'Oops!'
	let details = 'An unexpected error occurred.'
	let stack: string | undefined

	if (isRouteErrorResponse(error)) {
		message = error.status === 404 ? '404' : 'Error'
		details = error.status === 404 ? 'The requested page could not be found.' : error.statusText || details
	} else if (import.meta.env.DEV && error && error instanceof Error) {
		details = error.message
		stack = error.stack
	}

	return (
		<main
			style={{
				display: 'flex',
				minHeight: '100vh',
				alignItems: 'center',
				justifyContent: 'center',
				background: 'linear-gradient(135deg, #f5f3ff 0%, #f8fafc 100%)',
				padding: '24px',
			}}>
			<div
				style={{
					backgroundColor: '#fff',
					borderRadius: '20px',
					padding: '48px 40px',
					boxShadow: '0 8px 40px rgba(124,58,237,0.10)',
					border: '1px solid #ede9fe',
					maxWidth: '520px',
					width: '100%',
				}}>
				{/* Brand */}
				<div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
					<div
						style={{
							width: '36px',
							height: '36px',
							background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
							borderRadius: '10px',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}>
						<svg width='18' height='18' viewBox='0 0 24 24' fill='white'>
							<path d='M16,6L18.29,8.29L13.41,13.17L9.41,9.17L2,16.59L3.41,18L9.41,12L13.41,16L19.71,9.71L22,12V6H16Z' />
						</svg>
					</div>
					<span style={{ fontSize: '14px', fontWeight: 700, color: '#7c3aed' }}>IoT Manager</span>
				</div>
				{/* Error type badge */}
				<div
					style={{
						display: 'inline-flex',
						alignItems: 'center',
						backgroundColor: message === '404' ? '#eff6ff' : '#fef2f2',
						color: message === '404' ? '#3b82f6' : '#ef4444',
						borderRadius: '8px',
						padding: '4px 10px',
						fontSize: '11px',
						fontWeight: 600,
						letterSpacing: '0.05em',
						marginBottom: '16px',
						textTransform: 'uppercase',
					}}>
					{message}
				</div>
				<h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: '0 0 10px' }}>
					{message === '404' ? 'Page not found' : 'Something went wrong'}
				</h1>
				<p style={{ color: '#6b7280', fontSize: '14px', margin: 0, lineHeight: 1.7 }}>{details}</p>

				<div style={{ marginTop: '28px' }}>
					<a
						href='/'
						style={{
							display: 'inline-flex',
							alignItems: 'center',
							gap: '6px',
							backgroundColor: '#7c3aed',
							color: '#fff',
							borderRadius: '10px',
							padding: '10px 20px',
							fontSize: '13px',
							fontWeight: 600,
							textDecoration: 'none',
						}}>
						← Back to Dashboard
					</a>
				</div>

				{stack && (
					<pre
						style={{
							marginTop: '24px',
							backgroundColor: '#f8f7ff',
							border: '1px solid #e0e7ff',
							borderRadius: '10px',
							padding: '14px',
							fontSize: '11px',
							overflowX: 'auto',
							color: '#374151',
							lineHeight: 1.6,
						}}>
						<code>{stack}</code>
					</pre>
				)}
			</div>
		</main>
	)
}

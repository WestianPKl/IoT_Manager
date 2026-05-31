import type { Route } from './+types/home'
import MainPage from '~/components/main-page'

export function meta({}: Route.MetaArgs) {
	return [{ title: 'IoT Manager' }, { name: 'description', content: 'IoT Manager description' }]
}

export default function Home() {
	return <MainPage />
}

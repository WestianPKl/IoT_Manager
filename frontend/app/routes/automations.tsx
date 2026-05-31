import type { Route } from './+types/automations'
import NodeRedEditorPage from '~/components/device/node-red-editor-page'

export function meta({}: Route.MetaArgs) {
	return [
		{ title: 'IoT Manager - automations' },
		{
			name: 'description',
			content: 'IoT Manager automations page',
		},
	]
}

export default function Automations() {
	return <NodeRedEditorPage />
}

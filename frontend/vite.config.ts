import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
	plugins: [tailwindcss(), reactRouter()],
	resolve: {
		tsconfigPaths: true,
	},
	server: {
		proxy: {
			'/node-red': {
				target: 'http://localhost:1880',
				changeOrigin: true,
				ws: true,
			},
			'/node-red-api': {
				target: 'http://localhost:1880',
				changeOrigin: true,
				ws: true,
			},
		},
	},
})

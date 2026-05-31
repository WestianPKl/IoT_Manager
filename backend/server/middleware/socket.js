import { Server } from 'socket.io'

let io = null

export function initSocket(server) {
	const frontendOrigin =
		process.env.NODE_ENV === 'production'
			? process.env.FRONTEND_ORIGIN_PROD
			: process.env.FRONTEND_ORIGIN_DEV

	io = new Server(server, {
		cors: {
			origin: frontendOrigin?.split(',') || ['http://localhost:5173'],
		},
	})
	return io
}

export function getIo() {
	if (!io) {
		if (process.env.NODE_ENV === 'test')
			return { sockets: { emit: () => {} } }
		throw new Error('Socket.io not initialized')
	}
	return io
}

module.exports = {
	uiPort: process.env.PORT,

	httpAdminRoot: '/node-red',

	httpNodeRoot: '/node-red-api',

	credentialSecret: process.env.CREDENTIAL_SECRET,

	adminAuth: {
		type: 'credentials',
		users: [
			{
				username: 'admin',
				password: process.env.PASSWORD,
				permissions: '*',
			},
		],
	},
}

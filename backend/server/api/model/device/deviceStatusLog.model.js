import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'

const DeviceStatusLog = sequelize.define(
	'device_status_log',
	{
		id: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			autoIncrement: true,
			allowNull: false,
			field: 'id',
		},
		deviceId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'device_id',
		},
		ipAddress: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'ip_address',
		},
		swVersion: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'sw_version',
		},
		hwVersion: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'hw_version',
		},
		uptime: {
			type: Sequelize.INTEGER,
			allowNull: true,
			field: 'uptime',
		},
		rssi: {
			type: Sequelize.INTEGER,
			allowNull: true,
			field: 'rssi',
		},
		seenAt: {
			type: Sequelize.DATE,
			allowNull: false,
			field: 'seen_at',
		},
		createdAt: {
			type: Sequelize.DATE,
			allowNull: false,
			field: 'created_at',
		},
	},
	{
		timestamps: true,
		underscored: true,
		updatedAt: false,
		tableName: 'device_status_log',
	}
)

export default DeviceStatusLog

import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Device from './device.model.js'

const DeviceEvents = sequelize.define(
	'device_events',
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
		type: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'type',
		},
		severity: {
			type: Sequelize.ENUM('info', 'warning', 'error', 'critical'),
			allowNull: false,
			field: 'severity',
		},
		message: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'message',
		},
		metadata: {
			type: Sequelize.JSON,
			allowNull: true,
			field: 'metadata',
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
		tableName: 'device_events',
	}
)

DeviceEvents.belongsTo(Device, {
	as: 'device',
	foreignKey: 'deviceId',
	targetKey: 'id',
})
Device.hasMany(DeviceEvents, {
	as: 'events',
	foreignKey: 'deviceId',
	sourceKey: 'id',
})

export default DeviceEvents

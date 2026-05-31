import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Users from '../user/user.model.js'
import DeviceStatusLog from './deviceStatusLog.model.js'
import DeviceCameras from './deviceCameras.model.js'
import DeviceRadars from './deviceRadars.model.js'

const Device = sequelize.define(
	'device',
	{
		id: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			autoIncrement: true,
			allowNull: false,
			field: 'id',
		},
		name: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'name',
		},
		icon: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'icon',
		},
		description: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'description',
		},
		serialNumber: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'serial_number',
		},
		apiKeyHash: {
			type: Sequelize.STRING,
			allowNull: true,
			defaultValue: null,
			field: 'api_key_hash',
		},
		isActive: {
			type: Sequelize.BOOLEAN,
			allowNull: true,
			field: 'is_active',
		},
		hasCamera: {
			type: Sequelize.BOOLEAN,
			allowNull: true,
			field: 'has_camera',
		},
		hasRadar: {
			type: Sequelize.BOOLEAN,
			allowNull: true,
			field: 'has_radar',
		},
		hasSensor: {
			type: Sequelize.BOOLEAN,
			allowNull: true,
			field: 'has_sensor',
		},
		hasCharts: {
			type: Sequelize.BOOLEAN,
			allowNull: true,
			field: 'has_charts',
		},
		deviceGroupId: {
			type: Sequelize.INTEGER,
			allowNull: true,
			field: 'device_group_id',
		},
		location: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'location',
		},
		createdById: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'created_by_id',
		},
		updatedById: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'updated_by_id',
		},
		createdAt: {
			type: Sequelize.DATE,
			allowNull: false,
			field: 'created_at',
		},
		updatedAt: {
			type: Sequelize.DATE,
			allowNull: false,
			field: 'updated_at',
		},
		deletedAt: {
			type: Sequelize.DATE,
			allowNull: true,
			field: 'deleted_at',
		},
	},
	{
		timestamps: true,
		underscored: true,
		paranoid: true,
		tableName: 'device',
	}
)

DeviceStatusLog.belongsTo(Device, {
	as: 'device',
	foreignKey: 'deviceId',
	targetKey: 'id',
})
Device.hasOne(DeviceStatusLog, {
	as: 'statusLog',
	foreignKey: 'deviceId',
	sourceKey: 'id',
})
Device.belongsTo(Users, {
	as: 'createdBy',
	foreignKey: 'createdById',
	sourceKey: 'id',
})
Device.belongsTo(Users, {
	as: 'updatedBy',
	foreignKey: 'updatedById',
	sourceKey: 'id',
})
Device.hasMany(DeviceCameras, {
	as: 'cameras',
	foreignKey: 'deviceId',
	sourceKey: 'id',
})
DeviceCameras.belongsTo(Device, {
	as: 'device',
	foreignKey: 'deviceId',
	targetKey: 'id',
})
Device.hasMany(DeviceRadars, {
	as: 'radars',
	foreignKey: 'deviceId',
	sourceKey: 'id',
})
DeviceRadars.belongsTo(Device, {
	as: 'device',
	foreignKey: 'deviceId',
	targetKey: 'id',
})

export default Device

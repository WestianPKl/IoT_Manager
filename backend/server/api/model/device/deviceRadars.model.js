import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import DeviceRadarTargets from './deviceRadarTargets.model.js'

const DeviceRadars = sequelize.define(
	'device_radars',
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
		enabled: {
			type: Sequelize.BOOLEAN,
			allowNull: false,
			field: 'enabled',
			defaultValue: true,
		},
		radarType: {
			type: Sequelize.ENUM('ld2450', 'ld2410', 'mmwave', 'custom'),
			allowNull: false,
			field: 'radar_type',
		},
		maxDistance: {
			type: Sequelize.FLOAT,
			allowNull: true,
			field: 'max_distance',
		},
		angleRange: {
			type: Sequelize.FLOAT,
			allowNull: true,
			field: 'angle_range',
		},
		positionX: {
			type: Sequelize.FLOAT,
			allowNull: true,
			field: 'position_x',
		},
		positionY: {
			type: Sequelize.FLOAT,
			allowNull: true,
			field: 'position_y',
		},
		rotationDeg: {
			type: Sequelize.FLOAT,
			allowNull: true,
			field: 'rotation_deg',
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
	},
	{
		timestamps: true,
		underscored: true,
		tableName: 'device_radars',
	}
)

DeviceRadars.hasMany(DeviceRadarTargets, {
	foreignKey: 'deviceRadarId',
	sourceKey: 'id',
	as: 'targets',
})

export default DeviceRadars

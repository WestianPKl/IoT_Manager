import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'

const DeviceRadarTargets = sequelize.define(
	'device_radar_targets',
	{
		id: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			autoIncrement: true,
			allowNull: false,
			field: 'id',
		},
		deviceRadarId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'device_radar_id',
		},
		targetNumber: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'target_number',
		},
		x: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'x',
		},
		y: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'y',
		},
		speed: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'speed',
		},
		distance: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'distance',
		},
		resolution: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'resolution',
		},
		detectedAt: {
			type: Sequelize.DATE,
			allowNull: false,
			defaultValue: Sequelize.NOW,
			field: 'detected_at',
		},
	},
	{
		timestamps: false,
		tableName: 'device_radar_targets',
	}
)

export default DeviceRadarTargets

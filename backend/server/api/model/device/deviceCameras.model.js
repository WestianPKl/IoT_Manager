import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'

const DeviceCameras = sequelize.define(
	'device_cameras',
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
		streamType: {
			type: Sequelize.ENUM('mjpeg', 'hls', 'webrtc', 'rtsp', 'local'),
			allowNull: true,
			field: 'stream_type',
		},
		streamUrl: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'stream_url',
		},
		snapshotUrl: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'snapshot_url',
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
		tableName: 'device_cameras',
	}
)

export default DeviceCameras

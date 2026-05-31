import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'

const DeviceSubscription = sequelize.define(
	'device_subscription',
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
		userId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'user_id',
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
		tableName: 'device_subscription',
	}
)

export default DeviceSubscription

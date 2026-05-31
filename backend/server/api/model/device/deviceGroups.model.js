import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Device from './device.model.js'
import DataLog from '../data/dataLog.model.js'
import DeviceAlertRule from './deviceAlertRule.model.js'
import DataLogView from '../data/dataLogView.model.js'
import Users from '../user/user.model.js'

const DeviceGroups = sequelize.define(
	'device_groups',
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
		description: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'description',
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
	},
	{
		timestamps: true,
		underscored: true,
		tableName: 'device_groups',
	}
)

Device.belongsTo(DeviceGroups, {
	as: 'group',
	foreignKey: 'deviceGroupId',
	sourceKey: 'id',
})
DeviceGroups.belongsTo(Users, {
	as: 'createdBy',
	foreignKey: 'createdById',
	sourceKey: 'id',
})
DeviceGroups.belongsTo(Users, {
	as: 'updatedBy',
	foreignKey: 'updatedById',
	sourceKey: 'id',
})

export default DeviceGroups

import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Users from '../user/user.model.js'
import DataParameter from '../data/dataParameter.model.js'
import Device from './device.model.js'

const DeviceAlertRule = sequelize.define(
	'device_alert_rule',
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
		parameterId: {
			type: Sequelize.INTEGER,
			allowNull: true,
			field: 'parameter_id',
		},
		operator: {
			type: Sequelize.ENUM('>', '>=', '<', '<=', '==', '!='),
			allowNull: true,
			defaultValue: '==',
			field: 'operator',
		},
		value: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'value',
		},
		enabled: {
			type: Sequelize.BOOLEAN,
			allowNull: true,
			field: 'enabled',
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
		tableName: 'device_alert_rule',
	}
)

DeviceAlertRule.belongsTo(Device, {
	as: 'device',
	foreignKey: 'deviceId',
	targetKey: 'id',
})
DeviceAlertRule.belongsTo(DataParameter, {
	as: 'parameter',
	foreignKey: 'parameterId',
	targetKey: 'id',
})
DeviceAlertRule.belongsTo(Users, {
	as: 'createdBy',
	foreignKey: 'createdById',
	sourceKey: 'id',
})
DeviceAlertRule.belongsTo(Users, {
	as: 'updatedBy',
	foreignKey: 'updatedById',
	sourceKey: 'id',
})

export default DeviceAlertRule

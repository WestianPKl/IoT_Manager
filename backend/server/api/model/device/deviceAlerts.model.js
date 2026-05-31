import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Device from './device.model.js'
import DataLog from '../data/dataLog.model.js'
import DeviceAlertRule from './deviceAlertRule.model.js'
import DataLogView from '../data/dataLogView.model.js'

const DeviceAlerts = sequelize.define(
	'device_alerts',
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
		deviceAlertRuleId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'device_alert_rule_id',
		},
		dataLogId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'data_log_id',
		},
		userId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'user_id',
		},
		isReaded: {
			type: Sequelize.BOOLEAN,
			allowNull: true,
			field: 'is_readed',
		},
		updatedAt: {
			type: Sequelize.DATE,
			allowNull: false,
			field: 'updated_at',
		},
		notifiedAt: {
			type: Sequelize.DATE,
			allowNull: true,
			field: 'notified_at',
		},
	},
	{
		timestamps: true,
		underscored: true,
		createdAt: false,
		tableName: 'device_alerts',
	}
)

DeviceAlerts.belongsTo(Device, {
	as: 'device',
	foreignKey: 'deviceId',
	targetKey: 'id',
})
DeviceAlerts.belongsTo(DeviceAlertRule, {
	as: 'deviceAlertRule',
	foreignKey: 'deviceAlertRuleId',
	targetKey: 'id',
})
DeviceAlerts.belongsTo(DataLogView, {
	as: 'dataLog',
	foreignKey: 'dataLogId',
	targetKey: 'id',
})

export default DeviceAlerts

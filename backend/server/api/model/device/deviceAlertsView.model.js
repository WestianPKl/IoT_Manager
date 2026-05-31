import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'

const DeviceAlertsView = sequelize.define(
	'device_alerts_view',
	{
		id: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			allowNull: false,
			field: 'id',
		},
		deviceId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'device_id',
		},
		deviceName: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'device_name',
		},
		deviceAlertRuleId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'device_alert_rule_id',
		},
		parameterId: {
			type: Sequelize.INTEGER,
			allowNull: true,
			field: 'parameter_id',
		},
		parameterName: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'parameter_name',
		},
		ruleOperator: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'rule_operator',
		},
		ruleValue: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'rule_value',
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
		logValue: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'log_value',
		},
		recordedAt: {
			type: Sequelize.DATE,
			allowNull: false,
			field: 'recorded_at',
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
		timestamps: false,
		tableName: 'v_device_alerts',
	}
)

export default DeviceAlertsView

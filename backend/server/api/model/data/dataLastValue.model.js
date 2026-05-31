import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Device from '../device/device.model.js'
import DataParameter from './dataParameter.model.js'
import DataLog from './dataLog.model.js'

const DataLastValue = sequelize.define(
	'data_last_value',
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
			allowNull: false,
			field: 'parameter_id',
		},
		dataLogId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'data_log_id',
		},
		value: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'value',
		},
		recordedAt: {
			type: Sequelize.DATE,
			allowNull: false,
			field: 'recorded_at',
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
		createdAt: false,
		tableName: 'data_last_value',
	}
)

DataLastValue.belongsTo(DataLog, {
	as: 'dataLog',
	foreignKey: 'dataLogId',
	targetKey: 'id',
})
DataLastValue.belongsTo(Device, {
	as: 'device',
	foreignKey: 'deviceId',
	targetKey: 'id',
})
Device.hasMany(DataLastValue, {
	as: 'lastValues',
	foreignKey: 'deviceId',
	sourceKey: 'id',
})
DataLastValue.belongsTo(DataParameter, {
	as: 'parameter',
	foreignKey: 'parameterId',
	targetKey: 'id',
})

export default DataLastValue

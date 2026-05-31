import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Device from '../device/device.model.js'
import DataParameter from './dataParameter.model.js'

const DataLog = sequelize.define(
	'data_log',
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
		tableName: 'data_log',
	}
)

DataLog.belongsTo(Device, {
	as: 'device',
	foreignKey: 'deviceId',
	targetKey: 'id',
})
DataLog.belongsTo(DataParameter, {
	as: 'parameter',
	foreignKey: 'parameterId',
	targetKey: 'id',
})

export default DataLog

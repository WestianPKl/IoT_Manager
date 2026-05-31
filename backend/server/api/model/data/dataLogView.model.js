import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'

const DataLogView = sequelize.define(
	'data_log_view',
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
		parameterName: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'parameter_name',
		},
		unit: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'unit',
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
		tableName: 'data_log_view',
	}
)

export default DataLogView

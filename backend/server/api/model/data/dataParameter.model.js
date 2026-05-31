import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Users from '../user/user.model.js'

const DataParameter = sequelize.define(
	'data_parameter',
	{
		id: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			autoIncrement: true,
			allowNull: false,
			field: 'id',
		},
		key: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'key',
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
		unit: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'unit',
		},
		dataType: {
			type: Sequelize.ENUM('number', 'text', 'boolean'),
			allowNull: false,
			field: 'data_type',
		},
		isVisible: {
			type: Sequelize.BOOLEAN,
			allowNull: true,
			defaultValue: true,
			field: 'is_visible',
		},
		icon: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'icon',
		},
		color: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'color',
		},
		displayOrder: {
			type: Sequelize.INTEGER,
			allowNull: true,
			field: 'display_order',
			defaultValue: 0,
		},
		decimalPlaces: {
			type: Sequelize.INTEGER,
			allowNull: true,
			field: 'decimal_places',
			defaultValue: 0,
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
		tableName: 'data_parameter',
	}
)

DataParameter.belongsTo(Users, {
	as: 'createdBy',
	foreignKey: 'createdById',
	sourceKey: 'id',
})
DataParameter.belongsTo(Users, {
	as: 'updatedBy',
	foreignKey: 'updatedById',
	sourceKey: 'id',
})

export default DataParameter

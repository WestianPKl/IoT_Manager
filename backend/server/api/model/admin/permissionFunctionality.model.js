import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'

const PermissionFunctionality = sequelize.define(
	'permission_functionality',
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
			allowNull: false,
			field: 'description',
		},
	},
	{
		timestamps: false,
		tableName: 'permission_functionality',
	}
)

export default PermissionFunctionality

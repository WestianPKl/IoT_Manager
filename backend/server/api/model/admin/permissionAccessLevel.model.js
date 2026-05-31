import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'

const PermissionAccessLevel = sequelize.define(
	'permission_access_level',
	{
		accessLevel: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			allowNull: false,
			field: 'access_level',
		},
		name: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'name',
		},
	},
	{
		timestamps: false,
		tableName: 'permission_access_level',
	}
)

export default PermissionAccessLevel

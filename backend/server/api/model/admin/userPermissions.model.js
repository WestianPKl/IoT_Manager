import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Users from '../user/user.model.js'

const UserPermissions = sequelize.define(
	'user_permissions',
	{
		userId: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			allowNull: false,
			field: 'user_id',
		},
		permissionId: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			allowNull: false,
			field: 'permission_id',
		},
	},
	{
		timestamps: false,
		tableName: 'user_permissions',
	}
)

export default UserPermissions

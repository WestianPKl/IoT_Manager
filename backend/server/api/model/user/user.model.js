import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import UserPermissions from '../admin/userPermissions.model.js'
import Permissions from '../admin/permissions.model.js'

const Users = sequelize.define(
	'users',
	{
		id: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			autoIncrement: true,
			allowNull: false,
			field: 'id',
		},
		username: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'username',
		},
		name: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'name',
		},
		surname: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'surname',
		},
		email: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'email',
		},
		password: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'password',
		},
		avatar: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'avatar',
		},
		avatarBig: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'avatar_big',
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
		resetPasswordToken: {
			type: Sequelize.STRING,
			allowNull: true,
			field: 'reset_password_token',
		},
		resetPasswordExpires: {
			type: Sequelize.DATE,
			allowNull: true,
			field: 'reset_password_expires',
		},
	},
	{
		timestamps: true,
		underscored: true,
		tableName: 'users',
	}
)

Users.belongsToMany(Permissions, {
	as: 'permissions',
	through: UserPermissions,
	foreignKey: 'userId',
	otherKey: 'permissionId',
})
Permissions.belongsTo(Users, {
	as: 'createdBy',
	foreignKey: 'createdById',
	sourceKey: 'id',
})
Permissions.belongsTo(Users, {
	as: 'updatedBy',
	foreignKey: 'updatedById',
	sourceKey: 'id',
})
Permissions.belongsToMany(Users, {
	as: 'users',
	through: UserPermissions,
	foreignKey: 'permissionId',
	otherKey: 'userId',
})

export default Users

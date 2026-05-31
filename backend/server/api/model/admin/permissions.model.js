import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import PermissionFunctionality from './permissionFunctionality.model.js'
import PermissionAccessLevel from './permissionAccessLevel.model.js'

const Permissions = sequelize.define(
	'permissions',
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
		functionalityId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'functionality_id',
		},
		accessLevelId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'access_level_id',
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
		tableName: 'permissions',
	}
)

Permissions.belongsTo(PermissionFunctionality, {
	as: 'functionality',
	foreignKey: 'functionalityId',
	targetKey: 'id',
})

Permissions.belongsTo(PermissionAccessLevel, {
	as: 'accessLevel',
	foreignKey: 'accessLevelId',
	targetKey: 'accessLevel',
})

export default Permissions

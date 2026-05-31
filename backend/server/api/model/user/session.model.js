import { Sequelize } from 'sequelize'
import sequelize from '../../../util/database.js'
import Users from './user.model.js'

const Session = sequelize.define(
	'session',
	{
		id: {
			type: Sequelize.INTEGER,
			primaryKey: true,
			autoIncrement: true,
			allowNull: false,
			field: 'id',
		},
		tokenHash: {
			type: Sequelize.STRING,
			allowNull: false,
			field: 'token_hash',
		},
		userId: {
			type: Sequelize.INTEGER,
			allowNull: false,
			field: 'user_id',
		},
		expiresAt: {
			type: Sequelize.DATE,
			allowNull: false,
			field: 'expires_at',
		},
		revokedAt: {
			type: Sequelize.DATE,
			allowNull: true,
			field: 'revoked_at',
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
		tableName: 'session',
	}
)

Users.hasMany(Session, {
	as: 'sessions',
	sourceKey: 'id',
	foreignKey: 'userId',
})

Session.belongsTo(Users, {
	as: 'user',
	foreignKey: 'userId',
	sourceKey: 'id',
})

export default Session

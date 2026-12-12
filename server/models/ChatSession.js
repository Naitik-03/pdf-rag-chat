const { DataTypes } = require('sequelize');
const sequelize     = require('../config/dbConfig');
const Document      = require('./Document');

const ChatSession = sequelize.define(
  'ChatSession',
  {
    id: {
      type:          DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey:    true,
    },
    documentId: {
      type:       DataTypes.INTEGER,
      allowNull:  false,
      references: { model: 'documents', key: 'id' },
    },
  },
  {
    tableName:  'chat_sessions',
    timestamps: true,
  }
);

Document.hasMany(ChatSession, { foreignKey: 'documentId', onDelete: 'CASCADE' });
ChatSession.belongsTo(Document, { foreignKey: 'documentId' });

module.exports = ChatSession;

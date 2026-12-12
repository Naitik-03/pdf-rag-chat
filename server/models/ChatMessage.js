const { DataTypes } = require('sequelize');
const sequelize     = require('../config/dbConfig');
const ChatSession   = require('./ChatSession');

const ChatMessage = sequelize.define(
  'ChatMessage',
  {
    id: {
      type:          DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey:    true,
    },
    sessionId: {
      type:       DataTypes.INTEGER,
      allowNull:  false,
      references: { model: 'chat_sessions', key: 'id' },
    },
    role: {
      type:      DataTypes.ENUM('user', 'assistant'),
      allowNull: false,
    },
    content: {
      type:      DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    tableName:  'chat_messages',
    timestamps: true,
  }
);

ChatSession.hasMany(ChatMessage, { foreignKey: 'sessionId', onDelete: 'CASCADE' });
ChatMessage.belongsTo(ChatSession, { foreignKey: 'sessionId' });

module.exports = ChatMessage;

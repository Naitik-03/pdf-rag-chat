const { DataTypes } = require('sequelize');
const sequelize     = require('../config/dbConfig');
const Document      = require('./Document');

const Chunk = sequelize.define(
  'Chunk',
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
    chunkIndex: {
      type:      DataTypes.INTEGER,
      allowNull: false,
    },
    text: {
      type:      DataTypes.TEXT,
      allowNull: false,
    },
    embedding: {
      type:      DataTypes.TEXT('long'),
      allowNull: true,
    },
    pageNumber: {
      type:      DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName:  'chunks',
    timestamps: true,
    indexes: [
      { fields: ['documentId'] },
    ],
  }
);

Document.hasMany(Chunk, { foreignKey: 'documentId', onDelete: 'CASCADE' });
Chunk.belongsTo(Document, { foreignKey: 'documentId' });

module.exports = Chunk;

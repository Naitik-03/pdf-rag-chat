const { DataTypes } = require('sequelize');
const sequelize = require('../config/dbConfig');

const Document = sequelize.define(
  'Document',
  {
    id: {
      type:          DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey:    true,
    },
    fileName: {
      type:      DataTypes.STRING(255),
      allowNull: false,
    },
    fileSize: {
      type:      DataTypes.INTEGER,
      allowNull: true,
    },
    pageCount: {
      type:      DataTypes.INTEGER,
      allowNull: true,
    },
    status: {
      type:         DataTypes.ENUM('processing', 'ready', 'error'),
      defaultValue: 'processing',
      allowNull:    false,
    },
    filePath: {
      type:      DataTypes.STRING(500),
      allowNull: true,
    },
    errorMessage: {
      type:      DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName:  'documents',
    timestamps: true,
  }
);

module.exports = Document;

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const { validateEnv } = require('./config/envConfig');
validateEnv();

const express   = require('express');
const cors      = require('cors');
const fs        = require('fs');
const sequelize = require('./config/dbConfig');

// Register models before syncing tables
require('./models/Document');
require('./models/Chunk');
require('./models/ChatSession');
require('./models/ChatMessage');

const pdfRoutes  = require('./routes/pdf-routes');
const chatRoutes = require('./routes/chat-routes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log(`📁 Created uploads directory: ${uploadDir}`);
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/pdf',  pdfRoutes);
app.use('/api/chat', chatRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

app.use((err, req, res, next) => {
  console.error(`[Error] ${err.message}`);
  const isUploadValidation =
    err.code === 'LIMIT_FILE_SIZE' ||
    err.name === 'MulterError' ||
    (err.message && err.message.includes('Only PDF'));

  const statusCode = isUploadValidation ? 400 : (err.status || 500);
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    code:    err.code    || 'INTERNAL_ERROR',
  });
});

const PORT = process.env.PORT || 5000;

sequelize
  .authenticate()
  .then(() => {
    console.log('✅ MySQL connection established');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('✅ All tables synced');
    app.listen(PORT, () => {
      console.log(`🚀 Server running → http://localhost:${PORT}`);
      console.log(`🩺 Health check  → http://localhost:${PORT}/health`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to connect to MySQL:', err.message);
    console.error('👉 Check your DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD in .env');
    process.exit(1);
  });

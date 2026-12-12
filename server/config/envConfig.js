const REQUIRED_VARS = [
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'GEMINI_API_KEY',
];

function validateEnv() {
  const missing = REQUIRED_VARS.filter((key) => {
    // Allow empty password for local MySQL setups
    if (key === 'DB_PASSWORD') return process.env[key] === undefined;
    return !process.env[key];
  });

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach((v) => console.error(`   - ${v}`));
    console.error('\n👉 Copy .env.example to server/.env and fill in your values.\n');
    process.exit(1);
  }

  if (process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    console.warn('⚠️  GEMINI_API_KEY is still set to the placeholder value in server/.env');
  }

  console.log('✅ Environment variables validated');
}

module.exports = { validateEnv };

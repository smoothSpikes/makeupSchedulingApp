require('./env');
const { Pool } = require('pg');

const {
  DB_USER = 'ali',
  DB_PASSWORD = '1234',
  DB_HOST = 'localhost',
  DB_PORT = '5432',
  DB_NAME = 'projectdb',
} = process.env;

const pool = new Pool({
  user: DB_USER,
  password: DB_PASSWORD,
  host: DB_HOST,
  port: Number(DB_PORT),
  database: DB_NAME,
});

// Test connection on startup
pool.query('SELECT NOW()')
  .then(() => console.log(`Connected to PostgreSQL (${DB_NAME})`))
  .catch(err => console.error('❌ Database connection failed:', err.message));

module.exports = pool;

require('./env');
const fs = require('fs');
const path = require('path');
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

const dropExistingSchemaSql = `
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS makeup_session_confirmations CASCADE;
DROP TABLE IF EXISTS makeup_session_approvals CASCADE;
DROP TABLE IF EXISTS makeup_sessions CASCADE;
DROP TABLE IF EXISTS student_registrations CASCADE;
DROP TABLE IF EXISTS instructor_sections CASCADE;
DROP TABLE IF EXISTS course_sections CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS delivery_modes CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
`;

function readSqlFile(fileName) {
  const filePath = path.resolve(__dirname, '..', '..', fileName);
  return fs.readFileSync(filePath, 'utf8');
}

async function main() {
  const client = await pool.connect();
  try {
    console.log(`Resetting database "${DB_NAME}"...`);
    await client.query(dropExistingSchemaSql);

    const schemaSql = readSqlFile('schema_final.SQL');
    await client.query(schemaSql);

    const seedSql = readSqlFile('final_aui_data.SQL');
    await client.query(seedSql);

    console.log('Database reset complete using schema_final.SQL + final_aui_data.SQL.');
  } catch (error) {
    console.error('Database reset failed:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();

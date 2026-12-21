require('dotenv').config();
const { Pool, types } = require('pg');
types.setTypeParser(1082, v => v); // DATE -> "YYYY-MM-DD"
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});
module.exports = pool;

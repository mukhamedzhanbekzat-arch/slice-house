require('dotenv').config();
const { Pool } = require('pg');

// pg читает PGHOST, PGUSER, PGPASSWORD, PGDATABASE и PGPORT из окружения.
if (!process.env.PGDATABASE) throw new Error('Настройте .env по образцу .env.example');
const pool = new Pool({ connectionTimeoutMillis: 5000 });
pool.on('error', error => console.error(error.message));
module.exports = pool;

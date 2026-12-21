const pool = require('./db');
const fs = require('node:fs/promises');

async function setup() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const file of ['schema.sql', 'seed.sql']) {
      const sql = await fs.readFile(__dirname + '/database/' + file, 'utf8');
      await client.query(sql);
    }
    await client.query('COMMIT');
    console.log('Таблицы и меню готовы.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
setup().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => pool.end());

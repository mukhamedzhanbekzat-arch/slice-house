const express = require('express');
const path = require('node:path');
const pool = require('./db');
const { pizzaError, bookingError } = require('./validation');
const app = express();

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && !req.is('application/json')) {
    return res.status(400).json({error:'Ожидается JSON.'});
  }
  next();
});
app.use(express.json({limit:'32kb'}));

app.get('/api/pizzas', async (req, res) => {
  const result = await pool.query('SELECT * FROM pizzas ORDER BY id');
  res.json(result.rows);
});

app.post('/api/pizzas', async (req, res) => {
  const error = pizzaError(req.body);
  if (error) return res.status(400).json({error});
  const {name, category, size, price, image, ingredients} = req.body;
  const result = await pool.query(
    'INSERT INTO pizzas (name,category,size,price,image,ingredients) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [name.trim(), category, size.trim(), price, image?.trim() || 'images/pizza-placeholder.svg', ingredients.trim()]
  );
  res.status(201).json(result.rows[0]);
});

app.delete('/api/pizzas/:id', async (req, res) => {
  const id = Number(req.params.id);
  const missing = {error:'Пицца не найдена.'};
  if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) return res.status(404).json(missing);
  const result = await pool.query('DELETE FROM pizzas WHERE id = $1', [id]);
  if (!result.rowCount) return res.status(404).json(missing);
  res.status(204).end();
});

app.post('/api/bookings', async (req, res) => {
  const error = bookingError(req.body);
  if (error) return res.status(400).json({error});
  const {name, email, phone, date, guests} = req.body;
  const result = await pool.query(
    'INSERT INTO bookings (name,email,phone,date,guests) VALUES ($1,$2,$3,$4,$5) RETURNING id',
    [name.trim(), email.trim(), phone.trim(), date, guests]
  );
  res.status(201).json(result.rows[0]);
});

app.get('/api/bookings', async (req, res) => {
  const result = await pool.query('SELECT id,name,email,phone,date::text,guests,created_at FROM bookings ORDER BY id DESC');
  res.json(result.rows);
});

app.use((req, res) => res.status(404).json({error:'Адрес не найден.'}));
// Express 5 передаёт ошибки async-функций сюда.
app.use((error, req, res, next) => {
  if (error.code === '23505') return res.status(400).json({error:'Такая пицца уже есть в меню.'});
  if (error.status >= 400 && error.status < 500) return res.status(400).json({error:'Проверьте формат и размер данных.'});
  console.error(error.message);
  res.status(500).json({error:'Ошибка сервера. Попробуйте позже.'});
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '127.0.0.1', () => console.log('Slice House http://localhost:' + port));

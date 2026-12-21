CREATE TABLE IF NOT EXISTS pizzas (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE CHECK (length(trim(name)) > 0),
  category VARCHAR(20) NOT NULL CHECK (category IN ('classic','meat','veggie')),
  size VARCHAR(20) NOT NULL CHECK (length(trim(size)) > 0),
  price INTEGER NOT NULL CHECK (price > 0),
  image TEXT NOT NULL,
  ingredients TEXT NOT NULL CHECK (length(trim(ingredients)) > 0)
);
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL CHECK (length(trim(name)) >= 2),
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  date DATE NOT NULL,
  guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

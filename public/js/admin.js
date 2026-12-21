const pizzaForm = document.querySelector('#pizza-form');
const notice = document.querySelector('#notice');

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error('Сервер недоступен. Попробуйте ещё раз.');
  }
  if (response.status === 204) return;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function row(title, description) {
  const article = document.createElement('article');
  const heading = document.createElement('strong');
  const info = document.createElement('span');
  heading.textContent = title;
  info.textContent = description;
  article.append(heading, info);
  return article;
}

function bookingRow(booking) {
  return row('№' + booking.id + ' · ' + booking.name,
    [booking.date, 'Гостей: ' + booking.guests, booking.phone, booking.email].join(' · '));
}

function pizzaRow(pizza) {
  const article = row(pizza.name, pizza.size + ' · ' + pizza.price + ' ₸');
  const button = document.createElement('button');
  button.className = 'details-btn';
  button.textContent = 'Удалить';
  button.addEventListener('click', async () => {
    if (!confirm('Удалить «' + pizza.name + '» из меню?')) return;
    button.disabled = true;
    try {
      await request('/api/pizzas/' + pizza.id, { method: 'DELETE' });
      await loadPizzas();
    } catch (error) {
      button.disabled = false;
      button.textContent = error.message + ' Повторить';
    }
  });
  article.append(button);
  return article;
}

async function loadList(resource, render, emptyText) {
  const list = document.getElementById(resource);
  list.textContent = 'Загрузка…';
  try {
    const data = await request('/api/' + resource);
    list.replaceChildren(...data.map(render));
    if (data.length === 0) list.textContent = emptyText;
  } catch (error) {
    list.textContent = error.message;
  }
}

function loadPizzas() {
  return loadList('pizzas', pizzaRow, 'Меню пока пустое.');
}

function refresh() {
  loadList('bookings', bookingRow, 'Заявок пока нет.');
  loadPizzas();
}

pizzaForm.addEventListener('submit', async event => {
  event.preventDefault();
  const pizza = Object.fromEntries(new FormData(pizzaForm));
  pizza.price = Number(pizza.price);
  const button = pizzaForm.querySelector('button');
  button.disabled = true;
  notice.textContent = 'Сохраняем…';
  notice.classList.remove('error');
  try {
    const saved = await request('/api/pizzas', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(pizza)
    });
    notice.textContent = 'В меню добавлена пицца «' + saved.name + '».';
    pizzaForm.reset();
    await loadPizzas();
  } catch (error) {
    notice.classList.add('error');
    notice.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

document.querySelector('#refresh').addEventListener('click', refresh);
refresh();

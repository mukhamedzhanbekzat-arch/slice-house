function validText(value, max, min = 1) {
  return typeof value === 'string' && !value.includes('\0') &&
    value.trim().length >= min && value.trim().length <= max;
}

function pizzaError({name, category, size, price, image, ingredients} = {}) {
  if (!validText(name, 100)) return 'Введите название до 100 символов.';
  if (!['classic', 'meat', 'veggie'].includes(category)) return 'Выберите категорию.';
  if (!validText(size, 20)) return 'Укажите размер.';
  if (!Number.isInteger(price) || price < 1 || price > 2147483647) return 'Цена должна быть положительным целым числом в тенге.';
  if (!validText(ingredients, 1000)) return 'Укажите состав до 1000 символов.';
  if (image !== undefined && image !== '') {
    if (!validText(image, 2048) || !URL.canParse(image) || new URL(image).protocol !== 'https:') {
      return 'Используйте HTTPS-ссылку на фото либо оставьте поле пустым.';
    }
  }
  return '';
}

function bookingError({name, email, phone, date, guests} = {}) {
  if (!validText(name, 100, 2)) return 'Введите имя от 2 до 100 символов.';
  if (!validText(email, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Проверьте email.';
  if (!validText(phone, 32) || !/^[+\d\s()-]+$/.test(phone) || !/^[78]\d{10}$/.test(phone.replace(/\D/g,''))) return 'Проверьте телефон.';
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date) return 'Проверьте дату.';
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Almaty'}).format(new Date());
  if (date < today) return 'Выберите дату от сегодняшней.';
  if (!Number.isInteger(guests) || guests < 1 || guests > 10) return 'Количество гостей от 1 до 10.';
  return '';
}
module.exports = { pizzaError, bookingError };

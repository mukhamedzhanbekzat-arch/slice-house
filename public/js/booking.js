// R4 · Форма бронирования: проверка при отправке без перезагрузки страницы.
const form = document.querySelector("#booking-form");
const successMessage = document.querySelector("#booking-success");
const formFields = form.querySelectorAll("input");

function getTodayString() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Almaty' }).format(new Date());
}

form.elements.date.min = getTodayString();

// Возвращает текст ошибки или пустую строку, если поле заполнено верно.
function getErrorMessage(field) {
  const value = field.value.trim();

  if (field.name === "name") {
    if (value === "") return "Пожалуйста, введите имя.";
    if (value.length < 2) return "Имя должно быть не короче 2 символов.";
  }
  if (field.name === "email") {
    if (value === "") return "Пожалуйста, введите email.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Введите email вида name@mail.kz.";
  }
  if (field.name === "phone") {
    if (value === "") return "Пожалуйста, введите телефон.";
    if (!/^[+\d\s()-]+$/.test(value) || !/^[78]\d{10}$/.test(value.replace(/\D/g, ""))) return "Введите телефон вида +7 701 123 45 67.";
  }
  if (field.name === "date") {
    if (value === "") return "Выберите дату.";
    if (value < getTodayString()) return "Выберите дату от сегодняшней.";
  }
  if (field.name === "guests") {
    const guests = Number(value);
    if (value === "") return "Укажите число гостей.";
    if (!Number.isInteger(guests) || guests < 1 || guests > 10) return "Число гостей — от 1 до 10.";
  }
  return "";
}

function showError(field, message) {
  document.querySelector(`#${field.id}-error`).textContent = message;
  field.classList.toggle("invalid", message !== "");
  field.classList.toggle("valid", message === "" && field.value.trim() !== "");
  field.setAttribute("aria-invalid", String(message !== ""));
}

function validateForm() {
  let firstInvalid = null;
  formFields.forEach((field) => {
    const message = getErrorMessage(field);
    showError(field, message);
    if (message !== "" && !firstInvalid) firstInvalid = field;
  });
  return firstInvalid;
}

formFields.forEach((field) => {
  field.addEventListener("blur", () => showError(field, getErrorMessage(field)));
  field.addEventListener("input", () => {
    successMessage.classList.add("is-hidden");
    if (field.classList.contains("invalid")) showError(field, getErrorMessage(field));
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const firstInvalid = validateForm();
  if (firstInvalid) {
    successMessage.classList.add("is-hidden");
    firstInvalid.focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  data.guests = Number(data.guests);
  const button = form.querySelector('button');
  button.disabled = true;
  successMessage.classList.remove('is-hidden', 'error');
  successMessage.textContent = 'Отправляем заявку…';
  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
      successMessage.classList.add('error');
      successMessage.textContent = result.error;
      return;
    }
    successMessage.textContent = 'Спасибо, ' + data.name.trim() + '! Заявка №' + result.id + ' принята на ' + data.date + '.';
  } catch {
    successMessage.classList.add('error');
    successMessage.textContent = 'Нет связи с сервером. Проверьте подключение.';
    return;
  } finally {
    button.disabled = false;
  }
  form.reset();
  formFields.forEach((field) => {
    document.querySelector(`#${field.id}-error`).textContent = "";
    field.classList.remove("invalid", "valid");
    field.removeAttribute("aria-invalid");
  });
});

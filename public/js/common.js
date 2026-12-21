// R1 · Бургер-меню: кнопка открывает и закрывает меню, клик по ссылке закрывает его.
const burger = document.querySelector(".burger");
const mainNav = document.querySelector(".main-nav");

function setMenuOpen(isOpen) {
  mainNav.classList.toggle("open", isOpen);
  burger.setAttribute("aria-expanded", String(isOpen));
}

if (burger && mainNav) {
  burger.addEventListener("click", () => {
    setMenuOpen(!mainNav.classList.contains("open"));
  });
  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });
}

// R2 · Тёмная / светлая тема: класс "dark" на <body>, выбор хранится в localStorage.
const themeButton = document.querySelector(".theme-toggle");

function getSavedTheme() {
  try {
    return localStorage.getItem("slice-house-theme") === "dark" ? "dark" : "light";
  } catch (error) {
    return "light";
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  if (themeButton) {
    themeButton.textContent = isDark ? "☀ Светлая" : "☾ Тёмная";
    themeButton.setAttribute("aria-pressed", String(isDark));
  }
}

applyTheme(getSavedTheme());

if (themeButton) {
  themeButton.addEventListener("click", () => {
    const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
    applyTheme(newTheme);
    try {
      localStorage.setItem("slice-house-theme", newTheme);
    } catch (error) {
      // localStorage недоступен — тема просто не сохранится
    }
  });
}

// Если внешняя фотография не загрузилась, показываем локальную иллюстрацию.
function setPizzaImage(image, url) {
  image.onerror = () => {
    image.onerror = null;
    image.src = "images/pizza-placeholder.svg";
  };
  image.src = url;
}

document.querySelectorAll("img[src^='https://']").forEach((image) => {
  image.addEventListener("error", () => {
    image.src = "images/pizza-placeholder.svg";
  }, { once: true });
  if (image.complete && image.naturalWidth === 0) {
    image.src = "images/pizza-placeholder.svg";
  }
});

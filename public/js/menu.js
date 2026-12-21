// Загрузка меню из PostgreSQL через API, фильтрация и сортировка.
const pizzaList = document.querySelector("#pizza-list");
const searchInput = document.querySelector("#search");
const sortSelect = document.querySelector("#sort");
const emptyMessage = document.querySelector("#empty-message");
const filterButtons = document.querySelectorAll(".filter-btn");
const loadingMessage = document.querySelector("#loading-message");
const errorMessage = document.querySelector("#error-message");
const retryButton = document.querySelector("#retry-btn");

let items = [];
let isLoaded = false;

const categoryLabels = { classic: "КЛАССИКА", meat: "МЯСНЫЕ", veggie: "ВЕГЕТАРИАНСКИЕ" };
let activeCategory = "all";

function formatPrice(price) {
  return `${price.toLocaleString("ru-RU")} ₸`;
}

function getVisibleItems() {
  const query = searchInput.value.trim().toLowerCase();
  const result = items.filter((item) => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    return matchesCategory && item.name.toLowerCase().includes(query);
  });

  const sortType = sortSelect.value;
  if (sortType === "price-asc") result.sort((a, b) => a.price - b.price);
  if (sortType === "price-desc") result.sort((a, b) => b.price - a.price);
  if (sortType === "name-asc") result.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  if (sortType === "name-desc") result.sort((a, b) => b.name.localeCompare(a.name, "ru"));
  return result;
}

function createCard(item) {
  const card = document.createElement("article");
  card.className = "pizza-card";

  const image = document.createElement("img");
  setPizzaImage(image, item.image);
  image.alt = item.name;
  image.width = 800;
  image.height = 560;
  image.loading = "lazy";

  const content = document.createElement("div");
  content.className = "card-content";

  const category = document.createElement("p");
  category.className = "pizza-category";
  category.textContent = `${categoryLabels[item.category]} · ${item.size}`;

  const title = document.createElement("h3");
  title.textContent = item.name;

  const ingredients = document.createElement("p");
  ingredients.className = "ingredients";
  ingredients.textContent = item.ingredients;

  const bottom = document.createElement("div");
  bottom.className = "card-bottom";

  const price = document.createElement("strong");
  price.textContent = formatPrice(item.price);

  const detailsButton = document.createElement("button");
  detailsButton.type = "button";
  detailsButton.className = "details-btn";
  detailsButton.dataset.id = item.id;
  detailsButton.textContent = "Подробнее";

  bottom.append(price, detailsButton);
  content.append(category, title, ingredients, bottom);
  card.append(image, content);
  return card;
}

function renderCards() {
  if (!isLoaded) return;
  const visibleItems = getVisibleItems();
  pizzaList.replaceChildren(...visibleItems.map(createCard));
  emptyMessage.classList.toggle("is-hidden", visibleItems.length > 0);
}

searchInput.addEventListener("input", renderCards);
sortSelect.addEventListener("change", renderCards);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn === button);
      btn.setAttribute("aria-pressed", String(btn === button));
    });
    renderCards();
  });
});

async function loadItems() {
  loadingMessage.classList.remove("is-hidden");
  errorMessage.classList.add("is-hidden");
  try {
    const response = await fetch("/api/pizzas");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    items = await response.json();
    if (!Array.isArray(items)) throw new Error("Некорректные данные меню");
    isLoaded = true;
    renderCards();
  } catch (error) {
    console.warn("Не удалось загрузить меню:", error);
    errorMessage.classList.remove("is-hidden");
  } finally {
    loadingMessage.classList.add("is-hidden");
  }
}

retryButton.addEventListener("click", loadItems);
loadItems();


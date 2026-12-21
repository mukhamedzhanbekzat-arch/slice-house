// Доп. функция · Модальное окно с составом пиццы.
// Данные (items) загружаются в menu.js, этот файл подключается после него.
// Закрывается кнопкой ×, кликом по тёмному фону и клавишей Esc.
const modal = document.querySelector("#modal");
const modalCloseButton = document.querySelector(".modal-close");
const modalCardsList = document.querySelector("#pizza-list");
const modalCategoryLabels = { classic: "КЛАССИКА", meat: "МЯСНЫЕ", veggie: "ВЕГЕТАРИАНСКИЕ" };
let lastFocusedElement = null;

function openModal(item) {
  setPizzaImage(document.querySelector("#modal-image"), item.image);
  document.querySelector("#modal-image").alt = item.name;
  document.querySelector("#modal-category").textContent = `${modalCategoryLabels[item.category]} · ${item.size}`;
  document.querySelector("#modal-title").textContent = item.name;
  document.querySelector("#modal-ingredients").textContent = item.ingredients;
  document.querySelector("#modal-price").textContent = `${item.price.toLocaleString("ru-RU")} ₸`;
  lastFocusedElement = document.activeElement;
  modal.classList.remove("is-hidden");
  document.body.classList.add("modal-open");
  modalCloseButton.focus();
}

function closeModal() {
  modal.classList.add("is-hidden");
  document.body.classList.remove("modal-open");
  if (lastFocusedElement) lastFocusedElement.focus();
}

// Карточки создаются JS-ом, поэтому слушаем клик на контейнере (всплытие).
modalCardsList.addEventListener("click", (event) => {
  const button = event.target.closest(".details-btn");
  if (!button) return;
  const item = items.find((element) => element.id === Number(button.dataset.id));
  if (item) openModal(item);
});

modalCloseButton.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (modal.classList.contains("is-hidden")) return;
  if (event.key === "Escape") closeModal();
  if (event.key === "Tab") {
    event.preventDefault();
    modalCloseButton.focus();
  }
});

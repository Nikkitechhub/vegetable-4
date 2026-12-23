
const shopContainer = document.getElementById("shop-products");
const categoryContainer = document.getElementById("shop-category-list");
const searchField = document.getElementById("search-input");
const sortField = document.getElementById("sort-products");

let activeCategory = new URLSearchParams(location.search).get("category") || "all";
let searchTerm = new URLSearchParams(location.search).get("search") || "";

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function showShopToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.shopToastTimer);
  window.shopToastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function shopAddToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem("fbg_cart")) || [];
  } catch {}

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity = Number(existing.quantity || 0) + 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      unit: product.unit,
      image: product.image,
      quantity: 1
    });
  }

  localStorage.setItem("fbg_cart", JSON.stringify(cart));
  updateShopCartCount();
  showShopToast(`${product.name} added to cart`);
}

function updateShopCartCount() {
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem("fbg_cart")) || [];
  } catch {}

  const count = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  document.querySelectorAll("#cart-count").forEach(element => {
    element.textContent = count;
  });
}

function renderShopCategories() {
  if (!categoryContainer) return;

  categoryContainer.innerHTML = `
    <button class="filter-category ${activeCategory === "all" ? "active" : ""}"
      data-category="all">All Products</button>
    ${categories.map(category => `
      <button class="filter-category ${activeCategory === category.id ? "active" : ""}"
        data-category="${escapeHTML(category.id)}">
        ${escapeHTML(category.name)}
      </button>
    `).join("")}
  `;

  categoryContainer.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderShopCategories();
      renderShopProducts();
    });
  });
}

function renderShopProducts() {
  if (!shopContainer) return;

  let filtered = products.filter(product => {
    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;

    const matchesSearch =
      `${product.name} ${product.category} ${product.description}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const sort = sortField?.value || "featured";

  if (sort === "price-low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price-high") filtered.sort((a, b) => b.price - a.price);
  if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));

  const count = document.getElementById("result-count");
  if (count) count.textContent = `${filtered.length} products found`;

  const empty = document.getElementById("shop-empty");
  if (empty) empty.hidden = filtered.length !== 0;

  shopContainer.hidden = filtered.length === 0;

  shopContainer.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <a href="product.html?id=${encodeURIComponent(product.id)}">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">
        </a>
      </div>
      <div class="product-info">
        <span class="product-category">${escapeHTML(product.category.replace("-", " "))}</span>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="product-price">₹${product.price} <small>/ ${escapeHTML(product.unit)}</small></p>
        <button class="add-cart-btn" data-add="${escapeHTML(product.id)}">+ Add to Cart</button>
      </div>
    </article>
  `).join("");

  shopContainer.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => shopAddToCart(button.dataset.add));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (searchField) {
    searchField.value = searchTerm;
    searchField.addEventListener("input", () => {
      searchTerm = searchField.value.trim();
      renderShopProducts();
    });
  }

  document.getElementById("search-form")?.addEventListener("submit", event => {
    event.preventDefault();
    searchTerm = searchField?.value.trim() || "";
    renderShopProducts();
  });

  sortField?.addEventListener("change", renderShopProducts);

  document.getElementById("clear-filters")?.addEventListener("click", () => {
    activeCategory = "all";
    searchTerm = "";
    if (searchField) searchField.value = "";
    if (sortField) sortField.value = "featured";
    renderShopCategories();
    renderShopProducts();
  });

  document.getElementById("empty-reset")?.addEventListener("click", () => {
    activeCategory = "all";
    searchTerm = "";
    if (searchField) searchField.value = "";
    renderShopCategories();
    renderShopProducts();
  });

  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();

  renderShopCategories();
  renderShopProducts();
  updateShopCartCount();
});

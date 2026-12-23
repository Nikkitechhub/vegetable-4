
const CART_KEY = "fbg_cart";
const WISHLIST_KEY = "fbg_wishlist";

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  document.querySelectorAll("#cart-count").forEach(element => {
    element.textContent = count;
  });
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity += 1;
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

  saveCart(cart);
  showToast(`${product.name} added to cart`);
}

function getWishlist() {
  try {
    const list = JSON.parse(localStorage.getItem(WISHLIST_KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function toggleWishlist(productId) {
  const wishlist = getWishlist();
  const index = wishlist.indexOf(productId);

  if (index >= 0) {
    wishlist.splice(index, 1);
    showToast("Removed from wishlist");
  } else {
    wishlist.push(productId);
    showToast("Added to wishlist");
  }

  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  renderFeaturedProducts();
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function renderCategories() {
  const container = document.getElementById("category-grid");
  if (!container) return;

  container.innerHTML = categories.slice(0, 7).map(category => `
    <a class="category-card"
       href="shop.html?category=${encodeURIComponent(category.id)}">
      <img src="${category.image}" alt="${category.name}" loading="lazy">
      <h3>${category.name}</h3>
    </a>
  `).join("");
}

function renderFeaturedProducts() {
  const container = document.getElementById("featured-products");
  if (!container) return;

  const wishlist = getWishlist();

  container.innerHTML = products.slice(0, 8).map(product => `
    <article class="product-card">
      <div class="product-image">
        <a href="product.html?id=${encodeURIComponent(product.id)}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <button
          class="wishlist-btn"
          onclick="toggleWishlist('${product.id}')"
          aria-label="Toggle wishlist">
          ${wishlist.includes(product.id) ? "♥" : "♡"}
        </button>
      </div>

      <div class="product-info">
        <span class="product-category">${product.category.replace("-", " ")}</span>
        <h3>${product.name}</h3>
        <p class="product-price">
          ₹${product.price}
          <small>/ ${product.unit}</small>
        </p>
        <button class="add-cart-btn"
          onclick="addToCart('${product.id}')">
          + Add to Cart
        </button>
      </div>
    </article>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  renderFeaturedProducts();
  updateCartCount();

  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();

  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");

  searchForm?.addEventListener("submit", event => {
    event.preventDefault();
    const query = searchInput.value.trim();

    if (query) {
      window.location.href = `shop.html?search=${encodeURIComponent(query)}`;
    }
  });

  document.getElementById("newsletter-form")
    ?.addEventListener("submit", event => {
      event.preventDefault();
      showToast("Thank you for subscribing!");
      event.target.reset();
    });
});

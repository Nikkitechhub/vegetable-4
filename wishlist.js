
function readWishlist() {
  try {
    const data = JSON.parse(localStorage.getItem("fbg_wishlist"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveWishlist(list) {
  localStorage.setItem("fbg_wishlist", JSON.stringify(list));
}

function readWishlistCart() {
  try {
    const data = JSON.parse(localStorage.getItem("fbg_cart"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function updateWishlistCartCount() {
  const count = readWishlistCart().reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  document.querySelectorAll("#cart-count").forEach(element => {
    element.textContent = count;
  });
}

function wishlistToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.wishlistToastTimer);
  window.wishlistToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2300);
}

function removeWishlistProduct(id) {
  const wishlist = readWishlist().filter(productId => productId !== id);
  saveWishlist(wishlist);
  renderWishlist();
  wishlistToast("Product removed from wishlist");
}

function addWishlistProductToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const cart = readWishlistCart();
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
  updateWishlistCartCount();
  wishlistToast(`${product.name} added to cart`);
}

function renderWishlist() {
  const container = document.getElementById("wishlist-products");
  const empty = document.getElementById("wishlist-empty");
  if (!container || !empty) return;

  const wishlist = readWishlist();
  const savedProducts = wishlist
    .map(id => products.find(product => product.id === id))
    .filter(Boolean);

  empty.hidden = savedProducts.length > 0;
  container.hidden = savedProducts.length === 0;

  container.innerHTML = savedProducts.map(product => `
    <article class="product-card">
      <a class="product-image" href="product.html?id=${encodeURIComponent(product.id)}">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </a>

      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="product-price">₹${product.price} <small>/ ${product.unit}</small></p>

        <button class="add-cart-btn" data-wishlist-cart="${product.id}">
          + Add to Cart
        </button>

        <button class="clear-filter"
          data-wishlist-remove="${product.id}">
          Remove from Wishlist
        </button>
      </div>
    </article>
  `).join("");

  container.querySelectorAll("[data-wishlist-cart]").forEach(button => {
    button.addEventListener("click", () => {
      addWishlistProductToCart(button.dataset.wishlistCart);
    });
  });

  container.querySelectorAll("[data-wishlist-remove]").forEach(button => {
    button.addEventListener("click", () => {
      removeWishlistProduct(button.dataset.wishlistRemove);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderWishlist();
  updateWishlistCartCount();

  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();

  document.getElementById("search-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const query = document.getElementById("search-input").value.trim();
    if (query) location.href = `shop.html?search=${encodeURIComponent(query)}`;
  });
});

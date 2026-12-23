
const selectedProductId = new URLSearchParams(location.search).get("id");

function getProductCart() {
  try {
    const data = JSON.parse(localStorage.getItem("fbg_cart"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function getProductWishlist() {
  try {
    const data = JSON.parse(localStorage.getItem("fbg_wishlist"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function notifyProduct(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.productToastTimer);
  window.productToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2300);
}

function refreshProductCartCount() {
  const count = getProductCart().reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  document.querySelectorAll("#cart-count").forEach(element => {
    element.textContent = count;
  });
}

function addProductToCart(product, quantity) {
  if (!product) return;

  const cart = getProductCart();
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity = Number(existing.quantity || 0) + quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      unit: product.unit,
      image: product.image,
      quantity
    });
  }

  localStorage.setItem("fbg_cart", JSON.stringify(cart));
  refreshProductCartCount();
  notifyProduct(`${product.name} added to cart`);
}

function toggleProductWishlist(productId) {
  const wishlist = getProductWishlist();
  const index = wishlist.indexOf(productId);

  if (index >= 0) {
    wishlist.splice(index, 1);
    notifyProduct("Removed from wishlist");
  } else {
    wishlist.push(productId);
    notifyProduct("Added to wishlist");
  }

  localStorage.setItem("fbg_wishlist", JSON.stringify(wishlist));
  renderProductDetails();
}

function renderProductDetails() {
  const container = document.getElementById("product-detail");
  const product = products.find(item => item.id === selectedProductId);

  if (!product) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>Product not found</h2>
        <p>This product may no longer be available.</p>
        <a href="shop.html" class="btn btn-primary">Browse Products</a>
      </div>
    `;
    return;
  }

  const safe = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);

  const wishlist = getProductWishlist();
  const saved = wishlist.includes(product.id);

  container.innerHTML = `
    <div class="detail-image">
      <img src="${safe(product.image)}" alt="${safe(product.name)}">
    </div>

    <div class="detail-info">
      <span class="product-category">${safe(product.category.replace("-", " "))}</span>
      <h1>${safe(product.name)}</h1>

      <p class="detail-price">
        ₹${product.price}
        <small>/ ${safe(product.unit)}</small>
      </p>

      <p class="detail-description">${safe(product.description)}</p>

      <span class="detail-stock">✓ Available in our sample catalogue</span>

      <div class="detail-actions">
        <div class="quantity-control">
          <button type="button" id="quantity-minus" aria-label="Decrease quantity">−</button>
          <input type="number" id="product-quantity" value="1" min="1" max="99">
          <button type="button" id="quantity-plus" aria-label="Increase quantity">+</button>
        </div>

        <button type="button" id="detail-add-cart" class="btn btn-primary">
          Add to Cart
        </button>

        <button type="button" id="detail-wishlist"
          class="detail-wishlist" aria-label="Toggle wishlist">
          ${saved ? "♥" : "♡"}
        </button>
      </div>

      <div class="detail-benefits">
        <span>✓ Product details available</span>
        <span>✓ Convenient online shopping</span>
        <span>✓ Customer support available</span>
      </div>
    </div>
  `;

  const quantityInput = document.getElementById("product-quantity");

  document.getElementById("quantity-minus").addEventListener("click", () => {
    quantityInput.value = Math.max(1, Number(quantityInput.value || 1) - 1);
  });

  document.getElementById("quantity-plus").addEventListener("click", () => {
    quantityInput.value = Math.min(99, Number(quantityInput.value || 1) + 1);
  });

  document.getElementById("detail-add-cart").addEventListener("click", () => {
    const quantity = Math.min(99, Math.max(1, parseInt(quantityInput.value, 10) || 1));
    addProductToCart(product, quantity);
  });

  document.getElementById("detail-wishlist").addEventListener("click", () => {
    toggleProductWishlist(product.id);
  });

  document.title = `${product.name} | FreshBasket Global`;
  document.getElementById("product-breadcrumb").innerHTML =
    `<a href="index.html">Home</a> / <a href="shop.html">Shop</a> / ${safe(product.name)}`;
}

function renderRelatedProducts() {
  const container = document.getElementById("related-products");
  const current = products.find(item => item.id === selectedProductId);
  if (!container || !current) return;

  const related = products
    .filter(item => item.category === current.category && item.id !== current.id)
    .slice(0, 4);

  if (!related.length) {
    container.innerHTML = "<p>More products coming soon.</p>";
    return;
  }

  container.innerHTML = related.map(product => `
    <article class="product-card">
      <a class="product-image" href="product.html?id=${encodeURIComponent(product.id)}">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </a>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="product-price">₹${product.price} <small>/ ${product.unit}</small></p>
        <button class="add-cart-btn" data-related="${product.id}">+ Add to Cart</button>
      </div>
    </article>
  `).join("");

  container.querySelectorAll("[data-related]").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(item => item.id === button.dataset.related);
      addProductToCart(product, 1);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderProductDetails();
  renderRelatedProducts();
  refreshProductCartCount();

  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();

  document.getElementById("search-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const query = document.getElementById("search-input").value.trim();
    if (query) location.href = `shop.html?search=${encodeURIComponent(query)}`;
  });
});

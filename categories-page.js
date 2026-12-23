
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("all-categories");
  if (!container) return;

  container.innerHTML = categories.map(category => {
    const count = products.filter(
      product => product.category === category.id
    ).length;

    return `
      <a class="large-category-card"
        href="shop.html?category=${encodeURIComponent(category.id)}">
        <img src="${category.image}" alt="${category.name}" loading="lazy">
        <div class="large-category-info">
          <h2>${category.name}</h2>
          <p>Explore our ${category.name.toLowerCase()} collection.</p>
          <span>${count} products available →</span>
        </div>
      </a>
    `;
  }).join("");

  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();

  document.getElementById("search-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const query = document.getElementById("search-input").value.trim();
    if (query) location.href = `shop.html?search=${encodeURIComponent(query)}`;
  });
});

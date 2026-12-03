const products = [
  { id: "a1000", name: "Canon PowerShot A1000 IS", model: "A1000 IS", category: "ccd", specs: "10 MP CCD · 4× optical zoom", note: "Optical image stabilization and a compact body. See the original listing for current price and availability.", post: "DgaZCYKmjGO", image: "a1000", tint: "#edc6bd" },
  { id: "sd600", name: "Canon PowerShot SD600", model: "SD600", category: "ccd", specs: "6 MP CCD · Optical viewfinder", note: "The listing includes a battery and a universal charger.", price: 220, post: "DgFrI0ElMR5", image: "sd600", tint: "#e9decc" },
  { id: "es73", name: "Samsung ES73", model: "ES73", category: "ccd", specs: "12.2 MP CCD · 5× optical zoom", note: "27 mm wide angle with in-camera colour effects. The listing includes a battery and a universal charger.", price: 195, post: "DgLOoC6mZLN", tint: "#e7cbd4" },
  { id: "xp90", name: "Fujifilm FinePix XP90", model: "XP90", category: "outdoor", specs: "16.4 MP · 5× optical zoom", note: "Dainty’s listing describes this model as waterproof to 15 m, with Full HD video.", price: 175, post: "DgLGZmhmcZs", tint: "#dce0ca" },
  { id: "e1410", name: "GE E1410SW", model: "E1410SW", category: "archive", specs: "14 MP · 10× optical zoom", note: "This camera is marked sold in the original listing.", sold: true, post: "DgLBniWmCf5", tint: "#e1cfc3" }
];

const grid = document.querySelector("#products");
const search = document.querySelector("#search");
const filters = [...document.querySelectorAll("[data-filter]")];
const detail = document.querySelector("#detail");
const bagDialog = document.querySelector("#bag-dialog");
const menu = document.querySelector("#menu");
const navigation = document.querySelector("#site-nav");
const toast = document.querySelector("#toast");
const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
const bag = new Map();
let activeFilter = "all";
let toastTimeout;

const priceText = (product) => product.sold ? "Sold" : (product.price ? `${money.format(product.price)} CAD` : "Ask for price");

function visual(product) {
  if (product.image) {
    return `<img src="./assets/${product.image}.webp" width="1000" height="650" alt="Reference photo of ${product.name}">
      <span class="photo-note">Reference photo</span>`;
  }
  return `<span class="visual-text" aria-hidden="true">${product.model}<small>${product.sold ? "Sold archive" : "Camera listing"}</small></span>`;
}

function renderCatalog() {
  const query = search.value.trim().toLowerCase();
  const matches = products.filter((p) => {
    const categoryMatches = activeFilter === "all" || (activeFilter === "sold" ? p.sold : p.category === activeFilter);
    return categoryMatches && `${p.name} ${p.specs} ${p.note}`.toLowerCase().includes(query);
  });
  document.querySelector("#results").textContent = `${matches.length} camera listings`;
  grid.innerHTML = matches.map((p) => `
    <article class="product">
      <button class="product-visual ${p.image ? "" : "data-only"}" type="button" style="--swatch:${p.tint}" data-detail="${p.id}" aria-label="View ${p.name} details">
        ${visual(p)}
        <span class="status ${p.sold ? "sold" : ""}">${p.sold ? "Sold" : "Recent listing"}</span>
      </button>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p>${p.specs}</p>
        <div class="product-action"><strong>${priceText(p)}</strong><button type="button" data-detail="${p.id}" aria-label="${p.name} details">Details ↗</button></div>
      </div>
    </article>`).join("") || '<p class="empty">No cameras match. Try a different model or filter.</p>';
}

function openDetail(product) {
  document.querySelector("#detail-content").innerHTML = `
    <div class="detail-visual ${product.image ? "" : "data-only"}" style="--swatch:${product.tint}">${visual(product)}</div>
    <div class="detail-inner">
      <p class="eyebrow">${product.sold ? "Sold archive" : "Recent listing"}</p>
      <h2 id="detail-title">${product.name}</h2>
      <p>${product.specs}</p><p>${product.note}</p>
      <strong>${priceText(product)}</strong>
      <div class="detail-links">
        ${product.sold ? "" : `<button class="button primary" type="button" data-add="${product.id}">Add to demo bag</button>`}
        <a class="button outline" href="https://www.instagram.com/p/${product.post}/" target="_blank" rel="noopener">Original listing ↗</a>
      </div>
    </div>`;
  detail.showModal();
}

function renderBag() {
  const lines = products.filter((p) => bag.has(p.id));
  document.querySelector("#bag-count").textContent = [...bag.values()].reduce((sum, quantity) => sum + quantity, 0);
  document.querySelector("#bag-items").innerHTML = lines.map((p) => `
    <div class="bag-line">
      <p>${p.name}</p><span>${priceText(p)}</span>
      <div class="quantity">
        <button type="button" data-item="${p.id}" data-change="minus" aria-label="Decrease ${p.name} quantity">−</button>
        <span aria-label="Quantity">${bag.get(p.id)}</span>
        <button type="button" data-item="${p.id}" data-change="plus" aria-label="Increase ${p.name} quantity">+</button>
        <button type="button" data-item="${p.id}" data-change="remove" aria-label="Remove ${p.name}">Remove</button>
      </div>
    </div>`).join("") || "<p>Your demo bag is empty.</p>";
  const total = lines.reduce((sum, p) => sum + (p.price || 0) * bag.get(p.id), 0);
  document.querySelector("#subtotal").textContent = total ? `Listed prices subtotal · ${money.format(total)} CAD` : "";
}

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("open", open);
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
filters.forEach((button) => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  filters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
  renderCatalog();
}));
search.addEventListener("input", renderCatalog);
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-detail]");
  if (button) openDetail(products.find((p) => p.id === button.dataset.detail));
});
detail.addEventListener("click", (event) => {
  const id = event.target.closest("[data-add]")?.dataset.add;
  if (!id) return;
  bag.set(id, (bag.get(id) || 0) + 1);
  renderBag();
  detail.close();
  toast.textContent = "Camera added to the demo bag.";
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 2500);
});
document.querySelector("#open-bag").addEventListener("click", () => bagDialog.showModal());
bagDialog.addEventListener("click", (event) => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const { item, change } = button.dataset;
  const delta = change === "plus" ? 1 : -1;
  const quantity = change === "remove" ? 0 : bag.get(item) + delta;
  if (quantity > 0) bag.set(item, quantity);
  else bag.delete(item);
  renderBag();
  const equivalent = bagDialog.querySelector(`[data-item="${item}"][data-change="${change}"]`);
  (equivalent || bagDialog.querySelector(".dialog-close button")).focus();
});

renderCatalog();
renderBag();

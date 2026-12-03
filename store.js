const products = [
  {
    id: "a1000", name: "Canon PowerShot A1000 IS", category: "ccd", type: "CCD compact", price: 189,
    specs: ["10 MP CCD", "4× optical zoom", "Optical image stabilization"],
    description: "An easy-to-carry PowerShot with a classic CCD sensor and optical stabilization for everyday snapshots.",
    post: "DgaZCYKmjGO", image: "a1000", secondImage: "a1000-angle", secondView: "Lens extended", tint: "#edc6bd"
  },
  {
    id: "sd600", name: "Canon PowerShot SD600", category: "ccd", type: "Digital ELPH", price: 219,
    specs: ["6 MP CCD", "Optical viewfinder", "In-camera colour effects"],
    description: "A pocket-sized Digital ELPH with an optical viewfinder and colour modes including Vivid, Sepia, and Positive Film. The original listing includes a battery and universal charger.",
    post: "DgFrI0ElMR5", image: "sd600", secondImage: "sd600-back", secondView: "Rear view", tint: "#e9decc"
  },
  {
    id: "es73", name: "Samsung ES73", category: "ccd", type: "CCD compact", price: 179,
    specs: ["12.2 MP CCD", "5× optical zoom", "27 mm wide angle"],
    description: "The wide-angle lens suits group shots and everyday use. In-camera effects include Retro, Classic, Cool, and Vivid. The original listing includes a battery and universal charger.",
    post: "DgLOoC6mZLN", image: "es73", illustrated: true, tint: "#e7cbd4"
  },
  {
    id: "xp90", name: "Fujifilm FinePix XP90", category: "outdoor", type: "Waterproof compact", price: 199,
    specs: ["16.4 MP BSI CMOS", "5× optical zoom", "Full HD video"],
    description: "A rugged FinePix with a 28–140 mm equivalent zoom range. The model was rated waterproof to 15 m when new. Check the original listing for the used unit’s condition before taking it underwater.",
    post: "DgLGZmhmcZs", image: "xp90", illustrated: true, tint: "#dce0ca"
  },
  {
    id: "e1410", name: "GE E1410SW", category: "archive", type: "Sold archive", price: 159,
    specs: ["14 MP", "10× optical zoom", "28 mm wide angle"],
    description: "A slim compact with a 10× zoom and a 28 mm-equivalent wide-angle setting. The unit in the original listing is marked sold.",
    sold: true, post: "DgLBniWmCf5", image: "e1410", illustrated: true, tint: "#e1cfc3"
  }
];

const grid = document.querySelector("#products");
const productPage = document.querySelector("#camera-page");
const search = document.querySelector("#search");
const filters = [...document.querySelectorAll("[data-filter]")];
const menu = document.querySelector("#menu");
const navigation = document.querySelector("#site-nav");
const instagram = "https://www.instagram.com/dainty.digicams/";
const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
const cartKey = "dainty-cart-v1";
const productUrl = (product) => "./product.html?id=" + product.id;
const priceText = (price) => money.format(price) + " CAD";

let activeFilter = "all";
let toastTimeout;
const cart = loadCart();

function loadCart() {
  try {
    const saved = new Map(JSON.parse(localStorage.getItem(cartKey) || "[]"));
    return new Map(products.filter((p) => {
      const quantity = saved.get(p.id);
      return !p.sold && Number.isSafeInteger(quantity) && quantity > 0;
    }).map((p) => [p.id, saved.get(p.id)]));
  } catch {
    return new Map();
  }
}

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify([...cart]));
  } catch {
    // The cart remains usable in memory when browser storage is unavailable.
  }
}

document.querySelector(".site-footer").innerHTML = `
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="wordmark" href="./" aria-label="Dainty Digicams home">dainty<span>.</span><small>DIGICAMS</small></a>
      <p>Pre-loved digital cameras in Winnipeg, Manitoba.</p>
    </div>
    <div><h2>Explore</h2><ul><li><a href="./#catalog">All cameras</a></li><li><a href="./?filter=ccd#catalog">CCD compacts</a></li><li><a href="./?filter=outdoor#catalog">Waterproof cameras</a></li><li><a href="./?filter=sold#catalog">Sold archive</a></li></ul></div>
    <div><h2>Pickup &amp; shipping</h2><ul><li><a href="./#pickup">Winnipeg pickup</a></li><li><a href="./#pickup">Canada-wide shipping</a></li><li><a href="./#pickup">Sales policy</a></li></ul></div>
    <div><h2>Get in touch</h2><ul><li><a href="${instagram}" target="_blank" rel="noopener">@dainty.digicams ↗</a></li><li><a href="./credits.html">Image credits</a></li></ul></div>
  </div>
  <div class="wrap footer-bottom"><span>Dainty Digicams · Winnipeg, MB</span><span>Prices shown are illustrative · CAD</span></div>`;

document.querySelector("#cart-ui").innerHTML = `
  <dialog id="bag-dialog" class="drawer" aria-labelledby="bag-title">
    <form method="dialog" class="dialog-close"><button type="submit" aria-label="Close cart">×</button></form>
    <div class="drawer-body">
      <h2 id="bag-title">Your cart.</h2>
      <div id="bag-items"></div>
      <div class="subtotal" id="subtotal"></div>
      <button class="button primary checkout-button" id="begin-checkout" type="button" aria-controls="checkout-review">Proceed to checkout <span aria-hidden="true">→</span></button>
      <form method="dialog" class="keep-browsing"><button type="submit">Keep browsing</button></form>
      <section id="checkout-review" hidden aria-labelledby="checkout-title">
        <h3 id="checkout-title" tabindex="-1">Order summary</h3>
        <div id="checkout-items"></div>
        <p>Online payment is unavailable. Contact Dainty to confirm prices, availability and delivery.</p>
        <a class="button primary checkout-button" href="${instagram}" target="_blank" rel="noopener">Contact Dainty on Instagram ↗</a>
        <button class="text-button" type="button" id="back-to-cart">Back to cart</button>
      </section>
    </div>
  </dialog>
  <p class="toast" id="toast" role="status" hidden></p>`;

const bagDialog = document.querySelector("#bag-dialog");
const openBag = document.querySelector("#open-bag");
const checkout = document.querySelector("#begin-checkout");
const review = document.querySelector("#checkout-review");
const bagItems = document.querySelector("#bag-items");
const subtotal = document.querySelector("#subtotal");
const browsing = document.querySelector(".keep-browsing");
const toast = document.querySelector("#toast");

function visual(product, alternate = false) {
  const file = alternate ? product.secondImage : product.image;
  const caption = alternate ? product.secondView : product.illustrated ? "Three-quarter model illustration" : "Three-quarter view";
  return `<img src="./assets/${file}.webp" width="1000" height="650" alt="${product.name}, ${caption.toLowerCase()}">`;
}

function renderCatalog() {
  const query = search.value.trim().toLowerCase();
  const matches = products.filter((p) => {
    const categoryMatches = activeFilter === "all" || (activeFilter === "sold" ? p.sold : p.category === activeFilter);
    return categoryMatches && `${p.name} ${p.specs.join(" ")} ${p.description}`.toLowerCase().includes(query);
  });
  document.querySelector("#results").textContent = `${matches.length} camera listings`;
  grid.innerHTML = matches.map((p) => `
    <article class="product">
      <a class="product-visual" href="${productUrl(p)}" style="--swatch:${p.tint}" aria-label="View ${p.name} details">
        ${visual(p)}
        <span class="status ${p.sold ? "sold" : ""}">${p.sold ? "Sold" : p.type}</span>
      </a>
      <div class="product-body">
        <h3><a href="${productUrl(p)}">${p.name}</a></h3>
        <p>${p.specs.slice(0, 2).join(" · ")}</p>
        <div class="product-action"><strong>${priceText(p.price)}</strong><a href="${productUrl(p)}" aria-label="${p.name} details">Details ↗</a></div>
      </div>
    </article>`).join("") || '<p class="empty">No cameras match. Try a different model or filter.</p>';
}

function setFilter(filter) {
  activeFilter = filter;
  filters.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
  renderCatalog();
}

function renderProduct(product) {
  if (!product) {
    productPage.innerHTML = '<div class="unknown-camera"><h1>Camera not found.</h1><a class="button primary" href="./#catalog">Browse the cameras</a></div>';
    return;
  }
  document.title = product.name + " — Dainty Digicams";
  productPage.innerHTML = `
    <a class="breadcrumb" href="./#catalog">← All cameras</a>
    <div class="camera-layout">
      <div class="camera-gallery">
        <figure class="camera-stage" style="--swatch:${product.tint}">
          <div id="main-camera-photo">${visual(product)}</div>
          <figcaption id="camera-caption">${product.illustrated ? "Model illustration" : "Front angle"}</figcaption>
        </figure>
        ${product.secondImage ? `<div class="camera-angles" aria-label="Camera angles">
          <button type="button" data-angle="front" aria-pressed="true">${visual(product)}<span>Front</span></button>
          <button type="button" data-angle="alternate" aria-pressed="false">${visual(product, true)}<span>${product.secondView}</span></button>
        </div>` : ""}
      </div>
      <section class="camera-details" aria-labelledby="camera-title">
        <p class="eyebrow"><span aria-hidden="true">✦</span> ${product.type}</p>
        <h1 id="camera-title">${product.name}</h1>
        <div class="camera-price"><strong>${priceText(product.price)}</strong>${product.sold ? '<span class="sold-label">Sold</span>' : '<span>Illustrative price</span>'}</div>
        <p class="camera-description">${product.description}</p>
        <dl class="spec-list"><div><dt>Sensor</dt><dd>${product.specs[0]}</dd></div><div><dt>Feature</dt><dd>${product.specs[1]}</dd></div><div><dt>Other details</dt><dd>${product.specs[2]}</dd></div></dl>
        <div class="camera-actions">
          ${product.sold ? "" : `<button class="button primary" type="button" id="add-camera">Add to cart <span aria-hidden="true">+</span></button>`}
          <a class="button outline" href="https://www.instagram.com/p/${product.post}/" target="_blank" rel="noopener">Original listing ↗</a>
        </div>
        <a class="pickup-link" href="./#pickup">Pickup in Winnipeg or shipping across Canada →</a>
      </section>
    </div>`;
  document.querySelector("#add-camera")?.addEventListener("click", () => {
    cart.set(product.id, (cart.get(product.id) || 0) + 1);
    saveCart();
    renderCart();
    toast.textContent = product.name + " added to your cart.";
    toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { toast.hidden = true; }, 2500);
  });
  const angles = [...productPage.querySelectorAll("[data-angle]")];
  angles.forEach((angle) => angle.addEventListener("click", () => {
    const alternate = angle.dataset.angle === "alternate";
    document.querySelector("#main-camera-photo").innerHTML = visual(product, alternate);
    document.querySelector("#camera-caption").textContent = alternate ? product.secondView : "Front angle";
    angles.forEach((button) => button.setAttribute("aria-pressed", String(button === angle)));
  }));
}

function renderCart() {
  const lines = products.filter((p) => cart.has(p.id));
  const count = lines.reduce((sum, p) => sum + cart.get(p.id), 0);
  document.querySelector("#bag-count").textContent = count;
  openBag.setAttribute("aria-label", `Shopping cart, ${count} ${count === 1 ? "item" : "items"}`);
  bagItems.innerHTML = lines.map((p) => `
    <div class="bag-line">
      <a class="bag-photo" href="${productUrl(p)}" style="--swatch:${p.tint}">${visual(p)}</a>
      <div>
        <a class="bag-name" href="${productUrl(p)}">${p.name}</a><span>${priceText(p.price)}</span>
        <div class="quantity">
          <button type="button" data-item="${p.id}" data-change="minus" aria-label="Decrease ${p.name} quantity">−</button>
          <span aria-label="Quantity">${cart.get(p.id)}</span>
          <button type="button" data-item="${p.id}" data-change="plus" aria-label="Increase ${p.name} quantity">+</button>
          <button type="button" data-item="${p.id}" data-change="remove" aria-label="Remove ${p.name}">Remove</button>
        </div>
      </div>
    </div>`).join("") || "<p>Your cart is empty.</p>";
  const total = lines.reduce((sum, p) => sum + p.price * cart.get(p.id), 0);
  subtotal.textContent = `Subtotal · ${priceText(total)}`;
  checkout.disabled = !lines.length;
  document.querySelector("#checkout-items").innerHTML = lines.map((p) => `<div class="review-line"><span>${p.name} × ${cart.get(p.id)}</span><strong>${priceText(p.price * cart.get(p.id))}</strong></div>`).join("") + `<div class="review-line review-total"><span>Estimated subtotal</span><strong>${priceText(total)}</strong></div>`;
}

function setReview(show) {
  review.hidden = !show;
  bagItems.hidden = show;
  subtotal.hidden = show;
  checkout.hidden = show;
  browsing.hidden = show;
  document.querySelector("#bag-title").textContent = show ? "Checkout." : "Your cart.";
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

if (grid) {
  const savedFilter = new URLSearchParams(location.search).get("filter");
  setFilter(filters.some((button) => button.dataset.filter === savedFilter) ? savedFilter : "all");
  filters.forEach((button) => button.addEventListener("click", () => setFilter(button.dataset.filter)));
  search.addEventListener("input", renderCatalog);
}
if (productPage) renderProduct(products.find((p) => p.id === new URLSearchParams(location.search).get("id")));

openBag.addEventListener("click", () => {
  setReview(false);
  bagDialog.showModal();
});
checkout.addEventListener("click", () => {
  setReview(true);
  document.querySelector("#checkout-title").focus();
});
document.querySelector("#back-to-cart").addEventListener("click", () => {
  setReview(false);
  checkout.focus();
});
bagItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const { item, change } = button.dataset;
  const delta = change === "plus" ? 1 : -1;
  const quantity = change === "remove" ? 0 : cart.get(item) + delta;
  if (quantity > 0) cart.set(item, quantity);
  else cart.delete(item);
  saveCart();
  renderCart();
  const equivalent = bagItems.querySelector(`[data-item="${item}"][data-change="${change}"]`);
  (equivalent || bagDialog.querySelector(".dialog-close button")).focus();
});
window.addEventListener("pageshow", () => {
  const saved = loadCart();
  if (saved.size || localStorageAvailable()) {
    cart.clear();
    saved.forEach((quantity, id) => cart.set(id, quantity));
    renderCart();
  }
});
function localStorageAvailable() {
  try {
    return localStorage.getItem(cartKey) !== null;
  } catch {
    return false;
  }
}

renderCart();

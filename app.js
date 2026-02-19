/* =========================
   VELŌRA — app.js
   Simple store (no backend)
   - Products data
   - Shop render
   - Product page render
   - Cart (localStorage)
   - Bundles
   ========================= */

const VELŌRA = {
  brand: "VELŌRA",
  currency: "USD",
  shippingDays: "7–12 business days",
  returnsDays: 14,
};

const PRODUCTS = [
  {
    id: "set-ribbed-longsleeve",
    title: "Ribbed Long Sleeve Set",
    subtitle: "Top + wide-leg pants",
    price: 69,
    colors: ["Black", "Mocha", "Ivory"],
    sizes: ["XS", "S", "M", "L", "XL"],
    category: "Sets",
    description:
      "A minimal, feminine ribbed set designed to look expensive and feel effortless. Soft stretch ribbed fabric, flattering fit, and an elevated silhouette you can wear anywhere.",
    bullets: [
      "2-piece set: long sleeve top + wide-leg pants",
      "High-waist pants with relaxed wide-leg fit",
      "Soft ribbed stretch fabric",
      "Minimal seams, clean look",
      "Perfect for everyday luxury styling",
    ],
  },
  {
    id: "bodysuit-square-neck",
    title: "Square Neck Ribbed Bodysuit",
    subtitle: "Clean girl essential",
    price: 39,
    colors: ["Black", "Ivory"],
    sizes: ["XS", "S", "M", "L", "XL"],
    category: "Basics",
    description:
      "A timeless square-neck bodysuit with a structured, feminine neckline. Made to elevate any outfit instantly — from satin skirts to denim to tailored pants.",
    bullets: [
      "Square neckline for a luxury minimal look",
      "Long sleeve, ribbed stretch fabric",
      "Snap closure for comfort",
      "Smooth fit under skirts and pants",
      "Designed for capsule wardrobes",
    ],
  },
  {
    id: "skirt-satin-maxi",
    title: "Satin Maxi Skirt",
    subtitle: "Soft luxury silhouette",
    price: 45,
    colors: ["Black", "Champagne"],
    sizes: ["XS", "S", "M", "L", "XL"],
    category: "Skirts",
    description:
      "A satin maxi skirt with a soft, feminine drape and clean minimalist lines. This is the piece that makes every outfit look instantly expensive.",
    bullets: [
      "High-waist fit",
      "Elegant satin finish (silk-look)",
      "Minimal, no loud details",
      "Perfect for day-to-night styling",
      "Pairs with bodysuits, knits, and basics",
    ],
  },
  {
    id: "dress-knit-midi",
    title: "Minimal Knit Midi Dress",
    subtitle: "Quiet luxury",
    price: 59,
    colors: ["Black", "Mocha"],
    sizes: ["XS", "S", "M", "L", "XL"],
    category: "Dresses",
    description:
      "A sleek knit midi dress with a clean, sculpting fit. Minimal. Feminine. Effortlessly expensive. Your go-to for date nights, dinners, and elevated everyday wear.",
    bullets: [
      "Body-hugging knit fit",
      "Midi length for an elegant silhouette",
      "Soft stretch knit fabric",
      "Minimal design, premium look",
      "Easy to dress up or down",
    ],
  },
];

const BUNDLES = [
  {
    id: "bundle-soft-girl",
    title: "Soft Girl Bundle",
    items: ["bodysuit-square-neck", "skirt-satin-maxi"],
    price: 99,
    note: "Bodysuit + Satin Skirt",
  },
  {
    id: "bundle-clean-luxury",
    title: "Clean Luxury Bundle",
    items: ["set-ribbed-longsleeve", "bodysuit-square-neck"],
    price: 95,
    note: "Set + Bodysuit",
  },
  {
    id: "bundle-date-night",
    title: "Date Night Bundle",
    items: ["dress-knit-midi", "bodysuit-square-neck"],
    price: 89,
    note: "Dress + Bodysuit",
  },
];

/* =========================
   Helpers
   ========================= */

function money(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: VELŌRA.currency,
  }).format(n);
}

function qs(sel) {
  return document.querySelector(sel);
}

function qsa(sel) {
  return Array.from(document.querySelectorAll(sel));
}

function getParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

/* =========================
   Cart (localStorage)
   ========================= */

const CART_KEY = "velora_cart_v1";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function cartCount() {
  const cart = getCart();
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartCount() {
  const el = qs("[data-cart-count]");
  if (!el) return;
  el.textContent = cartCount();
}

function addToCart(payload) {
  const cart = getCart();

  // payload: {type, id, title, price, color, size, qty}
  const key = `${payload.type}:${payload.id}:${payload.color || ""}:${payload.size || ""}`;

  const existing = cart.find((x) => x.key === key);
  if (existing) {
    existing.qty += payload.qty;
  } else {
    cart.push({ key, ...payload });
  }

  saveCart(cart);
}

function removeCartItem(key) {
  const cart = getCart().filter((x) => x.key !== key);
  saveCart(cart);
}

function setQty(key, qty) {
  const cart = getCart();
  const item = cart.find((x) => x.key === key);
  if (!item) return;
  item.qty = Math.max(1, qty);
  saveCart(cart);
}

/* =========================
   Mobile menu
   ========================= */

function setupMobileMenu() {
  const btn = qs("[data-mobile-toggle]");
  const menu = qs("[data-mobile-menu]");
  if (!btn || !menu) return;

  btn.addEventListener("click", () => {
    const open = menu.getAttribute("data-open") === "1";
    menu.setAttribute("data-open", open ? "0" : "1");
    menu.style.display = open ? "none" : "block";
  });
}

/* =========================
   Shop rendering
   ========================= */

function renderShop() {
  const grid = qs("[data-shop-grid]");
  if (!grid) return;

  const search = qs("[data-search]");
  const sort = qs("[data-sort]");
  const cat = qs("[data-category]");

  function apply() {
    let items = [...PRODUCTS];

    const s = (search?.value || "").trim().toLowerCase();
    const c = cat?.value || "All";
    const so = sort?.value || "featured";

    if (c !== "All") items = items.filter((p) => p.category === c);

    if (s) {
      items = items.filter((p) => {
        return (
          p.title.toLowerCase().includes(s) ||
          p.subtitle.toLowerCase().includes(s) ||
          p.category.toLowerCase().includes(s)
        );
      });
    }

    if (so === "price-asc") items.sort((a, b) => a.price - b.price);
    if (so === "price-desc") items.sort((a, b) => b.price - a.price);
    if (so === "name-asc") items.sort((a, b) => a.title.localeCompare(b.title));

    grid.innerHTML = items
      .map((p) => {
        return `
          <a class="card" href="product.html?id=${encodeURIComponent(p.id)}">
            <div class="img"><span>Product image placeholder<br/>Add your photos later</span></div>
            <div class="body">
              <h3>${p.title}</h3>
              <div class="meta">
                <span class="muted">${p.subtitle}</span>
                <span class="price">${money(p.price)}</span>
              </div>
            </div>
          </a>
        `;
      })
      .join("");
  }

  search?.addEventListener("input", apply);
  sort?.addEventListener("change", apply);
  cat?.addEventListener("change", apply);

  apply();
}

/* =========================
   Featured products (home)
   ========================= */

function renderFeatured() {
  const grid = qs("[data-featured-grid]");
  if (!grid) return;

  grid.innerHTML = PRODUCTS.map((p) => {
    return `
      <a class="card" href="product.html?id=${encodeURIComponent(p.id)}">
        <div class="img"><span>Product image placeholder<br/>Add your photos later</span></div>
        <div class="body">
          <h3>${p.title}</h3>
          <div class="meta">
            <span class="muted">${p.subtitle}</span>
            <span class="price">${money(p.price)}</span>
          </div>
        </div>
      </a>
    `;
  }).join("");
}

/* =========================
   Bundles (home + shop)
   ========================= */

function renderBundles() {
  const wrap = qs("[data-bundles]");
  if (!wrap) return;

  wrap.innerHTML = BUNDLES.map((b) => {
    return `
      <div class="card">
        <div class="img"><span>Bundle</span></div>
        <div class="body">
          <h3>${b.title}</h3>
          <div class="muted small">${b.note}</div>
          <div class="meta">
            <span class="muted">Limited bundle price</span>
            <span class="price">${money(b.price)}</span>
          </div>
          <div style="margin-top:12px;">
            <button class="btn btn-primary btn-wide" data-bundle-add="${b.id}">
              Add Bundle to Cart
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  qsa("[data-bundle-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-bundle-add");
      const bundle = BUNDLES.find((x) => x.id === id);
      if (!bundle) return;

      addToCart({
        type: "bundle",
        id: bundle.id,
        title: bundle.title,
        price: bundle.price,
        color: "",
        size: "",
        qty: 1,
      });

      alert("Bundle added to cart ✨");
    });
  });
}

/* =========================
   Product page
   ========================= */

function renderProductPage() {
  const mount = qs("[data-product]");
  if (!mount) return;

  const id = getParam("id");
  const product = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];

  mount.innerHTML = `
    <div class="product-grid">
      <div class="product-media">
        <span>
          Product image placeholder<br/>
          Add your photos later
        </span>
      </div>

      <div class="product-panel">
        <div class="kicker">Limited Drop • Ships in ${VELŌRA.shippingDays}</div>
        <h1>${product.title}</h1>
        <div class="muted">${product.subtitle}</div>
        <div style="margin-top:10px;font-size:1.25rem;font-weight:800;">
          ${money(product.price)}
        </div>

        <p class="desc">${product.description}</p>

        <div class="option-row">
          <div>
            <label>Color</label>
            <select data-color>
              ${product.colors.map((c) => `<option value="${c}">${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label>Size</label>
            <select data-size>
              ${product.sizes.map((s) => `<option value="${s}">${s}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="option-row">
          <div>
            <label>Quantity</label>
            <select data-qty>
              ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n}</option>`).join("")}
            </select>
          </div>
          <div>
            <label>Quick actions</label>
            <a class="btn btn-ghost btn-wide" href="cart.html">View Cart</a>
          </div>
        </div>

        <button class="btn btn-primary btn-wide" data-add-to-cart>
          Add to Cart
        </button>

        <div class="helpbox">
          <h4>Why you’ll love it</h4>
          <ul style="margin:8px 0 0; padding-left:18px; color: var(--muted);">
            ${product.bullets.map((b) => `<li>${b}</li>`).join("")}
          </ul>
        </div>

        <div class="helpbox">
          <h4>Shipping & Returns</h4>
          <p>
            USA shipping: <strong>${VELŌRA.shippingDays}</strong>.<br/>
            Returns accepted within <strong>${VELŌRA.returnsDays} days</strong> (unused items).
          </p>
        </div>
      </div>
    </div>
  `;

  const addBtn = qs("[data-add-to-cart]");
  addBtn.addEventListener("click", () => {
    const color = qs("[data-color]").value;
    const size = qs("[data-size]").value;
    const qty = parseInt(qs("[data-qty]").value, 10);

    addToCart({
      type: "product",
      id: product.id,
      title: product.title,
      price: product.price,
      color,
      size,
      qty,
    });

    alert("Added to cart ✨");
  });
}

/* =========================
   Cart page
   ========================= */

function renderCartPage() {
  const mount = qs("[data-cart]");
  if (!mount) return;

  const cart = getCart();

  function subtotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function render() {
    if (cart.length === 0) {
      mount.innerHTML = `
        <div class="box">
          <h1>Your cart is empty</h1>
          <p>Start building your capsule wardrobe with VELŌRA essentials.</p>
          <a class="btn btn-primary" href="shop.html">Shop Now</a>
        </div>
      `;
      return;
    }

    mount.innerHTML = `
      <div class="cart-grid">
        <div class="box">
          <h1>Cart</h1>
          <table class="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Options</th>
                <th>Qty</th>
                <th>Price</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${cart
                .map((item) => {
                  const opt = item.type === "bundle"
                    ? "Bundle"
                    : `${item.color} • ${item.size}`;
                  return `
                    <tr>
                      <td>
                        <strong>${item.title}</strong><br/>
                        <span class="muted small">${item.type === "bundle" ? "Bundle deal" : "VELŌRA essential"}</span>
                      </td>
                      <td class="muted">${opt}</td>
                      <td>
                        <div class="qty">
                          <button data-dec="${item.key}">−</button>
                          <span>${item.qty}</span>
                          <button data-inc="${item.key}">+</button>
                        </div>
                      </td>
                      <td><strong>${money(item.price * item.qty)}</strong></td>
                      <td>
                        <button class="btn" data-remove="${item.key}">Remove</button>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>

          <div style="margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;">
            <a class="btn" href="shop.html">Continue Shopping</a>
            <button class="btn" data-clear>Clear Cart</button>
          </div>
        </div>

        <div class="summary">
          <h3>Order Summary</h3>
          <div class="row"><span>Subtotal</span><strong>${money(subtotal())}</strong></div>
          <div class="row"><span>Shipping</span><strong class="muted">Calculated at checkout</strong></div>
          <div class="row"><span>Taxes</span><strong class="muted">Calculated at checkout</strong></div>
          <div class="row total"><span>Total</span><strong>${money(subtotal())}</strong></div>

          <div style="margin-top:12px;">
            <button class="btn btn-primary btn-wide" data-checkout>
              Checkout (Demo)
            </button>
          </div>

          <div class="helpbox" style="margin-top:14px;">
            <h4>Demo checkout</h4>
            <p>
              This website is a front-end demo. For real payments, connect Shopify / Stripe later.
            </p>
          </div>
        </div>
      </div>
    `;

    // Qty buttons
    qsa("[data-inc]").forEach((b) => {
      b.addEventListener("click", () => {
        const key = b.getAttribute("data-inc");
        const item = cart.find((x) => x.key === key);
        if (!item) return;
        setQty(key, item.qty + 1);
        location.reload();
      });
    });

    qsa("[data-dec]").forEach((b) => {
      b.addEventListener("click", () => {
        const key = b.getAttribute("data-dec");
        const item = cart.find((x) => x.key === key);
        if (!item) return;
        setQty(key, item.qty - 1);
        location.reload();
      });
    });

    // Remove
    qsa("[data-remove]").forEach((b) => {
      b.addEventListener("click", () => {
        const key = b.getAttribute("data-remove");
        removeCartItem(key);
        location.reload();
      });
    });

    // Clear
    const clear = qs("[data-clear]");
    clear?.addEventListener("click", () => {
      localStorage.removeItem(CART_KEY);
      location.reload();
    });

    // Checkout demo
    const checkout = qs("[data-checkout]");
    checkout?.addEventListener("click", () => {
      alert("Checkout demo ✨\n\nFor real payments, connect Shopify / Stripe later.");
    });
  }

  render();
}

/* =========================
   Init
   ========================= */

function init() {
  setupMobileMenu();
  updateCartCount();

  renderFeatured();
  renderBundles();
  renderShop();
  renderProductPage();
  renderCartPage();
}

document.addEventListener("DOMContentLoaded", init);

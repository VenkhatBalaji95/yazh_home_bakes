/* ==========================================================================
   YAZH HAVEN BAKES — menu, ordering and WhatsApp checkout (vanilla JS)
   One central order state · localStorage persistence · WhatsApp checkout
   ========================================================================== */
(function () {
  "use strict";

  /* ======================================================================
     1. CONFIGURATION  —  EDIT THESE VALUES
     ====================================================================== */
  const CONFIG = {
    // WhatsApp business number: country code + number, digits only.
    whatsappNumber: "918248945244",

    brand: "Yazh Haven Bakes",

    deliveryMessage:
      "🚚 We deliver up to 20 km from Medavakkam, Chennai. Free within 7 km, then ₹10 per extra km (rounded up). Final charges are confirmed by Yazh Haven Bakes.",
    deliveryShort:
      "Free delivery within 7 km of Medavakkam, then ₹10 per extra km up to 20 km. Charges are confirmed on WhatsApp.",
    beyondDeliveryMessage:
      "📍 Beyond 20 km? You can collect your order from our place in Medavakkam, or book a third-party service like Porter or Rapido Parcel to pick it up. Third-party fees are paid by the customer and are not included in the product price.",

    // Brownie add-on price per selected item, by brownie weight.
    frostingPrices: { "250g": 49, "500g": 99, "1kg": 199 },
    chipPrices: { "250g": 5, "500g": 10, "1kg": 20 },

    cakeMessageMax: 30,
    maxQty: 20,
  };

  /* ======================================================================
     2. MENU DATA
     `status: "available"` categories get a menu tab and can be ordered;
     `"coming-soon"` ones appear in the Coming Soon section with Notify me.
     ====================================================================== */
  const CATEGORIES = [
    {
      id: "brownies",
      name: "Brownies",
      single: "Brownie",
      status: "available",
      image: "assets/images/brownies/choco-overload.webp",
      addons: true,
    },
    {
      id: "cakes",
      name: "Cakes",
      single: "Cake",
      status: "available",
      image: "assets/images/cakes/caramel-choco-chip-marble.webp",
      message: true,
      // Extra per cake by size when Eggless is chosen.
      egglessExtra: { "500g": 50, "1kg": 100 },
      note: "All cake prices are for cakes made with compound chocolate. Prefer real chocolate? The price varies by cake.",
    },
    {
      id: "blondies",
      name: "Blondies",
      single: "Blondie",
      status: "available",
      image: "assets/images/blondies/classic-blondie.webp",
      addons: true,
    },
    {
      id: "cookies",
      name: "Cookies",
      status: "coming-soon",
      tagline: "Chunky, chewy and freshly baked",
      desc: "Golden edges, soft centres and generous chocolate in every bite.",
      art: "cookie",
    },
    {
      id: "ice-creams",
      name: "Ice Creams",
      status: "coming-soon",
      tagline: "Creamy, small-batch scoops",
      desc: "Homemade scoops made to pair beautifully with a warm brownie.",
      art: "icecream",
    },
  ];

  // Sub-headings inside a category; a product's `group` must match an id here.
  const PRODUCT_GROUPS = [
    {
      id: "compound",
      category: "brownies",
      title: "Classic Chocolate Brownies",
      sub: "Made with compound chocolate",
      cardLabel: "Classic · Compound chocolate",
    },
    {
      id: "chocolate",
      category: "brownies",
      title: "Signature Chocolate Brownies",
      sub: "Made with real chocolate",
      cardLabel: "Signature · Real chocolate",
    },
  ];

  // `prices` lists every size a product comes in; the first size is the default.
  const PRODUCTS = [
    /* ---------- Brownies ---------- */
    {
      id: "fudge-classic",
      category: "brownies",
      group: "compound",
      name: "Fudge Classic",
      desc: "Rich and fudgy dark compound brownie.",
      prices: { "250g": 249, "500g": 499, "1kg": 999 },
      image: "assets/images/brownies/fudge-classic.webp",
      tone: "#4a2c1a",
    },
    {
      id: "midnight-snow",
      category: "brownies",
      group: "compound",
      name: "Midnight Snow",
      desc: "Delicious combination of dark and white compound chocolate.",
      prices: { "250g": 279, "500g": 559, "1kg": 1119 },
      image: "assets/images/brownies/midnight-snow.webp",
      tone: "#5a3d2b",
    },
    {
      id: "midnight-melt",
      category: "brownies",
      group: "compound",
      name: "Midnight Melt",
      desc: "Delicious combination of dark and milk compound chocolate.",
      prices: { "250g": 279, "500g": 559, "1kg": 1119 },
      image: "assets/images/brownies/midnight-melt.webp",
      tone: "#4d3220",
    },
    {
      id: "choco-trio",
      category: "brownies",
      group: "compound",
      name: "Choco Trio",
      desc: "A triple compound chocolate brownie with dark, milk and white compound chocolate.",
      prices: { "250g": 284, "500g": 569, "1kg": 1139 },
      image: "assets/images/brownies/choco-trio.webp",
      tone: "#563a26",
    },
    {
      id: "choco-melt",
      category: "brownies",
      group: "chocolate",
      name: "Choco Melt",
      desc: "Rich dark chocolate brownie.",
      prices: { "250g": 309, "500g": 619, "1kg": 1239 },
      image: "assets/images/brownies/choco-melt.webp",
      tone: "#3a2114",
      flag: "Premium",
    },
    {
      id: "midnight-elegance",
      category: "brownies",
      group: "chocolate",
      name: "Midnight Elegance",
      desc: "Premium combination of dark and white chocolate.",
      prices: { "250g": 389, "500g": 779, "1kg": 1559 },
      image: "assets/images/brownies/midnight-elegance.webp",
      tone: "#5e4330",
      flag: "Premium",
    },
    {
      id: "choco-fusion",
      category: "brownies",
      group: "chocolate",
      name: "Choco Fusion",
      desc: "Premium combination of dark and milk chocolate.",
      prices: { "250g": 389, "500g": 779, "1kg": 1559 },
      image: "assets/images/brownies/choco-fusion.webp",
      tone: "#4a2e1c",
      flag: "Premium",
    },
    {
      id: "choco-overload",
      category: "brownies",
      group: "chocolate",
      name: "Choco Overload",
      desc: "An indulgent triple chocolate brownie made with dark, milk and white chocolate.",
      prices: { "250g": 394, "500g": 789, "1kg": 1579 },
      image: "assets/images/brownies/choco-overload.webp",
      tone: "#3d2416",
      flag: "Premium",
    },

    /* ---------- Cakes ---------- */
    {
      id: "caramel-choco-chip-marble",
      category: "cakes",
      name: "Caramel Choco-Chip Marble",
      desc: "Our signature choco-vanilla sponge layered with caramel and ganache, topped with choco chips.",
      prices: { "500g": 649, "1kg": 1149 },
      image: "assets/images/cakes/caramel-choco-chip-marble.webp",
      tone: "#6b4a2e",
      flag: "Signature",
    },
    {
      id: "black-forest",
      category: "cakes",
      name: "Black Forest",
      desc: "Chocolate sponge layered with whipping cream, cherries and chocolate shavings.",
      prices: { "500g": 449, "1kg": 749 },
      image: "assets/images/cakes/black-forest.webp",
      tone: "#3a2114",
    },
    {
      id: "white-forest",
      category: "cakes",
      name: "White Forest",
      desc: "Soft sponge layered with whipping cream, cherries and white chocolate shavings.",
      prices: { "500g": 449, "1kg": 749 },
      image: "assets/images/cakes/white-forest.webp",
      tone: "#a07852",
    },
    {
      id: "dutch-truffle",
      category: "cakes",
      name: "Dutch Truffle",
      desc: "Light, creamy layers finished with a smooth, rich ganache.",
      prices: { "500g": 449, "1kg": 849 },
      image: "assets/images/cakes/dutch-truffle.webp",
      tone: "#3d2416",
    },
    {
      id: "white-truffle",
      category: "cakes",
      name: "White Truffle",
      desc: "Soft sponge layered with whipping cream and smooth white chocolate truffle.",
      prices: { "500g": 449, "1kg": 849 },
      image: "assets/images/cakes/white-truffle.webp",
      tone: "#a07852",
    },
    {
      id: "pure-choco-truffle",
      category: "cakes",
      name: "Pure Choco Truffle",
      desc: "100% rich ganache for true chocolate lovers.",
      prices: { "500g": 549, "1kg": 999 },
      image: "assets/images/cakes/pure-choco-truffle.webp",
      tone: "#2a150c",
    },
    {
      id: "red-velvet",
      category: "cakes",
      name: "Red Velvet",
      desc: "Soft red velvet sponge layered with smooth, creamy frosting.",
      prices: { "500g": 649, "1kg": 999 },
      image: "assets/images/cakes/red-velvet.webp",
      tone: "#7a2a2a",
    },
    {
      id: "butterscotch",
      category: "cakes",
      name: "Butterscotch",
      desc: "Butterscotch cream finished with crunchy caramel praline.",
      prices: { "500g": 449, "1kg": 799 },
      image: "assets/images/cakes/butterscotch.webp",
      tone: "#b5703a",
    },
    {
      id: "black-currant",
      category: "cakes",
      name: "Black Currant",
      desc: "Fruity blackcurrant cream with a rich chocolate drizzle.",
      prices: { "500g": 599, "1kg": 999 },
      image: "assets/images/cakes/black-currant.webp",
      tone: "#5a3b5e",
    },

    /* ---------- Blondies ---------- */
    {
      id: "classic-blondie",
      category: "blondies",
      name: "Golden Melt Blondie",
      desc: "Soft, chewy and buttery, with chocolate chips, compound chocolate and a caramel-like sweetness.",
      prices: { "250g": 279, "500g": 559, "1kg": 1119 },
      image: "assets/images/blondies/classic-blondie.webp",
      tone: "#c48f4c",
    },
  ];

  // Brownie & blondie add-ons. `type` is the plain description shown under the name.
  const FROSTINGS = [
    { id: "dark-ganache", name: "Midnight Ganache", type: "Dark Compound Ganache", image: "assets/images/frostings/dark-ganache.webp", tone: "#2a150c" },
    { id: "dark-choc-ganache", name: "Velvet Noir Ganache", type: "Dark Chocolate Ganache", image: "assets/images/frostings/dark-ganache.webp", tone: "#2a150c", prices: { "250g": 79, "500g": 159, "1kg": 319 } },
    { id: "milk-ganache", name: "Silky Milk Ganache", type: "Milk Compound Ganache", image: "assets/images/frostings/milk-ganache.webp", tone: "#7a4a2b" },
    { id: "white-ganache", name: "Snowfall Ganache", type: "White Compound Ganache", image: "assets/images/frostings/white-ganache.webp", tone: "#a07852" },
  ];

  const CHIPS = [
    { id: "dark-chips", name: "Midnight Bites", type: "Dark Chocolate Chips", image: "assets/images/chips/dark-chips.webp", tone: "#2a150c" },
    { id: "milk-chips", name: "Cocoa Drops", type: "Milk Chocolate Chips", image: "assets/images/chips/milk-chips.webp", tone: "#7a4a2b" },
    { id: "white-chips", name: "Snow Pearls", type: "White Chocolate Chips", image: "assets/images/chips/white-chips.webp", tone: "#a07852" },
  ];

  // Illustrations for items without a photo yet.
  const ART = {
    cookie:
      `<svg viewBox="0 0 200 150" aria-hidden="true">` +
      `<ellipse cx="100" cy="132" rx="62" ry="9" fill="#382319" opacity=".12"/>` +
      `<circle cx="100" cy="74" r="56" fill="#c98a4b"/>` +
      `<circle cx="100" cy="74" r="48" fill="#dca064"/>` +
      `<circle cx="80" cy="58" r="7" fill="#382319"/><circle cx="118" cy="52" r="6" fill="#382319"/>` +
      `<circle cx="124" cy="88" r="7" fill="#382319"/><circle cx="90" cy="96" r="6" fill="#382319"/>` +
      `<circle cx="102" cy="74" r="4" fill="#382319"/><circle cx="70" cy="84" r="4" fill="#382319"/></svg>`,
    icecream:
      `<svg viewBox="0 0 200 150" aria-hidden="true">` +
      `<ellipse cx="100" cy="140" rx="34" ry="6" fill="#382319" opacity=".12"/>` +
      `<path d="M74 70h52l-26 68Z" fill="#d19a5c"/>` +
      `<path d="M80 80l34 22M120 80 88 104M84 92l22 16" stroke="#a9733b" stroke-width="3"/>` +
      `<circle cx="86" cy="58" r="22" fill="#5a3418"/>` +
      `<circle cx="114" cy="58" r="22" fill="#f3e6cf"/>` +
      `<circle cx="100" cy="38" r="22" fill="#e9c7a4"/>` +
      `<circle cx="100" cy="14" r="6" fill="#a83a32"/></svg>`,
  };

  /* ======================================================================
     3. HELPERS
     ====================================================================== */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
  const hasKey = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[ch]);
  }

  const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || null;
  const getProduct = (id) => PRODUCTS.find((p) => p.id === id) || null;
  const getGroup = (id) => PRODUCT_GROUPS.find((g) => g.id === id) || null;
  const productsIn = (categoryId) => PRODUCTS.filter((p) => p.category === categoryId);
  const weightsOf = (product) => Object.keys(product.prices);
  const availableCategories = () => CATEGORIES.filter((c) => c.status === "available");

  function minPrice(products) {
    return Math.min(...products.flatMap((p) => Object.values(p.prices)));
  }
  // "Black Forest" → "Black Forest Cake"; "Golden Melt Blondie" stays as is.
  function displayName(product) {
    const single = getCategory(product.category).single;
    return product.name.toLowerCase().includes(single.toLowerCase())
      ? product.name
      : product.name + " " + single;
  }

  function placeholder(label, tone) {
    const svg =
      `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'>` +
      `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
      `<stop offset='0' stop-color='${tone}'/><stop offset='1' stop-color='#241410'/>` +
      `</linearGradient></defs><rect width='600' height='600' fill='url(#g)'/>` +
      `<text x='300' y='300' fill='#F5EBDD' font-family='Georgia,serif' font-size='40' ` +
      `font-weight='700' text-anchor='middle'>${escapeHtml(label)}</text>` +
      `<text x='300' y='350' fill='#EADBC8' font-family='Arial,sans-serif' font-size='18' ` +
      `letter-spacing='3' text-anchor='middle'>YAZH HAVEN BAKES</text></svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  // Photo when available, otherwise the illustration.
  function mediaHtml(item, alt, loading) {
    if (item.image) {
      return `<img src="${item.image}" alt="${escapeHtml(alt)}" loading="${loading}" decoding="async" data-fb="${escapeHtml(item.name)}" data-tone="${item.tone || "#4a2c1a"}" />`;
    }
    const label = alt ? `role="img" aria-label="${escapeHtml(alt)}"` : `aria-hidden="true"`;
    return `<span class="art" ${label}>${ART[item.art] || ""}</span>`;
  }

  /* ======================================================================
     4. PRICING  —  one place for every total on the site
     ====================================================================== */
  const frostingUnit = (weight) => CONFIG.frostingPrices[weight] || 0;
  const chipUnit = (weight) => CONFIG.chipPrices[weight] || 0;
  // A frosting's own `prices` override the standard frosting rate.
  function frostingPrice(id, weight) {
    const f = FROSTINGS.find((x) => x.id === id);
    return (f && f.prices ? f.prices[weight] : frostingUnit(weight)) || 0;
  }
  const egglessExtra = (product, weight) =>
    (getCategory(product.category).egglessExtra || {})[weight] || 0;

  function unitPrice(item) {
    const p = getProduct(item.productId);
    if (!p) return 0;
    return (
      p.prices[item.weight] +
      (item.eggless ? egglessExtra(p, item.weight) : 0) +
      item.frostings.reduce((sum, id) => sum + frostingPrice(id, item.weight), 0) +
      item.chips.length * chipUnit(item.weight)
    );
  }
  const lineTotal = (item) => unitPrice(item) * item.qty;
  const eggLabel = (item) => {
    if (!item.eggless) return "With egg";
    const extra = egglessExtra(getProduct(item.productId), item.weight);
    return extra ? "Eggless (+" + inr(extra) + ")" : "Eggless";
  };
  const orderTotal = () => state.cart.reduce((sum, item) => sum + lineTotal(item), 0);
  const itemCount = () => state.cart.reduce((sum, item) => sum + item.qty, 0);

  /* ======================================================================
     5. ORDER STATE  +  localStorage
     ====================================================================== */
  const STORAGE_KEY = "yazh_order_v3";
  const LEGACY_KEY = "yazh_order_v2";
  const defaultState = () => ({ cart: [], customer: { name: "" } });

  function clampQty(value) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.min(n, CONFIG.maxQty);
  }
  function cleanMessage(value) {
    if (typeof value !== "string") return "";
    return value
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, CONFIG.cakeMessageMax)
      .trim();
  }
  // Rebuilds an order line from stored/draft data, dropping anything off-menu.
  function cleanItem(raw) {
    if (!raw || typeof raw !== "object") return null;
    const p = getProduct(raw.productId);
    if (!p || !hasKey(p.prices, raw.weight)) return null;
    const cat = getCategory(p.category);
    const pick = (list, ids) =>
      Array.isArray(ids) ? list.filter((x) => ids.includes(x.id)).map((x) => x.id) : [];
    const frostings = cat.addons ? pick(FROSTINGS, raw.frostings) : [];
    return {
      productId: p.id,
      weight: raw.weight,
      eggless: raw.eggless === true,
      frostings,
      chips: cat.addons && frostings.length ? pick(CHIPS, raw.chips) : [],
      message: cat.message ? cleanMessage(raw.message) : "",
      qty: clampQty(raw.qty),
    };
  }
  const lineKey = (item) =>
    [item.productId, item.weight, item.eggless ? 1 : 0, item.frostings.join("+"), item.chips.join("+"), item.message].join("|");

  function mergeLines(lines) {
    const out = [];
    lines.forEach((item) => {
      const same = out.find((x) => lineKey(x) === lineKey(item));
      if (same) same.qty = clampQty(same.qty + item.qty);
      else out.push(item);
    });
    return out;
  }

  function readStored(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }
  function loadState() {
    const saved = readStored(STORAGE_KEY) || readStored(LEGACY_KEY);
    const next = defaultState();
    if (saved && typeof saved === "object") {
      if (Array.isArray(saved.cart)) next.cart = mergeLines(saved.cart.map(cleanItem).filter(Boolean));
      if (saved.customer && typeof saved.customer.name === "string") {
        next.customer.name = saved.customer.name.slice(0, 60);
      }
    }
    return next;
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.removeItem(LEGACY_KEY);
    } catch (_) {}
  }

  let state = loadState();
  saveState();

  function addLine(item) {
    const same = state.cart.find((x) => lineKey(x) === lineKey(item));
    if (same) same.qty = clampQty(same.qty + item.qty);
    else state.cart.push(item);
  }
  function replaceLine(index, item) {
    state.cart[index] = item;
    const twin = state.cart.findIndex((x, i) => i !== index && lineKey(x) === lineKey(item));
    if (twin >= 0) {
      state.cart[twin].qty = clampQty(state.cart[twin].qty + item.qty);
      state.cart.splice(index, 1);
    }
  }

  /* ======================================================================
     6. WHATSAPP
     ====================================================================== */
  function waUrl(message) {
    return "https://wa.me/" + CONFIG.whatsappNumber.replace(/\D/g, "") + "?text=" + encodeURIComponent(message);
  }

  const ENQUIRY_MESSAGE =
    "Hello Yazh Haven Bakes!\n\n" +
    "I came across your website and would like to enquire about your cakes, brownies and blondies.\n\n" +
    "Could you please help me with some details?\n\n" +
    "Thank you!";

  const CUSTOM_ENQUIRY_MESSAGE =
    "Hello Yazh Haven Bakes!\n\n" +
    "I'd love to enquire about a custom order (cake / brownies / blondies).\n\n" +
    "Here's what I'm imagining:\n" +
    "[Occasion, date, design, size or any details you have]\n\n" +
    "Could you let me know what's possible and the price? Thank you!";

  function notifyMessage(category) {
    return (
      "Hello Yazh Haven Bakes!\n\n" +
      "I'm interested in your upcoming " + category.name + ".\n" +
      "Please let me know when they are available to order.\n\n" +
      "Thank you!"
    );
  }

  function realChocolateMessage(category) {
    return (
      "Hello Yazh Haven Bakes!\n\n" +
      "I'd like a " + category.single.toLowerCase() + " made with real chocolate.\n" +
      category.single + ": [e.g. Dutch Truffle]\n" +
      "Size: [500g / 1kg]\n" +
      "Egg or eggless: [ ]\n\n" +
      "Could you please share the price? Thank you!"
    );
  }

  function biggerSizeMessage(product) {
    const sizes = weightsOf(product);
    return (
      "Hello Yazh Haven Bakes!\n\n" +
      "I'd like to order " + displayName(product) + " in a size bigger than " + sizes[sizes.length - 1] + ".\n" +
      "Size needed: [e.g. 2kg / 4kg]\n" +
      "Egg or eggless: [ ]\n\n" +
      "Could you please share the price? Thank you!"
    );
  }

  function buildOrderMessage() {
    const names = (ids, list) => ids.map((id) => list.find((x) => x.id === id).name).join(", ") || "None";
    const L = [
      "Hello Yazh Haven Bakes!",
      "I'm *" + state.customer.name.trim() + "* and I'd like to place an order:",
      "",
    ];
    state.cart.forEach((item, i) => {
      const p = getProduct(item.productId);
      const cat = getCategory(p.category);
      const unit = unitPrice(item);
      L.push("*" + (i + 1) + ". " + displayName(p) + "*" + (item.qty > 1 ? " × " + item.qty : ""));
      L.push("Size: " + item.weight + " · " + eggLabel(item));
      if (cat.addons) {
        L.push("Frosting: " + names(item.frostings, FROSTINGS));
        L.push("Choco chips: " + names(item.chips, CHIPS));
      }
      if (cat.message) L.push("Message on cake: " + (item.message ? "\"" + item.message + "\"" : "None"));
      L.push("Price: " + inr(unit * item.qty) + (item.qty > 1 ? " (" + inr(unit) + " each)" : ""));
      L.push("");
    });
    L.push("*Total: " + inr(orderTotal()) + "* + delivery charges");
    L.push("(Delivery up to 20 km. Beyond that, I can pick up or book Porter / Rapido Parcel at my own cost.)");
    L.push("");
    L.push("Please confirm my order. Thank you!");
    return L.join("\n");
  }

  /* ======================================================================
     7. RENDER — hero picks, category tabs, product cards, coming soon
     ====================================================================== */
  function renderPicks() {
    const wrap = $("#heroPicks");
    if (!wrap) return;
    wrap.innerHTML = availableCategories()
      .map((c) => `
      <button type="button" class="pick" data-category="${c.id}">
        <span class="pick__media">${mediaHtml({ image: c.image, art: c.art, name: c.name }, "", "eager")}</span>
        <span class="pick__name">${c.name}</span>
      </button>`)
      .join("");
  }

  function renderTabs() {
    const tabs = $("#catTabs");
    if (!tabs) return;
    tabs.innerHTML = availableCategories()
      .map((c) => `
      <button type="button" role="tab" class="cat-tab" id="tab-${c.id}" data-tab="${c.id}"
              aria-controls="panel-${c.id}" aria-selected="false" tabindex="-1">
        <span class="cat-tab__name">${c.name}</span>
      </button>`)
      .join("");
  }

  function cardHtml(p, grouped) {
    const group = getGroup(p.group);
    const weights = weightsOf(p);
    const heading = grouped ? "h4" : "h3";
    const fromPrice = minPrice([p]);
    const fromWeight = weights.find((w) => p.prices[w] === fromPrice);
    return `
      <article class="product product--${p.category}" data-product="${p.id}">
        <div class="product__media">
          ${mediaHtml(p, displayName(p), "lazy")}
          ${p.flag ? `<span class="product__flag">${p.flag}</span>` : ""}
          <span class="product__incart" data-incart hidden></span>
        </div>
        <div class="product__body">
          ${group ? `<p class="product__source">${group.cardLabel}</p>` : ""}
          <${heading} class="product__name">${p.name}</${heading}>
          <p class="product__desc">${p.desc}</p>
          <div class="product__foot">
            <p class="product__price">
              ${weights.length > 1 ? "<span>From</span>" : ""}
              <strong>${inr(fromPrice)}</strong>
              <small class="product__weight">/ ${fromWeight}</small>
            </p>
            <button type="button" class="btn btn--add product__add" data-add="${p.id}" aria-label="Add ${p.name}" aria-haspopup="dialog">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add
            </button>
          </div>
        </div>
      </article>`;
  }

  function gridHtml(products, grouped) {
    const single = products.length === 1 ? " product-grid--single" : "";
    return `<div class="product-grid${single}">${products.map((p) => cardHtml(p, grouped)).join("")}</div>`;
  }

  function renderPanels() {
    const wrap = $("#catPanels");
    if (!wrap) return;
    wrap.innerHTML = availableCategories()
      .map((c) => {
        const products = productsIn(c.id);
        const groups = PRODUCT_GROUPS.filter((g) => g.category === c.id);
        const body = groups.length
          ? groups
              .map((g) => `
              <section class="product-group" aria-labelledby="group-${g.id}">
                <header class="group__head">
                  <h3 class="group__title" id="group-${g.id}">${g.title}</h3>
                  <p class="group__sub">${g.sub}</p>
                </header>
                ${gridHtml(products.filter((p) => p.group === g.id), true)}
              </section>`)
              .join("")
          : gridHtml(products, false);
        return `
        <div class="cat-panel" id="panel-${c.id}" role="tabpanel" aria-labelledby="tab-${c.id}" hidden>
          ${c.note ? `<p class="cat-note">${c.note} <a href="${waUrl(realChocolateMessage(c))}" target="_blank" rel="noopener">Ask on WhatsApp</a></p>` : ""}
          ${body}
        </div>`;
      })
      .join("");
  }

  function renderSoon() {
    const grid = $("#soonGrid");
    if (!grid) return;
    const soon = CATEGORIES.filter((c) => c.status === "coming-soon");
    grid.closest(".soon").hidden = soon.length === 0;
    grid.innerHTML = soon
      .map((c) => `
      <article class="soon-card">
        <div class="soon-card__art">${ART[c.art] || ""}</div>
        <div class="soon-card__body">
          <span class="soon-badge">Coming soon</span>
          <h3>${c.name}</h3>
          <p class="soon-card__tag">${c.tagline}</p>
          <p class="soon-card__desc">${c.desc}</p>
          <a class="soon-card__link" href="${waUrl(notifyMessage(c))}" target="_blank" rel="noopener">
            Notify me <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </article>`)
      .join("");
  }

  /* ======================================================================
     8. CATEGORY NAVIGATION
     ====================================================================== */
  let activeCategory = availableCategories()[0].id;

  function showCategory(id) {
    if (!getCategory(id) || getCategory(id).status !== "available") return;
    activeCategory = id;
    $$(".cat-tab").forEach((tab) => {
      const on = tab.dataset.tab === id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    $$(".cat-panel").forEach((panel) => {
      panel.hidden = panel.id !== "panel-" + id;
    });
  }

  function scrollToMenu() {
    const start = $("#menuStart");
    if (start) start.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  }

  function goToCategory(id) {
    closeAllDialogs();
    closeNav();
    showCategory(id || activeCategory);
    scrollToMenu();
  }

  /* ======================================================================
     9. DIALOGS  —  item sheet, cart sheet
     Opening a dialog adds a history entry so the phone's Back button
     closes it instead of leaving the site.
     ====================================================================== */
  const dialogStack = [];
  const openers = new WeakMap();
  const closedByHistory = new WeakSet();
  const skipHistoryBack = new WeakSet();
  let ignorePops = 0;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  // A reload while a sheet was open leaves its history entry behind; drop it.
  if (history.state && history.state.yazhDialog) history.replaceState(null, "");

  function openDialog(dialog) {
    if (!dialog || dialog.open) return;
    openers.set(dialog, document.activeElement instanceof HTMLElement ? document.activeElement : null);
    dialog.showModal();
    dialogStack.push(dialog);
    document.documentElement.classList.add("is-locked");
    try {
      history.pushState({ yazhDialog: dialog.id }, "");
    } catch (_) {}
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  function closeAllDialogs() {
    const open = dialogStack.filter((d) => d.open);
    if (!open.length) return;
    open.forEach((d) => skipHistoryBack.add(d));
    open.reverse().forEach((d) => d.close());
    if (history.state && history.state.yazhDialog) {
      ignorePops++;
      history.go(-open.length);
    }
  }

  function onDialogClose(event) {
    const dialog = event.currentTarget;
    const index = dialogStack.indexOf(dialog);
    if (index >= 0) dialogStack.splice(index, 1);
    if (!dialogStack.length) document.documentElement.classList.remove("is-locked");

    if (closedByHistory.has(dialog)) {
      closedByHistory.delete(dialog);
    } else if (skipHistoryBack.has(dialog)) {
      skipHistoryBack.delete(dialog);
    } else if (history.state && history.state.yazhDialog === dialog.id) {
      ignorePops++;
      history.back();
    }

    if (dialog.id === "itemSheet") draft = null;

    const opener = openers.get(dialog);
    openers.delete(dialog);
    if (opener && opener.isConnected) {
      opener.focus({ preventScroll: true });
    } else {
      const top = dialogStack[dialogStack.length - 1];
      const fallback = top && $(".sheet__close", top);
      if (fallback) fallback.focus({ preventScroll: true });
    }
  }

  window.addEventListener("popstate", () => {
    if (ignorePops > 0) {
      ignorePops--;
      return;
    }
    const top = dialogStack[dialogStack.length - 1];
    if (top && top.open) {
      closedByHistory.add(top);
      top.close();
    }
  });

  /* ======================================================================
     10. ITEM SHEET  —  size, egg/eggless, add-ons, cake message, quantity
     ====================================================================== */
  const itemSheet = $("#itemSheet");
  const itemForm = $("#itemForm");
  let draft = null;

  function openItem(productId, editIndex) {
    const p = getProduct(productId);
    if (!p) return;
    const source = Number.isInteger(editIndex) ? state.cart[editIndex] : null;
    draft = source
      ? Object.assign({}, source, { frostings: source.frostings.slice(), chips: source.chips.slice(), editIndex })
      : {
          productId: p.id,
          weight: weightsOf(p)[0],
          eggless: false,
          frostings: [],
          chips: [],
          message: "",
          qty: 1,
          editIndex: null,
        };
    renderItem();
    openDialog(itemSheet);
    $(".sheet__scroll", itemSheet).scrollTop = 0;
  }

  function addonRows(kind, list, selected) {
    return list
      .map((x) => `
      <label class="addon">
        <input type="checkbox" name="${kind}" value="${x.id}"${selected.includes(x.id) ? " checked" : ""} />
        <button type="button" class="addon__media addon__zoom" data-zoom="${kind}" data-zoom-id="${x.id}" aria-label="See ${escapeHtml(x.name)} close up">
          ${mediaHtml(x, "", "lazy")}
          <span class="addon__zoom-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5M11 8.5v5M8.5 11h5" /></svg></span>
        </button>
        <span class="addon__text">
          <span class="addon__name">${x.name}</span>
          <span class="addon__type">${x.type}</span>
        </span>
        <span class="addon__price">+<span data-rate="${kind}" data-rate-id="${x.id}"></span></span>
        <span class="addon__check" aria-hidden="true"></span>
      </label>`)
      .join("");
  }

  function renderItem() {
    const p = getProduct(draft.productId);
    const cat = getCategory(p.category);
    const group = getGroup(p.group);
    const weights = weightsOf(p);
    const hasEgglessExtra = Boolean(cat.egglessExtra);

    $("#itemMedia").innerHTML = mediaHtml(p, displayName(p), "eager");
    $("#itemMedia").className = "item-media item-media--" + p.category;
    $("#itemKicker").textContent = group ? group.cardLabel : cat.single + (p.flag ? " · " + p.flag : "");
    $("#itemName").textContent = p.name;
    $("#itemDesc").textContent = p.desc;

    let html = `
      <fieldset class="opt">
        <legend class="opt__legend">
          <span class="opt__title">Size</span>
          <span class="opt__hint">${weights.length > 1 ? "Choose one" : "One size"}</span>
        </legend>
        <div class="pills pills--${Math.min(weights.length, 3)}">
          ${weights
            .map((w) => `
            <label class="pill">
              <input type="radio" name="weight" value="${w}"${w === draft.weight ? " checked" : ""} />
              <span class="pill__face"><span class="pill__main">${w}</span><span class="pill__sub" data-size-price="${w}">${inr(p.prices[w])}</span></span>
            </label>`)
            .join("")}
        </div>
        <p class="opt__note">
          Need more than ${weights[weights.length - 1]}, like 2kg or 4kg? We bake any size.
          <a href="${waUrl(biggerSizeMessage(p))}" target="_blank" rel="noopener">Ask on WhatsApp</a>
        </p>
      </fieldset>
      <fieldset class="opt">
        <legend class="opt__legend">
          <span class="opt__title">Egg or eggless</span>
          <span class="opt__hint"${hasEgglessExtra ? " data-eggless-hint" : ""}>Same price</span>
        </legend>
        <div class="pills pills--2">
          <label class="pill">
            <input type="radio" name="egg" value="egg"${draft.eggless ? "" : " checked"} />
            <span class="pill__face pill__face--row"><i class="diet diet--egg" aria-hidden="true"></i>With Egg</span>
          </label>
          <label class="pill">
            <input type="radio" name="egg" value="eggless"${draft.eggless ? " checked" : ""} />
            <span class="pill__face pill__face--row"><i class="diet diet--eggless" aria-hidden="true"></i>Eggless${hasEgglessExtra ? `<span class="pill__extra" data-eggless-extra></span>` : ""}</span>
          </label>
        </div>
      </fieldset>`;

    if (cat.addons) {
      html += `
      <fieldset class="opt">
        <legend class="opt__legend">
          <span class="opt__title">Add frosting</span>
          <span class="opt__hint">Optional · from <b data-rate="frosting"></b></span>
        </legend>
        <div class="addons">${addonRows("frosting", FROSTINGS, draft.frostings)}</div>
      </fieldset>
      <fieldset class="opt">
        <legend class="opt__legend">
          <span class="opt__title">Add choco chips</span>
          <span class="opt__hint">Optional · <b data-rate="chip"></b> each</span>
        </legend>
        <p class="opt__lock" id="chipLock">Choose a frosting first, then sprinkle choco chips on top.</p>
        <div class="addons" id="chipList">${addonRows("chip", CHIPS, draft.chips)}</div>
      </fieldset>`;
    }

    if (cat.message) {
      html += `
      <div class="opt">
        <div class="opt__legend">
          <label class="opt__title" for="itemMessage">Message on cake</label>
          <span class="opt__hint">Optional · Free</span>
        </div>
        <input class="opt__input" id="itemMessage" name="message" type="text" maxlength="${CONFIG.cakeMessageMax}"
               autocomplete="off" placeholder="e.g. Happy Birthday Amma" value="${escapeHtml(draft.message)}" />
        <small class="opt__count"><span id="itemMessageCount">0</span>/${CONFIG.cakeMessageMax}</small>
      </div>`;
    }

    $("#itemOptions").innerHTML = html;
    syncItem();
  }

  function syncItem() {
    if (!draft) return;
    const p = getProduct(draft.productId);
    $$("[data-size-price]", itemForm).forEach((el) => {
      const w = el.dataset.sizePrice;
      el.textContent = inr(p.prices[w] + (draft.eggless ? egglessExtra(p, w) : 0));
    });
    const extra = egglessExtra(p, draft.weight);
    $$("[data-eggless-hint]", itemForm).forEach((el) => (el.textContent = "Eggless +" + inr(extra) + " for " + draft.weight));
    $$("[data-eggless-extra]", itemForm).forEach((el) => (el.textContent = "+" + inr(extra)));
    $$('[data-rate="frosting"]', itemForm).forEach((el) => {
      const id = el.dataset.rateId;
      el.textContent = inr(id ? frostingPrice(id, draft.weight) : frostingUnit(draft.weight));
    });
    $$('[data-rate="chip"]', itemForm).forEach((el) => (el.textContent = inr(chipUnit(draft.weight))));

    const chipList = $("#chipList");
    if (chipList) {
      const locked = draft.frostings.length === 0;
      chipList.hidden = locked;
      $("#chipLock").hidden = !locked;
    }
    const count = $("#itemMessageCount");
    if (count) count.textContent = draft.message.length;

    $("#itemQty").textContent = draft.qty;
    $('[data-item-qty="-1"]', itemForm).disabled = draft.qty <= 1;
    $('[data-item-qty="1"]', itemForm).disabled = draft.qty >= CONFIG.maxQty;
    $("#itemSubmitLabel").textContent = draft.editIndex !== null ? "Update Item" : "Add to Order";
    $("#itemSubmitPrice").textContent = inr(unitPrice(draft) * draft.qty);
  }

  const checkedValues = (name) => $$(`input[name="${name}"]:checked`, itemForm).map((i) => i.value);

  function onItemChange(event) {
    if (!draft) return;
    const t = event.target;
    if (t.name === "weight") draft.weight = t.value;
    else if (t.name === "egg") draft.eggless = t.value === "eggless";
    else if (t.name === "frosting") {
      draft.frostings = checkedValues("frosting");
      if (!draft.frostings.length) {
        draft.chips = [];
        $$('input[name="chip"]', itemForm).forEach((i) => (i.checked = false));
      }
    } else if (t.name === "chip") draft.chips = checkedValues("chip");
    else return;
    syncItem();
  }

  /* Add-on close-up: a bigger photo, with Add / Remove right there. */
  const zoomDialog = $("#zoomDialog");
  let zoomInput = null;

  function openZoom(kind, id) {
    const x = (kind === "frosting" ? FROSTINGS : CHIPS).find((a) => a.id === id);
    const p = draft && getProduct(draft.productId);
    zoomInput = $(`input[name="${kind}"][value="${id}"]`, itemForm);
    if (!x || !p || !zoomInput) return;

    const img = $("#zoomImg");
    img.onerror = () => {
      img.onerror = null;
      img.src = x.image;
    };
    // Each add-on has a sharper `-large.webp` copy next to its thumbnail.
    img.src = x.image.replace(/\.webp$/, "-large.webp");
    img.alt = x.name + " on a brownie";
    $("#zoomKicker").textContent = kind === "frosting" ? "Frosting" : "Choco chips";
    $("#zoomName").textContent = x.name;
    $("#zoomType").textContent = x.type;
    $("#zoomNote").hidden = p.category !== "blondies";

    const price = kind === "frosting" ? frostingPrice(id, draft.weight) : chipUnit(draft.weight);
    const btn = $("#zoomToggle");
    btn.textContent = zoomInput.checked ? "Remove" : "Add · +" + inr(price);
    btn.className = "btn zoom__cta " + (zoomInput.checked ? "btn--outline" : "btn--add");
    openDialog(zoomDialog);
  }

  function toggleZoomed() {
    if (!zoomInput) return;
    zoomInput.checked = !zoomInput.checked;
    zoomInput.dispatchEvent(new Event("change", { bubbles: true }));
    closeDialog(zoomDialog);
  }

  /* Celebrations gallery: tap a photo to see it larger. */
  function enhanceGallery() {
    $$(".gallery figure").forEach((fig) => {
      const img = $("img", fig);
      const caption = $("figcaption", fig);
      if (!img || img.parentElement !== fig) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery__zoom";
      btn.setAttribute("aria-haspopup", "dialog");
      btn.setAttribute("aria-label", "View " + (caption ? caption.textContent : img.alt) + " larger");
      img.replaceWith(btn);
      btn.appendChild(img);
    });
  }

  function openLightbox(fig) {
    const img = $("img", fig);
    const caption = $("figcaption", fig);
    const big = $("#lightboxImg");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    $("#lightboxCaption").textContent = caption ? caption.textContent : "";
    openDialog($("#lightbox"));
  }

  function onItemSubmit(event) {
    event.preventDefault();
    if (!draft) return;
    const item = cleanItem(draft);
    if (!item) return;
    const editing = draft.editIndex !== null;
    if (editing) replaceLine(draft.editIndex, item);
    else addLine(item);
    saveState();
    refreshCart();
    closeDialog(itemSheet);
    bump();
    toast(editing ? "Item updated" : displayName(getProduct(item.productId)) + " added to your order");
  }

  /* ======================================================================
     11. CART SHEET  —  review, quantity, edit, checkout
     ====================================================================== */
  const cartSheet = $("#cartSheet");

  function lineHtml(item, i) {
    const p = getProduct(item.productId);
    const cat = getCategory(p.category);
    const names = (ids, list) => ids.map((id) => list.find((x) => x.id === id).name).join(", ");
    const extras = [];
    if (item.frostings.length) extras.push(`<li><span>Frosting</span>${names(item.frostings, FROSTINGS)}</li>`);
    if (item.chips.length) extras.push(`<li><span>Choco chips</span>${names(item.chips, CHIPS)}</li>`);
    if (item.message) extras.push(`<li><span>Message</span>&ldquo;${escapeHtml(item.message)}&rdquo;</li>`);
    return `
      <li class="line">
        <div class="line__media">${mediaHtml(p, "", "lazy")}</div>
        <div class="line__body">
          <div class="line__top">
            <div>
              <h3 class="line__name">${p.name}</h3>
              <p class="line__meta">${cat.single} · ${item.weight} · ${eggLabel(item)}</p>
            </div>
            <strong class="line__price">${inr(lineTotal(item))}</strong>
          </div>
          ${extras.length ? `<ul class="line__extras">${extras.join("")}</ul>` : ""}
          ${item.qty > 1 ? `<p class="line__each">${inr(unitPrice(item))} each</p>` : ""}
          <div class="line__bottom">
            <div class="qty qty--sm" role="group" aria-label="Quantity of ${p.name}">
              <button type="button" class="qty__btn" data-line-qty="-1" data-index="${i}" aria-label="Decrease quantity"${item.qty <= 1 ? " disabled" : ""}>&minus;</button>
              <span class="qty__value">${item.qty}</span>
              <button type="button" class="qty__btn" data-line-qty="1" data-index="${i}" aria-label="Increase quantity"${item.qty >= CONFIG.maxQty ? " disabled" : ""}>+</button>
            </div>
            <div class="line__actions">
              <button type="button" class="link-btn" data-line-edit="${i}">Edit</button>
              <button type="button" class="link-btn link-btn--danger" data-line-remove="${i}">Remove</button>
            </div>
          </div>
        </div>
      </li>`;
  }

  function renderCart() {
    const n = itemCount();
    const empty = state.cart.length === 0;
    $("#cartMeta").textContent = empty ? "No items yet" : n + (n === 1 ? " item" : " items");
    $("#custForm").hidden = empty;
    $("#cartFoot").hidden = empty;
    $("#cartTotal").textContent = inr(orderTotal());

    $("#cartBody").innerHTML = empty
      ? `<div class="cart-empty">
           <p class="cart-empty__title">Your order is empty</p>
           <p>Pick a cake, brownie or blondie to get started.</p>
           <button type="button" class="btn btn--primary" data-go-menu>Browse the Menu</button>
         </div>`
      : `<ul class="lines">${state.cart.map(lineHtml).join("")}</ul>
         <div class="cart-more">
           <button type="button" class="btn btn--ghost" data-go-menu>+ Add More Items</button>
           <button type="button" class="link-btn link-btn--danger" data-cart-clear>Clear Order</button>
         </div>
         <p class="cart-note">${CONFIG.deliveryShort}</p>
         <p class="cart-note">${CONFIG.beyondDeliveryMessage}</p>`;
    $("#custName").value = state.customer.name || "";
  }

  function openCart() {
    if (!state.cart.length) {
      goToCategory(activeCategory);
      toast("Pick a treat to start your order");
      return;
    }
    renderCart();
    setFieldError("");
    openDialog(cartSheet);
    $("#cartScroll").scrollTop = 0;
  }

  function onCartClick(event) {
    const qtyBtn = event.target.closest("[data-line-qty]");
    if (qtyBtn) {
      const i = Number(qtyBtn.dataset.index);
      const delta = Number(qtyBtn.dataset.lineQty);
      if (!state.cart[i]) return;
      state.cart[i].qty = clampQty(state.cart[i].qty + delta);
      saveState();
      refreshCart();
      const again = $(`[data-line-qty="${delta}"][data-index="${i}"]`, cartSheet);
      const other = $(`[data-line-qty="${-delta}"][data-index="${i}"]`, cartSheet);
      (again && !again.disabled ? again : other).focus();
      return;
    }
    const edit = event.target.closest("[data-line-edit]");
    if (edit) {
      const i = Number(edit.dataset.lineEdit);
      if (state.cart[i]) openItem(state.cart[i].productId, i);
      return;
    }
    const remove = event.target.closest("[data-line-remove]");
    if (remove) {
      state.cart.splice(Number(remove.dataset.lineRemove), 1);
      saveState();
      refreshCart();
      $(".sheet__close", cartSheet).focus();
      toast("Item removed");
      return;
    }
    if (event.target.closest("[data-cart-clear]")) {
      if (!window.confirm("Clear all items from your order?")) return;
      state.cart = [];
      saveState();
      refreshCart();
      toast("Order cleared");
    }
  }

  function setFieldError(message) {
    $("#custNameErr").textContent = message;
    $("#custName").classList.toggle("is-invalid", Boolean(message));
    $("#custName").setAttribute("aria-invalid", String(Boolean(message)));
  }

  function placeOrder() {
    if (!state.cart.length) return;
    const name = $("#custName").value.trim().slice(0, 60);
    state.customer.name = name;
    saveState();
    if (!name) {
      setFieldError("Please enter your name so we know who's ordering.");
      $("#custName").focus();
      return;
    }
    window.open(waUrl(buildOrderMessage()), "_blank", "noopener");
  }

  /* ======================================================================
     12. ORDER INDICATORS  —  badges, dock, per-card counts
     ====================================================================== */
  function refreshCart() {
    const n = itemCount();
    const total = orderTotal();
    $$("[data-cart-count]").forEach((badge) => {
      badge.hidden = n === 0;
      badge.textContent = n;
    });
    const dock = $("#dock");
    if (dock) dock.classList.toggle("has-items", n > 0);
    const dockLabel = $("#dockOrderLabel");
    if (dockLabel) dockLabel.textContent = n ? "View Order · " + inr(total) : "Order";
    $$("[data-open-cart]").forEach((btn) => {
      if (btn.classList.contains("header-cart") || btn.classList.contains("dock__item--order")) {
        btn.setAttribute("aria-label", n ? "View your order, " + n + (n === 1 ? " item, " : " items, ") + inr(total) : "View your order");
      }
    });
    $$("[data-product]").forEach((card) => {
      const count = state.cart
        .filter((item) => item.productId === card.dataset.product)
        .reduce((sum, item) => sum + item.qty, 0);
      const tag = $("[data-incart]", card);
      tag.hidden = count === 0;
      tag.textContent = count + " in order";
    });
    if (cartSheet.open) {
      if (state.cart.length) renderCart();
      else closeDialog(cartSheet);
    }
  }

  function bump() {
    $$("[data-cart-count]").forEach((badge) => {
      badge.classList.remove("is-bump");
      void badge.offsetWidth;
      badge.classList.add("is-bump");
    });
  }

  /* ======================================================================
     13. TOAST
     ====================================================================== */
  let toastTimer;
  function toast(message) {
    const t = $("#toast");
    if (!t) return;
    // Re-show the popover so it sits above any dialog opened since the last toast.
    if (typeof t.showPopover === "function") {
      if (t.matches(":popover-open")) t.hidePopover();
      t.showPopover();
    }
    t.textContent = message;
    t.classList.remove("is-show");
    void t.offsetWidth;
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-show"), 2600);
  }

  /* ======================================================================
     14. HEADER & NAV
     ====================================================================== */
  function closeNav() {
    const nav = $("#navLinks");
    const burger = $("#burger");
    if (!nav || !nav.classList.contains("is-open")) return;
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
  }

  function watchHeader() {
    const header = $("#header");
    if (!header) return;
    const setHeight = () =>
      document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
    setHeight();
    if ("ResizeObserver" in window) new ResizeObserver(setHeight).observe(header);
    else window.addEventListener("resize", setHeight);

    const catBar = $(".cat-bar");
    if (catBar) {
      const setCatHeight = () =>
        document.documentElement.style.setProperty("--cat-h", catBar.offsetHeight + "px");
      setCatHeight();
      if ("ResizeObserver" in window) new ResizeObserver(setCatHeight).observe(catBar);
      else window.addEventListener("resize", setCatHeight);
    }

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ======================================================================
     15. EVENTS
     ====================================================================== */
  function bindEvents() {
    // Document-level actions (buttons can be re-rendered at any time).
    document.addEventListener("click", (event) => {
      const t = event.target;

      const go = t.closest("[data-go-menu]");
      if (go) {
        event.preventDefault();
        goToCategory(activeCategory);
        return;
      }
      const catLink = t.closest("[data-category]");
      if (catLink) {
        event.preventDefault();
        goToCategory(catLink.dataset.category);
        return;
      }
      if (t.closest("[data-open-cart]")) {
        openCart();
        return;
      }
      const close = t.closest("[data-close-sheet]");
      if (close) {
        closeDialog(close.closest("dialog"));
        return;
      }
      if (t.closest("[data-reset]")) {
        if (!window.confirm("Clear your saved order and name from this device?")) return;
        state = defaultState();
        saveState();
        refreshCart();
        $("#custName").value = "";
        toast("Saved order cleared");
      }
    });

    // Product cards: the Add button or a tap anywhere on the card opens the item sheet.
    $("#catPanels").addEventListener("click", (event) => {
      const card = event.target.closest("[data-product]");
      if (card) openItem(card.dataset.product);
    });

    // Category tabs (click + arrow keys).
    const tabs = $("#catTabs");
    tabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-tab]");
      if (!tab) return;
      showCategory(tab.dataset.tab);
      const start = $("#menuStart");
      const headerH = $("#header").offsetHeight;
      if (start && start.getBoundingClientRect().top < headerH - 2) scrollToMenu();
    });
    tabs.addEventListener("keydown", (event) => {
      const list = $$(".cat-tab", tabs);
      const current = list.indexOf(document.activeElement);
      if (current < 0) return;
      let next = null;
      if (event.key === "ArrowRight") next = (current + 1) % list.length;
      else if (event.key === "ArrowLeft") next = (current - 1 + list.length) % list.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = list.length - 1;
      if (next === null) return;
      event.preventDefault();
      showCategory(list[next].dataset.tab);
      list[next].focus();
    });

    // Item sheet.
    itemForm.addEventListener("change", onItemChange);
    itemForm.addEventListener("input", (event) => {
      if (draft && event.target.name === "message") {
        draft.message = event.target.value;
        syncItem();
      }
    });
    itemForm.addEventListener("click", (event) => {
      const zoom = event.target.closest("[data-zoom]");
      if (zoom) {
        event.preventDefault();
        openZoom(zoom.dataset.zoom, zoom.dataset.zoomId);
        return;
      }
      const btn = event.target.closest("[data-item-qty]");
      if (!btn || !draft) return;
      draft.qty = clampQty(draft.qty + Number(btn.dataset.itemQty));
      syncItem();
    });
    itemForm.addEventListener("submit", onItemSubmit);
    $("#zoomToggle").addEventListener("click", toggleZoomed);

    const gallery = $(".gallery");
    if (gallery) {
      gallery.addEventListener("click", (event) => {
        const btn = event.target.closest(".gallery__zoom");
        if (btn) openLightbox(btn.closest("figure"));
      });
    }

    // Cart sheet.
    cartSheet.addEventListener("click", onCartClick);
    $("#placeOrder").addEventListener("click", placeOrder);
    $("#custForm").addEventListener("submit", (event) => {
      event.preventDefault();
      placeOrder();
    });
    $("#custName").addEventListener("input", (event) => {
      state.customer.name = event.target.value.slice(0, 60);
      saveState();
      setFieldError("");
    });

    // Every dialog: close on backdrop tap, tidy up on close.
    $$("dialog").forEach((dialog) => {
      dialog.addEventListener("close", onDialogClose);
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeDialog(dialog);
      });
    });

    // Mobile nav.
    const burger = $("#burger");
    const nav = $("#navLinks");
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", closeNav));
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      closeNav();
      // Some embedded browsers never fire the native dialog cancel, so close the top sheet here.
      const top = dialogStack[dialogStack.length - 1];
      if (top && top.open) {
        event.preventDefault();
        closeDialog(top);
      }
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest("#navLinks, #burger")) closeNav();
    });

    // Broken photo → branded placeholder.
    document.addEventListener(
      "error",
      (event) => {
        const img = event.target;
        if (!(img instanceof HTMLImageElement) || !img.dataset.fb || img.dataset.fbDone) return;
        img.dataset.fbDone = "1";
        img.src = placeholder(img.dataset.fb, img.dataset.tone || "#4a2c1a");
      },
      true
    );
  }

  /* ======================================================================
     16. INIT
     ====================================================================== */
  function injectStatic() {
    $$("[data-delivery-msg]").forEach((el) => (el.textContent = CONFIG.deliveryMessage));
    $$("[data-beyond-delivery-msg]").forEach((el) => (el.textContent = CONFIG.beyondDeliveryMessage));
    $$("[data-enquiry]").forEach((a) => (a.href = waUrl(ENQUIRY_MESSAGE)));
    $$("[data-custom-enquiry]").forEach((a) => (a.href = waUrl(CUSTOM_ENQUIRY_MESSAGE)));
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  function init() {
    injectStatic();
    renderPicks();
    renderTabs();
    renderPanels();
    renderSoon();
    enhanceGallery();
    watchHeader();
    bindEvents();

    // Shareable links such as …/#cakes open that tab.
    const linked = getCategory(decodeURIComponent(location.hash.slice(1)));
    const deepLinked = linked && linked.status === "available";
    showCategory(deepLinked ? linked.id : activeCategory);
    refreshCart();
    if (deepLinked) requestAnimationFrame(() => scrollToMenu());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

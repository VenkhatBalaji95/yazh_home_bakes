# Yazh Haven Bakes — Cakes, Brownies & Blondies Ordering Website

A premium, mobile-first, **fully static** website for **Yazh Haven Bakes**
(Medavakkam, Chennai). Customers browse cakes, brownies and blondies, choose a
size and egg or eggless, customise (brownie frostings and choco chips, a free
message on cakes), review their order and send it via **WhatsApp**. Built with
**HTML5, CSS3 and vanilla JavaScript** — no frameworks, no backend. Deploys
cleanly on **GitHub Pages**.

> _Happiness in Every Bite._

---

## ✨ Features

- Mobile-first design: phone styles are the base, with tablet (600px / 700px)
  and desktop (1000px) layers on top.
- **Category quick picks** in the hero and a **sticky category tab bar**
  (Brownies · Cakes · Blondies) with a live “from ₹” price for each.
- Shareable deep links: `…/#cakes`, `…/#brownies` and `…/#blondies` open that tab.
- **Brownies** (8): 250g / 500g / 1kg, egg or eggless at the same price, optional
  frostings and choco chips priced by weight (chips unlock once a frosting is chosen).
- **Cakes** (9): 500g / 1kg, egg or eggless (eggless is ₹50 extra for 500g and
  ₹100 extra for 1kg), optional free
  message on the cake (up to 30 characters).
- **Blondies**: Golden Melt Blondie, 250g / 500g / 1kg, egg or eggless, with the same
  optional frostings and choco chips as brownies.
- Online sizes go up to 1kg, but any size (2kg, 4kg and more) can be ordered on
  request: the menu, category chips and every customise sheet say so, and the
  sheet has an **Ask on WhatsApp** link with a pre-filled bigger-size message.
- One **customise sheet** per item (bottom sheet on phones, centred dialog on
  desktop) with a live price, quantity stepper and **With Egg** selected by default.
- **Order review** with quantity steppers, Edit, Remove and Clear Order
  (with confirmation). Identical items merge into one line.
- On phones, the bottom dock turns into a **View Order · ₹total** bar once
  something is added; tablets and desktops get a header **Your Order** button.
- The phone **Back** button closes an open sheet instead of leaving the site.
- Celebrations gallery, Coming Soon (Cookies, Ice Creams)
  with WhatsApp “Notify me”, delivery table and contact details.
- WhatsApp checkout message built with `encodeURIComponent()`; only the
  customer's name is required.
- Orders persist across refreshes via `localStorage` (orders saved by the
  previous version of the site are migrated automatically).
- Optimised WebP images, graceful image fallbacks, keyboard and screen-reader
  friendly controls, and reduced-motion support.

---

## 📁 Project structure

```
yazh_home_bakes/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js        # config, product data, order state, WhatsApp logic
├── assets/
│   ├── images/
│   │   ├── brownies/        # brownie photos
│   │   ├── cakes/           # cake photos
│   │   ├── blondies/        # blondie photo
│   │   ├── celebrations/    # celebration gallery photos
│   │   ├── frostings/       # frosting-on-brownie photos
│   │   └── chips/           # choco-chip photos
│   └── logo/                # logo, favicon, home-screen icon, og-image
└── README.md
```

---

## 🔧 1. Add your WhatsApp number (required)

Open `js/script.js` and edit the `CONFIG` block at the top:

```js
const CONFIG = {
  // country code + number, digits only. India example: 919876543210
  whatsappNumber: "910000000000",   // ← REPLACE THIS
  ...
};
```

All WhatsApp links (enquiry button, floating button, Place Order) use this one
value.

## 🖼️ 2. Replace the photographs

- Brownie photos → `assets/images/brownies/` (the site uses the `.webp` files)
- Cake photos → `assets/images/cakes/` (720×900 WebP)
- Blondie photo → `assets/images/blondies/` (720×900 WebP)
- Celebration gallery → `assets/images/celebrations/` (720×900 WebP, listed in `index.html`)
- Frosting / choco-chip images → `assets/images/frostings/`, `assets/images/chips/`

To change a product photo, edit its `image` value in `js/script.js`. A product
without an `image` can use `art` (an illustration in `ART`) instead.
If a photo is missing, an on-brand placeholder is shown, so nothing breaks.

**Photo tips:** keep phone-friendly sizes (about 700–800px wide, WebP,
under ~80 KB). Cake cards crop to a square around the lower-middle of the photo,
so keep the cake centred with a little space above it.

## 💰 3. Edit products, prices & text (optional)

Everything is centralised in `js/script.js`:

- `CATEGORIES` — menu categories. `status: "available"` gives a menu tab and
  ordering (Brownies, Cakes, Blondies); `"coming-soon"` shows a Coming Soon
  card with a WhatsApp “Notify me” link (Cookies, Ice Creams). To launch
  Cookies later, set its status to `"available"` and add its products.
  `addons: true` enables frostings/chips; `message: true` enables the cake message.
- `PRODUCTS` — name, description, `prices` per size (the first size is the
  default), image path and an optional `flag` (e.g. `"Signature"`, `"Premium"`).
- `PRODUCT_GROUPS` — sub-headings inside a category (used for the two brownie ranges).
- `FROSTINGS`, `CHIPS` — brownie add-on options (names, images).
- `CONFIG.frostingPrices`, `CONFIG.chipPrices` — add-on price per item by brownie
  weight (frosting ₹50 / ₹100 / ₹200, chips ₹5 / ₹10 / ₹20 for 250g / 500g / 1kg).
- `CONFIG.cakeMessageMax`, `CONFIG.maxQty` — cake message length and quantity limit.
- `CONFIG.deliveryMessage`, `CONFIG.deliveryShort`, `CONFIG.beyondDeliveryMessage` — the delivery policy text (full, short and beyond 20 km).

All totals are computed from one central order state, so prices stay consistent
on every screen.

**After editing CSS or JS**, bump the `?v=` number on the `style.css` and
`script.js` links in `index.html` (e.g. `?v=2` → `?v=3`) so visitors' browsers
load the new version instead of a cached copy.

---

## 🧪 Test locally

Use any static server from the project root:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` directly in a browser.

**Quick checklist**

1. Hero quick picks and the tab bar switch between Brownies, Cakes and Blondies.
2. Brownies show 250g / 500g / 1kg; cakes show 500g / 1kg; the blondie shows 500g.
3. Tapping a card or **Add** opens the customise sheet with **With Egg** selected.
4. Brownie choco chips appear only after a frosting is chosen.
5. Example: Fudge Classic 500g (₹500) + Midnight & Snowfall ganache (₹200) +
   Midnight Bites chips (₹10) → **₹710**.
6. Example: Black Forest 1kg (₹750) × 2 with a message → **₹1,500**.
7. The phone dock shows **View Order · ₹total**; the order review supports
   quantity, Edit, Remove and Clear Order.
8. The customer name is required before WhatsApp opens.
9. Refreshing keeps the order; the phone Back button closes open sheets.
10. No horizontal scrolling from 320px upwards.

---

## 🚀 Deploy to GitHub Pages

1. Create a GitHub repository (e.g. `yazh-home-bakes`) and push these files to
   the `main` branch root.
   ```bash
   git add .
  git commit -m "Yazh Haven Bakes website"
   git push origin main
   ```
2. On GitHub: **Settings → Pages → Build and deployment**.
3. Source: **Deploy from a branch**. Branch: **main**, folder: **/ (root)**.
4. Save. Your site publishes at
   `https://venkhatbalaji95.github.io/yazh_home_bakes/`.
5. Update the `og:url` / `canonical` URLs in `index.html` to match.

---

## 🔒 Privacy

Customer details are only used to build the WhatsApp message on the customer's
own device. Nothing is sent to any external server by this website. The customer
always taps **Send** manually in WhatsApp — orders are never placed automatically.

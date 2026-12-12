"use strict";
const navToggleIcon = document.querySelector(".nav-toggle__icon");
const images = document.querySelectorAll(".reference__img");
const aboutSection = document.querySelector(".reference-photo");
const list = document.querySelector(".list");
const shoppingCart = document.querySelector(".shopping");
const shoppingCountEl = document.querySelector(".shopping__text");
const cardtab = document.querySelector(".cardtab");
const btnClose = document.querySelector(".btn-close");
const menuListItems = document.querySelectorAll(".list__item");
const cartTotalPriceEl = document.querySelector(".cardtab-total__price");

// ===== Header: mobile menu =====
function setMenu(open) {
  navToggleIcon.classList.toggle("nav-toggle__icon--open", open);
  list.classList.toggle("list--show", open);
  navToggleIcon.setAttribute("aria-expanded", open);
}
navToggleIcon.addEventListener("click", () => {
  setMenu(!list.classList.contains("list--show"));
});
list.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

// ===== Header: hotspots and featured card =====
const hotspots = document.querySelectorAll(".hotspot");
const featuredCard = document.querySelector(".featured");
const featuredName = document.querySelector(".featured__name");
const featuredPrice = document.querySelector(".featured__price");
const featuredAdd = document.querySelector(".featured__add");

hotspots.forEach((spot) => {
  spot.addEventListener("click", () => {
    hotspots.forEach((item) => {
      const active = item === spot;
      item.classList.toggle("hotspot--active", active);
      item.setAttribute("aria-pressed", active);
    });
    featuredCard.classList.remove("is-changing");
    void featuredCard.offsetWidth;
    featuredCard.classList.add("is-changing");
    featuredName.textContent = spot.dataset.name;
    featuredPrice.textContent = `$${spot.dataset.price}`;
  });
});

featuredAdd.addEventListener("click", () => {
  const { name, price, img } =
    document.querySelector(".hotspot--active").dataset;
  addPlantToCart(
    { title: name, price: Number(price), img },
    { rect: featuredAdd.getBoundingClientRect() },
  );
});

// ===== Header: signup note =====
const signupNote = document.querySelector(".signup-note");
document.querySelectorAll(".js-signup").forEach((btn) => {
  btn.addEventListener("click", () => signupNote.showModal());
});

// ===== Header: search products =====
const searchForm = document.querySelector(".header-content-box");
const searchInput = document.querySelector(".header-content-box__input");
const productCards = document.querySelectorAll(".product-card__box");
const searchEmpty = document.createElement("p");
searchEmpty.className = "search-empty";
searchEmpty.setAttribute("role", "status");
searchEmpty.hidden = true;
document.querySelector(".product-card-wrapper").append(searchEmpty);

function filterProducts() {
  const query = searchInput.value.trim().toLowerCase();
  let found = 0;

  productCards.forEach((card) => {
    const title = card.querySelector(".product-card__box__title").textContent;
    card.hidden = !title.toLowerCase().includes(query);
    if (!card.hidden) found++;
  });

  searchEmpty.hidden = found > 0;
  searchEmpty.textContent = found ? "" : `No plant found for "${query}".`;
}

searchInput.addEventListener("input", filterProducts);
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  filterProducts();
  document.querySelector(".shop").scrollIntoView({ behavior: "smooth" });
});

// ===== Reference: expanding panels =====
aboutSection.addEventListener("click", (e) => {
  const panel = e.target.closest(".reference__img");
  if (!panel || panel.classList.contains("active")) return;
  images.forEach((item) => {
    const isActive = item === panel;
    item.classList.toggle("active", isActive);
    item.setAttribute("aria-expanded", isActive);
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        aboutSection.classList.add("show");
        observer.unobserve(aboutSection); // run once
      }
    });
  },
  {
    threshold: 0.25, // a quarter of the gallery is visible
  },
);

observer.observe(aboutSection);

// ===== Cart =====
const CART_KEY = "myShoppingCart";
const TRASH_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg>';

const listCard = document.querySelector(".listcard");
const cartPanel = document.querySelector(".cardtab__panel");
const cartCountBadge = document.querySelector(".cardtab__count");
const cartEmpty = document.querySelector(".cardtab-empty");
const cartSummary = document.querySelector(".cartab-bottom");
const cartSubtotalEl = document.querySelector(".cardtab-line__value--subtotal");
let cartOpener = null;
let cart = loadCart();

function isValidCartItem(item) {
  return (
    item &&
    typeof item.title === "string" &&
    typeof item.img === "string" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    Number.isInteger(item.qty) &&
    item.qty > 0
  );
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved.filter(isValidCartItem) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Storage can be full or blocked. The cart still works for this visit.
  }
}

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function createCartButton(className, action, label, text) {
  const button = createEl("button", className, text);
  button.type = "button";
  button.dataset.action = action;
  button.setAttribute("aria-label", label);
  return button;
}

function createCartItem(item, index) {
  const row = createEl("li", "item");
  row.dataset.index = index;

  const photo = createEl("div", "item__photo");
  const img = createEl("img", "listcard__img");
  img.src = item.img;
  img.alt = "";
  photo.append(img);

  const remove = createCartButton(
    "btn-card-close",
    "remove",
    `Remove ${item.title} from cart`,
  );
  remove.innerHTML = TRASH_ICON;
  const top = createEl("div", "item__top");
  top.append(createEl("h3", "name", item.title), remove);

  const quantity = createEl("div", "quantity");
  quantity.setAttribute("role", "group");
  quantity.setAttribute("aria-label", `Quantity of ${item.title}`);
  quantity.append(
    createCartButton(
      "minus",
      "minus",
      `Decrease quantity of ${item.title}`,
      "−",
    ),
    createEl("span", "quantity__text", item.qty),
    createCartButton("plus", "plus", `Increase quantity of ${item.title}`, "+"),
  );
  const bottom = createEl("div", "item__bottom");
  bottom.append(
    createEl("p", "total-price", formatPrice(item.price * item.qty)),
    quantity,
  );

  const body = createEl("div", "item__body");
  body.append(top, bottom);
  row.append(photo, body);
  return row;
}

function renderCart() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const isEmpty = cart.length === 0;

  listCard.replaceChildren(...cart.map(createCartItem));
  cartEmpty.hidden = !isEmpty;
  cartSummary.hidden = isEmpty;
  cartCountBadge.hidden = isEmpty;
  cartCountBadge.textContent = totalQty;
  shoppingCountEl.textContent = totalQty;
  shoppingCart.setAttribute(
    "aria-label",
    `Open shopping cart, ${totalQty} ${totalQty === 1 ? "item" : "items"}`,
  );
  cartSubtotalEl.textContent = formatPrice(total);
  cartTotalPriceEl.textContent = formatPrice(total);
}

function updateCart() {
  saveCart();
  renderCart();
}

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);
const FLY_DURATION = 520;
const cartStatus = document.querySelector(".cart-status");

// Tells the user something was added, without opening the cart.
function pulseCartIcon() {
  shoppingCart.classList.remove("pulse");
  void shoppingCart.offsetWidth;
  shoppingCart.classList.add("pulse");
}
shoppingCart.addEventListener("animationend", (e) => {
  if (e.animationName === "cart-ring") shoppingCart.classList.remove("pulse");
});

// Screen readers hear what happened, since the cart no longer opens by itself.
function announceAdded(title) {
  cartStatus.textContent = "";
  requestAnimationFrame(() => {
    cartStatus.textContent = `${title} added to cart`;
  });
}

// Flies a copy of the plant photo to the cart icon. The icon position is read
// on every frame, so the flight stays correct while the page scrolls.
function flyToCart(src, fromRect) {
  const size = Math.max(48, Math.min(fromRect.width, fromRect.height, 140));
  const fly = document.createElement("img");
  fly.className = "fly-to-cart";
  fly.src = src;
  fly.alt = "";
  fly.style.width = `${size}px`;
  fly.style.height = `${size}px`;
  document.body.append(fly);

  const startX = fromRect.left + fromRect.width / 2;
  const startY = fromRect.top + fromRect.height / 2;
  const startTime = performance.now();

  const finish = () => {
    fly.remove();
    pulseCartIcon();
  };

  function frame(now) {
    const t = Math.min((now - startTime) / FLY_DURATION, 1);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const to = shoppingCart.getBoundingClientRect();
    const x = startX + (to.left + to.width / 2 - startX) * ease;
    const y =
      startY +
      (to.top + to.height / 2 - startY) * ease -
      Math.sin(Math.PI * ease) * 60;

    fly.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0) scale(${1 - 0.75 * ease})`;
    fly.style.opacity = t > 0.8 ? (1 - t) / 0.2 : 1;

    if (t < 1) requestAnimationFrame(frame);
    else finish();
  }
  requestAnimationFrame(frame);

  // Background tabs pause animation frames, so make sure nothing gets stuck.
  setTimeout(() => {
    if (fly.isConnected) finish();
  }, FLY_DURATION + 200);
}

// Shared by the header, the catalog and the product cards. The cart never opens
// by itself: the photo flies to the icon and the icon pulses, then the user
// opens the cart with a click.
// source.rect: where the photo starts flying from. source.scroll: also scroll
// smoothly up to the cart icon (used by the product cards).
function addPlantToCart({ title, price, img }, source = {}) {
  const exist = cart.find((item) => item.title === title);
  if (exist) exist.qty++;
  else cart.push({ title, price, img, qty: 1 });
  updateCart();
  announceAdded(title);

  if (prefersReducedMotion.matches || !source.rect) {
    pulseCartIcon();
    return;
  }
  if (source.scroll) {
    shoppingCart.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  flyToCart(img, source.rect);
}

function openCart() {
  if (cardtab.classList.contains("cardtab--show")) return;
  cartOpener = document.activeElement;
  cardtab.classList.add("cardtab--show");
  shoppingCart.setAttribute("aria-expanded", "true");
  cartPanel.querySelector(".btn-close").focus({ preventScroll: true });
}

function closeCart({ restoreFocus = true } = {}) {
  cardtab.classList.remove("cardtab--show");
  shoppingCart.setAttribute("aria-expanded", "false");
  if (restoreFocus && cartOpener && cartOpener.isConnected) cartOpener.focus();
  cartOpener = null;
}

shoppingCart.addEventListener("click", () => {
  if (cardtab.classList.contains("cardtab--show")) closeCart();
  else openCart();
});

cardtab.addEventListener("click", (e) => {
  const closer = e.target.closest("[data-cart-close]");
  if (closer) closeCart({ restoreFocus: closer.tagName !== "A" });
});

listCard.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;
  const index = Number(button.closest(".item").dataset.index);
  const item = cart[index];
  if (!item) return;
  const { action } = button.dataset;

  if (action === "plus") item.qty++;
  else if (action === "minus") item.qty--;
  else if (action === "remove") item.qty = 0;
  if (item.qty <= 0) cart.splice(index, 1);
  updateCart();

  // Rendering replaces the buttons, so give keyboard focus back.
  const next =
    listCard.querySelector(
      `.item[data-index="${index}"] [data-action="${action}"]`,
    ) ||
    listCard.querySelector(
      `.item[data-index="${index}"] [data-action="remove"]`,
    ) ||
    cartPanel.querySelector(".btn-close");
  next.focus();
});

document.addEventListener("keydown", (e) => {
  if (!cardtab.classList.contains("cardtab--show")) return;
  if (e.key === "Escape") {
    e.stopImmediatePropagation();
    closeCart();
  } else if (e.key === "Tab") {
    const items = [...cartPanel.querySelectorAll("button, a[href]")].filter(
      (el) => el.offsetParent !== null,
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// Product cards: one listener for all "add" icons.
document.querySelector(".product-card").addEventListener("click", (e) => {
  const addButton = e.target.closest(".product-card__box__price__icon");
  if (!addButton) return;
  const card = addButton.closest(".product-card__box");
  const priceText = card.querySelector(
    ".product-card__box__price__text",
  ).textContent;
  const photo = card.querySelector(".product-card__box__img");
  addPlantToCart(
    {
      title: card.querySelector(".product-card__box__title").textContent.trim(),
      price: parseFloat(priceText.replace("$", "")),
      img: photo.getAttribute("src"),
    },
    { rect: photo.getBoundingClientRect(), scroll: true },
  );
});

renderCart();

// ===== Navigation: smooth scroll and active link =====
const spySections = [...document.querySelectorAll("main > section")];
let spyTops = [];
let spyTicking = false;
let activeNavItem = document.querySelector(".list__item--active");

menuListItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    const target = item.dataset.section
      ? document.getElementById(item.dataset.section)
      : null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// Section positions are measured once (and on resize), not on every scroll.
function measureSections() {
  spyTops = spySections.map(
    (section) => section.getBoundingClientRect().top + window.scrollY - 200,
  );
  updateActiveMenuItem();
}

function updateActiveMenuItem() {
  let current = "";
  spySections.forEach((section, i) => {
    if (window.scrollY >= spyTops[i]) current = section.id;
  });

  // The services block has no id, so it counts as Home.
  const next = [...menuListItems].find(
    (item) => item.dataset.section === current,
  );
  if (!next || next === activeNavItem) return;
  if (activeNavItem) activeNavItem.classList.remove("list__item--active");
  next.classList.add("list__item--active");
  activeNavItem = next;
}

window.addEventListener(
  "scroll",
  () => {
    if (spyTicking) return;
    spyTicking = true;
    requestAnimationFrame(() => {
      spyTicking = false;
      updateActiveMenuItem();
    });
  },
  { passive: true },
);
window.addEventListener("resize", measureSections);
window.addEventListener("load", measureSections);
if (document.fonts) document.fonts.ready.then(measureSections);
measureSections();

// ===== Pause header animations when it is off screen =====
const headerEl = document.querySelector(".header");
if (headerEl && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    headerEl.classList.toggle("header--offscreen", !entry.isIntersecting);
  }).observe(headerEl);
}

// ===== Catalog: See all collection =====
const PLANTS = [
  {
    title: "Philodendron",
    price: 65,
    img: "./images/plant.png",
    tags: ["low-light", "easy"],
  },
  {
    title: "Peace Lily",
    price: 35,
    img: "./images/peace-lily-plant.png",
    tags: ["low-light"],
  },
  {
    title: "Snake Plant",
    price: 20,
    img: "./images/snake-plant.png",
    tags: ["low-light", "easy"],
  },
  {
    title: "ZZ Plant",
    price: 42,
    img: "./images/zz-plant.png",
    tags: ["low-light", "easy"],
  },
  {
    title: "Monstera",
    price: 55,
    img: "./images/plants/monstera.webp",
    tags: ["low-light"],
  },
  {
    title: "Calathea",
    price: 38,
    img: "./images/plants/calathea.webp",
    tags: ["low-light"],
  },
  {
    title: "Aloe Vera",
    price: 18,
    img: "./images/plants/aloe-vera.webp",
    tags: ["bright", "easy"],
  },
  {
    title: "Jade Plant",
    price: 24,
    img: "./images/plants/jade-plant.webp",
    tags: ["bright", "easy"],
  },
  {
    title: "Fiddle Leaf Fig",
    price: 70,
    img: "./images/plants/fiddle-leaf-fig.webp",
    tags: ["bright"],
  },
  {
    title: "Barrel Cactus",
    price: 15,
    img: "./images/plants/barrel-cactus.webp",
    tags: ["bright", "easy"],
  },
  {
    title: "Rubber Plant",
    price: 48,
    img: "./images/plants/rubber-plant.webp",
    tags: ["bright", "easy"],
  },
  {
    title: "Spider Plant",
    price: 22,
    img: "./images/plants/spider-plant.webp",
    tags: ["easy"],
  },
];
const TAG_LABELS = {
  "low-light": "Low light",
  bright: "Bright light",
  easy: "Easy care",
};

const catalog = document.querySelector(".catalog");
const catalogGrid = catalog.querySelector(".catalog__grid");
const catalogCount = catalog.querySelector(".catalog__count");
const catalogChips = catalog.querySelectorAll(".catalog__chip");
const openCatalogBtn = document.querySelector(".product-cpation__btn");
let catalogOpener = null;
let catalogTimer = null;

const catalogCardCache = new Map();

function createCatalogCard(plant) {
  if (catalogCardCache.has(plant.title))
    return catalogCardCache.get(plant.title);
  const card = document.createElement("article");
  card.className = "catalog-card";

  const photo = document.createElement("div");
  photo.className = "catalog-card__photo";
  const img = document.createElement("img");
  img.src = plant.img;
  img.alt = `${plant.title} in a pot`;
  img.decoding = "async";
  photo.append(img);

  const title = document.createElement("h3");
  title.className = "catalog-card__title";
  title.textContent = plant.title;

  const meta = document.createElement("p");
  meta.className = "catalog-card__meta";
  meta.textContent = plant.tags.map((tag) => TAG_LABELS[tag]).join(" · ");

  const price = document.createElement("span");
  price.className = "catalog-card__price";
  price.textContent = `$${plant.price.toFixed(2)}`;

  const add = document.createElement("button");
  add.type = "button";
  add.className = "catalog-card__add";
  add.setAttribute("aria-label", `Add ${plant.title} to cart`);
  add.textContent = "+";
  add.addEventListener("click", () => {
    addPlantToCart(plant, { rect: img.getBoundingClientRect() });
    add.classList.add("catalog-card__add--done");
    setTimeout(() => add.classList.remove("catalog-card__add--done"), 900);
  });

  const bottom = document.createElement("div");
  bottom.className = "catalog-card__bottom";
  bottom.append(price, add);

  const body = document.createElement("div");
  body.className = "catalog-card__body";
  body.append(title, meta, bottom);

  card.append(photo, body);
  catalogCardCache.set(plant.title, card);
  return card;
}

function renderCatalog(filter = "all") {
  const list = PLANTS.filter(
    (p) => filter === "all" || p.tags.includes(filter),
  );
  catalogGrid.replaceChildren(...list.map(createCatalogCard));
  catalogGrid.scrollTop = 0;
  catalogCount.textContent = `${list.length} plants`;
  catalogChips.forEach((chip) => {
    const active = chip.dataset.filter === filter;
    chip.classList.toggle("catalog__chip--active", active);
    chip.setAttribute("aria-pressed", active);
  });
}

function openCatalog() {
  clearTimeout(catalogTimer);
  catalogOpener = document.activeElement;
  renderCatalog();
  catalog.hidden = false;
  document.documentElement.classList.add("no-scroll");
  requestAnimationFrame(() => catalog.classList.add("catalog--open"));
  catalog.querySelector(".catalog__close").focus();
}

function closeCatalog() {
  catalog.classList.remove("catalog--open");
  document.documentElement.classList.remove("no-scroll");
  catalogTimer = setTimeout(() => (catalog.hidden = true), 250);
  if (catalogOpener) catalogOpener.focus();
}

openCatalogBtn.addEventListener("click", openCatalog);

// Warm up cards and images while the browser is idle, so opening is instant.
const warmCatalog = () => PLANTS.forEach(createCatalogCard);
if ("requestIdleCallback" in window)
  requestIdleCallback(warmCatalog, { timeout: 3000 });
else setTimeout(warmCatalog, 1500);
openCatalogBtn.addEventListener(
  "pointerenter",
  () => PLANTS.forEach(createCatalogCard),
  { once: true },
);
catalog.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) closeCatalog();
  const chip = e.target.closest(".catalog__chip");
  if (chip) renderCatalog(chip.dataset.filter);
});
document.addEventListener("keydown", (e) => {
  if (catalog.hidden) return;
  if (e.key === "Escape" && !cardtab.classList.contains("cardtab--show")) {
    closeCatalog();
  }
  if (e.key === "Tab") {
    const items = [...catalog.querySelectorAll("button")];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// ===== Protect: fade slider =====
const protectSlider = document.querySelector(".Protect-slider");

if (protectSlider) {
  const slides = protectSlider.querySelectorAll(".Protect-slider__slide");
  const dots = protectSlider.querySelectorAll(".Protect-slider__dot");
  const AUTOPLAY_DELAY = 5000;
  const SWIPE_DISTANCE = 40;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentSlide = 0;
  let autoplayTimer = null;
  let autoplayStopped = reduceMotion.matches;
  let isHovered = false;
  let isVisible = true;
  let swipeStartX = null;

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const isActive = i === currentSlide;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });
    dots.forEach((dot, i) => {
      const isActive = i === currentSlide;
      dot.classList.toggle("is-active", isActive);
      if (isActive) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function clearAutoplay() {
    clearInterval(autoplayTimer);
    autoplayTimer = null;
  }

  function updateAutoplay() {
    clearAutoplay();
    if (autoplayStopped || isHovered || !isVisible || document.hidden) return;
    autoplayTimer = setInterval(
      () => showSlide(currentSlide + 1),
      AUTOPLAY_DELAY,
    );
  }

  // Manual use stops autoplay for good.
  function goTo(index) {
    autoplayStopped = true;
    clearAutoplay();
    showSlide(index);
  }

  protectSlider.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.slideDir)
      goTo(currentSlide + Number(button.dataset.slideDir));
    else if (button.classList.contains("Protect-slider__dot"))
      goTo([...dots].indexOf(button));
  });

  protectSlider.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goTo(currentSlide + 1);
    else if (e.key === "ArrowLeft") goTo(currentSlide - 1);
  });

  protectSlider.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    swipeStartX = e.clientX;
  });
  protectSlider.addEventListener("pointerup", (e) => {
    if (swipeStartX === null) return;
    const distance = e.clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(distance) >= SWIPE_DISTANCE)
      goTo(currentSlide + (distance < 0 ? 1 : -1));
  });
  protectSlider.addEventListener("pointercancel", () => (swipeStartX = null));

  protectSlider.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    isHovered = true;
    updateAutoplay();
  });
  protectSlider.addEventListener("pointerleave", () => {
    isHovered = false;
    swipeStartX = null;
    updateAutoplay();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        updateAutoplay();
      },
      { threshold: 0.3 },
    ).observe(protectSlider);
  }
  document.addEventListener("visibilitychange", updateAutoplay);

  showSlide(0);
  updateAutoplay();
}

// ===== Footer: newsletter form =====
const newsletterForm = document.querySelector(".footer-newslatter__box");
const newsletterStatus = document.querySelector(".footer-newslatter__status");

if (newsletterForm && newsletterStatus) {
  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    newsletterStatus.textContent = "Thanks! You're on the list.";
    newsletterForm.reset();
  });
}

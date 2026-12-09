"use strict";
const navToggleIcon = document.querySelector(".nav-toggle__icon");
const images = document.querySelectorAll(".reference__img");
const aboutSection = document.querySelector(".reference-photo");
const list = document.querySelector(".list");
const shoppingCart = document.querySelector(".shopping");
const shoppingCountEl = document.querySelector(".shopping__text");
const cardtab = document.querySelector(".cardtab");
const btnClose = document.querySelector(".btn-close");
const aboutUsImage = document.querySelectorAll(".aboutus__img__title");
const menuListItems = document.querySelectorAll(".list__item");
const sections = document.querySelectorAll("main > section");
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
  addPlantToCart({ title: name, price: Number(price), img });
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
        observer.unobserve(aboutSection); // فقط یک بار اجرا شود
      }
    });
  },
  {
    threshold: 0.5, // 30٪ بخش دیده شود
  },
);

observer.observe(aboutSection);

shoppingCart.addEventListener("click", function () {
  cardtab.classList.toggle("cardtab--show");
});
btnClose.addEventListener("click", function () {
  cardtab.classList.remove("cardtab--show");
});
// ===== Selectors =====
const addToCartBtns = document.querySelectorAll(
  ".product-card__box__price__icon",
);
const cartTab = document.querySelector(".cardtab");
const closeCartBtn = document.querySelector(".btn-close");
const listCard = document.querySelector(".listcard");
const cartCount = document.querySelector(".shopping__text");

// ===== State =====
let cart = [];

// ===== Open / Close Cart =====
function openCart() {
  cartTab.classList.add("active");
}

function closeCart() {
  cartTab.classList.remove("active");
}

closeCartBtn.addEventListener("click", closeCart);

// ===== Add to Cart =====
addToCartBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".product-card__box");

    const title = card.querySelector(".product-card__box__title").innerText;

    const priceText = card.querySelector(
      ".product-card__box__price__text",
    ).innerText;

    const price = parseFloat(priceText.replace("$", ""));
    const img = card.querySelector(".product-card__box__img").src;

    addItem(title, price, img);
    openCart();
    scrollToCartIcon();
  });
});

// ===== Add Item Logic =====
function addItem(title, price, img) {
  const exist = cart.find((item) => item.title === title);

  if (exist) {
    exist.qty++;
  } else {
    cart.push({
      title,
      price,
      img,
      qty: 1,
    });
  }

  renderCart();
}

// ===== Render Cart =====
function renderCart() {
  listCard.innerHTML = "";
  let totalQty = 0;

  cart.forEach((item, index) => {
    totalQty += item.qty;

    listCard.innerHTML += `
      <div class="item">
        <div class="image">
          <img src="${item.img}" class="listcard__img">
        </div>

        <h3 class="name">${item.title}</h3>
        <p class="total-price">$${(item.price * item.qty).toFixed(2)}</p>

        <div class="quantity">
          <span class="minus" data-index="${index}">-</span>
          <span class="quantity__text">${item.qty}</span>
          <span class="plus" data-index="${index}">+</span>
        </div>

        <button class="btn-card-close" data-index="${index}"><i class="bi bi-trash"></i></button>
      </div>
    `;
  });

  cartCount.innerText = totalQty;
  updateTotalPrice(window.cart);
  attachEvents();
}

// ===== Quantity & Remove Events =====
function attachEvents() {
  document.querySelectorAll(".plus").forEach((btn) => {
    btn.onclick = () => {
      cart[btn.dataset.index].qty++;
      renderCart();
    };
  });

  document.querySelectorAll(".minus").forEach((btn) => {
    btn.onclick = () => {
      const i = btn.dataset.index;
      cart[i].qty--;

      if (cart[i].qty === 0) cart.splice(i, 1);
      renderCart();
    };
  });

  document.querySelectorAll(".btn-card-close").forEach((btn) => {
    btn.onclick = () => {
      cart.splice(btn.dataset.index, 1);
      renderCart();
    };
  });
}

//scroll to shpping icon
function scrollToCartIcon() {
  shoppingCart.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}
//local strage
// ===== LocalStorage Cart Preserve Auto =====
const cartKey = "myShoppingCart";

// ===== Load Cart from localStorage =====
function loadCartFromStorage() {
  const savedCart = localStorage.getItem(cartKey);
  if (savedCart) {
    const savedData = JSON.parse(savedCart);

    if (savedData.length) {
      // Update cart count
      const totalQty = savedData.reduce((sum, item) => sum + item.qty, 0);
      shoppingCountEl.innerText = totalQty;

      // Render saved items
      listCard.innerHTML = "";
      savedData.forEach((item, index) => {
        listCard.innerHTML += `
          <div class="item">
            <div class="image">
              <img src="${item.img}" class="listcard__img">
            </div>
            <h3 class="name">${item.title}</h3>
            <p class="total-price">$${(item.price * item.qty).toFixed(2)}</p>
            <div class="quantity">
              <span class="minus" data-index="${index}">-</span>
              <span class="quantity__text">${item.qty}</span>
              <span class="plus" data-index="${index}">+</span>
            </div>
            <button class="btn-card-close" data-index="${index}">✕</button>
          </div>
        `;
      });
    }

    // Update global cart
    window.cart = savedData;
    attachStorageEvents(); // اتوماتیک وصل رویدادها بعد از رندر
  } else {
    window.cart = [];
  }
}

// ===== Save Cart to localStorage =====
function saveCartToStorage() {
  if (window.cart) {
    localStorage.setItem(cartKey, JSON.stringify(window.cart));
    // آپدیت عدد روی آیکون
    const totalQty = window.cart.reduce((sum, item) => sum + item.qty, 0);
    shoppingCountEl.innerText = totalQty;
  }
}

// ===== Attach Events for Plus / Minus / Remove =====
function attachStorageEvents() {
  document.querySelectorAll(".plus").forEach((btn) => {
    btn.onclick = () => {
      window.cart[btn.dataset.index].qty++;
      renderAndSave();
    };
  });

  document.querySelectorAll(".minus").forEach((btn) => {
    btn.onclick = () => {
      const i = btn.dataset.index;
      window.cart[i].qty--;
      if (window.cart[i].qty === 0) window.cart.splice(i, 1);
      renderAndSave();
    };
  });

  document.querySelectorAll(".btn-card-close").forEach((btn) => {
    btn.onclick = () => {
      window.cart.splice(btn.dataset.index, 1);
      renderAndSave();
    };
  });
}

// ===== Render Cart & Save =====
function renderAndSave() {
  listCard.innerHTML = "";

  window.cart.forEach((item, index) => {
    listCard.innerHTML += `
      <div class="item">
        <div class="image">
          <img src="${item.img}" class="listcard__img">
        </div>
        <h3 class="name">${item.title}</h3>
        <p class="total-price">$${(item.price * item.qty).toFixed(2)}</p>
        <div class="quantity">
          <span class="minus" data-index="${index}">-</span>
          <span class="quantity__text">${item.qty}</span>
          <span class="plus" data-index="${index}">+</span>
        </div>
        <button class="btn-card-close" data-index="${index}">✕</button>
      </div>
    `;
  });

  saveCartToStorage();
  updateTotalPrice(window.cart);
  attachStorageEvents();
}

// ===== Hook Add to Cart Button =====
document.querySelectorAll(".product-card__box__price__icon").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".product-card__box");
    const title = card.querySelector(".product-card__box__title").innerText;
    const priceText = card.querySelector(
      ".product-card__box__price__text",
    ).innerText;
    const price = parseFloat(priceText.replace("$", ""));
    const img = card.querySelector(".product-card__box__img").src;

    const exist = window.cart.find((item) => item.title === title);
    if (exist) exist.qty++;
    else window.cart.push({ title, price, img, qty: 1 });

    renderAndSave();
  });
});

// ===== Initialize =====
loadCartFromStorage();
updateTotalPrice(window.cart);

// ====total=====
function updateTotalPrice(cartData) {
  const total = cartData.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartTotalPriceEl.innerText = `$${total.toFixed(2)}`;
}

//scrool section
menuListItems.forEach((menuListItem) => {
  menuListItem.addEventListener("click", function (e) {
    e.preventDefault();
    document
      .querySelector(".list__item--active")
      .classList.remove("list__item--active");
    menuListItem.classList.add("list__item--active");

    let sectionId = menuListItem.getAttribute("data-section");
    let sectionOffserTop = sectionId
      ? document.querySelector(`.${sectionId}`).offsetTop
      : 150;

    window.scrollTo({
      top: sectionOffserTop - 150,
      behavior: "smooth",
    });
  });
});

let scrollTicking = false;
window.addEventListener(
  "scroll",
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      updateActiveMenuItem();
    });
  },
  { passive: true },
);

function updateActiveMenuItem() {
  let currentSection = "";

  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 200;
    const sectionHeight = section.offsetHeight;

    if (pageYOffset >= sectionTop) {
      currentSection = section.getAttribute("id");
    }
  });

  menuListItems.forEach((item) => {
    item.classList.remove("list__item--active");

    const sectionName = item.getAttribute("data-section");

    // 👈 اگر بالای صفحه‌ایم Home فعال شود
    if (pageYOffset < sections[0].offsetTop - 200 && sectionName === "") {
      item.classList.add("list__item--active");
    }

    // 👈 بقیه سکشن‌ها
    if (sectionName === currentSection) {
      item.classList.add("list__item--active");
    }
  });
}

// ===== Pause header animations when it is off screen =====
const headerEl = document.querySelector(".header");
if (headerEl && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    headerEl.classList.toggle("header--offscreen", !entry.isIntersecting);
  }).observe(headerEl);
}

// ===== Cart helper (shared by header and catalog) =====
function addPlantToCart({ title, price, img }) {
  const exist = window.cart.find((item) => item.title === title);

  if (exist) exist.qty++;
  else window.cart.push({ title, price, img, qty: 1 });

  renderAndSave();
  cardtab.classList.add("cardtab--show");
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
    addPlantToCart(plant);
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
const warmCatalog = () => {
  PLANTS.forEach(createCatalogCard);
  catalogGrid.replaceChildren(...PLANTS.map(createCatalogCard));
  catalogGrid.replaceChildren();
};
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

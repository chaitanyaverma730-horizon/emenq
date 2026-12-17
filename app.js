// Angaar — Interactive Digital E-Menu Logic
// Strictly menu browsing & dish exploration (zero ordering/cart/account logic)

(function () {
  const state = {
    category: "All",
    filter: "all",
    search: "",
    activeDish: null,
    activePortion: null
  };

  // Elements
  const splash = document.getElementById("splash");
  const skipSplash = document.getElementById("skipSplash");
  const app = document.getElementById("app");
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const filterStrip = document.getElementById("filterStrip");
  const featuredSection = document.getElementById("featuredSection");
  const featuredCarousel = document.getElementById("featuredCarousel");
  const categoryTabs = document.getElementById("categoryTabs");
  const activeCategoryTitle = document.getElementById("activeCategoryTitle");
  const dishCount = document.getElementById("dishCount");
  const menuGrid = document.getElementById("menuGrid");
  const emptyState = document.getElementById("emptyState");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  // Modal elements
  const modalBackdrop = document.getElementById("modalBackdrop");
  const closeSheet = document.getElementById("closeSheet");
  const sheetImage = document.getElementById("sheetImage");
  const sheetDiet = document.getElementById("sheetDiet");
  const sheetTag = document.getElementById("sheetTag");
  const sheetCategory = document.getElementById("sheetCategory");
  const sheetTitle = document.getElementById("sheetTitle");
  const sheetPrice = document.getElementById("sheetPrice");
  const sheetDesc = document.getElementById("sheetDesc");
  const portionBlock = document.getElementById("portionBlock");
  const portionToggle = document.getElementById("portionToggle");
  const sheetSpice = document.getElementById("sheetSpice");
  const sheetStyle = document.getElementById("sheetStyle");
  const sheetServe = document.getElementById("sheetServe");
  const sheetIngredients = document.getElementById("sheetIngredients");
  const sheetAllergens = document.getElementById("sheetAllergens");
  const pairingBlock = document.getElementById("pairingBlock");
  const sheetPairings = document.getElementById("sheetPairings");

  const formatINR = (num) => "₹" + Number(num).toLocaleString("en-IN");

  // 1. Splash Sequence
  let splashTimer;
  function dismissSplash() {
    clearTimeout(splashTimer);
    if (splash.classList.contains("fade-out")) return;
    splash.classList.add("fade-out");
    app.classList.remove("hidden");
    setTimeout(() => splash.classList.add("hidden"), 560);
  }
  splashTimer = setTimeout(dismissSplash, 2000);
  skipSplash.addEventListener("click", dismissSplash);

  // 2. Render Featured Carousel
  function renderFeatured() {
    const featured = MENU_ITEMS.filter((item) => item.featured);
    featuredCarousel.innerHTML = featured
      .map((item) => {
        const firstPrice = Object.values(item.prices)[0];
        return `
          <article class="featured-card" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" loading="lazy" />
            <div class="featured-overlay">
              ${item.tag ? `<span class="featured-tag">${item.tag}</span>` : ""}
              <div class="featured-title">${item.name}</div>
              <div class="featured-meta">
                <span>${item.category}</span>
                <span class="featured-price">from ${formatINR(firstPrice)}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    featuredCarousel.querySelectorAll(".featured-card").forEach((card) => {
      card.addEventListener("click", () => openDish(card.dataset.id));
    });
  }

  // 3. Render Category Tabs
  function renderCategories() {
    categoryTabs.innerHTML = CATEGORIES.map(
      (cat) => `
        <button class="cat-tab ${state.category === cat ? "active" : ""}" data-cat="${cat}" type="button">
          ${cat}
        </button>
      `
    ).join("");

    categoryTabs.querySelectorAll(".cat-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        renderCategories();
        renderMenu();
        btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    });
  }

  // 4. Filter & Render Menu Grid
  function getFilteredItems() {
    const q = state.search.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchCat = state.category === "All" || item.category === state.category;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q));

      let matchFilter = true;
      if (state.filter === "signature") matchFilter = Boolean(item.featured || item.tag);
      if (state.filter === "veg") matchFilter = item.diet === "veg";
      if (state.filter === "mild") matchFilter = item.spice <= 1;
      if (state.filter === "spicy") matchFilter = item.spice >= 3;

      return matchCat && matchSearch && matchFilter;
    });
  }

  function renderSpiceInline(level) {
    if (!level) return `<span style="color:var(--text-muted);font-size:0.68rem;">No spice</span>`;
    return "🌶".repeat(level);
  }

  function renderMenu() {
    const items = getFilteredItems();
    const isFiltering = Boolean(state.search.trim() || state.filter !== "all" || state.category !== "All");
    featuredSection.classList.toggle("hidden", isFiltering);

    activeCategoryTitle.textContent = state.category === "All" ? "All Dishes" : state.category;
    dishCount.textContent = `${items.length} ${items.length === 1 ? "dish" : "dishes"}`;

    if (items.length === 0) {
      menuGrid.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    menuGrid.innerHTML = items
      .map((item, idx) => {
        const portionKeys = Object.keys(item.prices);
        const startPrice = item.prices[portionKeys[0]];
        return `
          <article class="dish-card" data-id="${item.id}" style="animation-delay:${Math.min(idx * 40, 280)}ms">
            <div class="dish-thumb">
              <img src="${item.image}" alt="${item.name}" loading="lazy" />
            </div>
            <div class="dish-info">
              <div>
                <div class="dish-top-row">
                  <span class="dish-cat-mini">${item.category}</span>
                  <span class="diet-box ${item.diet}" title="${item.diet === "veg" ? "Vegetarian" : "Non-Vegetarian"}"></span>
                </div>
                <h3 class="dish-title">${item.name}</h3>
                <p class="dish-desc">${item.description}</p>
              </div>
              <div class="dish-bottom">
                <div class="dish-price">${formatINR(startPrice)}<small>${portionKeys[0]}</small></div>
                <div class="spice-inline" aria-label="Spice level ${item.spice} of 3">${renderSpiceInline(item.spice)}</div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    menuGrid.querySelectorAll(".dish-card").forEach((card) => {
      card.addEventListener("click", () => openDish(card.dataset.id));
    });
  }

  // 5. Interactive Dish Detail Sheet
  function openDish(id) {
    const dish = MENU_ITEMS.find((item) => item.id === id);
    if (!dish) return;

    state.activeDish = dish;
    const keys = Object.keys(dish.prices);
    state.activePortion = keys[0];

    sheetImage.src = dish.image;
    sheetImage.alt = dish.name;
    sheetDiet.innerHTML = `<span class="diet-dot ${dish.diet}"></span> ${dish.diet === "veg" ? "Pure Veg" : "Non-Veg"}`;

    if (dish.tag) {
      sheetTag.textContent = dish.tag;
      sheetTag.classList.remove("hidden");
    } else {
      sheetTag.classList.add("hidden");
    }

    sheetCategory.textContent = dish.category;
    sheetTitle.textContent = dish.name;
    sheetPrice.textContent = formatINR(dish.prices[state.activePortion]);
    sheetDesc.textContent = dish.description;
    sheetStyle.textContent = dish.style;
    sheetServe.textContent = dish.serve;
    sheetAllergens.textContent = dish.allergens;

    // Spice meter
    if (dish.spice === 0) {
      sheetSpice.innerHTML = `<span class="meta-value" style="font-size:0.74rem;color:var(--text-secondary);">None</span>`;
    } else {
      sheetSpice.innerHTML = [1, 2, 3]
        .map((n) => `<span class="spice-dot ${n <= dish.spice ? "filled" : ""}"></span>`)
        .join("");
    }

    // Portion selector
    if (keys.length > 0) {
      portionBlock.classList.remove("hidden");
      renderPortionButtons(dish, keys);
    } else {
      portionBlock.classList.add("hidden");
    }

    // Ingredients
    sheetIngredients.innerHTML = dish.ingredients
      .map((ing) => `<span class="ing-chip">${ing}</span>`)
      .join("");

    // Pairings
    const pairedItems = (dish.pairings || [])
      .map((pid) => MENU_ITEMS.find((i) => i.id === pid))
      .filter(Boolean);

    if (pairedItems.length > 0) {
      pairingBlock.classList.remove("hidden");
      sheetPairings.innerHTML = pairedItems
        .map(
          (p) => `
          <div class="pairing-card" data-id="${p.id}">
            <img src="${p.image}" alt="${p.name}" loading="lazy" />
            <div>
              <div class="pairing-name">${p.name}</div>
              <div class="pairing-price">${formatINR(Object.values(p.prices)[0])}</div>
            </div>
          </div>
        `
        )
        .join("");

      sheetPairings.querySelectorAll(".pairing-card").forEach((card) => {
        card.addEventListener("click", () => openDish(card.dataset.id));
      });
    } else {
      pairingBlock.classList.add("hidden");
    }

    modalBackdrop.classList.remove("hidden");
    modalBackdrop.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => modalBackdrop.classList.add("open"));
    document.body.style.overflow = "hidden";
  }

  function renderPortionButtons(dish, keys) {
    portionToggle.innerHTML = keys
      .map(
        (key) => `
        <button class="portion-btn ${state.activePortion === key ? "active" : ""}" data-portion="${key}" type="button">
          <span>${key}</span>
          <span>${formatINR(dish.prices[key])}</span>
        </button>
      `
      )
      .join("");

    portionToggle.querySelectorAll(".portion-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activePortion = btn.dataset.portion;
        sheetPrice.textContent = formatINR(dish.prices[state.activePortion]);
        renderPortionButtons(dish, keys);
      });
    });
  }

  function closeDish() {
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(() => modalBackdrop.classList.add("hidden"), 280);
  }

  closeSheet.addEventListener("click", closeDish);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeDish();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalBackdrop.classList.contains("hidden")) closeDish();
  });

  // 6. Search & Filter Events
  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    clearSearch.classList.toggle("hidden", !state.search);
    renderMenu();
  });

  clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    state.search = "";
    clearSearch.classList.add("hidden");
    renderMenu();
    searchInput.focus();
  });

  filterStrip.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      filterStrip.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.filter = chip.dataset.filter;
      renderMenu();
    });
  });

  resetFiltersBtn.addEventListener("click", () => {
    state.category = "All";
    state.filter = "all";
    state.search = "";
    searchInput.value = "";
    clearSearch.classList.add("hidden");
    filterStrip.querySelectorAll(".filter-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.filter === "all");
    });
    renderCategories();
    renderMenu();
  });

  // Init
  renderFeatured();
  renderCategories();
  renderMenu();
})();

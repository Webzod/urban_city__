/* =========================================================
   URBAN CITY — Lógica de Catálogos, Filtros, Modal y Carrito
   ========================================================= */

(() => {
  const DATA = window.UC_CATALOG_DATA;
  if (!DATA) return;

  const CART_STORAGE_KEY = "uc_cart_v1";

  const state = {
    activeCategory: "all",
    searchQuery: "",
    sortBy: "featured",
    cart: loadCart(),
    modalProduct: null,
    modalSize: null,
    modalColor: null,
    modalQty: 1
  };

  // Referencias del DOM
  const els = {
    siteHeader: document.getElementById("siteHeader"),
    mainNav: document.getElementById("mainNav"),
    menuToggleBtn: document.getElementById("menuToggleBtn"),
    openSearchBtn: document.getElementById("openSearchBtn"),
    openCartBtn: document.getElementById("openCartBtn"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    cartBackdrop: document.getElementById("cartBackdrop"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartBadge: document.getElementById("cartBadge"),
    cartItemCountText: document.getElementById("cartItemCountText"),
    cartItems: document.getElementById("cartItems"),
    cartFooter: document.getElementById("cartFooter"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    cartSubtotalBs: document.getElementById("cartSubtotalBs"),
    cartShippingCost: document.getElementById("cartShippingCost"),
    checkoutBtn: document.getElementById("checkoutBtn"),
    clearCartBtn: document.getElementById("clearCartBtn"),

    catalogsGrid: document.getElementById("catalogsGrid"),
    categoryTabs: document.getElementById("categoryTabs"),
    searchInput: document.getElementById("searchInput"),
    sortSelect: document.getElementById("sortSelect"),
    resultsCount: document.getElementById("resultsCount"),
    productsGrid: document.getElementById("productsGrid"),
    emptyState: document.getElementById("emptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),

    productModal: document.getElementById("productModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    modalImage: document.getElementById("modalImage"),
    modalBadge: document.getElementById("modalBadge"),
    modalCategory: document.getElementById("modalCategory"),
    modalTitle: document.getElementById("modalTitle"),
    modalPrice: document.getElementById("modalPrice"),
    modalPriceBs: document.getElementById("modalPriceBs"),
    modalSku: document.getElementById("modalSku"),
    modalDescription: document.getElementById("modalDescription"),
    modalColorName: document.getElementById("modalColorName"),
    modalColors: document.getElementById("modalColors"),
    modalSizes: document.getElementById("modalSizes"),
    modalQtyMinus: document.getElementById("modalQtyMinus"),
    modalQtyPlus: document.getElementById("modalQtyPlus"),
    modalQtyValue: document.getElementById("modalQtyValue"),
    modalAddBtn: document.getElementById("modalAddBtn"),
    toastContainer: document.getElementById("toastContainer")
  };

  function formatMoney(amount) {
    return `$${amount.toFixed(2)}`;
  }

  function formatBs(amount) {
    return typeof window.UC_FORMAT_BS === "function"
      ? window.UC_FORMAT_BS(amount)
      : "Bs — (consultando…)";
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];

      return parsed.map((item) => {
        const product = DATA.products.find((candidate) => candidate.id === item.id);
        if (!product || product.sizes.includes(item.size)) return item;
        return { ...item, size: product.sizes[0] };
      });
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignora errores de almacenamiento restringido
    }
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2700);
  }

  // Renderizado de los 4 Catálogos Destacados
  function renderCatalogCards() {
    els.catalogsGrid.innerHTML = DATA.catalogs
      .map((cat) => {
        const isActive = state.activeCategory === cat.id;
        return `
          <article class="catalog-card ${isActive ? "active" : ""}" data-catalog-id="${cat.id}" tabindex="0" role="button" aria-label="Abrir ${cat.title}">
            <img src="${cat.image}" alt="${cat.title}" loading="lazy" />
            <div class="catalog-card-body">
              <span class="catalog-code">${cat.code} · ${cat.countLabel}</span>
              <h3>${cat.title}</h3>
              <p>${cat.description}</p>
              <span class="catalog-link">Explorar catálogo &rarr;</span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Renderizado de Pestañas de Categoría
  function renderCategoryTabs() {
    els.categoryTabs.innerHTML = DATA.categories
      .map((cat) => {
        const activeClass = state.activeCategory === cat.id ? "active" : "";
        return `
          <button
            type="button"
            class="tab-btn ${activeClass}"
            role="tab"
            aria-selected="${state.activeCategory === cat.id}"
            data-category="${cat.id}"
          >
            ${cat.label}
          </button>
        `;
      })
      .join("");
  }

  function getFilteredProducts() {
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = DATA.products.filter((product) => {
      const matchesCategory =
        state.activeCategory === "all" || product.category === state.activeCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.categoryLabel.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    const sorted = [...filtered];
    switch (state.sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name, "es"));
        break;
      default:
        sorted.sort((a, b) => a.featuredOrder - b.featuredOrder);
        break;
    }

    return sorted;
  }

  // Renderizado de Productos
  function renderProducts() {
    const items = getFilteredProducts();
    els.resultsCount.textContent = `${items.length} ${items.length === 1 ? "producto" : "productos"}`;

    if (items.length === 0) {
      els.productsGrid.innerHTML = "";
      els.emptyState.classList.remove("hidden");
      return;
    }

    els.emptyState.classList.add("hidden");
    els.productsGrid.innerHTML = items
      .map((item) => {
        const badgeClass = item.limited ? "product-badge is-limited" : "product-badge";
        const sizeChips = item.sizes
          .slice(0, 5)
          .map((size) => `<span class="size-chip">${size}</span>`)
          .join("");

        return `
          <article class="product-card" data-product-id="${item.id}">
            <div class="product-media">
              <img src="${item.image}" alt="${item.name}" loading="lazy" />
              <span class="${badgeClass}">${item.badge}</span>
              <button type="button" class="quick-view-btn" data-quick-view="${item.id}">
                Vista rápida
              </button>
            </div>
            <div class="product-body">
              <div class="product-meta">
                <span>${item.categoryLabel}</span>
                <span class="product-sku">${item.sku}</span>
              </div>
              <h3 class="product-title">${item.name}</h3>
              <p class="product-desc">${item.description}</p>
              <div class="product-sizes">${sizeChips}</div>
              <div class="product-footer">
                <div class="product-price-wrap">
                  <span class="product-price">${formatMoney(item.price)}</span>
                  <span class="product-price-bs">${formatBs(item.price)}</span>
                </div>
                <button type="button" class="add-card-btn" data-add-fast="${item.id}">
                  + Agregar
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setCategory(categoryId, shouldScroll = false) {
    state.activeCategory = categoryId;
    renderCatalogCards();
    renderCategoryTabs();
    renderProducts();

    if (shouldScroll) {
      document.getElementById("explorador")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  // Modal de Producto
  function openProductModal(productId) {
    const product = DATA.products.find((p) => p.id === productId);
    if (!product) return;

    state.modalProduct = product;
    state.modalSize = product.sizes[0];
    state.modalColor = product.colors[0];
    state.modalQty = 1;

    els.modalImage.src = product.image;
    els.modalImage.alt = product.name;
    els.modalBadge.textContent = product.badge;
    els.modalCategory.textContent = product.categoryLabel;
    els.modalTitle.textContent = product.name;
    els.modalPrice.textContent = formatMoney(product.price);
    els.modalPriceBs.textContent = formatBs(product.price);
    els.modalSku.textContent = `REF: ${product.sku}`;
    els.modalDescription.textContent = product.description;
    els.modalQtyValue.textContent = "1";

    renderModalOptions();
    els.productModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function renderModalOptions() {
    const product = state.modalProduct;
    if (!product) return;

    els.modalColorName.textContent = state.modalColor.name;
    els.modalColors.innerHTML = product.colors
      .map(
        (color, idx) => `
        <button
          type="button"
          class="color-dot ${color.name === state.modalColor.name ? "active" : ""}"
          style="background: ${color.hex}"
          title="${color.name}"
          aria-label="Color ${color.name}"
          data-color-index="${idx}"
        ></button>
      `
      )
      .join("");

    els.modalSizes.innerHTML = product.sizes
      .map(
        (size) => `
        <button
          type="button"
          class="size-pill ${size === state.modalSize ? "active" : ""}"
          data-size-value="${size}"
        >
          ${size}
        </button>
      `
      )
      .join("");
  }

  function closeProductModal() {
    els.productModal.classList.add("hidden");
    document.body.style.overflow = "";
    state.modalProduct = null;
  }

  // Carrito de Compras
  function addToCart(product, size, colorName, qty = 1) {
    const existing = state.cart.find(
      (item) => item.id === product.id && item.size === size && item.color === colorName
    );

    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size,
        color: colorName,
        qty
      });
    }

    saveCart();
    renderCart();
    showToast(`Agregado: ${product.name} (${size})`);
  }

  function updateCartItemQty(index, delta) {
    const item = state.cart[index];
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      state.cart.splice(index, 1);
    }

    saveCart();
    renderCart();
  }

  function removeCartItem(index) {
    state.cart.splice(index, 1);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    els.cartBadge.textContent = String(totalQty);
    els.cartItemCountText.textContent = `${totalQty} ${totalQty === 1 ? "artículo" : "artículos"}`;
    els.cartSubtotal.textContent = formatMoney(subtotal);
    if (els.cartSubtotalBs) {
      els.cartSubtotalBs.textContent = formatBs(subtotal);
    }

    els.cartShippingCost.textContent = "Por coordinar";

    if (state.cart.length === 0) {
      els.cartItems.innerHTML = `
        <div class="cart-empty">
          <p>Tu bolsa Urban City está vacía.</p>
          <p style="margin-top:0.4rem;font-size:0.82rem;">Explora nuestros catálogos y añade tus piezas favoritas.</p>
        </div>
      `;
      els.cartFooter.classList.add("hidden");
      return;
    }

    els.cartFooter.classList.remove("hidden");
    els.cartItems.innerHTML = state.cart
      .map(
        (item, index) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <div class="cart-item-top">
              <span class="cart-item-title">${item.name}</span>
              <button type="button" class="cart-remove-btn" data-remove-index="${index}" aria-label="Eliminar artículo">&times;</button>
            </div>
            <div class="cart-item-meta">Talla: ${item.size} · ${item.color}</div>
            <div class="cart-item-bottom">
              <div class="cart-mini-qty">
                <button type="button" data-qty-index="${index}" data-qty-delta="-1" aria-label="Disminuir">-</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-index="${index}" data-qty-delta="1" aria-label="Aumentar">+</button>
              </div>
              <div class="cart-item-price-wrap">
                <span class="cart-item-price">${formatMoney(item.price * item.qty)}</span>
                <span class="cart-item-price-bs">${formatBs(item.price * item.qty)}</span>
              </div>
            </div>
          </div>
        </div>
      `
      )
      .join("");
  }

  function openCart() {
    els.cartBackdrop.classList.remove("hidden");
    els.cartDrawer.classList.add("open");
    els.cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    els.cartDrawer.classList.remove("open");
    els.cartBackdrop.classList.add("hidden");
    els.cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  // Listeners de Eventos
  function bindEvents() {
    // Scroll del header
    window.addEventListener("scroll", () => {
      els.siteHeader.classList.toggle("scrolled", window.scrollY > 24);
    });

    // Menú móvil
    els.menuToggleBtn.addEventListener("click", () => {
      const isOpen = els.mainNav.classList.toggle("open");
      els.menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
    });

    els.mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        els.mainNav.classList.remove("open");
        els.menuToggleBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Botón de búsqueda en header
    els.openSearchBtn.addEventListener("click", () => {
      document.getElementById("explorador")?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => els.searchInput.focus(), 350);
    });

    // Clicks en tarjetas de catálogos destacados
    els.catalogsGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-catalog-id]");
      if (!card) return;
      setCategory(card.dataset.catalogId, true);
    });

    els.catalogsGrid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = e.target.closest("[data-catalog-id]");
      if (!card) return;
      e.preventDefault();
      setCategory(card.dataset.catalogId, true);
    });

    // Pestañas de categorías
    els.categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category]");
      if (!btn) return;
      setCategory(btn.dataset.category, false);
    });

    // Enlaces del footer a catálogos
    document.querySelectorAll("[data-footer-cat]").forEach((link) => {
      link.addEventListener("click", () => {
        setCategory(link.dataset.footerCat, false);
      });
    });

    // Búsqueda y ordenamiento
    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderProducts();
    });

    els.sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderProducts();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.searchQuery = "";
      state.sortBy = "featured";
      els.searchInput.value = "";
      els.sortSelect.value = "featured";
      setCategory("all", false);
    });

    // Clicks en cuadrícula de productos
    els.productsGrid.addEventListener("click", (e) => {
      const quickBtn = e.target.closest("[data-quick-view]");
      if (quickBtn) {
        openProductModal(quickBtn.dataset.quickView);
        return;
      }

      const addFastBtn = e.target.closest("[data-add-fast]");
      if (addFastBtn) {
        const product = DATA.products.find((p) => p.id === addFastBtn.dataset.addFast);
        if (product) {
          addToCart(product, product.sizes[0], product.colors[0].name, 1);
        }
        return;
      }

      const mediaClick = e.target.closest(".product-media");
      if (mediaClick) {
        const card = mediaClick.closest("[data-product-id]");
        if (card) openProductModal(card.dataset.productId);
      }
    });

    // Modal interacciones
    els.closeModalBtn.addEventListener("click", closeProductModal);
    els.productModal.addEventListener("click", (e) => {
      if (e.target === els.productModal) closeProductModal();
    });

    els.modalColors.addEventListener("click", (e) => {
      const dot = e.target.closest("[data-color-index]");
      if (!dot || !state.modalProduct) return;
      const color = state.modalProduct.colors[Number(dot.dataset.colorIndex)];
      if (color) {
        state.modalColor = color;
        renderModalOptions();
      }
    });

    els.modalSizes.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-size-value]");
      if (!pill) return;
      state.modalSize = pill.dataset.sizeValue;
      renderModalOptions();
    });

    els.modalQtyMinus.addEventListener("click", () => {
      if (state.modalQty > 1) {
        state.modalQty -= 1;
        els.modalQtyValue.textContent = String(state.modalQty);
      }
    });

    els.modalQtyPlus.addEventListener("click", () => {
      if (state.modalQty < 10) {
        state.modalQty += 1;
        els.modalQtyValue.textContent = String(state.modalQty);
      }
    });

    els.modalAddBtn.addEventListener("click", () => {
      if (!state.modalProduct) return;
      addToCart(state.modalProduct, state.modalSize, state.modalColor.name, state.modalQty);
      closeProductModal();
      openCart();
    });

    // Carrito eventos
    els.openCartBtn.addEventListener("click", openCart);
    els.closeCartBtn.addEventListener("click", closeCart);
    els.cartBackdrop.addEventListener("click", closeCart);

    els.cartItems.addEventListener("click", (e) => {
      const removeBtn = e.target.closest("[data-remove-index]");
      if (removeBtn) {
        removeCartItem(Number(removeBtn.dataset.removeIndex));
        return;
      }

      const qtyBtn = e.target.closest("[data-qty-index]");
      if (qtyBtn) {
        updateCartItemQty(Number(qtyBtn.dataset.qtyIndex), Number(qtyBtn.dataset.qtyDelta));
      }
    });

    els.clearCartBtn.addEventListener("click", () => {
      state.cart = [];
      saveCart();
      renderCart();
      showToast("Bolsa vaciada");
    });

    els.checkoutBtn.addEventListener("click", () => {
      if (state.cart.length === 0) return;
      saveCart();
      window.location.href = "contact.html";
    });

    // Actualización automática cuando llega la tasa BCV
    window.addEventListener("uc-rate-updated", () => {
      renderProducts();
      renderCart();
      if (state.modalProduct && els.modalPriceBs) {
        els.modalPriceBs.textContent = formatBs(state.modalProduct.price);
      }
    });

    // Tecla Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.productModal.classList.contains("hidden")) closeProductModal();
        if (els.cartDrawer.classList.contains("open")) closeCart();
      }
    });
  }

  // Inicialización
  renderCatalogCards();
  renderCategoryTabs();
  renderProducts();
  renderCart();
  bindEvents();
})();


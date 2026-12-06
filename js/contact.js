/* =========================================================
   URBAN CITY — Página de Contacto Online y Pedido por WhatsApp
   ========================================================= */

(() => {
  const DATA = window.UC_CATALOG_DATA;
  const WHATSAPP_NUMBERS = ["584146149325", "584128851326"];
  const CART_STORAGE_KEY = "uc_cart_v1";

  let cart = loadCart();

  const els = {
    mainNav: document.getElementById("mainNav"),
    menuToggleBtn: document.getElementById("menuToggleBtn"),
    orderEmpty: document.getElementById("orderEmpty"),
    orderList: document.getElementById("orderList"),
    orderTotals: document.getElementById("orderTotals"),
    orderTotalUsd: document.getElementById("orderTotalUsd"),
    orderTotalBs: document.getElementById("orderTotalBs"),
    orderRateNote: document.getElementById("orderRateNote"),
    shippingFields: document.getElementById("shippingFields"),
    contactState: document.getElementById("contactState"),
    contactCity: document.getElementById("contactCity"),
    contactAddress: document.getElementById("contactAddress"),
    contactMessageLabel: document.getElementById("contactMessageLabel"),
    contactMessage: document.getElementById("contactMessage"),
    contactSubmitBtn: document.getElementById("contactSubmitBtn"),
    contactWhatsAppNumber: document.getElementById("contactWhatsAppNumber"),
    contactFormNote: document.getElementById("contactFormNote"),
    contactStatus: document.getElementById("contactStatus"),
    contactForm: document.getElementById("contactForm")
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
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignora errores de almacenamiento restringido
    }
  }

  function updateShippingFields() {
    const hasOrder = cart.length > 0;
    els.shippingFields.classList.toggle("hidden", !hasOrder);
    els.contactState.required = hasOrder;
    els.contactCity.required = hasOrder;
    els.contactAddress.required = hasOrder;
    els.contactMessage.required = !hasOrder;

    els.contactMessageLabel.textContent = hasOrder
      ? "Notas para Urban City (opcional)"
      : "¿En qué podemos ayudarte?";

    els.contactSubmitBtn.textContent = hasOrder
      ? "Enviar pedido por WhatsApp ↗"
      : "Enviar consulta por WhatsApp ↗";

    els.contactFormNote.textContent = hasOrder
      ? "Al continuar se abrirá WhatsApp con tu pedido en USD y Bs (BCV) más los datos de envío nacional."
      : "Al continuar se abrirá WhatsApp con tu consulta para nuestro equipo de atención online.";
  }

  function renderOrderSummary() {
    const hasOrder = cart.length > 0;
    els.orderEmpty.classList.toggle("hidden", hasOrder);
    els.orderTotals.classList.toggle("hidden", !hasOrder);

    if (!hasOrder) {
      els.orderList.innerHTML = "";
      els.orderRateNote.textContent = "";
      updateShippingFields();
      return;
    }

    els.orderList.innerHTML = cart
      .map(
        (item, index) => `
        <div class="order-item">
          <img src="${item.image}" alt="${item.name}" />
          <div class="order-item-details">
            <strong>${item.name}</strong>
            <span>Talla: ${item.size} · ${item.color}</span>
            <span>${formatMoney(item.price)} c/u · ${formatBs(item.price * item.qty)}</span>
          </div>
          <div class="order-item-qty">
            <button type="button" data-qty-index="${index}" data-delta="-1" aria-label="Quitar uno">-</button>
            <span>${item.qty}</span>
            <button type="button" data-qty-index="${index}" data-delta="1" aria-label="Agregar uno">+</button>
          </div>
        </div>
      `
      )
      .join("");

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    els.orderTotalUsd.textContent = formatMoney(subtotal);
    els.orderTotalBs.textContent = formatBs(subtotal);

    const rateInfo = window.UC_EXCHANGE_RATE;
    if (rateInfo && Number.isFinite(rateInfo.rate) && rateInfo.updatedAt) {
      const updated = new Intl.DateTimeFormat("es-VE", {
        timeZone: "America/Caracas",
        dateStyle: "short",
        timeStyle: "short"
      }).format(new Date(rateInfo.updatedAt));
      els.orderRateNote.textContent = `Cálculo referencial según tasa oficial BCV publicada el ${updated} (Venezuela).`;
    } else {
      els.orderRateNote.textContent = "Consultando tasa oficial BCV; se confirmará al coordinar por WhatsApp.";
    }

    updateShippingFields();
  }

  function buildWhatsAppMessage(formData) {
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const note = String(formData.get("message") || "").trim();

    const lines = [
      cart.length
        ? "Hola, quiero coordinar este pedido online de URBAN CITY:"
        : "Hola, tengo una consulta para URBAN CITY (tienda online):",
      "",
      `Nombre: ${name}`,
      `Correo: ${email}`
    ];

    if (cart.length) {
      lines.push("", "Productos:");
      cart.forEach((item) => {
        lines.push(
          `• ${item.name} (Talla ${item.size}, ${item.color}) x${item.qty} — ${formatMoney(item.price * item.qty)}`
        );
      });

      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      lines.push(`Subtotal USD: ${formatMoney(subtotal)}`);

      const rate = window.UC_EXCHANGE_RATE?.rate;
      if (Number.isFinite(rate)) {
        lines.push(`Equivalente referencial BCV: ${formatBs(subtotal)}`);
        lines.push(`Tasa BCV: Bs ${rate.toFixed(2)} por USD`);
      } else {
        lines.push("Equivalente en Bs pendiente de confirmación según tasa BCV del día.");
      }

      lines.push(
        "",
        "Modalidad: Envío Nacional (Tienda 100% Online)",
        `Estado: ${formData.get("state")}`,
        `Ciudad / Municipio: ${String(formData.get("city") || "").trim()}`,
        `Dirección o agencia: ${String(formData.get("address") || "").trim()}`
      );
    }

    if (note) {
      lines.push("", `Notas: ${note}`);
    }

    lines.push("", "¿Me confirman disponibilidad y datos para concretar el pago y envío?");
    return lines.join("\n");
  }

  // Eventos
  els.orderList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty-index]");
    if (!btn) return;
    const index = Number(btn.dataset.qtyIndex);
    const delta = Number(btn.dataset.delta);
    const item = cart[index];
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      cart.splice(index, 1);
    }

    saveCart();
    renderOrderSummary();
  });

  els.contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(els.contactForm);
    const whatsappNumber = String(formData.get("whatsappNumber") || "");
    if (!WHATSAPP_NUMBERS.includes(whatsappNumber)) {
      els.contactStatus.textContent = "Selecciona un número de WhatsApp para continuar.";
      els.contactWhatsAppNumber.focus();
      return;
    }

    const text = buildWhatsAppMessage(formData);
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    els.contactStatus.textContent = "WhatsApp se abrió con tu mensaje listo para revisar y enviar.";
  });

  window.addEventListener("uc-rate-updated", renderOrderSummary);

  if (els.menuToggleBtn && els.mainNav) {
    els.menuToggleBtn.addEventListener("click", () => {
      const isOpen = els.mainNav.classList.toggle("open");
      els.menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  renderOrderSummary();
})();

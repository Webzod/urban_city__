/* =========================================================
   URBAN CITY — Consulta de tasa oficial BCV (USD -> Bs)
   ========================================================= */

(() => {
  const VENEZUELA_TIME_ZONE = "America/Caracas";
  const EXCHANGE_RATE_URL = "https://ve.dolarapi.com/v1/dolares/oficial";
  const formatterBs = new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  window.UC_EXCHANGE_RATE = { rate: null, updatedAt: null, error: null };

  window.UC_FORMAT_BS = function formatBs(usd) {
    const rate = window.UC_EXCHANGE_RATE?.rate;
    if (!Number.isFinite(rate)) return "Bs — (tasa no disponible)";
    return `Bs ${formatterBs.format(usd * rate)}`;
  };

  function renderRateStatus(rateInfo) {
    document.querySelectorAll("[data-rate-status]").forEach((el) => {
      if (rateInfo.error) {
        el.textContent = "no disponible; verifica la tasa antes de confirmar";
        return;
      }

      if (!Number.isFinite(rateInfo.rate)) {
        el.textContent = "consultando tasa oficial…";
        return;
      }

      const updatedAt = new Intl.DateTimeFormat("es-VE", {
        timeZone: VENEZUELA_TIME_ZONE,
        dateStyle: "short",
        timeStyle: "short"
      }).format(new Date(rateInfo.updatedAt));

      el.textContent = `1 USD = Bs ${formatterBs.format(rateInfo.rate)} · actualizada ${updatedAt} (Venezuela)`;
    });
  }

  async function updateExchangeRate() {
    try {
      const response = await fetch(EXCHANGE_RATE_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`La fuente de tasa respondió con HTTP ${response.status}.`);
      }

      const data = await response.json();
      const rate = Number(data.promedio);
      const updatedAt = new Date(data.fechaActualizacion);

      if (!Number.isFinite(rate) || rate <= 0 || Number.isNaN(updatedAt.getTime())) {
        throw new Error("La fuente de tasa devolvió datos incompletos o inválidos.");
      }

      window.UC_EXCHANGE_RATE = {
        rate,
        updatedAt: updatedAt.toISOString(),
        error: null
      };
    } catch (error) {
      console.error("No se pudo actualizar la tasa oficial BCV.", error);
      window.UC_EXCHANGE_RATE = { rate: null, updatedAt: null, error: error.message };
    }

    renderRateStatus(window.UC_EXCHANGE_RATE);
    window.dispatchEvent(new CustomEvent("uc-rate-updated", { detail: window.UC_EXCHANGE_RATE }));
  }

  renderRateStatus(window.UC_EXCHANGE_RATE);
  updateExchangeRate();
  window.setInterval(updateExchangeRate, 30 * 60_000);
})();

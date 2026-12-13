/* ==========================================================================
   DSS93 STUDIO — Interactive Calculator & Telegram Deep-Link Generator
   Zero emojis in UI or Telegram output. Clean, readable booking payload.
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.DSS93_DATA;
  if (!DATA) return;

  const { config, carClasses, services } = DATA;

  const state = {
    carClassId: carClasses[0].id,
    carModel: "",
    selectedIds: new Set(["ppf_risk"])
  };

  // DOM References
  const carClassGrid = document.getElementById("carClassGrid");
  const calcServicesGrid = document.getElementById("calcServicesGrid");
  const carModelInput = document.getElementById("carModelInput");
  const calcStepServices = document.getElementById("calcStepServices");

  const summaryCount = document.getElementById("summaryCount");
  const summaryCar = document.getElementById("summaryCar");
  const summaryList = document.getElementById("summaryList");
  const summaryPrice = document.getElementById("summaryPrice");
  const summaryTimeText = document.getElementById("summaryTimeText");
  const summaryValidation = document.getElementById("summaryValidation");
  const tgBookBtn = document.getElementById("tgBookBtn");
  const copyOrderBtn = document.getElementById("copyOrderBtn");
  const copyOrderText = document.getElementById("copyOrderText");
  const tgMessagePreview = document.getElementById("tgMessagePreview");

  // Helpers
  function getCleanUsername() {
    return String(config.telegramUsername || "").replace(/^@/, "").trim();
  }

  function buildTelegramUrl(text) {
    const user = getCleanUsername();
    return "https://t.me/" + user + "?text=" + encodeURIComponent(text);
  }

  function formatRub(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function pluralizeServices(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return count + " услуга";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return count + " услуги";
    return count + " услуг";
  }

  function getSelectedCarClass() {
    return carClasses.find((c) => c.id === state.carClassId) || carClasses[0];
  }

  function calcServicePrice(service, carClass) {
    if (!service.scaleByClass) return service.basePrice;
    const raw = service.basePrice * carClass.multiplier;
    return Math.round(raw / 500) * 500;
  }

  function formatDuration(totalHours) {
    if (totalHours <= 0) return "по выбору";
    if (totalHours <= 1) return "~ 1 ч";
    if (totalHours <= 3) return "~ " + totalHours + "–" + (totalHours + 1) + " ч";
    if (totalHours <= 6) return "~ " + totalHours + " ч";
    if (totalHours <= 10) return "~ 1 день";
    if (totalHours <= 18) return "~ 1–2 дня";
    if (totalHours <= 28) return "~ 2–3 дня";
    if (totalHours <= 38) return "~ 3–4 дня";
    if (totalHours <= 50) return "~ 4–5 дней";
    return "~ 5–7 дней";
  }

  function formatServiceTimeHint(hours) {
    if (hours <= 1) return "~ 1 ч";
    if (hours <= 6) return "~ " + hours + " ч";
    if (hours <= 10) return "~ 1 день";
    if (hours <= 18) return "~ 1–2 дня";
    return "~ 3–4 дня";
  }

  function buildOrderMessage(carClass, chosenServices, totalPrice, durationLabel) {
    const cleanModel = state.carModel.trim();
    const carLine = cleanModel
      ? carClass.name + " (" + cleanModel + ")"
      : carClass.name;

    if (chosenServices.length === 0) {
      return [
        "Здравствуйте, " + config.studioName + "! Хочу проконсультироваться по услугам и записи.",
        "",
        "Автомобиль: " + carLine,
        "Адрес: " + config.shortAddress + ". Подскажите свободное окно?"
      ].join("\n");
    }

    const lines = chosenServices.map((item) => "- " + item.title);

    return [
      "Здравствуйте, " + config.studioName + "! Хочу записаться и уточнить расчёт с сайта.",
      "",
      "Автомобиль: " + carLine,
      "Выбранные услуги:",
      ...lines,
      "",
      "Ориентир на сайте: от " + formatRub(totalPrice) + " руб. | Срок: " + durationLabel,
      "Адрес: " + config.shortAddress + ". Подскажите ближайшее свободное окно для осмотра и записи?"
    ].join("\n");
  }

  // Render Step 1: Car Classes
  function renderCarClasses() {
    if (!carClassGrid) return;
    carClassGrid.innerHTML = carClasses
      .map((car) => {
        const isSelected = car.id === state.carClassId;
        return (
          '<button type="button" class="car-class-btn specular-surface' +
          (isSelected ? " is-selected" : "") +
          '" role="radio" aria-checked="' +
          isSelected +
          '" data-car-class="' +
          car.id +
          '">' +
          '<svg class="car-silhouette" aria-hidden="true"><use href="#' +
          car.svgId +
          '"></use></svg>' +
          '<span class="car-class-name">' +
          car.name +
          "</span>" +
          '<span class="car-class-examples">' +
          car.examples +
          "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  // Render Step 3: Services Multiselect
  function renderServices() {
    if (!calcServicesGrid) return;
    const carClass = getSelectedCarClass();

    calcServicesGrid.innerHTML = services
      .map((service) => {
        const isSelected = state.selectedIds.has(service.id);
        const price = calcServicePrice(service, carClass);
        const timeHint = formatServiceTimeHint(service.hours);

        return (
          '<button type="button" class="calc-service-tile specular-surface' +
          (isSelected ? " is-selected" : "") +
          '" role="checkbox" aria-checked="' +
          isSelected +
          '" data-calc-service="' +
          service.id +
          '">' +
          '<svg class="hex-check-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
          '<polygon points="12,2.5 20.2,7.2 20.2,16.8 12,21.5 3.8,16.8 3.8,7.2" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<path class="hex-tick" d="M8.5 12.3L11 14.8L15.8 9.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          "</svg>" +
          '<span class="tile-main">' +
          '<span class="tile-title">' +
          service.title +
          "</span>" +
          '<span class="tile-note">' +
          service.shortNote +
          "</span>" +
          '<span class="tile-meta">' +
          '<span class="tile-price tabular">от ' +
          formatRub(price) +
          " ₽</span>" +
          '<span class="tile-time tabular">' +
          timeHint +
          "</span>" +
          "</span>" +
          "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  // Sync Bento Service Cards with Calculator State
  function syncBentoCards() {
    const buttons = document.querySelectorAll(".js-toggle-service");
    buttons.forEach((btn) => {
      const id = btn.getAttribute("data-service-id");
      const active = state.selectedIds.has(id);
      const card = btn.closest("[data-service-card]");

      btn.textContent = active ? "В расчёте" : "Добавить в расчёт";
      btn.setAttribute("aria-pressed", String(active));

      if (card) {
        card.classList.toggle("is-in-calc", active);
      }
    });
  }

  // Update Summary & Telegram Deep Link
  function updateSummary() {
    const carClass = getSelectedCarClass();
    const chosenServices = services.filter((s) => state.selectedIds.has(s.id));
    const count = chosenServices.length;

    const totalPrice = chosenServices.reduce(
      (sum, item) => sum + calcServicePrice(item, carClass),
      0
    );

    const rawHours = chosenServices.reduce((sum, item) => sum + item.hours, 0);
    // Slight parallel efficiency when combining 3+ tasks in a 4-post box
    const adjustedHours = count >= 3 ? Math.round(rawHours * 0.9) : rawHours;
    const durationLabel = formatDuration(adjustedHours);

    const cleanModel = state.carModel.trim();
    summaryCar.textContent = cleanModel
      ? carClass.name + " · " + cleanModel
      : carClass.name;

    summaryCount.textContent = pluralizeServices(count);

    if (count === 0) {
      summaryList.innerHTML =
        '<li class="summary-list-empty">Выберите услуги в шаге 03 для расчёта ориентира</li>';
      summaryPrice.textContent = "0 ₽";
      summaryTimeText.textContent = "по выбору";
    } else {
      summaryList.innerHTML = chosenServices
        .map((item) => {
          const price = calcServicePrice(item, carClass);
          return (
            '<li class="summary-list-item">' +
            "<span>" +
            item.title +
            "</span>" +
            '<strong class="tabular">от ' +
            formatRub(price) +
            " ₽</strong>" +
            "</li>"
          );
        })
        .join("");

      summaryPrice.textContent = "от " + formatRub(totalPrice) + " ₽";
      summaryTimeText.textContent = durationLabel;
      summaryValidation.classList.remove("is-visible");
      if (calcStepServices) calcStepServices.classList.remove("is-attention");
    }

    const messageText = buildOrderMessage(
      carClass,
      chosenServices,
      totalPrice,
      durationLabel
    );

    tgMessagePreview.textContent = messageText;
    tgBookBtn.setAttribute("href", buildTelegramUrl(messageText));
    tgBookBtn.dataset.messageText = messageText;
  }

  function toggleService(serviceId) {
    const target = services.find((s) => s.id === serviceId);
    if (!target) return;

    if (state.selectedIds.has(serviceId)) {
      state.selectedIds.delete(serviceId);
    } else {
      // Remove mutually exclusive items (e.g. PPF full vs PPF risk zones)
      if (Array.isArray(target.excludes)) {
        target.excludes.forEach((exId) => state.selectedIds.delete(exId));
      }
      state.selectedIds.add(serviceId);
    }

    renderServices();
    syncBentoCards();
    updateSummary();
  }

  function initDirectTelegramLinks() {
    const photoEvalMsg =
      "Здравствуйте, " +
      config.studioName +
      "! Хочу прислать фото скола / вмятины для предварительной оценки стоимости и срока работ.";

    const directMsg =
      "Здравствуйте, " +
      config.studioName +
      "! Подскажите ближайшие свободные окна для записи на " +
      config.shortAddress +
      "?";

    document.querySelectorAll(".js-tg-photo-eval").forEach((el) => {
      el.setAttribute("href", buildTelegramUrl(photoEvalMsg));
    });

    document.querySelectorAll(".js-tg-direct").forEach((el) => {
      el.setAttribute("href", buildTelegramUrl(directMsg));
    });
  }

  // Event Delegation: Car Class Selection
  if (carClassGrid) {
    carClassGrid.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-car-class]");
      if (!btn) return;
      const newId = btn.getAttribute("data-car-class");
      if (newId === state.carClassId) return;

      state.carClassId = newId;
      renderCarClasses();
      renderServices();
      updateSummary();
    });
  }

  // Event Delegation: Calculator Services Toggle
  if (calcServicesGrid) {
    calcServicesGrid.addEventListener("click", (event) => {
      const tile = event.target.closest("[data-calc-service]");
      if (!tile) return;
      toggleService(tile.getAttribute("data-calc-service"));
    });
  }

  // Bento Cards Quick Add Buttons
  document.addEventListener("click", (event) => {
    const btn = event.target.closest(".js-toggle-service");
    if (!btn) return;
    toggleService(btn.getAttribute("data-service-id"));
  });

  // Car Model Input
  if (carModelInput) {
    carModelInput.addEventListener("input", (event) => {
      state.carModel = event.target.value;
      updateSummary();
    });
  }

  // Validation Guard on Primary Telegram Button
  if (tgBookBtn) {
    tgBookBtn.addEventListener("click", (event) => {
      if (state.selectedIds.size === 0) {
        event.preventDefault();
        summaryValidation.classList.add("is-visible");
        if (calcStepServices) {
          calcStepServices.classList.add("is-attention");
          calcStepServices.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }

  // Copy Order Text to Clipboard Fallback
  if (copyOrderBtn) {
    let resetTimer = null;
    copyOrderBtn.addEventListener("click", async () => {
      const text = tgBookBtn ? tgBookBtn.dataset.messageText || "" : "";
      if (!text) return;

      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (err) {
          copied = false;
        }
      }

      if (!copied) {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
          copied = true;
        } catch (err) {
          copied = false;
        }
        document.body.removeChild(area);
      }

      if (copied && copyOrderText) {
        copyOrderText.textContent = "Текст заявки скопирован";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyOrderText.textContent = "Скопировать текст заявки";
        }, 2200);
      }
    });
  }

  // Initialize Everything
  initDirectTelegramLinks();
  renderCarClasses();
  renderServices();
  syncBentoCards();
  updateSummary();
})();

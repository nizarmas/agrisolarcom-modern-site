(() => {
  const PASSWORD = "7932";
  const STORAGE_KEY = "agrisolar_calc_unlocked";
  const TARIFF_CAPS = [15, 100, 300, 600];

  const PANEL_PRESETS = {
    "215W 1850×700": {
      panel_length: "1.85",
      panel_width: "0.70",
      panel_power: "215",
      panel_current: "8.16",
      panel_isc: "8.70",
      panel_voltage: "26.46",
      panel_voc: "30.63",
    },
    "185W 1600×700": {
      panel_length: "1.60",
      panel_width: "0.70",
      panel_power: "185",
      panel_current: "8.16",
      panel_isc: "8.70",
      panel_voltage: "22.68",
      panel_voc: "26.25",
    },
  };

  const DEFAULT_PLANNER = {
    panel_select: "215W 1850×700",
    panel_length: "1.85",
    panel_width: "0.70",
    panel_transparency: "40",
    panel_power: "215",
    panel_current: "8.16",
    panel_isc: "8.70",
    panel_voltage: "26.46",
    panel_voc: "30.63",
    row_length: "60",
    arch_width: "9.6",
    arch_spacing: "2",
    greenhouse_rows: "2",
    profile_rows_per_arch: "4",
    panels_per_profile: "2",
    profile_length: "6",
  };

  const gate = document.getElementById("gate");
  const app = document.getElementById("app");
  const gateForm = document.getElementById("gate-form");
  const gateError = document.getElementById("gate-error");
  const plannerForm = document.getElementById("planner-form");
  const plannerError = document.getElementById("planner-error");
  const plannerWarning = document.getElementById("planner-warning");
  const plannerStatus = document.getElementById("planner-status");
  const viewPlanner = document.getElementById("view-planner");
  const viewFinancial = document.getElementById("view-financial");
  const finForm = document.getElementById("fin-form");
  const finError = document.getElementById("fin-error");
  const finResults = document.getElementById("fin-results");
  const tierBody = document.querySelector("#tier-table tbody");
  const tiersSummary = document.getElementById("tiers-summary");
  const finNote = document.getElementById("fin-note");

  let quantitySnapshot = null;
  let lastSnapshot = null;
  let applyingPreset = false;

  function isUnlocked() {
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  }

  function unlock() {
    sessionStorage.setItem(STORAGE_KEY, "1");
    sessionStorage.setItem("asc_affidavit_auth", "1");
    showApp();
  }

  function showGate() {
    gate.removeAttribute("hidden");
    app.setAttribute("hidden", "");
    gate.style.display = "";
    app.style.display = "none";
  }

  function showApp() {
    gate.setAttribute("hidden", "");
    app.removeAttribute("hidden");
    gate.style.display = "none";
    app.style.display = "";
    showView("planner");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showView(name) {
    const showPlanner = name === "planner";
    viewPlanner.hidden = !showPlanner;
    viewFinancial.hidden = showPlanner;
    viewPlanner.classList.toggle("is-active", showPlanner);
    viewFinancial.classList.toggle("is-active", !showPlanner);
    if (!showPlanner) {
      switchTab("financial");
      if (quantitySnapshot) applyQuantityToFinancial();
      computeFinancial();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function formatNum(value, digits = 0) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";
    return n.toLocaleString("he-IL", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  }

  function money(value) {
    return `₪ ${formatNum(value, 0)}`;
  }

  function yearsLabel(value) {
    return value == null ? "מעל 40 שנה" : `${formatNum(value, 2)} שנים`;
  }

  function readFormNumber(form, name, label, { allowEmpty = false, integer = false } = {}) {
    const raw = String(form.elements[name].value || "").replace(/,/g, "").trim();
    if (!raw) {
      if (allowEmpty) return null;
      throw new Error(`${label}: יש להזין מספר תקין.`);
    }
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error(`${label}: יש להזין מספר חיובי.`);
    }
    return integer ? Math.trunc(value) : value;
  }

  function readNonNeg(form, name, label) {
    const raw = String(form.elements[name].value || "").replace(/,/g, "").trim();
    const value = Number(raw);
    if (!Number.isFinite(value)) throw new Error(`${label}: יש להזין מספר תקין.`);
    if (value < 0) throw new Error(`${label}: הערך לא יכול להיות שלילי.`);
    return value;
  }

  function allocateSaleTariffTiers(systemKw, rates) {
    let remaining = Math.max(0, systemKw);
    let prev = 0;
    const rows = [];
    let weightedSum = 0;

    TARIFF_CAPS.forEach((cap, index) => {
      const rate = Number(rates[index] ?? rates[rates.length - 1]);
      const width = cap - prev;
      const allocated = remaining > 0 ? Math.min(remaining, width) : 0;
      const part = allocated * rate;
      rows.push({
        index: index + 1,
        fromKw: prev,
        toKw: cap,
        tierWidthKw: width,
        allocatedKw: allocated,
        rate,
        weightedPart: part,
      });
      weightedSum += part;
      remaining -= allocated;
      prev = cap;
    });

    if (remaining > 0) {
      const rate = Number(rates[rates.length - 1]);
      const part = remaining * rate;
      rows.push({
        index: rows.length + 1,
        fromKw: prev,
        toKw: prev + remaining,
        tierWidthKw: remaining,
        allocatedKw: remaining,
        rate,
        weightedPart: part,
        overflow: true,
      });
      weightedSum += part;
    }

    return {
      rows,
      weightedSum,
      weightedAvg: systemKw > 0 ? weightedSum / systemKw : 0,
      systemKw,
    };
  }

  function paybackYear(initialOutlay, annualCashflows) {
    if (initialOutlay <= 0) return 0;
    let cumulative = -initialOutlay;
    for (let year = 0; year < annualCashflows.length; year += 1) {
      const cashflow = annualCashflows[year];
      const before = cumulative;
      cumulative += cashflow;
      if (cumulative >= 0 && cashflow > 0) {
        return year + -before / cashflow;
      }
    }
    return null;
  }

  function setResult(key, value) {
    const el = document.querySelector(`[data-result="${key}"]`);
    if (el) el.textContent = value;
  }

  function computeQuantity(event) {
    if (event) event.preventDefault();
    plannerError.hidden = true;
    plannerWarning.hidden = true;
    plannerError.textContent = "";

    try {
      const panelLength = readFormNumber(plannerForm, "panel_length", "אורך פנל");
      const panelWidth = readFormNumber(plannerForm, "panel_width", "רוחב פנל");
      const panelTransparency = Number(String(plannerForm.elements.panel_transparency.value || "").trim());
      if (!Number.isFinite(panelTransparency) || panelTransparency < 0 || panelTransparency > 100) {
        throw new Error("שקיפות פנל חייבת להיות בין 0 ל-100.");
      }
      const panelPower = readFormNumber(plannerForm, "panel_power", "הספק פנל");
      const rowLength = readFormNumber(plannerForm, "row_length", "אורך שורת חממה");
      const archWidth = readFormNumber(plannerForm, "arch_width", "רוחב קשת");
      const archSpacing = readFormNumber(plannerForm, "arch_spacing", "מרחק בין קשתות");
      const greenhouseRows = readFormNumber(plannerForm, "greenhouse_rows", "שורות חממה", { integer: true });
      const profileRowsPerArch = readFormNumber(plannerForm, "profile_rows_per_arch", "שורות פרופילים בקשת", {
        integer: true,
      });
      const panelsPerProfile = readFormNumber(plannerForm, "panels_per_profile", "פנלים לפרופיל", {
        integer: true,
      });
      const profileLength = readFormNumber(plannerForm, "profile_length", "אורך פרופיל");

      const rowArea = rowLength * archWidth;
      const totalArea = rowArea * greenhouseRows;
      const archCount = Math.max(1, Math.trunc(rowLength / archSpacing));
      const profileLengthPerRow = rowLength * profileRowsPerArch;
      const profilesPerGreenhouseRow = Math.ceil(profileLengthPerRow / profileLength);
      const totalProfiles = profilesPerGreenhouseRow * greenhouseRows;
      const totalPanels = archCount * greenhouseRows * profileRowsPerArch * panelsPerProfile;
      const totalPanelArea = totalPanels * panelLength * panelWidth;
      const geometricShadePct = totalArea > 0 ? (totalPanelArea / totalArea) * 100 : 0;
      const opticalShadePct = geometricShadePct * (1 - panelTransparency / 100);
      const effectiveShadePct = opticalShadePct * 0.78;
      const totalPowerKw = (totalPanels * panelPower) / 1000;

      quantitySnapshot = {
        rowArea,
        totalArea,
        archCount,
        totalProfiles,
        totalPanels,
        totalPanelArea,
        geometricShadePct,
        opticalShadePct,
        effectiveShadePct,
        totalPowerKw,
        panelTransparency,
      };

      setResult("row_area", formatNum(rowArea, 2));
      setResult("total_area", formatNum(totalArea, 2));
      setResult("arch_count", formatNum(archCount, 0));
      setResult("total_profiles", formatNum(totalProfiles, 0));
      setResult("total_panels", formatNum(totalPanels, 0));
      setResult("total_panel_area", formatNum(totalPanelArea, 2));
      setResult("geometric_shade", formatNum(geometricShadePct, 2));
      setResult("optical_shade", formatNum(opticalShadePct, 2));
      setResult("effective_shade", formatNum(effectiveShadePct, 2));
      setResult("total_power_kw", formatNum(totalPowerKw, 2));

      const maxPanelsByLength = Math.floor(profileLength / panelLength);
      if (maxPanelsByLength < panelsPerProfile) {
        plannerWarning.textContent = `אזהרה: באורך פרופיל ${profileLength} מ' נכנסים רק ${maxPanelsByLength} פנלים באורך ${panelLength} מ'.`;
        plannerWarning.hidden = false;
      }

      plannerStatus.textContent = `החישוב הושלם | קשתות לשורה: ${formatNum(archCount, 0)}`;
      return quantitySnapshot;
    } catch (err) {
      quantitySnapshot = null;
      plannerError.textContent = err.message || String(err);
      plannerError.hidden = false;
      plannerStatus.textContent = "יש לתקן את הנתונים ולהריץ שוב";
      [
        "row_area",
        "total_area",
        "arch_count",
        "total_profiles",
        "total_panels",
        "total_panel_area",
        "geometric_shade",
        "optical_shade",
        "effective_shade",
        "total_power_kw",
      ].forEach((key) => setResult(key, "—"));
      return null;
    }
  }

  function ensureQuantity() {
    if (quantitySnapshot) return quantitySnapshot;
    return computeQuantity();
  }

  function applyQuantityToFinancial() {
    if (!quantitySnapshot) return;
    finForm.elements.system_kw.value = String(Number(quantitySnapshot.totalPowerKw.toFixed(4)));
    finForm.elements.total_area.value = String(Number(quantitySnapshot.totalArea.toFixed(4)));
    finForm.elements.total_panels.value = String(quantitySnapshot.totalPanels);
  }

  function goFinancial() {
    if (!ensureQuantity()) return;
    showView("financial");
  }

  function goSummary() {
    if (!ensureQuantity()) return;
    showView("financial");
    applyQuantityToFinancial();
    computeFinancial();
    switchTab("summary");
  }

  function clearPlanner() {
    Object.entries(DEFAULT_PLANNER).forEach(([name, value]) => {
      if (plannerForm.elements[name]) plannerForm.elements[name].value = value;
    });
    quantitySnapshot = null;
    [
      "row_area",
      "total_area",
      "arch_count",
      "total_profiles",
      "total_panels",
      "total_panel_area",
      "geometric_shade",
      "optical_shade",
      "effective_shade",
      "total_power_kw",
    ].forEach((key) => setResult(key, "—"));
    plannerError.hidden = true;
    plannerWarning.hidden = true;
    plannerStatus.textContent = "המסך אופס לברירת מחדל — מוכן לחישוב";
  }

  function setKpis(systemKw, area, panels) {
    document.getElementById("kpi-power").textContent = `${formatNum(systemKw, 2)} kW`;
    document.getElementById("kpi-area").textContent = `${formatNum(area, 0)} מ"ר`;
    document.getElementById("kpi-panels").textContent = formatNum(panels, 0);
  }

  function renderResults(rows) {
    finResults.innerHTML = rows
      .map(
        ([label, value, kind]) => `
      <div>
        <dt>${label}</dt>
        <dd class="${kind || ""}">${value}</dd>
      </div>`
      )
      .join("");
  }

  function computeFinancial(event) {
    if (event) event.preventDefault();
    finError.hidden = true;
    finError.textContent = "";

    try {
      const systemKw = readNonNeg(finForm, "system_kw", "הספק מערכת");
      const totalArea = readNonNeg(finForm, "total_area", "שטח כולל");
      const totalPanels = readNonNeg(finForm, "total_panels", "כמות פאנלים");
      const costPerKw = readNonNeg(finForm, "cost_per_kw", "מחיר הקמה ל־kW");
      // Fixed assumptions for the web tool (no bank-financing UI).
      const yieldPerKw = 1500;
      const deg15 = 0;
      const deg6 = 1;
      const degAfter = 0.5;
      const tierRates = [
        readNonNeg(finForm, "tariff_tier1", "תעריף מדרגה 1"),
        readNonNeg(finForm, "tariff_tier2", "תעריף מדרגה 2"),
        readNonNeg(finForm, "tariff_tier3", "תעריף מדרגה 3"),
        readNonNeg(finForm, "tariff_tier4", "תעריף מדרגה 4"),
      ];
      const maintenancePct = readNonNeg(finForm, "maintenance_pct", "תחזוקה");

      if (maintenancePct > 100) {
        throw new Error("ערכי אחוזים חייבים להיות בין 0 ל־100.");
      }

      const tariffPlan = allocateSaleTariffTiers(systemKw, tierRates);
      const tariff = tariffPlan.weightedAvg;
      const investment = systemKw * costPerKw;
      const firstYearProduction = systemKw * yieldPerKw;
      const firstYearGross = firstYearProduction * tariff;
      const firstYearMaintenance = (firstYearGross * maintenancePct) / 100;
      const firstYearNet = firstYearGross - firstYearMaintenance;

      const operatingCashflows = [];
      let production = firstYearProduction;
      let year10Net = 0;
      let income25Gross = 0;

      for (let year = 1; year <= 40; year += 1) {
        if (year > 1) {
          let degradation = degAfter;
          if (year <= 5) degradation = deg15;
          else if (year === 6) degradation = deg6;
          production *= 1 - degradation / 100;
        }
        const gross = production * tariff;
        const netOperating = gross * (1 - maintenancePct / 100);
        operatingCashflows.push(netOperating);
        if (year <= 25) income25Gross += gross;
        if (year === 10) year10Net = netOperating;
      }

      const cashPayback = paybackYear(investment, operatingCashflows);

      setKpis(systemKw, totalArea, totalPanels);
      renderResults([
        ["עלות מערכת כוללת", money(investment), "warm"],
        ["תעריף מכירה ממוצע משוקלל", `${formatNum(tariff, 6)} ₪/קוט"ש`, "hi"],
        ["תפוקה בשנה הראשונה", `${formatNum(firstYearProduction, 0)} קוט"ש`, "blue"],
        ["הכנסה ברוטו בשנה הראשונה", money(firstYearGross), "hi"],
        ["תחזוקה בשנה הראשונה", money(firstYearMaintenance), ""],
        ["הכנסה נטו", money(firstYearNet), "hi"],
        ["הכנסה משוערת ל־25 שנה", money(income25Gross), "hi"],
        ["החזר השקעה צפוי", yearsLabel(cashPayback), "warm"],
        ["הכנסה נטו תפעולית בשנה 10", money(year10Net), "blue"],
      ]);

      let annualTierTotal = 0;
      tierBody.innerHTML = tariffPlan.rows
        .map((row) => {
          const annualIncome = row.allocatedKw * yieldPerKw * row.rate;
          annualTierTotal += annualIncome;
          const rangeText = row.overflow
            ? `מעל ${formatNum(TARIFF_CAPS[TARIFF_CAPS.length - 1], 0)}`
            : `${formatNum(row.fromKw, 0)}–${formatNum(row.toKw, 0)}`;
          return `<tr>
            <td>${row.index}</td>
            <td>${rangeText}</td>
            <td>${formatNum(row.tierWidthKw, 2)} kW</td>
            <td>${formatNum(row.allocatedKw, 2)} kW</td>
            <td>${formatNum(row.rate, 4)}</td>
            <td>${formatNum(row.weightedPart, 4)}</td>
            <td>${money(annualIncome)}</td>
          </tr>`;
        })
        .join("");

      tiersSummary.textContent =
        `סה"כ הספק במדרגות: ${formatNum(systemKw, 2)} kW | ` +
        `סכום משוקלל: ${formatNum(tariffPlan.weightedSum, 4)} | ` +
        `תעריף ממוצע = ${formatNum(tariffPlan.weightedSum, 4)} ÷ ${formatNum(systemKw, 2)} = ${formatNum(tariff, 6)} ₪/קוט"ש | ` +
        `הכנסה שנתית מכל המדרגות: ${money(annualTierTotal)}`;

      finNote.textContent =
        "החישוב הוא אומדן לפני מס, ביטוח, הצמדה ועלויות חיבור. " +
        "תפוקה שנתית קבועה: 1,500 קוט\"ש ל־kW. " +
        "תעריף המכירה מחושב לפי מדרגות הספק וממוצע משוקלל.";

      lastSnapshot = {
        systemKw,
        totalArea,
        totalPanels,
        costPerKw,
        tariff,
        yieldPerKw,
        maintenancePct,
        investment,
        firstYearProduction,
        firstYearGross,
        cashPayback,
        income25Gross,
      };
      renderSummary();
    } catch (err) {
      finError.textContent = err.message || String(err);
      finError.hidden = false;
    }
  }

  function renderSummary() {
    if (!lastSnapshot) return;
    const snap = lastSnapshot;
    document.getElementById("summary-date").textContent =
      `תאריך: ${new Date().toLocaleDateString("he-IL")}`;

    const rows = [
      ["שטח כולל", `${formatNum(snap.totalArea, 0)} מ"ר`, "#0284c7"],
      ["הספק כולל", `${formatNum(snap.systemKw, 2)} kW`, "#0d9488"],
      ["עלות קילווט מערכת", money(snap.costPerKw), "#1e3a46"],
      ["עלות המערכת", money(snap.investment), "#c2410c"],
      ["תפוקה בשנה הראשונה", `${formatNum(snap.firstYearProduction, 0)} קוט"ש`, "#0284c7"],
      ["הכנסה ברוטו בשנה הראשונה", money(snap.firstYearGross), "#0d9488"],
      ["הכנסה משוערת ל־25 שנה", money(snap.income25Gross), "#0d9488"],
      ["החזר השקעה צפוי", yearsLabel(snap.cashPayback), "#c2410c"],
    ];

    document.getElementById("summary-rows").innerHTML = rows
      .map(
        ([label, value, color]) => `
      <div>
        <dt>${label}</dt>
        <dd style="color:${color}">${value}</dd>
      </div>`
      )
      .join("");

    document.getElementById("summary-assumptions").textContent =
      `הנחות: ${formatNum(snap.costPerKw, 0)} ₪ ל-kW | ` +
      `תעריף ממוצע משוקלל ${formatNum(snap.tariff, 4)} ₪/קוט"ש | ` +
      `${formatNum(snap.yieldPerKw, 0)} קוט"ש ל-kW בשנה | ` +
      `תחזוקה ${formatNum(snap.maintenancePct, 0)}%`;
  }

  function switchTab(tabName) {
    document.querySelectorAll(".calc-tab").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".calc-panel").forEach((panel) => {
      const active = panel.id === `panel-${tabName}`;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
    if (tabName === "summary") renderSummary();
  }

  function onPanelSelect() {
    const name = plannerForm.elements.panel_select.value;
    const preset = PANEL_PRESETS[name];
    if (!preset) return;
    applyingPreset = true;
    Object.entries(preset).forEach(([key, value]) => {
      if (plannerForm.elements[key]) plannerForm.elements[key].value = value;
    });
    applyingPreset = false;
  }

  function onPanelFieldEdit() {
    if (applyingPreset) return;
    if (plannerForm.elements.panel_select.value !== "manual") {
      plannerForm.elements.panel_select.value = "manual";
    }
  }

  gateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = String(document.getElementById("gate-password").value || "").trim();
    if (value === PASSWORD) {
      gateError.hidden = true;
      unlock();
      return;
    }
    gateError.hidden = false;
  });

  plannerForm.addEventListener("submit", computeQuantity);
  document.getElementById("btn-to-financial").addEventListener("click", goFinancial);
  document.getElementById("btn-to-summary").addEventListener("click", goSummary);
  document.getElementById("btn-clear").addEventListener("click", clearPlanner);
  document.getElementById("btn-back-planner").addEventListener("click", () => showView("planner"));
  document.getElementById("panel-select").addEventListener("change", onPanelSelect);

  ["panel_length", "panel_width", "panel_power", "panel_current", "panel_isc", "panel_voltage", "panel_voc"].forEach(
    (name) => {
      plannerForm.elements[name].addEventListener("input", onPanelFieldEdit);
    }
  );

  finForm.addEventListener("submit", computeFinancial);

  document.querySelectorAll(".calc-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("btn-print-summary").addEventListener("click", () => {
    switchTab("summary");
    window.print();
  });

  if (isUnlocked()) showApp();
  else showGate();
})();

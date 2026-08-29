(() => {
  const PASSWORD = "7932";
  const EMAIL_KEY = "asc_affidavit_email";
  const DRAFT_KEY = "asc_affidavit_draft";
  const AUTH_KEY = "asc_affidavit_auth";
  const CALC_KEY = "agrisolar_calc_unlocked";

  const gate = document.getElementById("gate");
  const app = document.getElementById("app");
  const gateForm = document.getElementById("gate-form");
  const gateError = document.getElementById("gate-error");
  const form = document.getElementById("affidavit-form");
  const emailInput = document.getElementById("save-email");
  const emailStatus = document.getElementById("email-status");
  const formStatus = document.getElementById("form-status");

  if (!gate || !app || !gateForm || !form) return;

  const isUnlocked = () =>
    sessionStorage.getItem(AUTH_KEY) === "1" || sessionStorage.getItem(CALC_KEY) === "1";

  const showApp = () => {
    gate.hidden = true;
    app.hidden = false;
    sessionStorage.setItem(AUTH_KEY, "1");
    sessionStorage.setItem(CALC_KEY, "1");
  };

  const showGate = () => {
    gate.hidden = false;
    app.hidden = true;
  };

  if (isUnlocked()) showApp();
  else showGate();

  gateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = String(document.getElementById("gate-password").value || "").trim();
    if (value === PASSWORD) {
      gateError.hidden = true;
      showApp();
      return;
    }
    gateError.hidden = false;
  });

  const savedEmail = localStorage.getItem(EMAIL_KEY) || "";
  if (emailInput) {
    emailInput.value = savedEmail;
    if (emailStatus) {
      emailStatus.textContent = savedEmail
        ? `אימייל שמור: ${savedEmail}`
        : "עדיין אין אימייל שמור — הזינו ולחצו על שמירת אימייל.";
    }
  }

  document.getElementById("btn-save-email")?.addEventListener("click", () => {
    const email = String(emailInput?.value || "").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (emailStatus) emailStatus.textContent = "נא להזין כתובת אימייל תקינה.";
      return;
    }
    localStorage.setItem(EMAIL_KEY, email);
    if (emailStatus) emailStatus.textContent = `אימייל שמור: ${email}`;
  });

  const fields = [
    "declarant_name",
    "declarant_id",
    "company_name",
    "company_id",
    "request_number",
    "contract_account",
    "meter_number",
    "signature_name",
    "declaration_date",
    "signatories_names",
    "attorney_name",
    "attorney_date",
    "attorney_notes",
  ];

  const readDraft = () => {
    try {
      return JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}");
    } catch {
      return {};
    }
  };

  const applyDraft = () => {
    const draft = readDraft();
    fields.forEach((name) => {
      const el = form.elements.namedItem(name);
      if (el && typeof draft[name] === "string") el.value = draft[name];
    });
    if (form.elements.namedItem("clauses_accepted") && draft.clauses_accepted) {
      form.elements.namedItem("clauses_accepted").checked = true;
    }
  };

  applyDraft();

  const collect = () => {
    const data = {};
    fields.forEach((name) => {
      const el = form.elements.namedItem(name);
      data[name] = el ? String(el.value || "").trim() : "";
    });
    data.clauses_accepted = Boolean(form.elements.namedItem("clauses_accepted")?.checked);
    return data;
  };

  document.getElementById("btn-save-draft")?.addEventListener("click", () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(collect()));
    if (formStatus) formStatus.textContent = "הטיוטה נשמרה במכשיר זה.";
  });

  document.getElementById("btn-clear-form")?.addEventListener("click", () => {
    form.reset();
    localStorage.removeItem(DRAFT_KEY);
    if (formStatus) formStatus.textContent = "הטופס נוקה.";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = collect();
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));

    const email = String(localStorage.getItem(EMAIL_KEY) || emailInput?.value || "").trim();
    if (!email) {
      if (formStatus) formStatus.textContent = "יש לשמור תחילה אימייל יעד.";
      emailInput?.focus();
      return;
    }
    if (!data.clauses_accepted) {
      if (formStatus) formStatus.textContent = "נא לאשר את סעיפים 1–7.";
      return;
    }

    const body = [
      "הצהרה על מתן ייפוי כוח לחברה — AgriSolarCom",
      "",
      `אני הח"מ: ${data.declarant_name}`,
      `מספר זיהוי: ${data.declarant_id}`,
      `לחברת: ${data.company_name}`,
      `מספר זיהוי חברה: ${data.company_id}`,
      `מס' בקשה: ${data.request_number || "—"}`,
      `מס' חשבון חוזה צריכה: ${data.contract_account || "—"}`,
      `מספר מונה: ${data.meter_number || "—"}`,
      `חתימת המזמין: ${data.signature_name}`,
      `תאריך: ${data.declaration_date}`,
      "",
      "אישור עו\"ד:",
      `ה\"ה: ${data.signatories_names || "—"}`,
      `עו\"ד / חותמת: ${data.attorney_name || "—"}`,
      `תאריך עו\"ד: ${data.attorney_date || "—"}`,
      `הערות: ${data.attorney_notes || "—"}`,
      "",
      "סעיפים 1–7 אושרו: כן",
    ].join("\n");

    const subject = encodeURIComponent("AgriSolarCom — הצהרה על מתן ייפוי כוח");
    const mailto = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    if (formStatus) formStatus.textContent = `פותח אימייל אל ${email}…`;
  });
})();

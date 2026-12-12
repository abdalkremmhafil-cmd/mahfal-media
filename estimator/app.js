"use strict";
const BUSINESS = [
  { id: "restaurant", label: "مطعم / كافيه", hint: "محتوى أطباق ومنيو رقمي وريلز شهية" },
  { id: "store", label: "متجر / علامة تجارية", hint: "منتجات وحملات موسمية وهوية موحدة" },
  { id: "ngo", label: "مؤسسة تنموية / منظمة", hint: "تقارير أثر ومحتوى إنساني موثق" },
  { id: "personal", label: "حساب شخصي", hint: "بناء حضور شخصي احترافي" }
];
const SERVICES = [
  { id: "page_management", label: "إدارة صفحات التواصل", hint: "خطة محتوى ونشر ورصد تفاعل", qty: false },
  { id: "designs_monthly", label: "تصاميم شهرية", hint: "عدد التصاميم في الشهر", qty: true, def: 8 },
  { id: "reels_monthly", label: "مقاطع ريلز شهرية", hint: "عدد المقاطع في الشهر", qty: true, def: 4 },
  { id: "qr_menu", label: "تصميم منيو رقمي QR", hint: "قائمة تفاعلية للهاتف", qty: false },
  { id: "account_security", label: "تأمين وحماية الحسابات", hint: "صلاحيات وحماية أصول رقمية", qty: false },
  { id: "full_campaign", label: "حملة إعلانية متكاملة", hint: "منشور وستوري وريلز بهوية واحدة", qty: false }
];
const state = { business: BUSINESS[0], selected: new Map() };
let pricing = { currency_note: "يُحدد في عرض السعر الرسمي", whatsapp_number: "967715633092" };

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function renderBusiness() {
  const box = document.getElementById("businessTypes");
  box.innerHTML = "";
  BUSINESS.forEach(b => {
    const btn = el("button", "opt" + (state.business.id === b.id ? " on" : ""));
    btn.append(b.label, el("small", "", b.hint));
    btn.onclick = () => { state.business = b; renderBusiness(); renderSummary(); };
    box.append(btn);
  });
}

function renderServices() {
  const box = document.getElementById("services");
  box.innerHTML = "";
  SERVICES.forEach(s => {
    const on = state.selected.has(s.id);
    const card = el("div", "opt" + (on ? " on" : ""));
    const head = el("button", "", s.label);
    head.style.cssText = "background:none;border:none;color:inherit;font:inherit;cursor:pointer;padding:0;text-align:right";
    head.onclick = () => {
      if (on) state.selected.delete(s.id);
      else state.selected.set(s.id, s.qty ? s.def : 1);
      renderServices(); renderSummary();
    };
    card.append(head, el("small", "", s.hint));
    if (on && s.qty) {
      const row = el("div", "qty");
      const minus = el("button", "", "−"), plus = el("button", "", "+");
      const val = el("b", "", String(state.selected.get(s.id)));
      minus.onclick = () => { state.selected.set(s.id, Math.max(1, state.selected.get(s.id) - 1)); renderServices(); renderSummary(); };
      plus.onclick = () => { state.selected.set(s.id, Math.min(60, state.selected.get(s.id) + 1)); renderServices(); renderSummary(); };
      row.append(minus, val, plus);
      card.append(row);
    }
    box.append(card);
  });
}

function summaryLines() {
  const lines = [`نوع النشاط: ${state.business.label}`];
  if (!state.selected.size) lines.push("لم تُختر عناصر بعد");
  SERVICES.forEach(s => {
    if (state.selected.has(s.id)) {
      const q = state.selected.get(s.id);
      lines.push(s.qty ? `${s.label}: ${q}` : s.label);
    }
  });
  return lines;
}

function renderSummary() {
  const box = document.getElementById("summary");
  const items = summaryLines().map(l => `<li>${l}</li>`).join("");
  box.innerHTML =
    `<ul>${items}</ul>` +
    `<p><b>المدة التقديرية:</b> تُحدد في عرض السعر الرسمي حسب حجم الباقة.</p>` +
    `<p><b>مخرجات الجودة:</b> هوية موحدة، تدقيق QA قبل أي نشر، تقرير أداء.</p>` +
    `<p><b>التكلفة:</b> ${pricing.currency_note}.</p>`;
  const text = "مرحباً محفل ميديا، أرغب في باقة:\n" + summaryLines().join("\n");
  document.getElementById("whatsappBtn").href =
    `https://wa.me/${pricing.whatsapp_number}?text=${encodeURIComponent(text)}`;
}

fetch("pricing-config.json")
  .then(r => r.json())
  .then(cfg => { pricing = Object.assign(pricing, cfg); renderSummary(); })
  .catch(() => renderSummary());

renderBusiness();
renderServices();
renderSummary();

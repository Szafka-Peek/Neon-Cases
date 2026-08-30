// ---------- icon library (simple line-art SVGs, stroke = currentColor) ----------
const ICONS = {
  compass: `<circle cx="20" cy="20" r="14"/><path d="M20 12 L23 20 L20 28 L17 20 Z"/><circle cx="20" cy="20" r="1.5" fill="currentColor"/>`,
  sextant: `<path d="M8 28 A16 16 0 0 1 32 28" fill="none"/><path d="M20 28 L20 10 L27 17 Z"/><circle cx="20" cy="28" r="1.5" fill="currentColor"/>`,
  plank: `<rect x="7" y="14" width="26" height="12" rx="1"/><line x1="7" y1="18" x2="33" y2="18"/><line x1="7" y1="22" x2="33" y2="22"/><circle cx="12" cy="20" r="1" fill="currentColor"/><circle cx="28" cy="20" r="1" fill="currentColor"/>`,
  lantern: `<path d="M14 14 A6 6 0 0 1 26 14" fill="none"/><rect x="12" y="14" width="16" height="16" rx="2"/><path d="M17 19 Q20 24 20 27 Q23 24 17 19 Z"/><line x1="20" y1="30" x2="20" y2="33"/>`,
  chain: `<ellipse cx="14" cy="16" rx="6" ry="4" transform="rotate(-20 14 16)"/><ellipse cx="24" cy="20" rx="6" ry="4" transform="rotate(-20 24 20)"/><ellipse cx="16" cy="26" rx="6" ry="4" transform="rotate(-20 16 26)"/>`,
  bell: `<path d="M14 24 C14 15 26 15 26 24 L28 27 L12 27 Z"/><line x1="17" y1="27" x2="17" y2="29"/><line x1="23" y1="27" x2="23" y2="29"/><circle cx="20" cy="10" r="2"/>`,
  spyglass: `<path d="M8 26 L18 16 L24 22 L14 32 Z"/><rect x="17" y="10" width="16" height="8" rx="1" transform="rotate(45 25 14)"/>`,
  helmet: `<path d="M9 26 A11 11 0 0 1 31 26 Z"/><rect x="7" y="26" width="26" height="4" rx="1"/><circle cx="20" cy="20" r="4"/><line x1="20" y1="9" x2="20" y2="5"/><circle cx="20" cy="4" r="1.4" fill="currentColor"/>`,
  chronometer: `<circle cx="20" cy="20" r="13"/><line x1="20" y1="20" x2="20" y2="12"/><line x1="20" y1="20" x2="25" y2="22"/><circle cx="20" cy="20" r="1.3" fill="currentColor"/><line x1="20" y1="7" x2="20" y2="9"/><line x1="20" y1="31" x2="20" y2="33"/>`,
  figurehead: `<path d="M13 30 C10 20 14 10 22 9 C20 13 24 15 21 19 C26 19 25 25 20 27 C22 29 18 31 13 30 Z"/>`,
  atlas: `<path d="M20 14 C16 11 11 11 8 13 L8 27 C11 25 16 25 20 28 Z"/><path d="M20 14 C24 11 29 11 32 13 L32 27 C29 25 24 25 20 28 Z"/>`,
  crown: `<path d="M9 27 L11 15 L16 21 L20 12 L24 21 L29 15 L31 27 Z"/><line x1="9" y1="27" x2="31" y2="27"/><circle cx="20" cy="17" r="1.2" fill="currentColor"/>`,
};

function iconSVG(key, extraClass) {
  const paths = ICONS[key] || ICONS.compass;
  return `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" class="${extraClass || ""}">${paths}</svg>`;
}

// ---------- state ----------
const STORAGE_KEY = "salvage-state-v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { balance: CRATE.startingBalance, hold: [] };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

let state = loadState();
let nextId = state.hold.reduce((m, i) => Math.max(m, i.id), 0) + 1;
let isOpening = false;

// ---------- helpers ----------
function tierOf(id) { return TIERS.find(t => t.id === id); }

function weightedRoll() {
  const total = TIERS.reduce((s, t) => s + t.weight, 0);
  let r = Math.random() * total;
  for (const t of TIERS) {
    if (r < t.weight) return t;
    r -= t.weight;
  }
  return TIERS[0];
}

function randomItemOfTier(tierId) {
  const pool = ITEMS.filter(i => i.tier === tierId);
  return pool[Math.floor(Math.random() * pool.length)];
}

function sellValue(item) {
  const t = tierOf(item.tier);
  // deterministic-ish spread using item name so repeated sells of the same
  // recovered item don't jitter, but different items in a tier still vary
  const seed = item.name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const span = t.max - t.min;
  return t.min + (seed % (span + 1));
}

function fmt(n) { return n.toLocaleString("en-US"); }

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

// ---------- render ----------
function renderBalance() {
  document.getElementById("balance").textContent = fmt(state.balance);
  const openBtn = document.getElementById("open-btn");
  openBtn.disabled = state.balance < CRATE.cost || isOpening;
}

function renderOdds() {
  const body = document.getElementById("odds-body");
  const total = TIERS.reduce((s, t) => s + t.weight, 0);
  body.innerHTML = TIERS.slice().reverse().map(t => `
    <tr>
      <td><span class="tier-dot" style="background:var(--tier-${t.id})"></span>${t.label}</td>
      <td>${(t.weight / total * 100).toFixed(t.weight < 15 ? 1 : 0)}%</td>
    </tr>
  `).join("");
}

function renderHold() {
  const grid = document.getElementById("hold-grid");
  const empty = document.getElementById("hold-empty");
  document.getElementById("hold-count").textContent =
    state.hold.length === 1 ? "1 item recovered" : `${state.hold.length} items recovered`;

  if (state.hold.length === 0) {
    grid.innerHTML = "";
    grid.appendChild(empty);
    return;
  }

  grid.innerHTML = state.hold.slice().reverse().map(item => {
    const t = tierOf(item.tier);
    const val = sellValue(item);
    return `
      <div class="hold-item bg-${item.tier}" style="border:1px solid var(--tier-${item.tier})">
        <div class="t-${item.tier}">${iconSVG(item.icon)}</div>
        <div class="item-name">${item.name}</div>
        <div class="item-tier t-${item.tier}">${t.label}</div>
        <button class="item-sell" data-id="${item.id}">Sell for ${fmt(val)}</button>
      </div>
    `;
  }).join("");

  grid.querySelectorAll(".item-sell").forEach(btn => {
    btn.addEventListener("click", () => sellFromHold(parseInt(btn.dataset.id, 10)));
  });
}

function sellFromHold(id) {
  const idx = state.hold.findIndex(i => i.id === id);
  if (idx === -1) return;
  const item = state.hold[idx];
  const val = sellValue(item);
  state.balance += val;
  state.hold.splice(idx, 1);
  saveState();
  renderBalance();
  renderHold();
  toast(`Sold ${item.name} for ${fmt(val)} doubloons`);
}

// ---------- crate opening ----------
function buildReelStrip(landingItem) {
  const track = document.getElementById("reel-track");
  track.style.transition = "none";
  track.style.transform = "translateX(0px)";
  track.innerHTML = "";

  const ITEM_WIDTH = 96 + 12; // width + gap
  const REEL_LENGTH = 40;
  const landingIndex = REEL_LENGTH - 6;

  const strip = [];
  for (let i = 0; i < REEL_LENGTH; i++) {
    if (i === landingIndex) {
      strip.push(landingItem);
    } else {
      const t = weightedRoll();
      strip.push(randomItemOfTier(t.id));
    }
  }

  strip.forEach(item => {
    const t = tierOf(item.tier);
    const div = document.createElement("div");
    div.className = `reel-item bg-${item.tier}`;
    div.innerHTML = `<div class="t-${item.tier}">${iconSVG(item.icon)}</div><div class="item-name">${item.name}</div>`;
    track.appendChild(div);
  });

  // force reflow, then animate to center the landing item under the marker
  const frameWidth = document.querySelector(".reel-frame").clientWidth;
  const targetOffset = landingIndex * ITEM_WIDTH + ITEM_WIDTH / 2 - frameWidth / 2;

  track.getBoundingClientRect(); // reflow
  requestAnimationFrame(() => {
    track.style.transition = "transform 3.2s cubic-bezier(0.12, 0.75, 0.15, 1)";
    track.style.transform = `translateX(-${targetOffset}px)`;
  });
}

function openCrate() {
  if (isOpening) return;
  if (state.balance < CRATE.cost) { toast("Not enough doubloons"); return; }

  isOpening = true;
  state.balance -= CRATE.cost;
  saveState();
  renderBalance();

  document.getElementById("reel-section").hidden = false;
  document.getElementById("reel-result").hidden = true;
  document.getElementById("reel-section").scrollIntoView({ behavior: "smooth", block: "nearest" });

  const lid = document.getElementById("crate-lid");
  const bubbles = document.querySelector(".bubbles");
  lid.classList.add("open");
  bubbles.classList.add("active");

  const wonTier = weightedRoll();
  const wonItemDef = randomItemOfTier(wonTier.id);

  buildReelStrip(wonItemDef);

  setTimeout(() => {
    lid.classList.remove("open");
    bubbles.classList.remove("active");

    const item = { ...wonItemDef, id: nextId++ };
    state.hold.push(item);
    saveState();
    renderHold();

    const t = tierOf(item.tier);
    const resultEl = document.getElementById("reel-result");
    document.getElementById("result-name").textContent = item.name;
    const tierLabel = document.getElementById("result-tier");
    tierLabel.textContent = t.label;
    tierLabel.className = `result-tier t-${item.tier}`;
    document.getElementById("sell-value").textContent = fmt(sellValue(item));
    resultEl.hidden = false;

    document.getElementById("keep-btn").onclick = () => {
      toast(`${item.name} stowed in the hold`);
    };
    document.getElementById("sell-btn").onclick = () => {
      sellFromHold(item.id);
      resultEl.hidden = true;
    };

    isOpening = false;
    renderBalance();
  }, 3400);
}

// ---------- wire up ----------
document.getElementById("open-cost").textContent = `${CRATE.cost} doubloons`;
document.getElementById("open-btn").addEventListener("click", openCrate);

document.getElementById("odds-toggle").addEventListener("click", () => {
  const panel = document.getElementById("odds-panel");
  const btn = document.getElementById("odds-toggle");
  const willShow = panel.hidden;
  panel.hidden = !willShow;
  btn.setAttribute("aria-expanded", String(willShow));
  btn.textContent = willShow ? "Hide odds" : "View odds";
});

document.getElementById("reset-btn").addEventListener("click", () => {
  if (!confirm("Reset your balance and cargo hold? This can't be undone.")) return;
  state = { balance: CRATE.startingBalance, hold: [] };
  nextId = 1;
  saveState();
  renderBalance();
  renderHold();
  document.getElementById("reel-section").hidden = true;
  toast("Progress reset");
});

renderBalance();
renderOdds();
renderHold();

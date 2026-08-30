// ---------- icon library (original simplified silhouettes, stroke = currentColor) ----------
const ICONS = {
  rifle: `<path d="M4 24 L4 20 L26 20 L26 15 L30 15 L30 20 L34 20 L34 24 L20 24 L20 28 L16 28 L16 24 Z"/><rect x="7" y="17" width="4" height="3"/><line x1="30" y1="20" x2="36" y2="20"/>`,
  pistol: `<path d="M8 18 L28 18 L28 22 L20 22 L20 30 L14 30 L14 24 L8 24 Z"/><rect x="24" y="14" width="8" height="4"/>`,
  smg: `<path d="M4 20 L4 17 L24 17 L24 14 L30 14 L30 17 L34 17 L34 21 L18 21 L18 27 L12 27 L12 21 Z"/><rect x="16" y="21" width="3" height="8"/>`,
  sniper: `<line x1="2" y1="20" x2="36" y2="20"/><rect x="10" y="17" width="14" height="3"/><path d="M24 20 L24 26 L18 26 L18 20 Z"/><line x1="14" y1="14" x2="14" y2="17"/>`,
  blade: `<path d="M20 4 L23 22 L20 36 L17 22 Z"/><line x1="14" y1="26" x2="26" y2="26"/><rect x="17" y="26" width="6" height="7" rx="1"/>`,
};

function iconSVG(key, extraClass) {
  const paths = ICONS[key] || ICONS.rifle;
  return `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" class="${extraClass || ""}">${paths}</svg>`;
}

// ---------- state ----------
const STORAGE_KEY = "nulldrop-state-v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { balance: CASE.startingBalance, hold: [] };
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
  const seed = (item.weapon + item.skin).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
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
  openBtn.disabled = state.balance < CASE.cost || isOpening;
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

function renderInventory() {
  const grid = document.getElementById("inventory-grid");
  const empty = document.getElementById("inventory-empty");
  document.getElementById("inventory-count").textContent =
    state.hold.length === 1 ? "1 item rendered" : `${state.hold.length} items rendered`;

  if (state.hold.length === 0) {
    grid.innerHTML = "";
    grid.appendChild(empty);
    return;
  }

  grid.innerHTML = state.hold.slice().reverse().map(item => {
    const t = tierOf(item.tier);
    const val = sellValue(item);
    return `
      <div class="inv-item bg-${item.tier}" style="border:1px solid var(--tier-${item.tier})">
        <div class="t-${item.tier}">${iconSVG(item.shape)}</div>
        <div class="item-name">${item.skin}</div>
        <div class="item-weapon">${item.weapon}</div>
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
  renderInventory();
  toast(`Sold ${item.skin} for ${fmt(val)} credits`);
}

// ---------- case opening ----------
function buildReelStrip(landingItem) {
  const track = document.getElementById("reel-track");
  track.style.transition = "none";
  track.style.transform = "translateX(0px)";
  track.innerHTML = "";

  const ITEM_WIDTH = 96 + 12;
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
    const div = document.createElement("div");
    div.className = `reel-item bg-${item.tier}`;
    div.innerHTML = `<div class="t-${item.tier}">${iconSVG(item.shape)}</div><div class="item-name">${item.skin}</div>`;
    track.appendChild(div);
  });

  const frameWidth = document.querySelector(".reel-frame").clientWidth;
  const targetOffset = landingIndex * ITEM_WIDTH + ITEM_WIDTH / 2 - frameWidth / 2;

  track.getBoundingClientRect();
  requestAnimationFrame(() => {
    track.style.transition = "transform 3.2s cubic-bezier(0.12, 0.75, 0.15, 1)";
    track.style.transform = `translateX(-${targetOffset}px)`;
  });
}

function openCase() {
  if (isOpening) return;
  if (state.balance < CASE.cost) { toast("Not enough credits"); return; }

  isOpening = true;
  state.balance -= CASE.cost;
  saveState();
  renderBalance();

  document.getElementById("reel-section").hidden = false;
  document.getElementById("reel-result").hidden = true;
  document.getElementById("reel-section").scrollIntoView({ behavior: "smooth", block: "nearest" });

  const top = document.getElementById("capsule-top");
  const bottom = document.getElementById("capsule-bottom");
  const glow = document.getElementById("capsule-glow");
  const particles = document.getElementById("particles");
  top.classList.add("open");
  bottom.classList.add("open");
  glow.classList.add("active");
  particles.classList.add("active");

  const wonTier = weightedRoll();
  const wonItemDef = randomItemOfTier(wonTier.id);

  buildReelStrip(wonItemDef);

  setTimeout(() => {
    top.classList.remove("open");
    bottom.classList.remove("open");
    glow.classList.remove("active");
    particles.classList.remove("active");

    const item = { ...wonItemDef, id: nextId++ };
    state.hold.push(item);
    saveState();
    renderInventory();

    const t = tierOf(item.tier);
    const resultEl = document.getElementById("reel-result");
    document.getElementById("result-name").textContent = item.skin;
    document.getElementById("result-weapon").textContent = item.weapon;
    const tierLabel = document.getElementById("result-tier");
    tierLabel.textContent = t.label;
    tierLabel.className = `result-tier t-${item.tier}`;
    document.getElementById("sell-value").textContent = fmt(sellValue(item));
    resultEl.hidden = false;

    if (item.tier === "anomalous" || item.tier === "singular") {
      const frame = document.querySelector(".reel-frame");
      frame.classList.add("glitch");
      setTimeout(() => frame.classList.remove("glitch"), 500);
    }

    document.getElementById("keep-btn").onclick = () => {
      toast(`${item.skin} added to inventory`);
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
document.getElementById("case-name").textContent = CASE.name;
document.getElementById("open-cost").textContent = `${CASE.cost} credits`;
document.getElementById("open-btn").addEventListener("click", openCase);

document.getElementById("odds-toggle").addEventListener("click", () => {
  const panel = document.getElementById("odds-panel");
  const btn = document.getElementById("odds-toggle");
  const willShow = panel.hidden;
  panel.hidden = !willShow;
  btn.setAttribute("aria-expanded", String(willShow));
  btn.textContent = willShow ? "Hide odds" : "View odds";
});

document.getElementById("reset-btn").addEventListener("click", () => {
  if (!confirm("Reset your balance and inventory? This can't be undone.")) return;
  state = { balance: CASE.startingBalance, hold: [] };
  nextId = 1;
  saveState();
  renderBalance();
  renderInventory();
  document.getElementById("reel-section").hidden = true;
  toast("Progress reset");
});

renderBalance();
renderOdds();
renderInventory();

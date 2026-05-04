# Juwenalia App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Zbudować mobilną aplikację webową (vanilla HTML/CSS/JS) pokazującą harmonogram Juwenaliów Rzeszowskich 2025 z widokiem "co gra teraz", pełnym planem i mapą terenu.

**Architecture:** Cztery pliki — `index.html` (szkielet + nawigacja), `style.css` (dark theme, mobile-first), `data.js` (statyczne dane harmonogramu), `app.js` (logika: zakładki, "teraz", plan). Brak backendu, frameworków ani build-step. Działa offline po pierwszym załadowaniu.

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), bez zewnętrznych zależności.

---

## Struktura plików

```
mapaJuwe/
├── index.html          # HTML shell, nawigacja dolna, kontenery zakładek
├── style.css           # Dark theme, mobile layout, karty, progress bar
├── data.js             # Statyczne dane: harmonogram obu dni, 3 scen
├── app.js              # Logika: przełączanie zakładek, "teraz", plan, mapa
└── Mapa-Juwenalia.png  # (istniejący) obraz mapy terenu
```

---

## Task 1: HTML Shell

**Files:**
- Create: `index.html`

- [ ] **Step 1: Utwórz `index.html`**

```html
<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>Juwenalia Rzeszów 2025</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>

  <!-- HEADER -->
  <header class="app-header">
    <span class="app-title">28. Juwenalia Rzeszów</span>
    <span class="live-badge" id="live-badge">● LIVE</span>
  </header>

  <!-- TAB: TERAZ -->
  <main id="tab-teraz" class="tab-panel active">
    <div class="day-toggle">
      <button class="day-btn active" data-day="8">8 maja</button>
      <button class="day-btn" data-day="9">9 maja</button>
    </div>
    <div class="now-cards" id="now-cards">
      <!-- wypełniane przez app.js -->
    </div>
  </main>

  <!-- TAB: PLAN -->
  <main id="tab-plan" class="tab-panel">
    <div class="day-toggle">
      <button class="day-btn active" data-day="8">8 maja</button>
      <button class="day-btn" data-day="9">9 maja</button>
    </div>
    <div class="stage-tabs">
      <button class="stage-tab active" data-stage="prz">PRz</button>
      <button class="stage-tab" data-stage="brend">Brend</button>
      <button class="stage-tab" data-stage="bunkier">Bunkier</button>
    </div>
    <div class="schedule-list" id="schedule-list">
      <!-- wypełniane przez app.js -->
    </div>
  </main>

  <!-- TAB: MAPA -->
  <main id="tab-mapa" class="tab-panel">
    <div class="map-container">
      <img src="Mapa-Juwenalia.png" alt="Mapa terenu Juwenaliów" class="map-img" id="map-img">
    </div>
    <div class="map-legend">
      <span class="legend-dot prz"></span><span>Scena PRz</span>
      <span class="legend-dot brend"></span><span>Scena Brend</span>
      <span class="legend-dot bunkier"></span><span>Scena Bunkier</span>
    </div>
  </main>

  <!-- BOTTOM NAV -->
  <nav class="bottom-nav">
    <button class="nav-btn active" data-tab="teraz">
      <span class="nav-icon">⚡</span>
      <span class="nav-label">Teraz</span>
    </button>
    <button class="nav-btn" data-tab="plan">
      <span class="nav-icon">📅</span>
      <span class="nav-label">Plan</span>
    </button>
    <button class="nav-btn" data-tab="mapa">
      <span class="nav-icon">🗺</span>
      <span class="nav-label">Mapa</span>
    </button>
  </nav>

  <script src="data.js"></script>
  <script src="app.js"></script>
</body>
</html>
```

- [ ] **Step 2: Otwórz `index.html` w przeglądarce i sprawdź że strona się ładuje bez błędów w konsoli (poza brakiem data.js / app.js)**

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat: add HTML shell with bottom nav and tab containers"
```

---

## Task 2: Dane harmonogramu

**Files:**
- Create: `data.js`

Czasy po północy (01:xx, 00:xx) należą do tego samego "dnia festiwalowego" co wieczór. Przechowujemy je jako string `HH:MM`, a logika konwersji jest w `app.js`.

- [ ] **Step 1: Utwórz `data.js`**

```js
// data.js
// Harmonogram Juwenaliów Rzeszowskich 2025
// Czasy to starty każdego slotu. Slot kończy się gdy zaczyna następny.
// Ostatni slot każdej sceny kończy się o stałej godzinie END_HOUR (3:00).

const SCHEDULE = {
  8: {
    prz: [
      { time: '18:00', artist: 'Enej' },
      { time: '19:30', artist: 'Bass Astral' },
      { time: '20:40', artist: 'Strachy na Lachy' },
      { time: '22:15', artist: 'Lady Pank' },
      { time: '23:50', artist: 'Kacperczyk' },
      { time: '01:05', artist: 'Bracia Figo Fagot' },
    ],
    brend: [
      { time: '17:30', artist: 'MIU' },
      { time: '19:00', artist: 'Malik Montana' },
      { time: '20:30', artist: 'Pezet' },
      { time: '22:00', artist: 'Kizo' },
      { time: '23:15', artist: 'Żabson' },
      { time: '00:45', artist: 'White 2115' },
    ],
    bunkier: [
      { time: '19:30', artist: 'Bajorson' },
      { time: '20:45', artist: 'Baciary' },
      { time: '22:00', artist: 'Skolim' },
      { time: '23:15', artist: 'Chwytak & DJ Wiktor & Zuza' },
      { time: '00:15', artist: 'DJ Killer' },
      { time: '01:15', artist: 'DJ Avi' },
    ],
  },
  9: {
    prz: [
      { time: '18:00', artist: 'Bletka' },
      { time: '19:15', artist: 'Tom Pigment' },
      { time: '20:05', artist: 'Maryla Rodowicz' },
      { time: '21:45', artist: 'Dżem' },
      { time: '23:40', artist: 'Nocny Kochanek' },
      { time: '01:05', artist: 'Myslovitz' },
    ],
    brend: [
      { time: '17:30', artist: 'Zippy Ogar' },
      { time: '18:25', artist: 'Jacob Crucian' },
      { time: '19:05', artist: 'Sentino' },
      { time: '20:05', artist: 'Rów Babicze' },
      { time: '21:25', artist: 'Bambi' },
      { time: '22:55', artist: 'PRO8L3M' },
      { time: '00:45', artist: 'Gibbs' },
    ],
    bunkier: [
      { time: '19:30', artist: 'Majki' },
      { time: '20:45', artist: 'Zenon Martyniuk' },
      { time: '21:50', artist: 'Cypis' },
      { time: '22:30', artist: 'Aptekarze' },
      { time: '23:15', artist: 'Ola Ciupa' },
      { time: '00:15', artist: 'DJ Akun' },
      { time: '01:15', artist: 'DJ Avi' },
    ],
  },
};

// Kolory per scena — używane w CSS i JS
const STAGE_META = {
  prz:     { label: 'Scena PRz',     color: '#ff4466', bgColor: '#1a0010' },
  brend:   { label: 'Scena Brend',   color: '#44cc77', bgColor: '#0d1a10' },
  bunkier: { label: 'Scena Bunkier', color: '#4488ff', bgColor: '#0d0d1a' },
};

// Ostatni slot kończy się o 3:00 (dzień następny)
const FESTIVAL_END_HOUR = 3; // 03:00
```

- [ ] **Step 2: Dodaj `<script src="data.js"></script>` jest już w `index.html` — sprawdź w konsoli przeglądarki że `SCHEDULE` i `STAGE_META` są dostępne globalnie: wpisz `SCHEDULE` w DevTools Console**

- [ ] **Step 3: Commit**

```bash
git add data.js
git commit -m "feat: add static schedule data for both days and 3 stages"
```

---

## Task 3: Style CSS

**Files:**
- Create: `style.css`

- [ ] **Step 1: Utwórz `style.css`**

```css
/* ===== RESET & BASE ===== */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #0d0d0d;
  --bg-card: #111111;
  --bg-card-2: #1a1a1a;
  --text: #ffffff;
  --text-muted: #aaaaaa;
  --text-dim: #444444;
  --border: #222222;
  --prz: #ff4466;
  --brend: #44cc77;
  --bunkier: #4488ff;
  --nav-h: 64px;
  --header-h: 48px;
}

html, body {
  height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 16px;
  overflow: hidden;
}

/* ===== HEADER ===== */
.app-header {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: var(--header-h);
  background: #111;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  z-index: 100;
}

.app-title {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.live-badge {
  font-size: 11px;
  font-weight: 700;
  color: var(--prz);
  opacity: 0;
  transition: opacity 0.3s;
}

.live-badge.visible { opacity: 1; }

/* ===== TAB PANELS ===== */
.tab-panel {
  display: none;
  position: fixed;
  top: var(--header-h);
  left: 0; right: 0;
  bottom: var(--nav-h);
  overflow-y: auto;
  padding: 12px;
  -webkit-overflow-scrolling: touch;
}

.tab-panel.active { display: block; }

/* ===== DAY TOGGLE ===== */
.day-toggle {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.day-btn {
  flex: 1;
  padding: 8px;
  border: none;
  border-radius: 20px;
  background: var(--bg-card-2);
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.day-btn.active {
  background: var(--prz);
  color: #fff;
}

/* ===== NOW CARDS ===== */
.now-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.now-card {
  border-radius: 10px;
  border: 1px solid transparent;
  padding: 12px;
  transition: border-color 0.3s;
}

.now-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.now-card-stage {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.now-badge {
  font-size: 9px;
  font-weight: 700;
  border-radius: 4px;
  padding: 2px 6px;
  color: #000;
}

.now-card-artist {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.now-card-time {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.now-card-empty {
  font-size: 15px;
  color: var(--text-muted);
  font-style: italic;
}

/* Progress bar */
.progress-track {
  height: 4px;
  background: #2a2a2a;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 1s linear;
}

/* ===== STAGE TABS (Plan) ===== */
.stage-tabs {
  display: flex;
  border-bottom: 1px solid var(--border);
  margin-bottom: 12px;
}

.stage-tab {
  padding: 8px 16px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.2s, border-color 0.2s;
}

.stage-tab.active[data-stage="prz"]     { color: var(--prz);     border-color: var(--prz); }
.stage-tab.active[data-stage="brend"]   { color: var(--brend);   border-color: var(--brend); }
.stage-tab.active[data-stage="bunkier"] { color: var(--bunkier); border-color: var(--bunkier); }

/* ===== SCHEDULE LIST ===== */
.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.schedule-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  border-radius: 6px;
  transition: background 0.2s;
}

.schedule-item.past {
  opacity: 0.35;
}

.schedule-item.current {
  border-left: 3px solid;
  padding-left: 5px;
}

.schedule-item.current[data-stage="prz"]     { background: #1a001088; border-color: var(--prz); }
.schedule-item.current[data-stage="brend"]   { background: #0d1a1088; border-color: var(--brend); }
.schedule-item.current[data-stage="bunkier"] { background: #0d0d1a88; border-color: var(--bunkier); }

.schedule-time {
  font-size: 13px;
  color: var(--text-muted);
  width: 42px;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.schedule-item.current .schedule-time {
  font-weight: 700;
}

.schedule-artist {
  font-size: 15px;
  color: var(--text);
}

.schedule-item.current .schedule-artist {
  font-weight: 700;
}

.schedule-now-icon {
  font-size: 11px;
  margin-left: auto;
}

/* ===== MAPA ===== */
.map-container {
  width: 100%;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
  touch-action: pinch-zoom pan-x pan-y;
  border-radius: 8px;
  background: #1a1a2e;
  margin-bottom: 12px;
}

.map-img {
  display: block;
  width: 100%;
  max-width: none;
}

.map-legend {
  display: flex;
  gap: 16px;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--text-muted);
}

.legend-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 4px;
}

.legend-dot.prz     { background: var(--prz); }
.legend-dot.brend   { background: var(--brend); }
.legend-dot.bunkier { background: var(--bunkier); }

/* ===== BOTTOM NAV ===== */
.bottom-nav {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  height: var(--nav-h);
  background: #111;
  border-top: 1px solid var(--border);
  display: flex;
  z-index: 100;
}

.nav-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-top: 2px solid transparent;
  padding: 0;
  transition: border-color 0.2s;
}

.nav-btn.active { border-top-color: var(--prz); }

.nav-icon { font-size: 20px; }

.nav-label {
  font-size: 10px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.nav-btn.active .nav-label { color: var(--prz); }
```

- [ ] **Step 2: Odśwież `index.html` w przeglądarce — powinnaś widzieć ciemne tło, header na górze "28. Juwenalia Rzeszów" i 3 przyciski dolnej nawigacji (bez treści w panelach)**

- [ ] **Step 3: Commit**

```bash
git add style.css
git commit -m "feat: add dark theme CSS with mobile layout, nav, cards"
```

---

## Task 4: Logika nawigacji zakładek

**Files:**
- Create: `app.js`

- [ ] **Step 1: Utwórz `app.js` z logiką przełączania zakładek i pomocniczymi funkcjami czasu**

```js
// app.js

// ─── HELPERS ────────────────────────────────────────────────────────────────

/**
 * Konwertuje "HH:MM" na minuty od 12:00 (południe).
 * Godziny po północy (00:xx – 05:xx) traktowane jako następny dzień (+24h).
 * Dzięki temu 01:05 > 23:50 i można porównywać naiwnie.
 */
function timeToMins(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  let total = h * 60 + m;
  // Godziny "nocne" (przed 12:00) należą do następnej doby
  if (h < 12) total += 24 * 60;
  // Minuty od 12:00
  return total - 12 * 60;
}

/**
 * Zwraca minuty od 12:00 dla aktualnego czasu.
 */
function nowMins() {
  const now = new Date();
  let total = now.getHours() * 60 + now.getMinutes();
  if (now.getHours() < 12) total += 24 * 60;
  return total - 12 * 60;
}

/**
 * Zwraca numer dnia festiwalowego (8 lub 9) na podstawie daty.
 * Przed lub po festiwalu → domyślnie 8.
 */
function detectDay() {
  const now = new Date();
  const m = now.getMonth() + 1; // 1-indexed
  const d = now.getDate();
  // Godziny po północy wciąż "liczą się" jako poprzedni dzień festiwalowy
  const hour = now.getHours();
  if (m === 5 && d === 8 && hour >= 12) return 8;
  if (m === 5 && d === 9 && hour < 12)  return 8; // noc 8/9 maja po północy
  if (m === 5 && d === 9 && hour >= 12) return 9;
  if (m === 5 && d === 10 && hour < 12) return 9; // noc 9/10 maja po północy
  return 8; // domyślnie
}

// ─── STATE ───────────────────────────────────────────────────────────────────

const state = {
  activeTab: 'teraz',       // 'teraz' | 'plan' | 'mapa'
  terazDay: detectDay(),    // 8 | 9
  planDay: detectDay(),     // 8 | 9
  planStage: 'prz',         // 'prz' | 'brend' | 'bunkier'
};

// ─── TAB NAVIGATION ──────────────────────────────────────────────────────────

function switchTab(tab) {
  state.activeTab = tab;

  document.querySelectorAll('.tab-panel').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

  document.getElementById('tab-' + tab).classList.add('active');
  document.querySelector(`.nav-btn[data-tab="${tab}"]`).classList.add('active');
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ─── INIT ────────────────────────────────────────────────────────────────────
// Uzupełniane stopniowo w Tasks 5 i 6 — wywołanie init() dodawane na końcu Task 6

function init() {
  // renderTeraz() i setupDayToggles() dodane w Task 5
  // renderPlan() i setupStageTabs() dodane w Task 6
}
```

- [ ] **Step 2: Odśwież przeglądarkę — zakładki dolne powinny przełączać widoki (Teraz / Plan / Mapa). Sprawdź w konsoli że brak błędów.**

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "feat: add tab navigation and time helper functions"
```

---

## Task 5: Ekran "Teraz"

**Files:**
- Modify: `app.js` — dodaj `renderTeraz()` i `setupDayToggles()` dla zakładki Teraz

- [ ] **Step 1: Dodaj na końcu `app.js` (przed `init()`) funkcję `renderTeraz`**

```js
// ─── TERAZ ───────────────────────────────────────────────────────────────────

/**
 * Zwraca aktualnie grający slot dla danej sceny i dnia.
 * Zwraca: { slot, nextSlot, progress } lub null jeśli nic nie gra.
 */
function getCurrentSlot(day, stage) {
  const slots = SCHEDULE[day][stage];
  const now = nowMins();
  // Koniec ostatniego slotu: FESTIVAL_END_HOUR (np. 3:00)
  const endMins = timeToMins(`0${FESTIVAL_END_HOUR}:00`.slice(-5));

  for (let i = 0; i < slots.length; i++) {
    const start = timeToMins(slots[i].time);
    const end = i + 1 < slots.length ? timeToMins(slots[i + 1].time) : endMins;
    if (now >= start && now < end) {
      const progress = Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
      return { slot: slots[i], nextSlot: slots[i + 1] || null, start, end, progress };
    }
  }
  return null;
}

function renderTeraz() {
  const day = state.terazDay;
  const container = document.getElementById('now-cards');
  const liveBadge = document.getElementById('live-badge');
  let anyLive = false;

  container.innerHTML = Object.entries(STAGE_META).map(([stageKey, meta]) => {
    const current = getCurrentSlot(day, stageKey);
    const color = meta.color;
    const bg = meta.bgColor;

    if (current) {
      anyLive = true;
      const nextInfo = current.nextSlot ? `Następny: ${current.nextSlot.time} ${current.nextSlot.artist}` : '';
      return `
        <div class="now-card" style="background:${bg};border-color:${color}">
          <div class="now-card-header">
            <span class="now-card-stage" style="color:${color}">${meta.label}</span>
            <span class="now-badge" style="background:${color}">TERAZ</span>
          </div>
          <div class="now-card-artist">${current.slot.artist}</div>
          <div class="now-card-time">${current.slot.time} – ${current.nextSlot ? current.nextSlot.time : `0${FESTIVAL_END_HOUR}:00`.slice(-5)}</div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${current.progress.toFixed(1)}%;background:${color}"></div>
          </div>
          ${nextInfo ? `<div style="font-size:11px;color:#888;margin-top:6px">${nextInfo}</div>` : ''}
        </div>`;
    } else {
      return `
        <div class="now-card" style="background:#111;border-color:#333">
          <div class="now-card-header">
            <span class="now-card-stage" style="color:${color}">${meta.label}</span>
          </div>
          <div class="now-card-empty">Brak występu</div>
        </div>`;
    }
  }).join('');

  liveBadge.classList.toggle('visible', anyLive);
}
```

- [ ] **Step 2: Dodaj `setupDayToggles()` — obsługuje przyciski 8/9 maja dla obu paneli**

```js
function setupDayToggles() {
  // Ustaw aktywny przycisk dnia w obu panelach
  ['teraz', 'plan'].forEach(tab => {
    const panel = document.getElementById('tab-' + tab);
    const stateKey = tab + 'Day'; // 'terazDay' | 'planDay'

    panel.querySelectorAll('.day-btn').forEach(btn => {
      const d = parseInt(btn.dataset.day);
      btn.classList.toggle('active', d === state[stateKey]);

      btn.addEventListener('click', () => {
        state[stateKey] = d;
        panel.querySelectorAll('.day-btn').forEach(b => b.classList.toggle('active', parseInt(b.dataset.day) === d));
        if (tab === 'teraz') renderTeraz();
        if (tab === 'plan')  renderPlan();
      });
    });
  });
}
```

- [ ] **Step 3: Zaktualizuj `init()` w `app.js` żeby wywoływał renderTeraz, setupDayToggles i setInterval**

Znajdź funkcję `init()` w `app.js` i zastąp ją:

```js
function init() {
  renderTeraz();
  setupDayToggles();
  // renderPlan() i setupStageTabs() dodane w Task 6
  setInterval(() => { renderTeraz(); }, 60_000);
}
```

- [ ] **Step 4: Odśwież przeglądarkę — ekran "Teraz" powinien pokazywać 3 karty. Ręcznie zmień godzinę systemową na 22:30 i sprawdź że Lady Pank pojawia się z paskiem postępu.**

- [ ] **Step 4: Commit**

```bash
git add app.js
git commit -m "feat: implement Teraz screen with live slot detection and progress bar"
```

---

## Task 6: Ekran "Plan"

**Files:**
- Modify: `app.js` — dodaj `renderPlan()` i `setupStageTabs()`

- [ ] **Step 1: Dodaj na końcu `app.js` (przed `init()`) funkcję `renderPlan`**

```js
// ─── PLAN ────────────────────────────────────────────────────────────────────

function renderPlan() {
  const day = state.planDay;
  const stage = state.planStage;
  const slots = SCHEDULE[day][stage];
  const now = nowMins();
  const container = document.getElementById('schedule-list');
  const color = STAGE_META[stage].color;

  // Wyznacz aktualny slot
  const endMins = timeToMins(`0${FESTIVAL_END_HOUR}:00`.slice(-5));
  let currentIndex = -1;
  for (let i = 0; i < slots.length; i++) {
    const start = timeToMins(slots[i].time);
    const end = i + 1 < slots.length ? timeToMins(slots[i + 1].time) : endMins;
    if (now >= start && now < end) { currentIndex = i; break; }
  }

  container.innerHTML = slots.map((slot, i) => {
    const slotStart = timeToMins(slot.time);
    const isPast    = slotStart < now && i !== currentIndex;
    const isCurrent = i === currentIndex;

    let cls = 'schedule-item';
    if (isPast)    cls += ' past';
    if (isCurrent) cls += ' current';

    return `
      <div class="${cls}" data-stage="${stage}">
        <span class="schedule-time" style="${isCurrent ? `color:${color}` : ''}">${slot.time}</span>
        <span class="schedule-artist">${slot.artist}</span>
        ${isCurrent ? `<span class="schedule-now-icon" style="color:${color}">▶</span>` : ''}
      </div>`;
  }).join('');
}
```

- [ ] **Step 2: Dodaj `setupStageTabs()`**

```js
function setupStageTabs() {
  document.querySelectorAll('.stage-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.planStage = btn.dataset.stage;
      document.querySelectorAll('.stage-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderPlan();
    });
  });
}
```

- [ ] **Step 3: Zaktualizuj `init()` żeby wywoływał też Plan i dodaj `init()` call na samym końcu `app.js`**

Znajdź funkcję `init()` i zastąp ją finalną wersją, a po niej dodaj wywołanie:

```js
function init() {
  renderTeraz();
  renderPlan();
  setupDayToggles();
  setupStageTabs();
  setInterval(() => { renderTeraz(); renderPlan(); }, 60_000);
}

init();
```

- [ ] **Step 4: Odśwież przeglądarkę. Przejdź do zakładki "Plan" — powinna pokazywać harmonogram PRz. Kliknij "Brend" i "Bunkier" — lista powinna się aktualizować. Sprawdź że przełączanie 8/9 maja działa.**

- [ ] **Step 6: Commit**

```bash
git add app.js
git commit -m "feat: implement Plan screen with stage tabs, day toggle, current highlight"
```

---

## Task 7: Ekran "Mapa" i ostateczna weryfikacja

**Files:**
- Verify: `index.html` (mapa już w HTML)
- Verify: ogólne działanie na urządzeniu mobilnym

- [ ] **Step 1: Upewnij się że `Mapa-Juwenalia.png` jest w tym samym folderze co `index.html`. Otwórz zakładkę "Mapa" — obraz powinien się załadować.**

- [ ] **Step 2: Na telefonie otwórz `index.html` (przez lokalny serwer lub bezpośrednio). Sprawdź pinch-to-zoom na mapie.**

Jeśli nie masz lokalnego serwera, uruchom go poleceniem:
```bash
# Python 3
python -m http.server 8080
# Następnie otwórz http://<IP-komputera>:8080 na telefonie
```

- [ ] **Step 3: Pełna weryfikacja na telefonie**

Checklist:
- [ ] Ekran "Teraz" — 3 karty (PRz/Brend/Bunkier) z poprawnymi artystami
- [ ] Pasek postępu się wyświetla
- [ ] Przełącznik 8 maja / 9 maja działa na ekranie Teraz
- [ ] Ekran "Plan" — zakładki PRz / Brend / Bunkier działają
- [ ] Przełącznik dnia na Planie działa
- [ ] Aktualny artysta na Planie podświetlony kolorem sceny, minionych są szare
- [ ] Ekran "Mapa" — obraz widoczny, można zbliżać
- [ ] Brak błędów w konsoli przeglądarki

- [ ] **Step 4: Final commit**

```bash
git add .
git commit -m "feat: complete Juwenalia app - Teraz/Plan/Mapa screens"
```

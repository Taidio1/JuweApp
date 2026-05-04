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

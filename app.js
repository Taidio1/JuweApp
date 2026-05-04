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

// ─── INIT ────────────────────────────────────────────────────────────────────

function init() {
  renderTeraz();
  renderPlan();
  setupDayToggles();
  setupStageTabs();
  setInterval(() => { renderTeraz(); renderPlan(); }, 60_000);
}

init();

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
  if (h < 12) total += 24 * 60;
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
 * Formatuje minuty na czytelny string, np. "1h 15min" lub "45 min".
 */
function formatMins(mins) {
  const m = Math.max(0, Math.round(mins));
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem > 0 ? `${h}h ${rem}min` : `${h}h`;
  }
  return `${m} min`;
}

/**
 * Zwraca numer dnia festiwalowego (8 lub 9) na podstawie daty.
 */
function detectDay() {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const hour = now.getHours();
  if (m === 5 && d === 8 && hour >= 12) return 8;
  if (m === 5 && d === 9 && hour < 12)  return 8;
  if (m === 5 && d === 9 && hour >= 12) return 9;
  if (m === 5 && d === 10 && hour < 12) return 9;
  return 8;
}

/**
 * Zwraca następny nadchodzący slot na danej scenie (lub null jeśli brak).
 */
function getNextSlot(day, stage) {
  const slots = SCHEDULE[day][stage];
  const now = nowMins();
  for (const slot of slots) {
    const start = timeToMins(slot.time);
    if (start > now) return { slot, minsUntil: start - now };
  }
  return null;
}

// ─── FAVORITES ───────────────────────────────────────────────────────────────

const FAV_KEY = 'juwe_favorites';

function loadFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAV_KEY)) || []);
  } catch { return new Set(); }
}

function saveFavorites(set) {
  localStorage.setItem(FAV_KEY, JSON.stringify([...set]));
}

function toggleFavorite(artist) {
  if (favorites.has(artist)) favorites.delete(artist);
  else favorites.add(artist);
  saveFavorites(favorites);
}

const favorites = loadFavorites();

// ─── STATE ───────────────────────────────────────────────────────────────────

const state = {
  activeTab: 'teraz',
  terazDay: detectDay(),
  planDay:  detectDay(),
  planStage: 'prz',
  planFavFilter: false,
};

// ─── TAB NAVIGATION ──────────────────────────────────────────────────────────

function switchTab(tab) {
  state.activeTab = tab;

  document.querySelectorAll('.tab-panel').forEach(el => {
    el.classList.remove('active', 'tab-anim');
  });
  document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

  const panel = document.getElementById('tab-' + tab);
  panel.classList.add('active');
  // rAF ensures display:block is painted before animation starts
  requestAnimationFrame(() => panel.classList.add('tab-anim'));

  document.querySelector(`.nav-btn[data-tab="${tab}"]`).classList.add('active');
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ─── TERAZ ───────────────────────────────────────────────────────────────────

/**
 * Czy jesteśmy w trakcie trwania festiwalu (8.05 od 12:00 do 10.05 do 12:00).
 */
function isFestivalTime() {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const h = now.getHours();
  if (m !== 5) return false;
  if (d === 8 && h >= 12) return true;
  if (d === 9) return true;
  if (d === 10 && h < 12) return true;
  return false;
}

/**
 * Widok przed-festiwalowy: odliczanie + pierwsza atrakcja per scena.
 */
function renderTerazPrefestival() {
  const container = document.getElementById('now-cards');
  const liveBadge = document.getElementById('live-badge');
  const panel = document.getElementById('tab-teraz');

  liveBadge.classList.remove('visible');
  panel.classList.add('prefestival');

  // Odliczanie do pierwszego aktu (17:30, 8 maja 2026)
  const festStart = new Date(2026, 4, 8, 17, 30, 0);
  const now = new Date();
  const diffMs = festStart - now;

  let countdownHtml = '';
  if (diffMs > 0) {
    const totalMins = Math.floor(diffMs / 60000);
    const days  = Math.floor(totalMins / 1440);
    const hours = Math.floor((totalMins % 1440) / 60);
    const mins  = totalMins % 60;

    const parts = [];
    if (days  > 0) parts.push(`<span class="ct-val">${days}<span class="ct-unit">d</span></span>`);
    if (hours > 0 || days > 0) parts.push(`<span class="ct-val">${hours}<span class="ct-unit">h</span></span>`);
    parts.push(`<span class="ct-val">${mins}<span class="ct-unit">min</span></span>`);

    countdownHtml = `
      <div class="prefestival-countdown">
        <div class="countdown-label">Do Juwenaliów</div>
        <div class="countdown-timer">${parts.join('')}</div>
        <div class="countdown-date">8–9 maja 2026 · Rzeszów</div>
      </div>`;
  }

  // Pierwsza atrakcja per scena (dzień 8)
  const stageCards = Object.entries(STAGE_META).map(([key, meta]) => {
    const first = SCHEDULE[8][key][0];
    const isFav = favorites.has(first.artist);
    return `
      <div class="now-card prefestival-card" style="border-color:${meta.color}22">
        <div class="now-card-header">
          <span class="now-card-stage" style="color:${meta.color}">${meta.label}</span>
          <span class="prefestival-day-badge">8 maja</span>
        </div>
        <div class="now-card-artist">
          ${first.artist}${isFav ? '<span class="artist-star">★</span>' : ''}
        </div>
        <div class="now-card-time">Start ${first.time}</div>
      </div>`;
  }).join('');

  container.innerHTML = countdownHtml + stageCards;
}

function getCurrentSlot(day, stage) {
  const slots = SCHEDULE[day][stage];
  const now = nowMins();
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
  if (!isFestivalTime()) {
    renderTerazPrefestival();
    return;
  }

  document.getElementById('tab-teraz').classList.remove('prefestival');

  const day = state.terazDay;
  const container = document.getElementById('now-cards');
  const liveBadge = document.getElementById('live-badge');
  let anyLive = false;

  container.innerHTML = Object.entries(STAGE_META).map(([stageKey, meta]) => {
    const current = getCurrentSlot(day, stageKey);
    const color   = meta.color;
    const bg      = meta.bgColor;

    if (current) {
      anyLive = true;
      const minsLeft = current.end - nowMins();
      const timeLeftStr = formatMins(minsLeft);
      const endTime = current.nextSlot
        ? current.nextSlot.time
        : `0${FESTIVAL_END_HOUR}:00`.slice(-5);
      const setDuration = formatMins(current.end - current.start);
      const isFav = favorites.has(current.slot.artist);

      const nextRow = current.nextSlot
        ? `<div class="expand-row">
             <span class="expand-label">Następny</span>
             <span class="expand-value">${current.nextSlot.time} &nbsp;${current.nextSlot.artist}</span>
           </div>`
        : '';

      return `
        <div class="now-card expandable" data-stage="${stageKey}"
             style="background:${bg};border-color:${color}28;box-shadow:0 4px 24px ${color}12">
          <div class="now-card-header">
            <span class="now-card-stage" style="color:${color}">${meta.label}</span>
            <span class="now-badge" style="background:${color}">TERAZ</span>
          </div>
          <div class="now-card-artist">
            ${current.slot.artist}${isFav ? '<span class="artist-star">★</span>' : ''}
          </div>
          <div class="now-card-time">${current.slot.time} – ${endTime}</div>
          <div class="progress-track">
            <div class="progress-fill"
                 style="width:${current.progress.toFixed(1)}%;background:${color};box-shadow:0 0 8px ${color}88">
            </div>
          </div>

          <!-- Expandable details -->
          <div class="expand-wrapper">
            <div class="expand-inner">
              <div class="expand-content">
                <div class="expand-row">
                  <span class="expand-label">Pozostało</span>
                  <span class="expand-value" style="color:${color}">${timeLeftStr}</span>
                </div>
                <div class="expand-row">
                  <span class="expand-label">Czas setu</span>
                  <span class="expand-value">${setDuration}</span>
                </div>
                ${nextRow}
                <div class="expand-row">
                  <span class="expand-label">Scena</span>
                  <span class="expand-value">${meta.label}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="card-expand-row">
            <svg class="card-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                 viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                 stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
        </div>`;
    } else {
      const next = getNextSlot(day, stageKey);
      const nextHtml = next
        ? `<div class="now-upcoming">
             <span class="upcoming-label">Następny za</span>
             <span class="upcoming-time" style="color:${color}">${formatMins(next.minsUntil)}</span>
             <span class="upcoming-artist">${next.slot.time} · ${next.slot.artist}</span>
           </div>`
        : '';
      return `
        <div class="now-card" style="background:var(--bg-card);border-color:var(--border)">
          <div class="now-card-header">
            <span class="now-card-stage" style="color:${color}">${meta.label}</span>
          </div>
          <div class="now-card-empty">Brak występu</div>
          ${nextHtml}
        </div>`;
    }
  }).join('');

  liveBadge.classList.toggle('visible', anyLive);
}

// ─── PLAN ────────────────────────────────────────────────────────────────────

function renderPlan() {
  const day     = state.planDay;
  const stage   = state.planStage;
  const allSlots = SCHEDULE[day][stage];
  const now     = nowMins();
  const container = document.getElementById('schedule-list');
  const color   = STAGE_META[stage].color;
  const endMins = timeToMins(`0${FESTIVAL_END_HOUR}:00`.slice(-5));

  let currentIndex = -1;
  for (let i = 0; i < allSlots.length; i++) {
    const start = timeToMins(allSlots[i].time);
    const end   = i + 1 < allSlots.length ? timeToMins(allSlots[i + 1].time) : endMins;
    if (now >= start && now < end) { currentIndex = i; break; }
  }

  // Filter by favorites if active
  const slots = state.planFavFilter
    ? allSlots.filter(s => favorites.has(s.artist))
    : allSlots;

  if (slots.length === 0) {
    container.innerHTML = `<div class="plan-empty">
      Brak ulubionych artystów na tej scenie.<br>
      <span>Dodaj gwiazdkę przy artyście w widoku wszystkich.</span>
    </div>`;
    return;
  }

  const STAR_OUTLINE = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>`;
  const STAR_FILLED = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
    fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>`;

  container.innerHTML = slots.map((slot) => {
    // Find original index in allSlots for correct current/past detection
    const i = allSlots.indexOf(slot);
    const slotStart  = timeToMins(slot.time);
    const slotEnd    = i + 1 < allSlots.length ? timeToMins(allSlots[i + 1].time) : endMins;
    const duration   = slotEnd - slotStart;
    const isPast     = slotStart < now && i !== currentIndex;
    const isCurrent  = i === currentIndex;
    const endTime    = i + 1 < allSlots.length
      ? allSlots[i + 1].time
      : `0${FESTIVAL_END_HOUR}:00`.slice(-5);
    const durationStr = formatMins(duration);
    const isFav = favorites.has(slot.artist);

    let cls = 'schedule-item';
    if (isPast)    cls += ' past';
    if (isCurrent) cls += ' current';

    const nowIcon = isCurrent
      ? `<span class="schedule-now-icon" style="color:${color}">▶</span>`
      : '';

    return `
      <div class="${cls} expandable" data-stage="${stage}">
        <div class="schedule-main">
          <span class="schedule-time" style="${isCurrent ? `color:${color}` : ''}">${slot.time}</span>
          <span class="schedule-artist">${slot.artist}</span>
          ${nowIcon}
          <button class="star-btn${isFav ? ' active' : ''}" data-artist="${slot.artist.replace(/"/g, '&quot;')}"
                  aria-label="${isFav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}"
                  aria-pressed="${isFav}">
            ${isFav ? STAR_FILLED : STAR_OUTLINE}
          </button>
          <svg class="schedule-chevron" xmlns="http://www.w3.org/2000/svg" width="14" height="14"
               viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
               stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
        <div class="expand-wrapper">
          <div class="expand-inner">
            <div class="schedule-expand">
              <div class="schedule-expand-inner">
                <div class="schedule-expand-col">
                  <span class="expand-label">Czas trwania</span>
                  <span class="expand-value" style="color:${color}">${durationStr}</span>
                </div>
                <div class="schedule-expand-col">
                  <span class="expand-label">Koniec o</span>
                  <span class="expand-value">${endTime}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }).join('');
}

// ─── EXPAND / COLLAPSE (event delegation) ────────────────────────────────────

function setupExpandListeners() {
  // Now cards
  document.getElementById('now-cards').addEventListener('click', e => {
    const card = e.target.closest('.now-card.expandable');
    if (!card) return;
    const wrapper = card.querySelector('.expand-wrapper');
    if (!wrapper) return;
    const isOpen = wrapper.classList.toggle('open');
    card.classList.toggle('expanded', isOpen);
  });

  // Schedule items
  document.getElementById('schedule-list').addEventListener('click', e => {
    // Star toggle takes priority
    const starBtn = e.target.closest('.star-btn');
    if (starBtn) {
      const artist = starBtn.dataset.artist;
      toggleFavorite(artist);
      renderPlan();
      return;
    }

    const item = e.target.closest('.schedule-item.expandable');
    if (!item) return;
    const wrapper = item.querySelector('.expand-wrapper');
    if (!wrapper) return;
    const isOpen = wrapper.classList.toggle('open');
    item.classList.toggle('expanded', isOpen);
  });
}

// ─── DAY TOGGLES ─────────────────────────────────────────────────────────────

function setupDayToggles() {
  ['teraz', 'plan'].forEach(tab => {
    const panel = document.getElementById('tab-' + tab);
    const stateKey = tab + 'Day';

    panel.querySelectorAll('.day-btn').forEach(btn => {
      const d = parseInt(btn.dataset.day);
      btn.classList.toggle('active', d === state[stateKey]);

      btn.addEventListener('click', () => {
        state[stateKey] = d;
        panel.querySelectorAll('.day-btn').forEach(b =>
          b.classList.toggle('active', parseInt(b.dataset.day) === d)
        );
        if (tab === 'teraz') renderTeraz();
        if (tab === 'plan')  renderPlan();
      });
    });
  });
}

// ─── STAGE TABS ───────────────────────────────────────────────────────────────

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

// ─── FAVORITES FILTER ────────────────────────────────────────────────────────

function setupFavFilter() {
  const btn = document.getElementById('plan-fav-filter');
  btn.addEventListener('click', () => {
    state.planFavFilter = !state.planFavFilter;
    btn.classList.toggle('active', state.planFavFilter);
    btn.setAttribute('aria-pressed', state.planFavFilter);
    renderPlan();
  });
}

// ─── MAPA FULLSCREEN ─────────────────────────────────────────────────────────

function setupMapFullscreen() {
  const overlay   = document.getElementById('map-fullscreen');
  const fsImg     = document.getElementById('map-fs-img');
  const fsScroll  = document.getElementById('map-fs-scroll');
  const closeBtn  = document.getElementById('map-fs-close');
  const expandBtn = document.getElementById('map-expand-btn');
  const mapImg    = document.getElementById('map-img');
  const hint      = document.getElementById('map-fs-hint');

  let scale  = 1;
  let panX   = 0;
  let panY   = 0;
  const MIN_SCALE = 1;
  const MAX_SCALE = 5;

  // Pinch gesture state
  let pinchStartDist  = 0;
  let pinchStartScale = 1;
  let pinchStartPanX  = 0;
  let pinchStartPanY  = 0;
  let pinchStartMidX  = 0;
  let pinchStartMidY  = 0;

  // Single-finger pan state
  let panLastX = 0;
  let panLastY = 0;

  // Swipe-down-to-close state
  let swipeStartY  = 0;
  let swipeActive  = false;

  // Double-tap state
  let lastTapTime = 0;

  // ── Helpers ──────────────────────────────────────────────────────────────

  function applyTransform(animated) {
    if (animated) {
      fsImg.style.transition = `transform 240ms var(--ease-out)`;
      requestAnimationFrame(() => {
        fsImg.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
        setTimeout(() => { fsImg.style.transition = ''; }, 260);
      });
    } else {
      fsImg.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    }
  }

  function constrainPan() {
    if (scale <= MIN_SCALE) { scale = MIN_SCALE; panX = 0; panY = 0; return; }
    const iw   = fsImg.offsetWidth;
    const ih   = fsImg.offsetHeight;
    const maxX = iw * (scale - 1) / 2;
    const maxY = ih * (scale - 1) / 2;
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
  }

  function resetZoom() {
    scale = 1; panX = 0; panY = 0;
    fsImg.style.transform = '';
    fsImg.style.transition = '';
  }

  // ── Open / Close ──────────────────────────────────────────────────────────

  function openFullscreen() {
    resetZoom();
    overlay.classList.remove('closing');
    overlay.classList.add('open');
    // Show hint, then fade it after 3.5s
    hint.classList.remove('hidden');
    hint.style.opacity = '';
    clearTimeout(hint._hideTimer);
    hint._hideTimer = setTimeout(() => hint.classList.add('hidden'), 3500);
  }

  function closeFullscreen() {
    // Clear any inline swipe styles before animating
    overlay.style.transform = '';
    overlay.style.opacity   = '';
    overlay.style.transition = '';

    overlay.classList.remove('open');
    overlay.classList.add('closing');
    overlay.addEventListener('animationend', () => {
      overlay.classList.remove('closing');
      resetZoom();
    }, { once: true });
  }

  // Triggers
  expandBtn.addEventListener('click', openFullscreen);
  mapImg.addEventListener('click', openFullscreen);
  closeBtn.addEventListener('click', closeFullscreen);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeFullscreen();
  });

  // ── Touch: pinch-zoom + pan + swipe-down-to-close ──────────────────────

  fsScroll.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      e.preventDefault();
      swipeActive = false;
      const [t1, t2] = e.touches;
      pinchStartDist  = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      pinchStartScale = scale;
      pinchStartPanX  = panX;
      pinchStartPanY  = panY;
      pinchStartMidX  = (t1.clientX + t2.clientX) / 2;
      pinchStartMidY  = (t1.clientY + t2.clientY) / 2;
    } else if (e.touches.length === 1) {
      const t = e.touches[0];
      panLastX = t.clientX;
      panLastY = t.clientY;
      if (scale <= 1) {
        swipeStartY = t.clientY;
        swipeActive = true;
      }
    }
  }, { passive: false });

  fsScroll.addEventListener('touchmove', e => {
    e.preventDefault();

    if (e.touches.length === 2) {
      swipeActive = false;
      const [t1, t2] = e.touches;
      const d  = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const mx = (t1.clientX + t2.clientX) / 2;
      const my = (t1.clientY + t2.clientY) / 2;
      scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, pinchStartScale * d / pinchStartDist));
      panX  = pinchStartPanX + mx - pinchStartMidX;
      panY  = pinchStartPanY + my - pinchStartMidY;
      constrainPan();
      applyTransform(false);

    } else if (e.touches.length === 1) {
      const t = e.touches[0];

      if (scale > 1) {
        // Pan while zoomed
        panX += t.clientX - panLastX;
        panY += t.clientY - panLastY;
        constrainPan();
        applyTransform(false);
      } else if (swipeActive) {
        // Visual swipe-down feedback
        const dy = Math.max(0, t.clientY - swipeStartY);
        overlay.style.transform  = `translateY(${dy * 0.35}px)`;
        overlay.style.opacity    = String(Math.max(0.25, 1 - dy / 280));
      }

      panLastX = t.clientX;
      panLastY = t.clientY;
    }
  }, { passive: false });

  fsScroll.addEventListener('touchend', e => {
    if (e.touches.length > 0) return;

    const t   = e.changedTouches[0];
    const now = Date.now();

    // ── Swipe-down-to-close ──
    if (swipeActive && scale <= 1) {
      const dy = t.clientY - swipeStartY;
      swipeActive = false;

      if (dy > 90) {
        // Enough displacement → close
        overlay.style.transform  = '';
        overlay.style.opacity    = '';
        closeFullscreen();
        return;
      } else {
        // Not enough → spring back
        overlay.style.transition = 'transform 240ms var(--ease-out), opacity 240ms var(--ease-out)';
        overlay.style.transform  = '';
        overlay.style.opacity    = '';
        setTimeout(() => { overlay.style.transition = ''; }, 250);
      }
    }

    // ── Double-tap zoom ──
    if (now - lastTapTime < 280) {
      if (scale > 1) {
        // Reset to fit
        scale = 1; panX = 0; panY = 0;
        applyTransform(true);
      } else {
        // Zoom in 2.5× centred on tap point
        scale = 2.5;
        const rect = fsScroll.getBoundingClientRect();
        panX  = -(t.clientX - rect.left  - rect.width  / 2) * (scale - 1);
        panY  = -(t.clientY - rect.top   - rect.height / 2) * (scale - 1);
        constrainPan();
        applyTransform(true);
      }
      lastTapTime = 0; // reset so triple-tap doesn't re-fire
    } else {
      lastTapTime = now;
    }
  }, { passive: true });
}

// ─── INIT ────────────────────────────────────────────────────────────────────

function init() {
  renderTeraz();
  renderPlan();
  setupDayToggles();
  setupStageTabs();
  setupExpandListeners();
  setupMapFullscreen();
  setupFavFilter();

  // Animate initial tab on load
  requestAnimationFrame(() => {
    document.getElementById('tab-teraz').classList.add('tab-anim');
  });

  setInterval(() => { renderTeraz(); renderPlan(); }, 60_000);
}

init();

// ─── SERVICE WORKER ───────────────────────────────────────────────────────────

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

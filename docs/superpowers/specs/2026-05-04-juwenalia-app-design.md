# Juwenalia Rzeszów — Aplikacja Mobilna Web

**Data:** 2026-05-04  
**Wydarzenie:** 28. Juwenalia Rzeszowskie, 8–9 maja  
**Cel:** Prosta aplikacja mobilna (PWA) pomagająca uczestnikom i organizatorom śledzić harmonogram artystów i orientować się na terenie miasteczka akademickiego PRz.

---

## Architektura

Czysty HTML/CSS/JavaScript — bez frameworków, bez backendu, bez build-step. Jeden plik `index.html` z wbudowanymi danymi i stylami (lub opcjonalnie podzielony na `index.html` + `app.js` + `style.css`). Aplikacja działa w całości offline po pierwszym załadowaniu.

**Stack:**
- HTML5 + CSS3 + Vanilla JS
- Dane zakodowane statycznie w JS (nie wymaga API)
- `<meta name="viewport">` + mobile-first CSS
- Mapa jako osadzony `<img>` z pinch-to-zoom (CSS `touch-action: pinch-zoom`)

---

## Dane

### Sceny i kolory

| Scena | Kolor |
|-------|-------|
| Scena PRz | `#ff4466` (czerwony) |
| Scena Brend | `#44cc77` (zielony) |
| Scena Bunkier | `#4488ff` (niebieski) |

### Harmonogram — 8 maja (środa)

**Scena PRz:**
| Godzina | Artysta |
|---------|---------|
| 18:00 | Enej |
| 19:30 | Bass Astral |
| 20:40 | Strachy na Lachy |
| 22:15 | Lady Pank |
| 23:50 | Kacperczyk |
| 01:05 | Bracia Figo Fagot |

**Scena Brend:**
| Godzina | Artysta |
|---------|---------|
| 17:30 | MIU |
| 19:00 | Malik Montana |
| 20:30 | Pezet |
| 22:00 | Kizo |
| 23:15 | Żabson |
| 00:45 | White 2115 |

**Scena Bunkier:**
| Godzina | Artysta |
|---------|---------|
| 19:30 | Bajorson |
| 20:45 | Baciary |
| 22:00 | Skolim |
| 23:15 | Chwytak & DJ Wiktor & Zuza |
| 00:15 | DJ Killer |
| 01:15 | DJ Avi |

### Harmonogram — 9 maja (czwartek)

**Scena PRz:**
| Godzina | Artysta |
|---------|---------|
| 18:00 | Bletka |
| 19:15 | Tom Pigment |
| 20:05 | Maryla Rodowicz |
| 21:45 | Dżem |
| 23:40 | Nocny Kochanek |
| 01:05 | Myslovitz |

**Scena Brend:**
| Godzina | Artysta |
|---------|---------|
| 17:30 | Zippy Ogar |
| 18:25 | Jacob Crucian |
| 19:05 | Sentino |
| 20:05 | Rów Babicze |
| 21:25 | Bambi |
| 22:55 | PRO8L3M |
| 00:45 | Gibbs |

**Scena Bunkier:**
| Godzina | Artysta |
|---------|---------|
| 19:30 | Majki |
| 20:45 | Zenon Martyniuk |
| 21:50 | Cypis |
| 22:30 | Aptekarze |
| 23:15 | Ola Ciupa |
| 00:15 | DJ Akun |
| 01:15 | DJ Avi |

---

## Nawigacja

3 zakładki dolne (bottom nav):

1. **⚡ Teraz** — strona główna (domyślna)
2. **📅 Plan** — pełny harmonogram
3. **🗺 Mapa** — mapa terenu

---

## Ekran "Teraz" (strona główna)

- Przełącznik dzień 1 (8 maja) / dzień 2 (9 maja) na górze
- Aplikacja automatycznie wybiera właściwy dzień na podstawie daty systemowej (jeśli dziś 8 lub 9 maja), domyślnie dzień 1 poza festiwalem
- Trzy karty — jedna per scena — każda w kolorze sceny
- Każda karta pokazuje:
  - Nazwę sceny
  - Aktualnie grającego artystę (lub "Przerwa" jeśli brak)
  - Godziny (start – koniec)
  - Pasek postępu (procent upływu czasu slotu)
  - Badge "TERAZ" jeśli aktualnie gra
- Czas wyznaczany z `Date()` przeglądarki (brak połączenia z serwerem)
- Auto-odświeżanie co 60 sekund

### Logika "kto gra teraz"

Dla każdej sceny: znajdź slot gdzie `start <= teraz < następny_start`. Ostatni slot kończy się o godzinie zdefiniowanej jako koniec (lub arbitralnie +75 min po starcie jeśli to ostatni slot).

---

## Ekran "Plan"

- Przełącznik dzień 1 / dzień 2 na górze
- Zakładki scenowe: **PRz** | **Brend** | **Bunkier**
- Lista artystów w kolejności chronologicznej:
  - Godzina + nazwa artysty
  - Aktualnie grający: podświetlony kolorem sceny + ikona ▶
  - Minionych: wyszarzeni (opacity 0.4)
  - Przyszłych: normalny kolor

---

## Ekran "Mapa"

- Wyświetla `Mapa-Juwenalia.png` jako pełnoekranowy obraz
- CSS `touch-action: pinch-zoom` + `overflow: auto` umożliwia przybliżanie na dotyk
- Legenda scen (3 kolorowe punkty) nałożona na obraz

---

## Motyw wizualny

- **Tło:** `#0d0d0d`
- **Karty/panele:** `#111` / `#1a1a1a`
- **Tekst główny:** `#ffffff`
- **Tekst drugorzędny:** `#aaaaaa`
- **Akcenty:** kolory scen (czerwony/zielony/niebieski)
- **Font:** system-ui (bez zewnętrznych fontów)
- **Border-radius:** 8–12px na kartach

---

## Zakres (co NIE wchodzi)

- Brak backendu, brak API
- Brak powiadomień push
- Brak funkcji "ulubieni"
- Brak wyszukiwarki artystów
- Brak instalacji PWA (manifest/service worker)

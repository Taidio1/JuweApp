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

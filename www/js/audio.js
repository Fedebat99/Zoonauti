// Zoonauti – audio sintetizzato: musiche di sottofondo ed effetti, senza file esterni
const PREF_KEY = 'zoo_audio';
const prefs = (() => { try { return { music: 0.55, sfx: 0.8, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch (e) { return { music: 0.55, sfx: 0.8 }; } })();
let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
let wanted = null, current = null, timer = null, step = 0, nextT = 0, trackGain = null;

export const audioPrefs = () => ({ ...prefs });
export function setAudioPrefs(p) {
  Object.assign(prefs, p);
  try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) { /* ignora */ }
  if (ctx) { musicBus.gain.value = prefs.music * 0.5; sfxBus.gain.value = prefs.sfx; }
  if (!prefs.music) stopTrack(); else if (wanted && !current) startTrack(wanted);
}

// L'audio parte solo dopo il primo tocco (regola dei browser e di Android)
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createDynamicsCompressor(); master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = prefs.music * 0.5; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.sfx; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  }
  if (ctx.state === 'suspended') ctx.resume();
  if (wanted && !current && prefs.music) startTrack(wanted);
}

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function tone(freq, dur, o = {}) {
  if (!ctx) return;
  const t = o.when || ctx.currentTime; const bus = o.bus || sfxBus;
  const osc = ctx.createOscillator(); const g = ctx.createGain();
  osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(freq, t);
  if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + dur);
  if (o.detune) osc.detune.value = o.detune;
  const v = o.vol == null ? 0.3 : o.vol; const a = o.attack || 0.005;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = osc;
  if (o.cut) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.cut; osc.connect(f); node = f; }
  node.connect(g); g.connect(bus);
  osc.start(t); osc.stop(t + dur + 0.05);
}
function noise(dur, o = {}) {
  if (!ctx) return;
  const t = o.when || ctx.currentTime; const bus = o.bus || sfxBus;
  const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = o.ftype || 'bandpass'; f.frequency.setValueAtTime(o.freq || 1200, t);
  if (o.slide) f.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
  f.Q.value = o.q || 1;
  const g = ctx.createGain(); const v = o.vol == null ? 0.3 : o.vol;
  if (o.swell) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.92); g.gain.linearRampToValueAtTime(0.0001, t + dur); src.loop = true; }
  else { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  src.connect(f); f.connect(g); g.connect(bus);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
}
const seq = (notes, gap, o) => notes.forEach((m, i) => tone(hz(m), o.dur || 0.18, { ...o, when: ctx.currentTime + i * gap }));

// ---------- effetti ----------
const SFX = {
  click: () => tone(1400, 0.05, { type: 'triangle', vol: 0.12 }),
  dice: () => { for (let i = 0; i < 6; i++) noise(0.04, { when: ctx.currentTime + i * 0.055 + Math.random() * 0.02, freq: 2500 + Math.random() * 1500, q: 4, vol: 0.35 }); tone(180, 0.08, { when: ctx.currentTime + 0.33, type: 'square', vol: 0.12, cut: 900 }); },
  step: () => { tone(220, 0.07, { type: 'triangle', vol: 0.18, slide: 160 }); noise(0.05, { freq: 600, vol: 0.12 }); },
  hit: () => { noise(0.12, { freq: 1800, slide: 300, q: 0.8, vol: 0.5 }); tone(320, 0.12, { type: 'square', vol: 0.15, slide: 90, cut: 1500 }); },
  kill: () => { noise(0.25, { freq: 3000, slide: 200, q: 0.6, vol: 0.5 }); seq([76, 83, 88], 0.06, { type: 'triangle', vol: 0.18, dur: 0.12 }); },
  hurt: () => { tone(140, 0.28, { type: 'sawtooth', vol: 0.3, slide: 50, cut: 700 }); noise(0.18, { freq: 400, vol: 0.4 }); },
  enemyAtk: () => noise(0.22, { freq: 500, slide: 2500, q: 2, vol: 0.3 }),
  enemyStep: () => tone(110, 0.08, { type: 'square', vol: 0.08, cut: 400 }),
  coin: () => seq([88, 95], 0.07, { type: 'square', vol: 0.1, dur: 0.12, cut: 4000 }),
  item: () => seq([72, 76, 79, 84], 0.05, { type: 'triangle', vol: 0.16, dur: 0.16 }),
  heal: () => seq([67, 71, 74, 79], 0.07, { type: 'sine', vol: 0.2, dur: 0.25 }),
  spark: () => { seq([84, 88, 91, 96], 0.04, { type: 'sine', vol: 0.12, dur: 0.3 }); noise(0.4, { freq: 6000, q: 3, vol: 0.08 }); },
  evolve: () => { seq([60, 64, 67, 72, 76, 79, 84], 0.07, { type: 'sawtooth', vol: 0.1, dur: 0.35, cut: 3000 }); seq([48, 55, 60], 0.2, { type: 'triangle', vol: 0.2, dur: 0.6 }); },
  door: () => { noise(0.45, { ftype: 'lowpass', freq: 300, slide: 2000, vol: 0.25 }); tone(90, 0.4, { type: 'sine', vol: 0.2, slide: 60 }); },
  alarm: () => { [0, 0.22].forEach((d) => { tone(880, 0.16, { when: ctx.currentTime + d, type: 'square', vol: 0.08, cut: 2500 }); tone(660, 0.16, { when: ctx.currentTime + d + 0.11, type: 'square', vol: 0.08, cut: 2500 }); }); },
  reward: () => seq([79, 83, 86, 91], 0.08, { type: 'triangle', vol: 0.18, dur: 0.3 }),
  victory: () => { seq([60, 64, 67, 72, 67, 72, 76, 79], 0.14, { type: 'square', vol: 0.1, dur: 0.3, cut: 3000 }); seq([48, 52, 55, 60], 0.28, { type: 'triangle', vol: 0.2, dur: 0.5 }); },
  defeat: () => seq([67, 63, 60, 55, 51, 48], 0.22, { type: 'sawtooth', vol: 0.1, dur: 0.45, cut: 1200 }),
  levelup: () => { seq([72, 76, 79, 84, 88], 0.08, { type: 'square', vol: 0.09, dur: 0.25, cut: 3500 }); noise(0.6, { freq: 7000, q: 2, vol: 0.06 }); },
  xp: () => tone(1760, 0.06, { type: 'sine', vol: 0.06 }),
  // entrata del boss: colpo profondo, accordo minaccioso che sale e un gong
  bossin: () => {
    tone(50, 2.2, { type: 'sine', vol: 0.5, slide: 28 }); noise(1.8, { ftype: 'lowpass', freq: 1200, slide: 80, vol: 0.4 });
    for (const m of [40, 46, 52, 55]) tone(hz(m), 2.4, { type: 'sawtooth', vol: 0.07, attack: 0.6, cut: 1500, slide: hz(m + 1) });
    noise(2.5, { when: ctx.currentTime + 0.9, freq: 400, q: 8, vol: 0.18 });
  },
};
export function sfx(name) {
  if (!ctx || !prefs.sfx || ctx.state !== 'running') return;
  try { SFX[name] && SFX[name](); } catch (e) { /* ignora */ }
}

// ---------- musiche ----------
// Accordi in semitoni dal tono base; pattern a 16 passi per battuta (null = pausa).
const _ = null;
export const TRACKS = {
  tema: { name: 'Tema dell\'Arca', bpm: 84, root: 50, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -3, 0, 3], [-2, 2, 5, 9]],
    arp: [0, _, 1, _, 2, _, 3, _, 2, _, 1, _, 0, _, 2, _], arpType: 'triangle', arpOct: 24, bass: [1, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _], pad: 0.05,
    lead: [[12, 0], [10, 4], [7, 8], [15, 16], [14, 24], [12, 32], [10, 36], [7, 40], [5, 48], [7, 52], [10, 56]] },
  esplora: { name: 'Corridoi silenziosi', bpm: 96, root: 57, chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-7, -3, 0]],
    arp: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 2, 1, 2], arpType: 'triangle', arpOct: 12, arpVol: 0.035, bass: [1, _, _, _, _, _, 1, _, _, _, 1, _, _, _, _, _], pad: 0.04,
    hat: [_, _, 1, _, _, _, 1, _, _, _, 1, _, _, _, 1, 1] },
  scontro: { name: 'Allarme rosso', bpm: 132, root: 52, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]],
    arp: [0, 2, 1, 2, 0, 2, 1, 3, 0, 2, 1, 2, 0, 3, 2, 1], arpType: 'square', arpOct: 24, arpVol: 0.025, bass: [1, _, 1, _, 1, _, 1, 1, 1, _, 1, _, 1, _, 1, 1], bassType: 'sawtooth', pad: 0.02,
    kick: [1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _, _, _], snare: [_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, _], hat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
  // sfida al boss: più veloce, più grave e con batteria piena (cassa doppia, rullate, melodia minacciosa)
  boss: { name: 'Il Ponte di comando', bpm: 168, root: 40, chords: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-1, 3, 6], [0, 3, 7], [1, 5, 8], [3, 6, 10], [-1, 2, 6]],
    arp: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 2, 3, 2], arpType: 'sawtooth', arpOct: 24, arpVol: 0.034, bass: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], bassType: 'sawtooth', pad: 0.05, padType: 'sawtooth',
    kick: [1, _, 1, _, 1, _, 1, 1, 1, _, 1, _, 1, 1, 1, _], snare: [_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, 1, 1], hat: [1, _, 1, 1, 1, _, 1, 1, 1, _, 1, 1, 1, _, 1, 1],
    tom: [_, _, _, _, _, _, _, _, _, _, _, _, _, 1, 1, 1], boom: true, leadType: 'square', leadVol: 0.06,
    lead: [[12, 0], [13, 4], [12, 8], [7, 12], [10, 16], [12, 24], [15, 28], [13, 32], [12, 36], [10, 40], [7, 44], [8, 48], [7, 52], [6, 56], [7, 60]] },
  // menu principale: epico e arioso, 8 accordi, melodia lunga, campane, colpo grave e onda che sale a fine giro
  menu: { name: 'Ponte di lancio', bpm: 76, root: 50, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5], [0, 3, 7], [-4, 0, 3], [5, 8, 12], [7, 11, 14]],
    arp: [0, _, 1, 2, _, 1, 0, _, 1, _, 2, 3, _, 2, 1, _], arpType: 'sine', arpOct: 24, arpVol: 0.03, bell: true,
    bass: [1, _, _, _, _, _, _, _, 1, _, _, _, _, _, 1, _], pad: 0.055, padType: 'sawtooth', shimmer: 0.014, boom: true, riser: true,
    kick: [1, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _], hat: [_, _, _, _, _, _, 1, _, _, _, _, _, _, _, 1, _],
    leadLen: 128, leadVol: 0.055,
    lead: [[7, 0, 6], [5, 6, 2], [3, 8, 4], [5, 12, 4], [0, 16, 8], [-2, 24, 4], [0, 28, 4], [3, 32, 6], [5, 38, 2], [7, 40, 8], [10, 48, 8], [7, 56, 8],
      [12, 64, 6], [10, 70, 2], [7, 72, 8], [5, 80, 6], [7, 86, 2], [10, 88, 8], [10, 96, 6], [12, 102, 2], [14, 104, 4], [12, 108, 4], [13, 112, 8], [16, 120, 8]] },
  // brani sbloccabili con il Pass
  nebulosa: { name: 'Nebulosa', bpm: 70, root: 53, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [-5, -1, 2, 7]],
    arp: [0, _, _, 2, _, _, 1, _, _, 3, _, _, 2, _, _, _], arpType: 'sine', arpOct: 24, arpVol: 0.05, bass: [1, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _], pad: 0.07 },
  cristalli: { name: 'Canto dei Cristalli', bpm: 104, root: 60, chords: [[0, 4, 7], [2, 6, 9], [-1, 2, 7], [-3, 0, 4]],
    arp: [0, 2, 1, 3, 2, 1, 0, 2, 1, 3, 2, 1, 0, 3, 2, 1], arpType: 'sine', arpOct: 24, arpVol: 0.05, bell: true, bass: [1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _, _, _], pad: 0.03,
    hat: [_, _, 1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _] },
  cacciatori: { name: 'Tamburi dei Venatori', bpm: 112, root: 45, chords: [[0, 3, 7], [0, 3, 7], [-2, 2, 5], [-4, 0, 3]],
    arp: [0, _, _, 1, _, _, 2, _, 0, _, _, 1, _, 2, _, _], arpType: 'square', arpOct: 24, arpVol: 0.022, bass: [1, _, _, 1, _, _, 1, _, 1, _, _, 1, _, _, 1, _], pad: 0.03,
    kick: [1, _, _, 1, _, _, 1, _, 1, _, _, 1, _, _, 1, _], tom: [_, _, 1, _, _, 1, _, _, _, 1, _, _, 1, _, _, 1] },
  leggenda: { name: 'Leggenda degli Zoonauti', bpm: 116, root: 55, chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]],
    arp: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1], arpType: 'triangle', arpOct: 12, arpVol: 0.03, bass: [1, _, _, _, 1, _, 1, _, 1, _, _, _, 1, _, 1, _], pad: 0.04,
    kick: [1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _, _, _], snare: [_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, _], hat: [_, _, 1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _],
    lead: [[12, 0], [14, 4], [16, 8], [19, 12], [17, 16], [21, 24], [19, 32], [16, 36], [14, 40], [12, 48], [11, 52], [14, 56]] },
  aurora: { name: 'Aurora polare', bpm: 76, root: 52, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]],
    arp: [0, _, 2, _, 3, _, 2, _, 1, _, 2, _, 3, _, 1, _], arpType: 'sine', arpOct: 24, arpVol: 0.045, bell: true, bass: [1, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _], pad: 0.06,
    lead: [[16, 0], [14, 8], [11, 16], [12, 24], [16, 32], [19, 40], [17, 48], [14, 56]] },
  vicoli: { name: 'Vicoli di Rame', bpm: 108, root: 50, chords: [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 9], [-5, -2, 2, 5]],
    arp: [0, _, 2, 1, _, 3, _, 2, 0, _, 2, 1, _, 3, 2, _], arpType: 'square', arpOct: 12, arpVol: 0.024, bass: [1, _, _, 1, _, _, 1, _, 1, _, _, 1, _, 1, _, _], pad: 0.03,
    kick: [1, _, _, _, _, _, 1, _, _, _, 1, _, _, _, _, _], snare: [_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, _], hat: [1, _, 1, 1, _, 1, 1, _, 1, _, 1, 1, _, 1, 1, _],
    lead: [[10, 0], [12, 3], [15, 6], [12, 12], [10, 16], [7, 22], [10, 32], [15, 35], [17, 38], [15, 44], [12, 48]] },
  mirino: { name: 'Nel Mirino', bpm: 124, root: 47, chords: [[0, 3, 7], [0, 3, 7], [-3, 0, 4], [-5, -2, 2]],
    arp: [0, _, _, _, 2, _, _, _, 1, _, _, 1, _, _, 2, _], arpType: 'triangle', arpOct: 24, arpVol: 0.04, bass: [1, _, 1, _, _, _, 1, _, 1, _, 1, _, _, _, 1, 1], bassType: 'sawtooth', pad: 0.025,
    kick: [1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _, _, _], hat: [_, _, 1, _, _, _, 1, _, _, _, 1, _, _, 1, 1, _] },
  luna: { name: 'Ninna nanna lunare', bpm: 66, root: 55, chords: [[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [-7, -3, 0]],
    arp: [0, _, 1, _, 2, _, 1, _, 0, _, 1, _, 2, _, 3, _], arpType: 'sine', arpOct: 24, arpVol: 0.05, bass: [1, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _], pad: 0.06,
    lead: [[12, 0], [11, 6], [12, 8], [16, 16], [14, 24], [12, 32], [9, 40], [11, 44], [7, 48]] },
};

function scheduleStep(tr, s, t) {
  const bar = Math.floor(s / 16) % tr.chords.length; const ch = tr.chords[bar]; const i = s % 16; const sp = 60 / tr.bpm / 4;
  const o = { bus: trackGain, when: t };
  if (i === 0 && tr.pad) for (const n of ch) tone(hz(tr.root + 12 + n), sp * 16, { ...o, type: tr.padType || 'triangle', vol: tr.pad, attack: 0.4, cut: 1400 });
  if (i === 0 && tr.shimmer) for (const n of ch) tone(hz(tr.root + 36 + n), sp * 16, { ...o, type: 'sine', vol: tr.shimmer, attack: 1.2 });
  if (tr.riser && i === 0 && bar === tr.chords.length - 1) noise(sp * 16, { ...o, ftype: 'bandpass', freq: 300, slide: 5000, q: 2, vol: 0.06, swell: true });
  // colpo grave a inizio di ogni giro di accordi
  if (tr.boom && i === 0 && bar === 0) { tone(55, 1.2, { ...o, type: 'sine', vol: 0.4, slide: 30 }); noise(1.0, { ...o, ftype: 'lowpass', freq: 900, slide: 120, vol: 0.25 }); }
  const a = tr.arp[i];
  if (a != null) {
    const n = ch[a % ch.length] + (a >= ch.length ? 12 : 0);
    tone(hz(tr.root + tr.arpOct + n), tr.bell ? sp * 6 : sp * 1.6, { ...o, type: tr.arpType, vol: tr.arpVol || 0.04, cut: 3200 });
    if (tr.bell) tone(hz(tr.root + tr.arpOct + n + 12), sp * 4, { ...o, type: 'sine', vol: 0.012 });
  }
  if (tr.bass && tr.bass[i]) tone(hz(tr.root - 12 + ch[0]), sp * (tr.bassType ? 0.9 : 3), { ...o, type: tr.bassType || 'sine', vol: tr.bassType ? 0.07 : 0.16, cut: 500 });
  if (tr.kick && tr.kick[i]) tone(120, 0.18, { ...o, type: 'sine', vol: 0.35, slide: 40 });
  if (tr.snare && tr.snare[i]) noise(0.14, { ...o, freq: 1800, q: 0.7, vol: 0.18 });
  if (tr.hat && tr.hat[i]) noise(0.03, { ...o, ftype: 'highpass', freq: 7000, vol: 0.07 });
  if (tr.tom && tr.tom[i]) tone(180, 0.2, { ...o, type: 'sine', vol: 0.22, slide: 90 });
  if (tr.lead) {
    const pos = s % (tr.leadLen || 64); const nt = tr.lead.find((x) => x[1] === pos);
    if (nt) {
      const dur = sp * (nt[2] ? nt[2] - 0.3 : 3.5);
      tone(hz(tr.root + 12 + nt[0] + (tr.leadType || tr.leadLen ? 12 : 0)), dur, { ...o, type: tr.leadType || 'triangle', vol: tr.leadVol || 0.05, attack: nt[2] ? 0.08 : 0.03, cut: 2600 });
      if (tr.leadLen) tone(hz(tr.root + 12 + nt[0]), dur, { ...o, type: 'sine', vol: (tr.leadVol || 0.05) * 0.5, attack: 0.1 }); // ottava sotto, più corpo
    }
  }
}
function startTrack(id) {
  const tr = TRACKS[id]; if (!ctx || !tr || !prefs.music) return;
  stopTrack();
  current = id; step = 0; nextT = ctx.currentTime + 0.1;
  trackGain = ctx.createGain(); trackGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  trackGain.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.2); trackGain.connect(musicBus);
  timer = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    while (nextT < ctx.currentTime + 0.25) { scheduleStep(tr, step, nextT); nextT += 60 / tr.bpm / 4; step++; }
  }, 40);
}
function stopTrack() {
  if (timer) clearInterval(timer); timer = null;
  if (trackGain && ctx) { const g = trackGain; g.gain.setValueAtTime(g.gain.value, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8); setTimeout(() => g.disconnect(), 1000); }
  trackGain = null; current = null;
}
// Chiede un brano: lo cambia solo se è diverso da quello in corso (null = silenzio)
export function music(id) {
  if (wanted === id) return;
  wanted = id;
  if (!ctx) return;
  if (!id) { stopTrack(); return; }
  startTrack(id);
}

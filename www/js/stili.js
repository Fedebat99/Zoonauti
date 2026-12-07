// Zoonauti – stili delle schermate aggiunte (Ascensore, carosello degli eroi, modalità, Arena, trofei, tutorial).
// Vengono aggiunti alla pagina all'avvio, dopo gli altri fogli di stile.
const CSS = `
body.onhome::after { content: 'Versione 2.7 · 7 dic'; }

/* Ascensore: zaino e scelta della stanza sopra lo sfondo */
.g-main.elev { padding-bottom: 12px; }
.elev-head { text-align: center; margin: 8px 0 10px; text-shadow: 0 2px 6px #000; }
.elev-head b { display: block; font-size: 17px; margin-top: 2px; }
.elev-bag { padding: 0; overflow: hidden; background: rgba(15,24,42,.86); backdrop-filter: blur(3px); }
.elev-bag-h { display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 14px; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; text-align: left; }
.elev-bag-h .gi { width: 24px; height: 24px; }
.elev-bag-h small { color: var(--muted); font-size: 12px; flex: 1; }
.elev-bag-h span { color: var(--cyan); font-size: 18px; }
.elev-bag-b { padding: 0 12px 12px; }
.g-main.elev .modcard { background: rgba(15,24,42,.88); }
.elev-wait { background: rgba(15,24,42,.86); }

.hcar-stats .stat { text-align: center; }
.hcar-stats .stats { margin-top: 2px; }
#bgpic.sfondo-ascensore::after { background: linear-gradient(180deg, rgba(8,11,24,.15), rgba(8,11,24,.35) 60%, rgba(8,11,24,.7)); }

/* modalità multigiocatore */
.modes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.mode-card { display: flex; flex-direction: column; gap: 4px; text-align: left; padding: 12px; border-radius: 14px; border: 2px solid var(--ink-line); background: var(--panel); color: inherit; font: inherit; cursor: pointer; }
.mode-card b { font-size: 15px; }
.mode-card small { color: var(--muted); font-size: 12px; line-height: 1.35; }
.mode-card.on { border-color: var(--cyan); background: linear-gradient(180deg, #1C3A48, #172238); box-shadow: 0 0 0 2px rgba(79,209,197,.25); }

/* selezione dell'eroe a carosello */
.hcar { position: relative; height: 230px; display: flex; align-items: center; justify-content: center; margin-top: 4px; }
.hcar-ring { position: relative; z-index: 2; width: 200px; height: 200px; border-radius: 50%; padding: 6px;
  background: conic-gradient(from 200deg, var(--hc), #ffffff55, var(--hc), #00000066, var(--hc)); box-shadow: 0 0 30px color-mix(in srgb, var(--hc) 55%, transparent), 0 6px 0 #05080F; animation: hcpop .35s ease-out; }
.hcar-ring.taken { filter: grayscale(.8) brightness(.7); }
.hcar-face { width: 100%; height: 100%; border-radius: 50%; border: 4px solid #05080F; display: grid; place-items: center; font-size: 64px; font-weight: 800; }
.hcar-side { position: absolute; top: 50%; width: 96px; height: 96px; margin-top: -48px; border-radius: 50%; border: 3px solid #05080F; opacity: .45; filter: grayscale(.4); cursor: pointer; z-index: 1; }
.hcar-side.l { left: 2%; } .hcar-side.r { right: 2%; }
.hcar-arrow { position: absolute; top: 50%; z-index: 3; width: 46px; height: 46px; margin-top: -23px; border-radius: 50%; border: 2px solid #05080F; background: var(--cyan); color: #05080F; font-size: 30px; font-weight: 900; line-height: 1; cursor: pointer; box-shadow: 0 3px 0 #05080F; }
.hcar-arrow.l { left: 18%; } .hcar-arrow.r { right: 18%; }
@media (max-width: 380px) { .hcar-arrow.l { left: 10%; } .hcar-arrow.r { right: 10%; } }
@keyframes hcpop { from { transform: scale(.85); opacity: .4; } to { transform: none; opacity: 1; } }
.hcar-name { text-align: center; }
.hcar-name b { display: block; font-size: 26px; letter-spacing: .02em; }
.hcar-name small { color: var(--muted); }
.hcar-dots { display: flex; justify-content: center; gap: 7px; margin: 6px 0 2px; }
.hcar-dots span { width: 9px; height: 9px; border-radius: 50%; background: #2A3A5C; cursor: pointer; }
.hcar-dots span.on { background: var(--cyan); transform: scale(1.25); }
.hcar-info { display: flex; flex-direction: column; gap: 9px; }
.hcar-info b { margin-right: 4px; }
.hcar-info small { color: var(--muted); font-size: 12.5px; line-height: 1.35; }
.hcar-tag { display: inline-block; font-size: 10px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; padding: 1px 6px; border-radius: 6px; margin-right: 6px; background: #4FD1C5; color: #05080F; }
.hcar-tag.tal { background: #6BB8FF; } .hcar-tag.imp { background: #FFD56B; } .hcar-tag.evo { background: #C9A2FF; }
.hcar-go { font-size: 17px; min-height: 56px; }

/* Arena: rivali */
.g-foe.rival { cursor: default; background: #2A1F3A; border: 2px solid #05080F; }
.g-foe.rival b { font-size: 13px; }
.g-foe.rival small { display: block; color: var(--muted); font-size: 11px; }
.g-foe.rival { flex-wrap: wrap; }
.bossintro.arena p { color: #DDE6F2; margin: 0 0 14px; line-height: 1.45; }

/* menu: tutorial e trofei */
.home2 { gap: 8px; }
.home2 .btn { flex: 1; }
.btn.trobtn { display: flex; align-items: center; gap: 8px; text-align: left; background: linear-gradient(180deg, #5A4410, #3A2C0A); }
.btn.trobtn .cup { width: 30px; height: 30px; flex: none; }
.btn.trobtn small { display: block; font-size: 12px; opacity: .85; }

/* trofei */
.tro { display: flex; gap: 10px; align-items: center; padding: 10px; border-radius: 14px; background: var(--panel); border: 2px solid #05080F; margin-bottom: 6px; }
.tro .cup { width: 44px; height: 44px; flex: none; }
.tro-b { flex: 1; min-width: 0; }
.tro-b b { display: block; } .tro-b small { display: block; color: var(--muted); font-size: 12.5px; line-height: 1.35; }
.tro:not(.got) b { color: #B9C3D3; }
.tro.got.tro-bronzo { border-color: #8A4F1F; } .tro.got.tro-argento { border-color: #7D8A99; } .tro.got.tro-oro { border-color: #A8741A; }
.tro-ok { color: #7FE0A6; font-size: 20px; font-weight: 900; }
.tro-bar { height: 6px; border-radius: 3px; background: #0E1626; margin-top: 6px; overflow: hidden; }
.tro-bar.big { height: 9px; }
.tro-bar i { display: block; height: 100%; background: linear-gradient(90deg, #FFD56B, #F2A541); }
.tro-n { margin-top: 2px; font-size: 11px !important; }
.tro-top { display: flex; gap: 12px; align-items: center; background: linear-gradient(180deg, #16364A, #172238); }
.tro-top .cup { width: 64px; height: 64px; flex: none; }
.tro-top b { font-size: 18px; } .tro-top small { display: block; color: var(--muted); }
.tro-top.got { box-shadow: 0 0 24px rgba(160,230,255,.45); }

/* tutorial pratico */
body.tutorial .toast { top: auto !important; bottom: calc(var(--safe-bottom) + 150px) !important; }
.coach { position: fixed; left: 0; right: 0; z-index: 60; display: flex; justify-content: center; padding: 0 10px; pointer-events: none; }
.coach.top { top: calc(var(--safe-top) + 6px); }
.coach.bottom { bottom: calc(var(--safe-bottom) + 8px); }
.coach-in { pointer-events: auto; width: min(540px, 100%); background: linear-gradient(180deg, #FFF8E1, #FFE9B0); color: #1A1408; border: 3px solid #05080F; border-radius: 16px; padding: 10px 12px; box-shadow: 0 6px 0 #05080F, 0 10px 30px rgba(0,0,0,.5); animation: coachin .3s ease-out; }
.coach-k { font-size: 10px; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; color: #8A5A00; }
.coach-t { font-size: 14px; line-height: 1.4; margin: 3px 0 8px; }
.coach-b { display: flex; justify-content: flex-end; align-items: center; gap: 10px; }
.coach-b .btn { min-height: 38px; padding: 8px 14px; }
.coach-x { border: 0; background: transparent; color: #6B5A30; font: inherit; font-size: 13px; font-weight: 700; text-decoration: underline; cursor: pointer; margin-right: auto; }
.coach-x + .coach-x { margin-right: 0; }
@keyframes coachin { from { transform: translateY(-8px); opacity: 0; } to { transform: none; opacity: 1; } }
.tut-hl { position: relative; z-index: 5; outline: 3px solid #FFD56B !important; outline-offset: 2px; border-radius: 12px; animation: tutpulse 1.2s ease-in-out infinite; }
@keyframes tutpulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(255,213,107,.7); } 50% { box-shadow: 0 0 0 8px rgba(255,213,107,0); } }
`;
const el = document.createElement('style'); el.id = 'stili-extra'; el.textContent = CSS; document.head.appendChild(el);

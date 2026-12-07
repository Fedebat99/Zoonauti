// Zoonauti – stili delle schermate aggiunte (Ascensore, carosello degli eroi, modalità, Arena, trofei, tutorial).
// Vengono aggiunti alla pagina all'avvio, dopo gli altri fogli di stile.
const CSS = `
body.onhome::after { content: 'Versione 3.0 · 7 dic'; }
body.onhome.v2home::after { display: none; }
.mh-ver { text-align: center; font-size: 11px; color: #6E7F9C; letter-spacing: .06em; }

/* ===== menu principale premium ===== */
.home.v2 { gap: 12px; padding-top: 0; padding-bottom: 28px; }
.home.v2 .home-art { display: none; }
.mh-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 4px; }
.mh-prof { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 6px 12px 6px 6px; border-radius: 999px; background: rgba(12,18,34,.62); border: 1px solid rgba(255,255,255,.1); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.mh-ava { width: 42px; height: 42px; border-radius: 50%; flex: none; border: 2px solid var(--hc); box-shadow: 0 0 12px color-mix(in srgb, var(--hc) 60%, transparent); }
.mh-pinfo { display: flex; flex-direction: column; min-width: 0; }
.mh-name { display: flex; align-items: center; gap: 5px; color: #8FA3C4; }
.mh-name svg { width: 13px; height: 13px; flex: none; }
.mh-name input { width: 130px; border: 0; outline: 0; background: transparent; color: #fff; font: inherit; font-weight: 800; font-size: 16px; padding: 0; }
.mh-name input::placeholder { color: #6E7F9C; }
.mh-title { font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #FFD56B; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mh-ibtn { width: 46px; height: 46px; flex: none; border-radius: 50%; display: grid; place-items: center; border: 1px solid rgba(255,255,255,.12); background: rgba(12,18,34,.62); color: #CFE3FF; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); cursor: pointer; }
.mh-ibtn svg { width: 22px; height: 22px; }

.mh-hero { position: relative; height: min(42vh, 330px); display: flex; align-items: flex-end; justify-content: center; cursor: pointer; margin-top: -4px; }
.mh-glow { position: absolute; left: 50%; bottom: 6%; width: 78%; aspect-ratio: 1; transform: translateX(-50%); border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--hc) 55%, transparent) 0%, color-mix(in srgb, var(--hc) 18%, transparent) 45%, transparent 70%); filter: blur(6px); animation: mhpulse 4s ease-in-out infinite; }
.mh-ring { position: absolute; left: 50%; bottom: 2%; width: 70%; height: 16%; transform: translateX(-50%); border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--hc) 70%, #fff); box-shadow: 0 0 22px color-mix(in srgb, var(--hc) 70%, transparent), inset 0 0 18px color-mix(in srgb, var(--hc) 50%, transparent); opacity: .8; }
.mh-fig { -webkit-mask-image: linear-gradient(180deg, #000 78%, transparent 100%); mask-image: linear-gradient(180deg, #000 78%, transparent 100%); position: relative; z-index: 2; height: 100%; max-width: 92%; object-fit: contain; object-position: 50% 100%; filter: drop-shadow(0 10px 18px rgba(0,0,0,.6)); animation: mhfloat 5s ease-in-out infinite; transform-origin: 50% 100%; }
.mh-spark { position: absolute; z-index: 3; width: 6px; height: 6px; border-radius: 50%; background: #fff; box-shadow: 0 0 10px 3px color-mix(in srgb, var(--hc) 80%, #fff); opacity: 0; animation: mhspark 4.5s ease-in-out infinite; }
.mh-spark.s1 { left: 22%; bottom: 30%; } .mh-spark.s2 { left: 74%; bottom: 52%; animation-delay: 1.5s; } .mh-spark.s3 { left: 60%; bottom: 18%; animation-delay: 3s; }
@keyframes mhfloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes mhpulse { 0%, 100% { opacity: .75; transform: translateX(-50%) scale(1); } 50% { opacity: 1; transform: translateX(-50%) scale(1.06); } }
@keyframes mhspark { 0% { opacity: 0; transform: translateY(0) scale(.6); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(-60px) scale(1.2); } }

.mh-logo { text-align: center; margin-top: -6px; }
.mh-word { display: block; font-family: "sans-serif-condensed", "Roboto Condensed", "Arial Narrow", system-ui, sans-serif; font-size: clamp(44px, 14vw, 64px); font-weight: 900; letter-spacing: .1em; line-height: 1;
  background: linear-gradient(180deg, #FFFFFF 0%, #BFFBF3 38%, #4FD1C5 62%, #1E7F8C 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 3px 0 #05080F) drop-shadow(0 0 18px rgba(79,209,197,.45)); }
.mh-sub { display: inline-block; margin-top: 6px; padding: 3px 14px; font-size: 11px; font-weight: 800; letter-spacing: .32em; text-transform: uppercase; color: #FFD56B;
  border-top: 1px solid rgba(255,213,107,.45); border-bottom: 1px solid rgba(255,213,107,.45); }

.mh-cta { position: relative; overflow: hidden; display: flex; align-items: center; gap: 14px; width: 100%; padding: 14px 18px; border-radius: 20px; cursor: pointer;
  border: 1px solid rgba(255,255,255,.35); color: #05121A; font: inherit; text-align: left;
  background: linear-gradient(135deg, #7FF6E9 0%, #3CC8DC 50%, #6E8CFF 100%); box-shadow: 0 10px 30px rgba(60,200,220,.35), inset 0 1px 0 rgba(255,255,255,.6); }
.mh-cta::after { content: ''; position: absolute; top: 0; left: -60%; width: 40%; height: 100%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent); transform: skewX(-20deg); animation: mhshine 3.6s ease-in-out infinite; }
@keyframes mhshine { 0%, 55% { left: -60%; } 100% { left: 130%; } }
.mh-cta-ic { width: 48px; height: 48px; flex: none; border-radius: 50%; display: grid; place-items: center; background: #05121A; color: #7FF6E9; }
.mh-cta-ic svg { width: 24px; height: 24px; margin-left: 3px; }
.mh-cta-t b { display: block; font-family: "sans-serif-condensed", "Roboto Condensed", "Arial Narrow", system-ui, sans-serif; font-size: 26px; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; line-height: 1.05; }
.mh-cta-t small { font-weight: 700; font-size: 13px; opacity: .75; }
.mh-cta.small { width: auto; padding: 9px 14px; border-radius: 14px; gap: 6px; flex: none; }
.mh-cta.small svg { width: 16px; height: 16px; }
.mh-cta.small span { font-weight: 900; letter-spacing: .05em; text-transform: uppercase; font-size: 14px; }

.mh-save { display: flex; align-items: center; gap: 10px; padding: 10px 10px 10px 14px; border-radius: 18px; background: rgba(12,18,34,.72); border: 1px solid rgba(127,246,233,.35); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.mh-sv-t { flex: 1; min-width: 0; } .mh-sv-t small { display: block; font-size: 10px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: #7FF6E9; } .mh-sv-t b { font-size: 14px; }
.mh-x { width: 34px; height: 34px; flex: none; border-radius: 50%; border: 1px solid rgba(255,255,255,.15); background: transparent; color: #8FA3C4; cursor: pointer; }

.mh-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.mh-grid.three { grid-template-columns: 1fr 1fr 1fr; }
.mtile { display: flex; align-items: center; gap: 10px; padding: 12px; min-height: 64px; border-radius: 18px; cursor: pointer; text-align: left; font: inherit; color: #EAF2FF;
  background: linear-gradient(180deg, rgba(30,44,74,.78), rgba(14,21,38,.82)); border: 1px solid rgba(255,255,255,.1); box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 6px 18px rgba(0,0,0,.35);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); transition: transform .12s; }
.mtile:active, .mh-cta:active, .mh-pass:active { transform: scale(.97); }
.mt-ic { width: 38px; height: 38px; flex: none; border-radius: 12px; display: grid; place-items: center; color: #7FF6E9; background: rgba(79,209,197,.12); border: 1px solid rgba(79,209,197,.25); }
.mt-ic svg { width: 22px; height: 22px; }
.mt-tx b { display: block; font-size: 15px; font-weight: 800; } .mt-tx small { display: block; color: #8FA3C4; font-size: 11.5px; font-weight: 600; }
.mh-grid.three .mtile { flex-direction: column; text-align: center; gap: 6px; padding: 12px 6px; }
.mh-grid.three .mt-tx b { font-size: 13.5px; }
.mtile.gold .mt-ic { background: rgba(255,213,107,.12); border-color: rgba(255,213,107,.35); }
.mtile.gold .mt-ic .cup { width: 26px; height: 26px; }

.mh-pass { display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px 14px; border-radius: 18px; cursor: pointer; font: inherit; color: #fff; text-align: left;
  background: linear-gradient(110deg, color-mix(in srgb, var(--hc) 45%, #121A2E) 0%, rgba(18,26,46,.85) 60%); border: 1px solid color-mix(in srgb, var(--hc) 55%, transparent); box-shadow: 0 6px 18px rgba(0,0,0,.35); }
.mh-pass-l small { display: block; font-size: 10px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: #FFD56B; }
.mh-pass-l b { font-size: 20px; font-weight: 900; } .mh-pass-l em { font-style: normal; font-size: 12px; opacity: .6; margin-left: 2px; }
.mh-pass-r { flex: 1; min-width: 0; }
.mh-pass-r .xpbar, .mh-pass-r > div { margin: 0; }

.mh-foot { display: flex; justify-content: center; gap: 8px; margin-top: 2px; }
.mh-foot button { display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,.1); background: rgba(12,18,34,.55); color: #B9C8E0; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
.mh-foot svg { width: 16px; height: 16px; }
body.onhome #bgpic::after { background: radial-gradient(ellipse at 50% 30%, rgba(8,11,24,.05), rgba(8,11,24,.55) 60%, rgba(8,11,24,.9) 100%); }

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

/* missioni infinite */
.mission-end h1 { font-size: 30px; }
.mission-boss { display: block; width: 62%; max-width: 260px; margin: -6px auto -10px; filter: drop-shadow(0 8px 14px rgba(0,0,0,.6)) grayscale(.3) brightness(.85); }
/* Arena: collasso */
.collapse { margin: 4px 0 6px; padding: 6px 10px; border-radius: 10px; font-size: 12px; font-weight: 700; text-align: center; color: #FFD56B; background: rgba(255,213,107,.08); border: 1px solid rgba(255,213,107,.3); }
.collapse.on { color: #fff; background: linear-gradient(90deg, #8A1E2E, #C2453A); border-color: #05080F; animation: tutpulse 1.4s ease-in-out infinite; }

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

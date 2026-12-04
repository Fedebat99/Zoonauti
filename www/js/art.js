// Zoonauti – illustrazioni vettoriali di nemici, boss, drone e oggetti (stile fumetto, viewBox 64×64)
const INK = '#0B0F1A';
const g = (body) => `<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, color, w = 2, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${extra}/>`;
const c = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const el = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const NS = 'stroke="none"';

// tavolozze
const RUST = '#B5562F', DARK = '#3A2F3F', HOOD = '#5A3A2E', RED_EYE = '#FF4D4D', GOLD = '#F2C94C';
const ICE = '#6FD3F5', ICE_L = '#BFEFFF', ICE_D = '#3A8FC8', ICE_W = '#EAFBFF';
const GLASS = '#B9F3E4', VIRUS = '#A64DFF', VIRUS_G = '#5CFFB0';

export const ENEMY_ART = {
  segugio: g(
    p('M22 24 L17 5 L31 18Z', '#55617A') + p('M42 18 L50 4 L50 24Z', '#55617A') +
    p('M14 34 Q14 20 32 18 Q50 20 50 34 Q50 46 40 50 L24 50 Q14 46 14 34Z', '#6B7891') +
    p('M26 19 L38 19 L36 25 L28 25Z', RUST) +
    p('M22 38 Q32 34 42 38 L40 50 Q32 56 24 50Z', '#8A97AD') +
    el(32, 40, 4, 2.6, INK) +
    p('M17 28 L47 28 L44 34 L20 34Z', RED_EYE) + p('M22 29.5 L30 29.5 L30 31 L22 31Z', '#FFC2C2', NS) +
    line('M27 50 L28.5 53.5 L30 50 M34 50 L35.5 53.5 L37 50', '#EEF2F7', 1.6) +
    p('M18 53 Q32 60 46 53 L46 59 Q32 65 18 59Z', RUST),
  ),
  trappolatore: g(
    p('M40 42 L60 38 L62 60 L44 62Z', '#2E3B55', 'fill-opacity=".5"') +
    line('M44 46 L60 43 M44 51 L61 48 M45 56 L62 53 M47 41 L49 61 M52 40 L54 60 M57 39 L58 59', '#5FD0E8', 1.3) +
    p('M14 58 Q12 30 32 10 Q52 30 50 58Z', HOOD) +
    el(32, 36, 11, 12, '#1A1420') +
    c(27, 34, 2.2, RED_EYE, NS) + c(37, 34, 2.2, RED_EYE, NS) +
    p('M23 40 L41 40 L38 47 L26 47Z', RUST) +
    p('M8 60 Q12 46 22 48 L22 62 L8 62Z', RUST) +
    line('M30 14 Q22 22 20 34', '#7A5244', 2, NS),
  ),
  cacciatore: g(
    p('M50 60 L59 30 L62 31 L55 61Z', '#CFE3F2') +
    p('M6 62 Q8 44 32 44 Q56 44 58 62Z', DARK) +
    p('M22 22 Q11 14 13 3 Q20 12 27 16Z', '#EDE3C8') + p('M42 22 Q53 14 51 3 Q44 12 37 16Z', '#EDE3C8') +
    p('M20 40 Q18 18 32 14 Q46 18 44 40 Q32 46 20 40Z', RUST) +
    p('M24 28 L40 28 L38 33 L26 33Z', INK) +
    c(29, 30.5, 1.5, '#FFD24D', NS) + c(35, 30.5, 1.5, '#FFD24D', NS) +
    line('M17 48 Q32 57 47 48', '#C9B48A', 1.8) +
    p('M22 50.5 L24 56 L26 51.5Z', '#F4EFE0') + p('M30 53 L32 59 L34 53Z', '#F4EFE0') + p('M38 51.5 L40 56 L42 50.5Z', '#F4EFE0'),
  ),
  cecchino: g(
    p('M12 63 Q14 36 32 30 Q50 36 52 63Z', '#4A3B33') +
    p('M20 36 Q20 14 32 11 Q44 14 44 36 Q32 42 20 36Z', HOOD) +
    el(32, 30, 8, 8, '#1A1420') +
    c(35, 29, 4, RED_EYE) + c(33.8, 27.8, 1.3, '#FFD0D0', NS) +
    p('M3 52 L56 18 L59 22 L7 56Z', '#2B3344') +
    p('M29 32 L42 24 L44 27.5 L31 35.5Z', '#6B7891') +
    p('M56 18 L62 14 L63 17 L59 22Z', RUST),
  ),
  domatore: g(
    line('M48 50 Q60 40 56 28 Q52 18 60 10', '#FFD24D', 2.6) +
    line('M58 7 L62 3 M60 12 L63.5 12 M56 5 L56 1', '#FFE88A', 1.6) +
    p('M8 63 Q10 44 32 42 Q54 44 56 63Z', '#8B2E2E') +
    p('M29 44 L32 52 L35 44Z', '#F2C94C') +
    c(32, 29, 12, '#8FB07A') +
    p('M18 22 L46 22 L43 17 Q32 7 21 17Z', DARK) + p('M13 22 L51 22 L51 25.5 L13 25.5Z', '#2A2230') +
    c(27, 30, 1.8, INK, NS) + c(37, 30, 1.8, INK, NS) +
    p('M23 36 Q32 31 41 36 Q36 39 32 37 Q28 39 23 36Z', DARK) +
    p('M43 55 L50 48 L52.5 50.5 L45.5 57.5Z', DARK),
  ),
  esploratore: g(
    p('M8 63 Q10 44 32 43 Q54 44 56 63Z', '#D9DEE6') + p('M26 50 L38 50 L38 58 L26 58Z', '#4FD1C5') +
    p('M44 46 Q54 48 56 63 L44 63Z', GLASS) + line('M47 50 L51 55 L48 59', VIRUS, 1.5) +
    c(32, 27, 18, '#2A3E5C') +
    p('M23 24 L22 13 L30 20Z', '#C98B5A') + p('M41 24 L42 13 L34 20Z', GLASS) +
    p('M21 34 Q21 19 32 19 Q43 19 43 34 Q32 42 21 34Z', '#C98B5A') +
    p('M32 19 Q43 19 43 34 Q37 39 32 38Z', GLASS) +
    p('M28 35 Q32 38 36 35 L32 40Z', '#EEE2D0') +
    c(27.5, 29, 1.9, INK, NS) + c(36.5, 29, 2.2, VIRUS_G, NS) +
    line('M34 23 L38 27 L35 31 L39 35', VIRUS, 1.4) +
    c(32, 27, 18, 'none', 'stroke-width="2.6"') +
    line('M45 15 L41 21 L46 23', VIRUS, 1.6) +
    line('M19 17 Q23 12 29 11', '#ffffff', 2, 'opacity=".55" stroke-linecap="round"'),
  ),
  scheggia: g(
    p('M32 5 L42 26 L51 22 L45 44 L36 58 L28 58 L19 44 L13 24 L24 28Z', ICE) +
    p('M32 5 L24 28 L28 44 L36 34Z', ICE_L) +
    line('M32 5 L36 34 L28 58 M36 34 L45 44', ICE_D, 1.5) +
    line('M23 35 L30 38 M41 35 L34 38', INK, 2.2) +
    c(27, 41, 2.1, INK, NS) + c(37, 41, 2.1, INK, NS) +
    p('M48 10 L50 14 L54 15 L50 16 L48 20 L46 16 L42 15 L46 14Z', '#fff', NS),
  ),
  prisma: g(
    line('M5 14 L12 18 M59 14 L52 18 M3 32 L11 32 M61 32 L53 32 M8 48 L14 45 M56 48 L50 45', '#FFF6B0', 2.2) +
    p('M15 56 L49 56 L45 62 L19 62Z', '#4A5670') +
    p('M32 3 L46 22 L42 56 L22 56 L18 22Z', ICE) +
    p('M32 3 L18 22 L22 56 L32 56Z', ICE_L) +
    line('M18 22 L46 22', ICE_D, 1.5) +
    el(32, 34, 5.5, 7.5, ICE_W) + el(32, 34, 2.2, 4.4, '#3A2556', NS),
  ),
  colosso: g(
    p('M1 61 L5 42 L14 46 L12 63Z', '#7F95AA') + p('M63 61 L59 42 L50 46 L52 63Z', '#7F95AA') +
    p('M6 63 L10 34 L20 26 L44 26 L54 34 L58 63Z', '#9FB4C8') +
    line('M20 26 L28 44 L22 63 M44 26 L36 44 L42 63 M28 44 L36 44', '#5A6E85', 1.6) +
    p('M14 31 L11 17 L21 26Z', ICE) + p('M50 31 L53 17 L43 26Z', ICE) +
    p('M22 27 L24 12 L32 7 L40 12 L42 27Z', '#C9D8E6') +
    p('M25 17 L30 17 L30 20.5 L25 20.5Z', ICE, NS) + p('M34 17 L39 17 L39 20.5 L34 20.5Z', ICE, NS) +
    line('M27 24 L37 24', INK, 2),
  ),
  specchio: g(
    p('M19 55 L23 62 L27 55Z', ICE) + p('M37 55 L41 62 L45 55Z', ICE) +
    el(32, 31, 20, 26, '#C9A24A') +
    el(32, 31, 15, 21, '#CFE8F5') +
    p('M21 19 L28 12 L30.5 14.5 L23.5 21.5Z', '#fff', `${NS} opacity=".8"`) +
    p('M36 44 L42 38 L43.5 40.5 L37.5 46.5Z', '#fff', `${NS} opacity=".8"`) +
    el(26, 29, 3, 4, INK, NS) + el(38, 29, 3, 4, INK, NS) +
    c(27, 27.5, 1, '#fff', NS) + c(39, 27.5, 1, '#fff', NS) +
    line('M25 39 Q32 44 39 39', INK, 2.2) +
    p('M30 3 L32 7 L34 3Z', '#C9A24A'),
  ),
  cantore: g(
    line('M50 34 Q55 41 50 48 M55 29 Q62 41 55 53', '#B794F6', 2.2) +
    line('M14 34 Q9 41 14 48 M9 29 Q2 41 9 53', '#B794F6', 2.2) +
    p('M17 63 L20 36 L32 21 L44 36 L47 63Z', ICE) +
    p('M32 21 L20 36 L17 63 L30 63Z', ICE_L) +
    p('M22 31 L20 11 L28 21 L32 4 L36 21 L44 11 L42 31Z', ICE_L) +
    line('M24 36 Q27 33.5 30 36 M34 36 Q37 33.5 40 36', INK, 2) +
    el(32, 45, 4.2, 5.2, '#3A2556'),
  ),
  teriomorfo: g(
    p('M12 40 L10 14 L23 24 Q32 18 41 24 L54 14 L52 40 Q48 54 32 58 Q16 54 12 40Z', '#7A5A44') +
    p('M32 20 Q38 19 41 24 L54 14 L52 40 Q48 54 32 58Z', GLASS) +
    p('M47 21 L49 7 L53 19Z', VIRUS) + p('M52 27 L59 19 L55 31Z', VIRUS) +
    line('M44 30 L48 36 L44 42 L49 48', VIRUS, 1.5) +
    p('M24 40 Q32 36 40 40 L36 52 L28 52Z', '#C9A486') +
    el(32, 41, 3.6, 2.6, INK) +
    p('M18 30 L28 33 L26.5 36.5 L19 34Z', '#FFD24D') +
    p('M46 30 L36 33 L37.5 36.5 L45 34Z', VIRUS_G) +
    p('M28 52 L29.5 56.5 L31 52Z', '#fff') + p('M33 52 L34.5 56.5 L36 52Z', '#fff'),
  ),
  bruto: g(
    p('M2 63 Q4 36 20 34 L44 34 Q60 36 62 63Z', '#5E4A3C') +
    p('M44 34 Q60 36 62 63 L44 63 L48 48Z', GLASS) +
    line('M50 40 L54 46 L50 52 L56 58', VIRUS, 1.5) +
    p('M46 35 L48 22 L52 33Z', VIRUS) + p('M53 38 L58 27 L58.5 40Z', VIRUS) +
    line('M21 49 Q32 55 43 49', INK, 2) +
    p('M22 37 Q20 18 32 16 Q44 18 42 37Z', '#6E5848') +
    p('M21 26 L43 26 L41 30.5 L23 30.5Z', '#4A3A2F') +
    c(28, 32, 1.9, RED_EYE, NS) + c(36, 32, 2, VIRUS_G, NS) +
    line('M26 38 L38 38', INK, 2) +
    p('M28 38 L29 34.5 L30 38Z', '#fff') + p('M34 38 L35 34.5 L36 38Z', '#fff'),
  ),
};

export const BOSS_ART = {
  vharok: g(
    p('M2 63 Q4 40 16 36 L48 36 Q60 40 62 63Z', '#8A6A4A') +
    line('M6 48 L10 43 L12 49 L16 44 L18 51 M58 48 L54 43 L52 49 L48 44 L46 51', '#5E4630', 1.6) +
    p('M18 63 L20 40 L44 40 L46 63Z', RUST) +
    p('M20 23 Q3 19 5 2 Q12 12 24 14Z', '#EDE3C8') + p('M44 23 Q61 19 59 2 Q52 12 40 14Z', '#EDE3C8') +
    p('M20 38 Q18 14 32 10 Q46 14 44 38 Q32 44 20 38Z', DARK) +
    p('M23 25 L30 28 L23 31Z', RED_EYE) + p('M41 25 L34 28 L41 31Z', RED_EYE) +
    p('M24 34 L40 34 L36 40.5 L28 40.5Z', RUST) +
    line('M21 61 Q32 47 43 61', '#CFD8E3', 3.2) +
    line('M24.5 57 L26.5 52.5 L28.5 55.5 L30.5 50 L32.5 55 L34.5 50.5 L36.5 55 L38.5 52.5 L40 56', '#CFD8E3', 1.6),
  ),
  sssyra: g(
    p('M7 46 Q5 13 32 7 Q59 13 57 46 Q48 53 32 51 Q16 53 7 46Z', '#3E7A4E') +
    c(16, 30, 2.5, '#2C5A3A', NS) + c(48, 30, 2.5, '#2C5A3A', NS) + c(13, 40, 2, '#2C5A3A', NS) + c(51, 40, 2, '#2C5A3A', NS) +
    p('M11 63 Q15 50 32 50 Q49 50 53 63Z', RUST) +
    p('M22 37 Q22 18 32 16 Q42 18 42 37 Q32 45 22 37Z', '#6FBF73') +
    p('M24 19 L28 10 L32 16 L36 10 L40 19Z', RUST) +
    el(27, 29, 3.2, 2.5, '#FFD24D') + el(37, 29, 3.2, 2.5, '#FFD24D') +
    p('M26.5 26.6 L27.5 26.6 L27.5 31.4 L26.5 31.4Z', INK, NS) + p('M36.5 26.6 L37.5 26.6 L37.5 31.4 L36.5 31.4Z', INK, NS) +
    line('M32 40 L32 46 L30 49 M32 46 L34 49', '#E5484D', 1.8),
  ),
  regina: g(
    p('M7 63 L9 20 L17 5 L24 18 L32 1 L40 18 L47 5 L55 20 L57 63Z', ICE_D) +
    p('M15 63 L21 39 L43 39 L49 63Z', '#9FE7FF') +
    p('M18 41 L11 30 L23 36Z', ICE_L) + p('M46 41 L53 30 L41 36Z', ICE_L) +
    el(32, 28, 8.5, 9.5, ICE_W) +
    p('M23 22 L24 11 L28 18 L32 7 L36 18 L40 11 L41 22Z', GOLD) +
    el(28.8, 29, 1.6, 2.3, '#3A2556', NS) + el(35.2, 29, 1.6, 2.3, '#3A2556', NS) +
    line('M29.5 34 Q32 35.5 34.5 34', INK, 1.6) +
    p('M32 45 L35.5 49.5 L32 54 L28.5 49.5Z', '#E5484D'),
  ),
  zoonauta: g(
    p('M5 63 Q7 42 32 40 Q57 42 59 63Z', '#8C93A8') +
    p('M40 43 Q56 44 59 63 L42 63Z', GLASS) + line('M46 48 L50 54 L46 59', VIRUS, 1.5) +
    p('M11 48 L8 35 L16 45Z', VIRUS) + p('M18 45 L18 33 L23 43Z', VIRUS) +
    c(32, 25, 19, '#1A2236') +
    p('M32 9 L37 13 L43 11 L44 17 L50 20 L46 25 L50 30 L44 33 L43 39 L37 37 L32 41 L27 37 L21 39 L20 33 L14 30 L18 25 L14 20 L20 17 L21 11 L27 13Z', '#9A6A3A') +
    c(32, 26, 8, '#D9A86A') +
    el(29, 25, 1.9, 2.5, VIRUS_G, NS) + el(35, 25, 1.9, 2.5, VIRUS_G, NS) +
    p('M30 29 L34 29 L32 31.5Z', INK) +
    c(32, 25, 19, 'none', 'stroke-width="2.6"') +
    p('M44 10 L50.5 16 L46 19Z', '#0E1626') +
    line('M43 11 L39 18 L45 20 L41 28', VIRUS, 2),
  ),
};

export const DRONE_ART = g(
  line('M21 23 L16 15 M43 23 L48 15', INK, 2.4) +
  el(16, 14, 10, 2.6, '#CFD8E3') + el(48, 14, 10, 2.6, '#CFD8E3') +
  line('M32 18 L32 12', INK, 2.2) + c(32, 10.5, 2.4, '#F2A541') +
  c(32, 35, 16, '#E6EDF5') +
  p('M16 37 Q32 47 48 37 Q46 49 32 51 Q18 49 16 37Z', '#4FD1C5') +
  c(32, 31, 6.5, '#0E1626') + c(32, 31, 3.4, '#7cc8ff', NS) + c(30.5, 29.5, 1.1, '#fff', NS),
);

const chest = (extra) => g(
  p('M8 30 L56 30 L54 56 L10 56Z', '#8A5A2B') +
  p('M8 30 Q8 13 32 13 Q56 13 56 30Z', '#A66B33') +
  line('M16 15 L16 56 M48 15 L48 56', '#F2A541', 3.2) +
  line('M8 30 L56 30', '#F2A541', 3.2) +
  line('M14 21 Q22 16 30 16', '#E7B07A', 2, 'opacity=".8"') +
  p('M8 30 L56 30 L54 56 L10 56Z', 'none') + p('M8 30 Q8 13 32 13 Q56 13 56 30Z', 'none') +
  extra,
);

export const OBJ_ART = {
  C: chest(`<rect x="27" y="25" width="10" height="12" rx="2" fill="${GOLD}"/>` + c(32, 30, 1.9, INK, NS) + p('M31.2 30 L32.8 30 L32.8 34 L31.2 34Z', INK, NS)),
  L: chest(c(32, 38, 14, '#4FD1C5', `${NS} opacity=".35"`) +
    line('M6 38 L58 38', '#4FD1C5', 4) +
    line('M26.5 33 L26.5 27.5 Q32 19 37.5 27.5 L37.5 33', INK, 3.2) +
    `<rect x="23" y="32" width="18" height="15" rx="3" fill="#4FD1C5"/>` +
    c(32, 38, 2.2, INK, NS) + p('M31 38 L33 38 L33 43 L31 43Z', INK, NS)),
  H: g(
    line('M24 20 L24 12 L40 12 L40 20', INK, 3) +
    `<rect x="7" y="20" width="50" height="35" rx="6" fill="#5FD0A8"/>` +
    p('M9 45 L55 45 L55 49 Q55 53 51 53 L13 53 Q9 53 9 49Z', '#3FA585', NS) +
    p('M28 25 L36 25 L36 33 L44 33 L44 41 L36 41 L36 49 L28 49 L28 41 L20 41 L20 33 L28 33Z', '#fff'),
  ),
  O: g(
    `<rect x="24" y="3" width="16" height="5" rx="2" fill="#4FD1C5"/><rect x="27.5" y="7" width="9" height="7" fill="#8C93A8"/>` +
    `<rect x="19" y="13" width="26" height="47" rx="12" fill="#EEF2F7"/>` +
    `<rect x="19" y="31" width="26" height="9" fill="#4FD1C5"/>` +
    line('M25 20 L25 27 M25 44 L25 52', '#fff', 3, 'opacity=".9"') +
    c(53, 18, 3, '#9FE7FF') + c(57, 9, 2, '#9FE7FF'),
  ),
  E: g(
    p('M32 58 L7 26 L18 11 L46 11 L57 26Z', '#B794F6') +
    p('M18 11 L24 26 L7 26Z', '#E0CCFF') + p('M32 11 L24 26 L40 26Z', '#CDB2FA') +
    line('M7 26 L57 26 M18 11 L24 26 L32 11 L40 26 L46 11 M24 26 L32 58 L40 26', INK, 1.8) +
    p('M52 3 L54 8 L59 10 L54 12 L52 17 L50 12 L45 10 L50 8Z', '#fff', NS),
  ),
  M: g(
    `<rect x="33" y="17" width="23" height="29" rx="5" fill="#8A5A2B"/>` +
    p('M37 18 L40 6 L44 18Z', '#B794F6') + c(50, 13, 5, '#5FD0A8') +
    line('M36 26 L53 26', '#F2A541', 2.4) +
    p('M7 57 Q5 30 25 24 Q42 22 44 40 Q46 57 30 59Z', '#C98B5A') +
    line('M13 41 Q17 37 21 41 Q25 37 29 41 Q33 37 37 41 M11 49 Q15 45 19 49 Q23 45 27 49 Q31 45 35 49 Q39 45 42 49', '#7A5230', 1.6) +
    p('M7 35 Q3 22 14 18 Q25 16 26 27 Q22 35 7 35Z', '#E0B07E') +
    p('M8 24 L2 28 L8 32Z', '#E0B07E') +
    p('M10 19 Q15 7 25 16Z', '#E5484D') +
    c(15, 25, 2.1, INK, NS) + c(14.4, 24.4, .7, '#fff', NS) +
    line('M17 30 Q20 32 23 30', INK, 1.6),
  ),
  P: g(
    `<rect x="13" y="5" width="38" height="52" rx="17" fill="#2A3E5C"/>` +
    `<rect x="19" y="11" width="26" height="40" rx="12" fill="#163049"/>` +
    p('M28 25 L26.5 14 L31.5 23Z', '#EEE2D0') + p('M36 25 L37.5 14 L32.5 23Z', '#EEE2D0') +
    el(32, 44, 8, 7, '#EEE2D0') + c(32, 31, 7, '#EEE2D0') +
    c(29.5, 31, 1.3, INK, NS) + c(34.5, 31, 1.3, INK, NS) + p('M31 34 L33 34 L32 35.2Z', '#E5484D', NS) +
    `<rect x="19" y="11" width="26" height="40" rx="12" fill="#4FD1C5" fill-opacity=".35"/>` +
    line('M24 17 L24 40', '#fff', 2.2, 'opacity=".6"') +
    `<rect x="15" y="54" width="34" height="7" rx="2" fill="#8C93A8"/>` + c(32, 57.5, 1.6, '#E5484D', NS),
  ),
  A: g(
    c(32, 20, 15, '#F2A541', `${NS} opacity=".3"`) +
    p('M32 7 L35.5 15.5 L44 15.5 L37.5 21 L40 29.5 L32 24.5 L24 29.5 L26.5 21 L20 15.5 L28.5 15.5Z', GOLD) +
    p('M9 36 L55 36 L51 42 L13 42Z', '#6E7A99') +
    `<rect x="20" y="42" width="24" height="14" fill="#55607A"/>` +
    p('M11 56 L53 56 L55 62 L9 62Z', '#6E7A99') +
    line('M25 49 L27.5 46 L30 49 M34 46 L36 50.5 L38 46', '#4FD1C5', 1.8),
  ),
  Z: g(
    p('M5 44 L32 57 L59 44 L59 49 L32 62 L5 49Z', '#F2C94C') +
    line('M13 48 L15 53.5 M23 52.5 L25 58 M41 52.5 L39 58 M51 48 L49 53.5', INK, 3) +
    p('M5 44 L32 33 L59 44 L32 57Z', '#3A4458') +
    p('M17 45 L20.5 25 L24 45Z', '#CFD8E3') + p('M28 43 L32 15 L36 43Z', '#CFD8E3') + p('M40 45 L43.5 25 L47 45Z', '#CFD8E3') +
    p('M23 50 L26.5 34 L30 50Z', '#E6EDF5') + p('M34 50 L37.5 34 L41 50Z', '#E6EDF5'),
  ),
  T: g(
    p('M21 51 L43 51 L47 61 L17 61Z', '#55607A') +
    `<rect x="28" y="43" width="8" height="8" fill="#3A4458"/>` +
    `<rect x="5" y="7" width="54" height="37" rx="5" fill="#3A4458"/>` +
    `<rect x="10" y="12" width="44" height="27" rx="2" fill="#123A33"/>` +
    line('M15 19 L31 19 M15 25 L42 25 M15 31 L27 31', '#5FD0A8', 2.2) +
    `<rect x="30" y="29" width="5" height="4" fill="#5FD0A8" stroke="none"/>` +
    c(25, 56, 1.7, '#E5484D', NS) + c(32, 56, 1.7, '#F2C94C', NS) + c(39, 56, 1.7, '#5FD0A8', NS),
  ),
};

export const artSvg = (body, cls = '') => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;

// stili delle illustrazioni (inseriti qui per tenerli insieme ai disegni)
if (typeof document !== 'undefined') {
  const st = document.createElement('style');
  st.textContent = `
.fig.art { background: radial-gradient(circle at 50% 40%, #2A3A5A, #0E1626 75%); padding: 0; }
.fig.enemy.art { border-color: var(--ec, #0B0F1A); }
.fig.drone.art { width: 66%; border-radius: 50%; }
.fig svg.tok { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; display: block; }
.eart { width: 44px; height: 44px; flex: none; border-radius: 50%; overflow: hidden; border: 2px solid var(--ec, #fff);
  background: radial-gradient(circle at 50% 40%, #2A3A5A, #0E1626 75%); }
.eart svg { width: 100%; height: 100%; display: block; }
.erow { align-items: center; }
.cell svg.obj { width: 74%; height: 74%; }`;
  document.head.appendChild(st);
}

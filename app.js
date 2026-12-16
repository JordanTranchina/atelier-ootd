/* ==========================================================================
   ATELIER — Menswear Styling Engine, Mannequin Renderer & Supabase Sync
   ========================================================================== */

const COLOR_PALETTE = [
  { id: 'black',      name: 'Obsidian',     hex: '#1E1E1D', rgb: [30, 30, 29],    neutral: true,  tone: 'cool',    dark: true },
  { id: 'charcoal',   name: 'Charcoal',     hex: '#434548', rgb: [67, 69, 72],    neutral: true,  tone: 'cool',    dark: true },
  { id: 'gray',       name: 'Flannel Gray', hex: '#9A9EA2', rgb: [154, 158, 162], neutral: true,  tone: 'cool',    dark: false },
  { id: 'white',      name: 'Optic White',  hex: '#F7F6F2', rgb: [247, 246, 242], neutral: true,  tone: 'neutral', dark: false },
  { id: 'cream',      name: 'Ecru',         hex: '#EAE2D2', rgb: [234, 226, 210], neutral: true,  tone: 'warm',    dark: false },
  { id: 'stone',      name: 'Stone',        hex: '#C6BCA6', rgb: [198, 188, 166], neutral: true,  tone: 'warm',    dark: false },
  { id: 'tan',        name: 'Sand',         hex: '#B79A73', rgb: [183, 154, 115], neutral: true,  tone: 'warm',    dark: false },
  { id: 'camel',      name: 'Camel',        hex: '#A67746', rgb: [166, 119, 70],  neutral: true,  tone: 'warm',    dark: false },
  { id: 'brown',      name: 'Espresso',     hex: '#543A28', rgb: [84, 58, 40],    neutral: true,  tone: 'warm',    dark: true },
  { id: 'navy',       name: 'Midnight Navy',hex: '#1E2D45', rgb: [30, 45, 69],    neutral: true,  tone: 'cool',    dark: true },
  { id: 'denim',      name: 'Raw Indigo',   hex: '#344B69', rgb: [52, 75, 105],   neutral: true,  tone: 'cool',    dark: true },
  { id: 'slate',      name: 'Slate Blue',   hex: '#69819B', rgb: [105, 129, 155], neutral: false, tone: 'cool',    dark: false },
  { id: 'olive',      name: 'Olive Drab',   hex: '#555E42', rgb: [85, 94, 66],    neutral: true,  tone: 'warm',    dark: true },
  { id: 'forest',     name: 'British Green',hex: '#284235', rgb: [40, 66, 53],    neutral: false, tone: 'cool',    dark: true },
  { id: 'burgundy',   name: 'Oxblood',      hex: '#6C262E', rgb: [108, 38, 46],   neutral: false, tone: 'warm',    dark: true },
  { id: 'terracotta', name: 'Sienna',       hex: '#A24B30', rgb: [162, 75, 48],   neutral: false, tone: 'warm',    dark: false }
];

const COLOR_MAP = Object.fromEntries(COLOR_PALETTE.map(c => [c.id, c]));

const CLASSIC_PAIRS = new Set([
  'navy|white', 'navy|cream', 'navy|stone', 'navy|tan', 'navy|camel', 'navy|gray', 'navy|brown',
  'olive|cream', 'olive|white', 'olive|black', 'olive|charcoal', 'olive|tan', 'olive|denim', 'olive|brown',
  'camel|black', 'camel|white', 'camel|cream', 'camel|navy', 'camel|denim', 'camel|charcoal',
  'charcoal|white', 'charcoal|cream', 'charcoal|slate', 'charcoal|burgundy', 'charcoal|black',
  'denim|white', 'denim|cream', 'denim|camel', 'denim|brown', 'denim|gray', 'denim|olive', 'denim|terracotta',
  'black|white', 'black|gray', 'black|stone', 'black|camel', 'black|olive',
  'forest|cream', 'forest|stone', 'forest|tan', 'forest|charcoal', 'forest|brown',
  'burgundy|navy', 'burgundy|charcoal', 'burgundy|stone', 'burgundy|cream', 'burgundy|gray',
  'slate|stone', 'slate|cream', 'slate|navy', 'slate|charcoal', 'slate|white',
  'terracotta|cream', 'terracotta|stone', 'terracotta|navy', 'terracotta|denim', 'terracotta|olive',
  'brown|cream', 'brown|stone', 'brown|tan', 'brown|navy', 'brown|olive'
]);

const CLASH_PAIRS = new Set([
  'black|navy', 'black|brown', 'burgundy|terracotta', 'burgundy|forest', 'terracotta|forest', 'slate|terracotta'
]);

function pairKey(a, b) { return a < b ? `${a}|${b}` : `${b}|${a}`; }

function colorPairScore(c1, c2, slot1, slot2) {
  if (!c1 || !c2) return 0;
  if (c1 === c2) {
    if (slot1 === 'top' && slot2 === 'bottom') {
      if (c1 === 'black' || c1 === 'charcoal') return 1.6;
      if (c1 === 'denim') return -2.4;
      return -1.4;
    }
    return 0.6;
  }
  const key = pairKey(c1, c2);
  if (CLASSIC_PAIRS.has(key) || CLASSIC_PAIRS.has(pairKey(c2, c1))) return 2.5;
  if (CLASH_PAIRS.has(key) || CLASH_PAIRS.has(pairKey(c2, c1))) return -2.6;
  const obj1 = COLOR_MAP[c1], obj2 = COLOR_MAP[c2];
  if (!obj1 || !obj2) return 0;
  if (!obj1.neutral && !obj2.neutral) return -2.2;
  if (obj1.neutral && obj2.neutral) return 1.0;
  return 0.7;
}

/* ==========================================================================
   EDITORIAL MENSWEAR FASHION ILLUSTRATIONS (STARTER CAPSULE)
   ========================================================================== */
function renderGarmentSVG(item) {
  const col = COLOR_MAP[item.color] || COLOR_PALETTE[0];
  const c = col.hex;
  const isDark = col.dark;
  const inkLine = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(17,16,14,0.24)';
  const seam = isDark ? 'rgba(255,255,255,0.34)' : 'rgba(17,16,14,0.32)';
  const shade = isDark ? 'rgba(0,0,0,0.28)' : 'rgba(17,16,14,0.09)';
  const s = item.silhouette || item.category;
  const gid = `g-${(item.id || 'x').replace(/[^a-zA-Z0-9]/g, '')}`;

  let shape = '';
  if (s === 'tee' || s === 'henley') {
    shape = `
      <path d="M31 20 L41 16 Q50 23 59 16 L69 20 L84 36 L73 48 L66 41 L66 84 L34 84 L34 41 L27 48 L16 36 Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M34 41 L40 46 L40 84 L34 84 Z" fill="${shade}"/>
      <path d="M40 17 Q50 26 60 17" fill="none" stroke="${seam}" stroke-width="2"/>
      <line x1="34" y1="80" x2="66" y2="80" stroke="${seam}" stroke-width="0.9" stroke-dasharray="2 2"/>
      ${s === 'henley' ? `<line x1="50" y1="23" x2="50" y2="41" stroke="${seam}" stroke-width="1.6"/><circle cx="50" cy="28" r="1.2" fill="${seam}"/><circle cx="50" cy="34" r="1.2" fill="${seam}"/><circle cx="50" cy="40" r="1.2" fill="${seam}"/>` : ''}
    `;
  } else if (s === 'oxford' || s === 'polo') {
    shape = `
      <path d="M32 20 L42 15 L50 24 L58 15 L68 20 L84 37 L74 48 L66 40 L66 85 L34 85 L34 40 L26 48 L16 37 Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M42 15 L45 27 L50 24 L55 27 L58 15" fill="none" stroke="${seam}" stroke-width="1.5"/>
      <line x1="50" y1="24" x2="50" y2="${s === 'oxford' ? '84' : '42'}" stroke="${seam}" stroke-width="1.3"/>
      <circle cx="50" cy="32" r="1.1" fill="${seam}"/><circle cx="50" cy="41" r="1.1" fill="${seam}"/>
      ${s === 'oxford' ? `<circle cx="50" cy="51" r="1.1" fill="${seam}"/><circle cx="50" cy="61" r="1.1" fill="${seam}"/>` : ''}
      <rect x="55" y="38" width="8" height="9" rx="1" fill="none" stroke="${seam}" stroke-width="1.1"/>
    `;
  } else if (s === 'knit') {
    shape = `
      <path d="M30 21 L40 17 Q50 24 60 17 L70 21 L86 46 L75 54 L67 42 L67 83 L33 83 L33 42 L25 54 L14 46 Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M39 18 Q50 27 61 18" fill="none" stroke="${seam}" stroke-width="2.6"/>
      <rect x="33" y="75" width="34" height="8" fill="${shade}"/>
      <line x1="33" y1="75" x2="67" y2="75" stroke="${seam}" stroke-width="1.2"/>
    `;
  } else if (s === 'chinos' || s === 'denim' || s === 'trousers') {
    shape = `
      <path d="M32 14 L68 14 L72 87 L56 87 L50 43 L44 87 L28 87 Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="32" y="14" width="36" height="7" fill="${shade}"/>
      <line x1="32" y1="21" x2="68" y2="21" stroke="${seam}" stroke-width="1.4"/>
      <line x1="50" y1="21" x2="50" y2="35" stroke="${seam}" stroke-width="1.3"/>
      <path d="M33 23 Q37 31 34 36 M67 23 Q63 31 66 36" fill="none" stroke="${seam}" stroke-width="1.1"/>
      ${s === 'trousers' ? `<line x1="40" y1="24" x2="36" y2="85" stroke="${seam}" stroke-width="0.9" opacity="0.65"/><line x1="60" y1="24" x2="64" y2="85" stroke="${seam}" stroke-width="0.9" opacity="0.65"/>` : ''}
      ${s === 'denim' ? `<line x1="29" y1="82" x2="43" y2="82" stroke="${seam}" stroke-width="1.2" stroke-dasharray="2 1.5"/><line x1="57" y1="82" x2="71" y2="82" stroke="${seam}" stroke-width="1.2" stroke-dasharray="2 1.5"/>` : ''}
    `;
  } else if (s === 'shorts') {
    shape = `
      <path d="M30 22 L70 22 L74 64 L54 64 L50 46 L46 64 L26 64 Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="30" y="22" width="40" height="6" fill="${shade}"/>
      <line x1="30" y1="28" x2="70" y2="28" stroke="${seam}" stroke-width="1.3"/>
    `;
  } else if (s === 'overshirt' || s === 'blazer' || s === 'trench' || s === 'bomber') {
    const len = s === 'trench' ? 88 : 81;
    shape = `
      <path d="M29 18 L41 13 L50 28 L59 13 L71 18 L87 47 L76 55 L68 41 L68 ${len} L32 ${len} L32 41 L24 55 L13 47 Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M41 13 L44 37 L50 28 L56 37 L59 13" fill="${shade}" stroke="${seam}" stroke-width="1.4" stroke-linejoin="round"/>
      <line x1="50" y1="28" x2="50" y2="${len - 1}" stroke="${seam}" stroke-width="1.3"/>
      <circle cx="46" cy="46" r="1.5" fill="${seam}"/><circle cx="46" cy="58" r="1.5" fill="${seam}"/>
      <rect x="35" y="49" width="10" height="11" rx="1" fill="none" stroke="${seam}" stroke-width="1.1"/>
      <rect x="55" y="49" width="10" height="11" rx="1" fill="none" stroke="${seam}" stroke-width="1.1"/>
    `;
  } else if (s === 'sneaker' || s === 'loafer' || s === 'boot' || s === 'derby') {
    const topY = s === 'boot' ? 28 : 44;
    shape = `
      <path d="M22 ${topY} L46 ${topY} L54 56 L78 60 Q84 62 84 69 L84 74 L20 74 L20 ${topY + 4} Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="19" y="69" width="66" height="6" rx="1.5" fill="${s === 'sneaker' ? '#F6F4EE' : '#231C17'}" stroke="${inkLine}" stroke-width="1.2"/>
      ${s === 'boot' ? `<rect x="30" y="34" width="10" height="18" rx="4" fill="${shade}" stroke="${seam}" stroke-width="1"/>` : `<line x1="47" y1="${topY + 8}" x2="60" y2="57" stroke="${seam}" stroke-width="1.4"/>`}
    `;
  } else if (s === 'watch') {
    shape = `
      <rect x="43" y="14" width="14" height="72" rx="3" fill="${c}" stroke="${inkLine}" stroke-width="1.4"/>
      <circle cx="50" cy="50" r="16" fill="#FAF8F4" stroke="#22201D" stroke-width="2.4"/>
      <circle cx="50" cy="50" r="13" fill="none" stroke="#CFC7B8" stroke-width="0.8"/>
      <line x1="50" y1="50" x2="50" y2="40" stroke="#11100E" stroke-width="1.7" stroke-linecap="round"/>
      <line x1="50" y1="50" x2="58" y2="52" stroke="#9E2A22" stroke-width="1.4" stroke-linecap="round"/>
    `;
  } else if (s === 'sunglasses') {
    shape = `
      <rect x="15" y="39" width="28" height="20" rx="5" fill="${c}" stroke="${inkLine}" stroke-width="2"/>
      <rect x="57" y="39" width="28" height="20" rx="5" fill="${c}" stroke="${inkLine}" stroke-width="2"/>
      <path d="M43 46 Q50 41 57 46" fill="none" stroke="${c}" stroke-width="2.5"/>
      <line x1="20" y1="44" x2="27" y2="44" stroke="rgba(255,255,255,0.35)" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="62" y1="44" x2="69" y2="44" stroke="rgba(255,255,255,0.35)" stroke-width="1.5" stroke-linecap="round"/>
    `;
  } else {
    shape = `
      <path d="M23 58 Q23 28 50 28 Q77 28 77 58 Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5"/>
      <path d="M18 58 Q50 65 86 56 Q73 68 22 64 Z" fill="${c}" stroke="${inkLine}" stroke-width="1.5"/>
      <line x1="50" y1="28" x2="50" y2="58" stroke="${seam}" stroke-width="1"/>
    `;
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" id="${gid}" aria-hidden="true">${shape}</svg>`;
}

/* ==========================================================================
   STARTER MEN'S CAPSULE WARDROBE (23 CURATED PIECES)
   ========================================================================== */
const DEMO_WARDROBE = [
  { id: 'demo-t1', name: 'Heavyweight Optic Tee', category: 'top', silhouette: 'tee', color: 'white', warmth: 'light', formality: 1, rainSafe: false, isDemo: true },
  { id: 'demo-t2', name: 'Ecru Merino Knit Polo', category: 'top', silhouette: 'polo', color: 'cream', warmth: 'light', formality: 2, rainSafe: false, isDemo: true },
  { id: 'demo-t3', name: 'Slate Oxford Cloth Shirt', category: 'top', silhouette: 'oxford', color: 'slate', warmth: 'mid', formality: 2, rainSafe: false, isDemo: true },
  { id: 'demo-t4', name: 'Charcoal Cashmere Crew', category: 'top', silhouette: 'knit', color: 'charcoal', warmth: 'heavy', formality: 2, rainSafe: false, isDemo: true },
  { id: 'demo-t5', name: 'Obsidian Poplin Shirt', category: 'top', silhouette: 'oxford', color: 'black', warmth: 'mid', formality: 3, rainSafe: false, isDemo: true },
  { id: 'demo-t6', name: 'Olive Thermal Henley', category: 'top', silhouette: 'henley', color: 'olive', warmth: 'mid', formality: 1, rainSafe: false, isDemo: true },

  { id: 'demo-b1', name: 'Raw Selvedge Straight Denim', category: 'bottom', silhouette: 'denim', color: 'denim', warmth: 'mid', formality: 1, rainSafe: false, isDemo: true },
  { id: 'demo-b2', name: 'Stone Double-Pleat Chinos', category: 'bottom', silhouette: 'chinos', color: 'stone', warmth: 'light', formality: 2, rainSafe: false, isDemo: true },
  { id: 'demo-b3', name: 'Charcoal Flannel Trousers', category: 'bottom', silhouette: 'trousers', color: 'charcoal', warmth: 'mid', formality: 3, rainSafe: false, isDemo: true },
  { id: 'demo-b4', name: 'Olive Tailored Shorts', category: 'bottom', silhouette: 'shorts', color: 'olive', warmth: 'light', formality: 1, rainSafe: false, isDemo: true },
  { id: 'demo-b5', name: 'Obsidian Twill Trousers', category: 'bottom', silhouette: 'chinos', color: 'black', warmth: 'mid', formality: 2, rainSafe: false, isDemo: true },

  { id: 'demo-l1', name: 'Camel Brushed Overshirt', category: 'layer', silhouette: 'overshirt', color: 'camel', warmth: 'mid', formality: 2, rainSafe: false, isDemo: true },
  { id: 'demo-l2', name: 'Midnight Bonded Mac Coat', category: 'layer', silhouette: 'trench', color: 'navy', warmth: 'mid', formality: 2, rainSafe: true, isDemo: true },
  { id: 'demo-l3', name: 'Olive Waxed Field Jacket', category: 'layer', silhouette: 'bomber', color: 'olive', warmth: 'heavy', formality: 1, rainSafe: true, isDemo: true },
  { id: 'demo-l4', name: 'Charcoal Deconstructed Blazer', category: 'layer', silhouette: 'blazer', color: 'charcoal', warmth: 'mid', formality: 3, rainSafe: false, isDemo: true },
  { id: 'demo-l5', name: 'British Green Wool Overcoat', category: 'layer', silhouette: 'trench', color: 'forest', warmth: 'heavy', formality: 3, rainSafe: true, isDemo: true },

  { id: 'demo-s1', name: 'White Calfskin Court Sneakers', category: 'shoes', silhouette: 'sneaker', color: 'white', warmth: 'light', formality: 1, rainSafe: false, isDemo: true },
  { id: 'demo-s2', name: 'Espresso Suede Penny Loafers', category: 'shoes', silhouette: 'loafer', color: 'brown', warmth: 'light', formality: 3, rainSafe: false, isDemo: true },
  { id: 'demo-s3', name: 'Black Goodyear Chelsea Boots', category: 'shoes', silhouette: 'boot', color: 'black', warmth: 'heavy', formality: 2, rainSafe: true, isDemo: true },
  { id: 'demo-s4', name: 'Sand Weatherproof Suede Boots', category: 'shoes', silhouette: 'boot', color: 'tan', warmth: 'mid', formality: 2, rainSafe: true, isDemo: true },

  { id: 'demo-a1', name: 'Leather Strap Field Watch', category: 'accessory', silhouette: 'watch', color: 'brown', warmth: 'light', formality: 2, rainSafe: true, isDemo: true },
  { id: 'demo-a2', name: 'Tortoise Acetate Frames', category: 'accessory', silhouette: 'sunglasses', color: 'brown', warmth: 'light', formality: 1, rainSafe: false, isDemo: true },
  { id: 'demo-a3', name: 'Midnight Brushed Twill Cap', category: 'accessory', silhouette: 'cap', color: 'navy', warmth: 'light', formality: 1, rainSafe: true, isDemo: true }
];

/* ==========================================================================
   INDEXEDDB CACHE
   ========================================================================== */
const DB = (() => {
  const DB_NAME = 'atelier_ootd_db_v1';
  let dbPromise = null;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        if (!e.target.result.objectStoreNames.contains('kv')) e.target.result.createObjectStore('kv');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function get(key, fallback) {
    try {
      const db = await open();
      return await new Promise((resolve) => {
        const req = db.transaction('kv', 'readonly').objectStore('kv').get(key);
        req.onsuccess = () => resolve(req.result !== undefined ? req.result : fallback);
        req.onerror = () => resolve(fallback);
      });
    } catch { return fallback; }
  }

  async function set(key, value) {
    try {
      const db = await open();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(value, key);
        tx.oncomplete = resolve;
        tx.onerror = reject;
      });
    } catch {}
  }

  return { get, set };
})();

/* ==========================================================================
   VERCEL BLOB CLOUD SYNC (CROSS-DEVICE SYNC FOR PIXEL & IPAD)
   ========================================================================== */
const SUPA = (() => {
  let configured = false;
  let ownerEmail = 'jordan12522@gmail.com';

  function isConfigured() { return configured; }
  function isSignedIn() { return configured; }
  function getConfig() { return { provider: 'vercel-blob', configured, user: configured ? { email: ownerEmail } : null }; }

  async function loadConfig() {
    if (location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/config', { cache: 'no-store' });
        if (res.ok) {
          const cfg = await res.json();
          configured = Boolean(cfg.configured);
          if (cfg.owner) ownerEmail = cfg.owner;
        }
      } catch {}
    }
  }

  async function uploadPhotoIfNeeded(item) {
    if (!isSignedIn() || !item.image || !item.image.startsWith('data:')) return item;
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, dataUrl: item.image })
    });
    if (res.ok) {
      const data = await res.json();
      return { ...item, image: data.url, storagePath: data.storagePath };
    }
    return item;
  }

  async function postSync(payload) {
    if (!isSignedIn()) return;
    await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }

  async function upsertItems(items) {
    const clean = (items || []).filter(i => !i.isDemo);
    if (!clean.length) return;
    await postSync({ action: 'upsertItems', items: clean });
  }

  async function deleteItem(item) {
    if (!item || item.isDemo) return;
    await postSync({ action: 'deleteItem', id: item.id, storagePath: item.storagePath || null });
  }

  async function upsertSavedLook(look) {
    if (!look) return;
    await postSync({ action: 'upsertLook', look });
  }

  async function deleteSavedLook(id) {
    if (!id) return;
    await postSync({ action: 'deleteLook', id });
  }

  async function upsertWearLog(entry) {
    if (!entry) return;
    await postSync({ action: 'upsertWearLog', entry });
  }

  async function upsertDailyToggles(dailyToggles) {
    if (!dailyToggles) return;
    await postSync({ action: 'upsertDailyToggles', dailyToggles });
  }

  async function upsertCalendarUrl(calendarUrl) {
    await postSync({ action: 'upsertCalendarUrl', calendarUrl: calendarUrl || '' });
  }

  async function upsertWishlist(item) {
    if (!item) return;
    await postSync({ action: 'upsertWishlist', item });
  }

  async function deleteWishlist(id) {
    if (!id) return;
    await postSync({ action: 'deleteWishlist', id });
  }

  async function upsertDismissedRecs(dismissedRecs) {
    await postSync({ action: 'upsertDismissedRecs', dismissedRecs: dismissedRecs || [] });
  }

  async function pullAll() {
    if (!isSignedIn()) return null;
    const res = await fetch('/api/sync', { cache: 'no-store' });
    if (!res.ok) throw new Error('Cloud sync failed');
    const data = await res.json();
    return {
      cloudItems: data.wardrobeItems || [],
      cloudLooks: data.savedLooks || [],
      cloudLogs: data.wearLogs || [],
      cloudDailyToggles: data.dailyToggles || null,
      cloudCalendarUrl: data.calendarUrl || '',
      cloudWishlist: data.wishlist || [],
      cloudDismissedRecs: data.dismissedRecs || []
    };
  }

  return {
    loadConfig, isConfigured, isSignedIn, getConfig,
    uploadPhotoIfNeeded, upsertItems, deleteItem,
    upsertSavedLook, deleteSavedLook, upsertWearLog, upsertDailyToggles, upsertCalendarUrl,
    upsertWishlist, deleteWishlist, upsertDismissedRecs, pullAll
  };
})();

/* ==========================================================================
   WEATHER ENGINE
   ========================================================================== */
const WEATHER_CONDS = {
  clear:  { label: 'Clear Skies',    short: 'Clear',  rain: false, wind: false },
  cloudy: { label: 'Partly Cloudy',  short: 'Cloudy', rain: false, wind: false },
  rain:   { label: 'Rain Showers',   short: 'Rain',   rain: true,  wind: true  },
  windy:  { label: 'Brisk & Windy',  short: 'Windy',  rain: false, wind: true  },
  cold:   { label: 'Freezing / Snow',short: 'Cold',   rain: false, wind: true  }
};

function mapWmoCode(code, windMph) {
  if ([51,53,55,61,63,65,80,81,82,95,96,99].includes(code)) return 'rain';
  if ([71,73,75,77,85,86].includes(code)) return 'cold';
  if (windMph >= 15) return 'windy';
  if (code <= 1) return 'clear';
  return 'cloudy';
}

function weatherBand(tempF) {
  if (tempF >= 78) return 'hot';
  if (tempF >= 68) return 'warm';
  if (tempF >= 56) return 'mild';
  if (tempF >= 43) return 'cool';
  return 'cold';
}

async function fetchLiveWeather(lat, lon, cityName) {
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph`);
  if (!res.ok) throw new Error('Weather fetch failed');
  const data = await res.json();
  return {
    tempF: Math.round(data.current.temperature_2m),
    condition: mapWmoCode(data.current.weather_code, Math.round(data.current.wind_speed_10m || 0)),
    city: cityName || 'Local Weather', isManual: false, updatedAt: Date.now()
  };
}

async function searchCities(query) {
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
  if (!res.ok) throw new Error('City search failed');
  return (await res.json()).results || [];
}

/* ==========================================================================
   GQ STYLING ENGINE
   ========================================================================== */
const OCCASION_TARGETS = {
  everyday: { label: 'Everyday',  targetFormality: 1.3, titles: ['The Modern Uniform', 'Quiet Utility', 'Easy Everyday'] },
  work:     { label: 'Work',      targetFormality: 1.5, titles: ['WFH Smart Casual', 'Desk-to-Call', 'Relaxed Polish'] },
  weekend:  { label: 'Weekend',   targetFormality: 1.1, titles: ['Off-Duty Classic', 'Relaxed Tonal', 'Elevated Casual'] },
  nightout: { label: 'Night Out', targetFormality: 2.2, titles: ['Smart Evening', 'Nocturne Monochrome', 'Textured Night Out'] }
};

const LOOK_BIASES = ['classic', 'tonal', 'contrast'];

function recentlyWornSet(wearLog) {
  const cutoff = Date.now() - 3 * 24 * 60 * 60 * 1000;
  const set = new Set();
  for (const e of wearLog) if (e.ts >= cutoff) (e.itemIds || []).forEach(id => set.add(id));
  return set;
}

function needsLayer(weather) {
  return weather.tempF <= 66 || weather.condition === 'rain' || weather.condition === 'windy' || weather.condition === 'cold';
}

function isTailoredJacket(item) {
  return Boolean(item && item.category === 'layer' && (item.silhouette === 'blazer' || /\b(suit|tuxedo|blazer)\b/i.test(item.name || '')));
}

function isTuxedoOrBlackTie(item) {
  return Boolean(item && /\b(tuxedo|bow tie)\b/i.test(item.name || ''));
}

function filterAutoPool(pool, slot, occasion) {
  if (!pool.length) return pool;
  // Never auto-pick tuxedo / bow tie (manual swap only for formal events)
  const nonBlackTie = pool.filter(i => !isTuxedoOrBlackTie(i));
  if (nonBlackTie.length) pool = nonBlackTie;

  // WFH & casual lifestyle: keep suit jackets / blazers out of everyday, work, and weekend auto-picks
  if (slot === 'layer' && occasion !== 'nightout') {
    const casualLayers = pool.filter(i => !isTailoredJacket(i));
    if (casualLayers.length) return casualLayers;
  }
  // Keep formal dress trousers out of everyday & weekend auto-picks
  if (slot === 'bottom' && (occasion === 'everyday' || occasion === 'weekend')) {
    const casualBottoms = pool.filter(i => (i.formality || 2) < 3);
    if (casualBottoms.length) return casualBottoms;
  }
  return pool;
}

function scoreCandidate(item, context) {
  const { outfit, weather, occasion, wornRecent, usedInOtherLooks, archetypeBias } = context;
  let score = 5.0;
  const band = weatherBand(weather.tempF);
  const isRain = weather.condition === 'rain';
  const occ = OCCASION_TARGETS[occasion] || OCCASION_TARGETS.everyday;

  if (band === 'hot') {
    score += item.warmth === 'light' ? 3.2 : item.warmth === 'mid' ? -1.2 : -4.5;
    if (item.silhouette === 'shorts') score += 2.2;
  } else if (band === 'warm') {
    score += item.warmth === 'light' ? 2.4 : item.warmth === 'mid' ? 1.0 : -3.2;
  } else if (band === 'mild') {
    score += item.warmth === 'mid' ? 2.4 : item.warmth === 'light' ? 1.4 : -1.2;
    if (item.silhouette === 'shorts') score -= 2.4;
  } else if (band === 'cool') {
    score += item.warmth === 'heavy' ? 2.4 : item.warmth === 'mid' ? 2.2 : -1.4;
    if (item.silhouette === 'shorts') score -= 5.0;
  } else {
    score += item.warmth === 'heavy' ? 3.6 : item.warmth === 'mid' ? 1.0 : -3.0;
    if (item.silhouette === 'shorts') score -= 6.5;
  }

  if (isRain && (item.category === 'layer' || item.category === 'shoes')) score += item.rainSafe ? 3.5 : -2.6;
  if (weather.condition === 'clear' && weather.tempF >= 62 && item.silhouette === 'sunglasses') score += 2.0;

  const fDiff = Math.abs((item.formality || 2) - occ.targetFormality);
  score += Math.max(-2.5, 2.5 - fDiff * 1.8);
  if (occasion === 'nightout' && item.silhouette === 'shorts') score -= 6.0;
  if (occasion === 'nightout' && (COLOR_MAP[item.color] || {}).dark) score += 1.1;

  // Suit jackets / blazers & formalwear are rare-occasion pieces
  if (isTailoredJacket(item)) {
    score -= occasion === 'nightout' ? 3.0 : 8.0;
  }
  if (isTuxedoOrBlackTie(item)) score -= 8.0;
  if (occasion === 'work' && (item.formality || 2) >= 3) score -= 2.5;

  const others = Object.values(outfit.slots).filter(Boolean).filter(o => o.category !== item.category);
  for (const other of others) {
    score += colorPairScore(item.color, other.color, item.category, other.category);
    const spread = Math.abs((item.formality || 2) - (other.formality || 2));
    score += spread === 0 ? 1.2 : spread === 1 ? 0.4 : -2.2;
    if (archetypeBias === 'tonal') {
      const c1 = COLOR_MAP[item.color], c2 = COLOR_MAP[other.color];
      if (c1 && c2 && c1.tone === c2.tone) score += 0.9;
    } else if (archetypeBias === 'contrast') {
      const c1 = COLOR_MAP[item.color], c2 = COLOR_MAP[other.color];
      if (c1 && c2 && c1.dark !== c2.dark) score += 0.9;
    }
  }
  if (wornRecent.has(item.id)) score -= 2.8;
  if (usedInOtherLooks && usedInOtherLooks.has(item.id)) score -= 2.0;
  return score;
}

function weightedPick(scoredItems, temperature = 1.1) {
  if (!scoredItems.length) return null;
  const top = [...scoredItems].sort((a, b) => b.score - a.score).slice(0, Math.min(5, scoredItems.length));
  const maxS = top[0].score;
  const weights = top.map(x => Math.exp((x.score - maxS) / temperature));
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < top.length; i++) { r -= weights[i]; if (r <= 0) return top[i].item; }
  return top[0].item;
}

function getActiveSlotOrder(weather, showLayerOverride, showAccOverride) {
  const slots = [];
  if (showAccOverride !== null ? showAccOverride : true) slots.push('accessory');
  if (showLayerOverride !== null ? showLayerOverride : needsLayer(weather)) slots.push('layer');
  slots.push('top', 'bottom', 'shoes');
  return slots;
}

function computeOutfitHarmonyScore(outfit) {
  const items = Object.values(outfit.slots).filter(Boolean);
  if (items.length < 2) return 85;
  let pairSum = 0, pairCount = 0;
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      pairSum += colorPairScore(items[i].color, items[j].color, items[i].category, items[j].category);
      pairSum += Math.abs((items[i].formality || 2) - (items[j].formality || 2)) <= 1 ? 0.8 : -1.2;
      pairCount++;
    }
  }
  return Math.max(78, Math.min(99, Math.round(87 + (pairSum / pairCount) * 5.0)));
}

function buildStyleNote(outfit, weather, occasion) {
  const { layer, top, bottom, shoes } = outfit.slots;
  const tempStr = formatTemp(weather.tempF);
  const condText = (WEATHER_CONDS[weather.condition] || WEATHER_CONDS.cloudy).label.toLowerCase();
  const cName = it => ((COLOR_MAP[it.color] || {}).name || it.color).toLowerCase();
  const COLOR_SYNONYMS = {
    black: ['black', 'obsidian', 'onyx', 'noir'],
    charcoal: ['charcoal', 'graphite', 'anthracite'],
    gray: ['gray', 'grey', 'flannel', 'heather', 'silver'],
    white: ['white', 'optic', 'ivory', 'chalk'],
    cream: ['cream', 'ecru', 'off-white', 'oat', 'oatmeal', 'bone'],
    stone: ['stone', 'beige', 'khaki', 'putty', 'taupe'],
    tan: ['tan', 'sand', 'khaki', 'fawn', 'buff'],
    camel: ['camel', 'cognac', 'caramel', 'tobacco'],
    brown: ['brown', 'espresso', 'chocolate', 'walnut', 'chestnut', 'mocha'],
    navy: ['navy', 'midnight', 'marine'],
    denim: ['denim', 'indigo', 'selvedge', 'blue'],
    slate: ['slate', 'blue', 'steel'],
    olive: ['olive', 'drab', 'sage', 'moss', 'army', 'khaki'],
    forest: ['forest', 'green', 'british', 'hunter', 'pine'],
    burgundy: ['burgundy', 'oxblood', 'maroon', 'wine', 'bordeaux'],
    terracotta: ['terracotta', 'sienna', 'rust', 'clay', 'burnt']
  };
  const describeItem = it => {
    const lowerName = (it.name || '').toLowerCase();
    const colLabel = cName(it);
    const tokens = new Set([
      it.color,
      ...colLabel.split(/\s+/),
      ...(COLOR_SYNONYMS[it.color] || [])
    ]);
    for (const tok of tokens) {
      if (tok && new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lowerName)) {
        return lowerName;
      }
    }
    return `${colLabel} ${lowerName}`;
  };
  const parts = [];

  if (layer && top && bottom) {
    parts.push(`The ${describeItem(layer)} anchors ${cName(top)} and ${cName(bottom)} with deliberate proportion and quiet contrast.`);
  } else if (top && bottom) {
    parts.push(`A disciplined ${cName(top)} over ${cName(bottom)} silhouette—effortless, tailored, and free of visual noise.`);
  }

  if (weather.condition === 'rain') {
    parts.push(`Calibrated for ${tempStr} rain${shoes && shoes.rainSafe ? ' with weatherproof footing' : ''}.`);
  } else if (weather.tempF <= 55) {
    parts.push(`Built in breathable layers for ${tempStr} (${condText}) transitions.`);
  } else if (weather.tempF >= 76) {
    parts.push(`Stripped back to crisp, lightweight fabrics for ${tempStr} heat.`);
  } else {
    parts.push(`Dialed for ${tempStr} ${condText} and ${(OCCASION_TARGETS[occasion] || OCCASION_TARGETS.everyday).label.toLowerCase()} ease.`);
  }
  return parts.join(' ');
}

function generateOutfit(lookIndex, occasion, weather, items, wearLog, usedInOtherLooks, prevOutfit = null) {
  const occ = OCCASION_TARGETS[occasion] || OCCASION_TARGETS.everyday;
  const title = occ.titles[lookIndex % occ.titles.length];
  const bias = LOOK_BIASES[lookIndex % LOOK_BIASES.length];
  const wornRecent = recentlyWornSet(wearLog);

  const locked = prevOutfit ? { ...prevOutfit.locked } : {};
  const daily = getDailyToggles();
  const showLayer = daily.showLayer !== null ? daily.showLayer : (prevOutfit ? prevOutfit.showLayer : null);
  const showAcc = daily.showAcc !== null ? daily.showAcc : (prevOutfit ? prevOutfit.showAcc : null);
  const slotOrder = getActiveSlotOrder(weather, showLayer, showAcc);

  const outfit = { id: `look-${lookIndex + 1}`, title, bias, slots: {}, locked, showLayer, showAcc };

  for (const slot of slotOrder) {
    if (locked[slot] && prevOutfit && prevOutfit.slots[slot]) outfit.slots[slot] = prevOutfit.slots[slot];
  }

  for (const slot of ['bottom', 'top', 'layer', 'shoes', 'accessory'].filter(s => slotOrder.includes(s))) {
    if (outfit.slots[slot]) continue;
    const pool = filterAutoPool(items.filter(i => i.category === slot), slot, occasion);
    if (!pool.length) continue;
    outfit.slots[slot] = weightedPick(pool.map(candidate => ({
      item: candidate,
      score: scoreCandidate(candidate, { outfit, weather, occasion, wornRecent, usedInOtherLooks, archetypeBias: bias })
    })), 1.05);
  }

  outfit.matchScore = computeOutfitHarmonyScore(outfit);
  outfit.note = buildStyleNote(outfit, weather, occasion);
  return outfit;
}

function swapSingleSlot(outfit, slot, occasion, weather, items, wearLog) {
  if (outfit.locked[slot]) return outfit;
  const current = outfit.slots[slot];
  const pool = items.filter(i => i.category === slot && (!current || i.id !== current.id));
  if (!pool.length) { showToast(`Add more ${slot}s in Wardrobe to swap`); return outfit; }
  const picked = weightedPick(pool.map(candidate => ({
    item: candidate,
    score: scoreCandidate(candidate, { outfit, weather, occasion, wornRecent: recentlyWornSet(wearLog), usedInOtherLooks: null, archetypeBias: outfit.bias })
  })), 1.15);
  if (picked) {
    outfit.slots[slot] = picked;
    outfit.matchScore = computeOutfitHarmonyScore(outfit);
    outfit.note = buildStyleNote(outfit, weather, occasion);
  }
  return outfit;
}

/* ==========================================================================
   PHOTO COMPRESSION & AUTO COLOR EXTRACTION
   ========================================================================== */
function nearestPaletteColor(r, g, b) {
  let best = COLOR_PALETTE[0], bestDist = Infinity;
  for (const c of COLOR_PALETTE) {
    const dr = r - c.rgb[0], dg = g - c.rgb[1], db = b - c.rgb[2];
    const dist = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
    if (dist < bestDist) { bestDist = dist; best = c; }
  }
  return best.id;
}

function processUploadedPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const maxDim = 760;
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
          else { w = Math.round(w * maxDim / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(Math.floor(w * 0.25), Math.floor(h * 0.25), Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5))).data;
        let rSum = 0, gSum = 0, bSum = 0, count = 0;
        for (let i = 0; i < data.length; i += 16) {
          if (data[i + 3] < 180) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (r > 246 && g > 246 && b > 246) continue;
          rSum += r; gSum += g; bSum += b; count++;
        }
        const detectedColor = count > 10 ? nearestPaletteColor(rSum / count, gSum / count, bSum / count) : 'white';
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
        resolve({
          id: 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
          name: cleanName && cleanName.length <= 28 && !/^IMG|^PXL|^Screenshot/i.test(cleanName) ? cleanName : `${COLOR_MAP[detectedColor].name} Piece`,
          category: 'top', color: detectedColor, warmth: 'mid', formality: 2, rainSafe: false,
          image: canvas.toDataURL('image/jpeg', 0.84), isDemo: false
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ==========================================================================
   APP STATE & RENDERERS
   ========================================================================== */
function todayDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const state = {
  tab: 'today',
  occasion: 'everyday',
  activeLookIdx: 0,
  closetFilter: 'all',
  closetSubFilter: 'all',
  closetView: 'wardrobe',
  expandedPile: null,
  additionsTab: 'recs',
  expandedRecPreview: null,
  wishlist: [],
  dismissedRecs: [],
  showGaps: false,
  unit: 'F',
  weather: { tempF: 58, condition: 'cloudy', city: 'New York', isManual: false },
  dailyToggles: { date: todayDateKey(), showLayer: null, showAcc: null },
  calendarUrl: '',
  calendarEvents: [],
  items: [],
  looks: [],
  savedLooks: [],
  wearLog: [],
  uploadQueue: []
};

function getDailyToggles() {
  const today = todayDateKey();
  if (!state.dailyToggles || state.dailyToggles.date !== today) {
    state.dailyToggles = { date: today, showLayer: null, showAcc: null };
  }
  return state.dailyToggles;
}

function applyDailyTogglesToAllLooks() {
  const daily = getDailyToggles();
  const wornRecent = recentlyWornSet(state.wearLog);
  const used = new Set();
  state.looks = state.looks.map((look) => {
    const showLayer = daily.showLayer !== null ? daily.showLayer : look.showLayer;
    const showAcc = daily.showAcc !== null ? daily.showAcc : look.showAcc;
    const slotOrder = getActiveSlotOrder(state.weather, showLayer, showAcc);
    const nextSlots = {};
    const nextLocked = {};
    for (const s of slotOrder) {
      if (look.slots[s]) nextSlots[s] = look.slots[s];
      if (look.locked && look.locked[s]) nextLocked[s] = true;
    }
    const updated = { ...look, showLayer, showAcc, slots: nextSlots, locked: nextLocked };
    for (const s of slotOrder) {
      if (!updated.slots[s]) {
        const pool = filterAutoPool(state.items.filter(i => i.category === s), s, state.occasion);
        if (pool.length) {
          updated.slots[s] = weightedPick(pool.map(candidate => ({
            item: candidate,
            score: scoreCandidate(candidate, { outfit: updated, weather: state.weather, occasion: state.occasion, wornRecent, usedInOtherLooks: used, archetypeBias: updated.bias })
          })), 1.05);
        }
      }
      if (updated.slots[s]) used.add(updated.slots[s].id);
    }
    updated.matchScore = computeOutfitHarmonyScore(updated);
    updated.note = buildStyleNote(updated, state.weather, state.occasion);
    return updated;
  });
}

async function setDailyToggle(key, value) {
  state.dailyToggles = { ...getDailyToggles(), date: todayDateKey(), [key]: value };
  await DB.set('dailyToggles', state.dailyToggles);
  SUPA.upsertDailyToggles(state.dailyToggles).catch(() => {});
  applyDailyTogglesToAllLooks();
  renderToday();
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

function formatTemp(tempF) {
  return state.unit === 'C' ? `${Math.round((tempF - 32) * 5 / 9)}°C` : `${tempF}°F`;
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function renderWarmthIcon(warmth) {
  if (warmth === 'light') {
    return `<span class="warmth-icon warmth-light" title="Warm weather" aria-label="Warm weather"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="18.7" y2="18.7"/><line x1="5.3" y1="18.7" x2="7.1" y2="16.9"/><line x1="16.9" y1="7.1" x2="18.7" y2="5.3"/></svg></span>`;
  }
  if (warmth === 'heavy') {
    return `<span class="warmth-icon warmth-heavy" title="Cold weather" aria-label="Cold weather"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2.5" x2="12" y2="21.5"/><line x1="3.8" y1="7.2" x2="20.2" y2="16.8"/><line x1="3.8" y1="16.8" x2="20.2" y2="7.2"/><polyline points="9.5 4.8 12 7.2 14.5 4.8"/><polyline points="9.5 19.2 12 16.8 14.5 19.2"/><polyline points="5 10.5 7.6 9.5 6.8 6.8"/><polyline points="19 13.5 16.4 14.5 17.2 17.2"/><polyline points="6.8 17.2 7.6 14.5 5 13.5"/><polyline points="17.2 6.8 16.4 9.5 19 10.5"/></svg></span>`;
  }
  return `<span class="warmth-icon warmth-mid" title="All-season (warm & cool)" aria-label="All-season"><svg viewBox="0 0 24 24" width="16" height="15" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><g stroke="#C88A2E"><path d="M11 8a4 4 0 0 0 0 8"/><line x1="11" y1="2.5" x2="11" y2="5"/><line x1="11" y1="19" x2="11" y2="21.5"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="5.2" y1="5.2" x2="7" y2="7"/><line x1="5.2" y1="18.8" x2="7" y2="17"/></g><line x1="12.2" y1="3" x2="12.2" y2="21" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.2"/><g stroke="#4E7FA8"><line x1="13.4" y1="12" x2="21.5" y2="12"/><line x1="13.4" y1="12" x2="19.5" y2="6.2"/><line x1="13.4" y1="12" x2="19.5" y2="17.8"/><polyline points="18.6 9.8 20.6 12 18.6 14.2"/><polyline points="16.5 6.5 18.2 7.4 18.8 5.6"/><polyline points="16.5 17.5 18.2 16.6 18.8 18.4"/></g></svg></span>`;
}

function renderItemVisual(item) {
  return item.image
    ? `<img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />`
    : renderGarmentSVG(item);
}

function isTodayWeekend() {
  const dow = new Date().getDay();
  return dow === 0 || dow === 6;
}

function getDailyOptionPlans() {
  const weekend = isTodayWeekend();
  const events = state.calendarEvents || [];
  const eveningEv = events.find(e => e.kind === 'evening' || e.kind === 'formal');
  const clientEv = events.find(e => e.kind === 'client');
  const activeEv = events.find(e => e.kind === 'active');

  if (weekend) {
    return [
      { occasion: 'weekend', title: activeEv ? `Active · ${activeEv.summary.slice(0, 18)}` : 'Off-Duty Relaxed' },
      { occasion: 'everyday', title: clientEv ? clientEv.summary.slice(0, 22) : 'Weekend Out' },
      { occasion: 'nightout', title: eveningEv ? eveningEv.summary.slice(0, 22) : 'Evening Out' }
    ];
  }
  return [
    { occasion: 'work', title: 'WFH Casual' },
    { occasion: clientEv ? 'everyday' : 'work', title: clientEv ? clientEv.summary.slice(0, 22) : 'Smart Casual' },
    { occasion: eveningEv ? 'nightout' : 'everyday', title: eveningEv ? eveningEv.summary.slice(0, 22) : 'After-Hours Ready' }
  ];
}

function renderDayContextBar() {
  const weekend = isTodayWeekend();
  const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const badge = document.getElementById('dayTypeBadge');
  const summary = document.getElementById('dayCalendarSummary');
  const calLabel = document.getElementById('calendarBtnLabel');
  if (!badge || !summary) return;

  badge.textContent = weekend ? `${dayName} · Weekend` : `${dayName} · Workday`;
  const events = state.calendarEvents || [];
  if (events.length) {
    const preview = events.slice(0, 2).map(e => `${e.startLabel !== 'All day' ? e.startLabel + ' ' : ''}${e.summary}`).join(' · ');
    summary.textContent = preview;
    if (calLabel) calLabel.textContent = `${events.length} Event${events.length > 1 ? 's' : ''}`;
  } else if (state.calendarUrl) {
    summary.textContent = weekend ? 'Clear calendar · 3 weekend options' : 'Clear calendar · 3 WFH options';
    if (calLabel) calLabel.textContent = 'Calendar ✓';
  } else {
    summary.textContent = weekend ? '3 weekend options' : '3 WFH workday options';
    if (calLabel) calLabel.textContent = 'Calendar';
  }
}

async function refreshCalendarEvents(regenerate = true) {
  if (!state.calendarUrl) {
    state.calendarEvents = [];
    renderDayContextBar();
    return;
  }
  try {
    const res = await fetch('/api/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: state.calendarUrl, dateYmd: todayDateKey() })
    });
    if (res.ok) {
      const data = await res.json();
      state.calendarEvents = data.events || [];
      renderDayContextBar();
      if (regenerate) {
        generateAllThreeLooks(true);
        renderToday();
      }
    }
  } catch {}
}

function generateAllThreeLooks(preserveLocks = false) {
  const plans = getDailyOptionPlans();
  const used = new Set(), nextLooks = [];
  for (let i = 0; i < 3; i++) {
    const plan = plans[i];
    const look = generateOutfit(i, plan.occasion, state.weather, state.items, state.wearLog, used, preserveLocks ? state.looks[i] : null);
    look.title = plan.title;
    look.occasion = plan.occasion;
    Object.values(look.slots).forEach(it => { if (it) used.add(it.id); });
    nextLooks.push(look);
  }
  state.looks = nextLooks;
  renderDayContextBar();
}

function renderMasthead() {
  const d = new Date();
  document.getElementById('issueDateLabel').textContent = d.toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric', year: 'numeric'
  });
  const shortDateEl = document.getElementById('issueDateShort');
  if (shortDateEl) {
    shortDateEl.textContent = d.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric'
    }).toUpperCase();
  }
  document.getElementById('weatherTempLabel').textContent = formatTemp(state.weather.tempF);
  document.getElementById('weatherCondShort').textContent = `· ${(WEATHER_CONDS[state.weather.condition] || WEATHER_CONDS.cloudy).short}`;
  document.getElementById('manualFlagDot').style.display = state.weather.isManual ? 'inline-block' : 'none';

  const signedIn = SUPA.isSignedIn();
  document.getElementById('syncDot').classList.toggle('connected', signedIn);
  document.getElementById('syncPillLabel').textContent = signedIn ? 'Synced' : 'Refresh';
}

function renderToday() {
  renderDayContextBar();

  const selectorEl = document.getElementById('lookSelector');
  selectorEl.innerHTML = state.looks.map((look, idx) => {
    const colors = ['layer', 'top', 'bottom', 'shoes']
      .map(s => look.slots[s]).filter(Boolean)
      .map(it => (COLOR_MAP[it.color] || COLOR_PALETTE[0]).hex);
    return `
      <button class="look-option ${idx === state.activeLookIdx ? 'active' : ''}" data-look-idx="${idx}">
        <div class="look-option-num">
          <span><span class="look-no-prefix">NO. </span>0${idx + 1}</span>
        </div>
        <div class="look-option-name">${escapeHtml(look.title)}</div>
        <div class="look-option-swatches">
          ${colors.map(hex => `<span class="swatch-dot" style="background:${hex};"></span>`).join('')}
        </div>
      </button>
    `;
  }).join('');

  selectorEl.querySelectorAll('.look-option').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeLookIdx = Number(btn.dataset.lookIdx);
      renderToday();
    });
  });

  const look = state.looks[state.activeLookIdx];
  const spread = document.getElementById('editorialSpread');
  if (!look) {
    spread.innerHTML = `<div class="empty-state">Add garments in the Wardrobe tab to compose daily looks.</div>`;
    return;
  }

  const slotOrder = getActiveSlotOrder(state.weather, look.showLayer, look.showAcc);
  const slotLabels = { accessory: 'Accessory', layer: 'Outerwear', top: 'Top', bottom: 'Bottom', shoes: 'Shoes' };
  const warmthLabels = { light: 'Light', mid: 'Mid', heavy: 'Heavy' };

  const silhouetteSvg = `
    <svg viewBox="0 0 180 500" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="36" rx="18" ry="22" stroke="#B7AEA0" stroke-width="1.2" stroke-dasharray="3 3"/>
      <line x1="90" y1="58" x2="90" y2="76" stroke="#B7AEA0" stroke-width="1.2"/>
      <path d="M40 94 Q90 74 140 94 L128 228 L52 228 Z" stroke="#B7AEA0" stroke-width="1.2" stroke-dasharray="4 4"/>
      <line x1="90" y1="76" x2="90" y2="462" stroke="#CFC7B8" stroke-width="1" stroke-dasharray="2 5"/>
      <path d="M56 228 L63 434 M124 228 L117 434" stroke="#B7AEA0" stroke-width="1.2" stroke-dasharray="4 4"/>
      <line x1="50" y1="472" x2="130" y2="472" stroke="#B7AEA0" stroke-width="1.2"/>
    </svg>
  `;

  const lockSvgLocked = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  const lockSvgUnlocked = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`;

  const tiersHtml = slotOrder.map(slot => {
    const it = look.slots[slot];
    if (!it) return '';
    const isLocked = !!look.locked[slot];
    const colObj = COLOR_MAP[it.color] || COLOR_PALETTE[0];
    const canSwap = !isLocked && state.items.filter(x => x.category === slot).length > 1;

    return `
      <div class="mannequin-tier tier-${slot} ${isLocked ? 'is-locked' : ''}" data-slot-row="${slot}">
        <button class="rail-btn ${isLocked ? 'locked' : ''}" data-action="lock" data-slot="${slot}" aria-label="${isLocked ? 'Unlock' : 'Lock'} ${slot}" title="${isLocked ? 'Unlock garment' : 'Lock garment'}">
          ${isLocked ? lockSvgLocked : lockSvgUnlocked}
        </button>

        <button class="tile-lock-btn ${isLocked ? 'locked' : ''}" data-action="lock" data-slot="${slot}" aria-label="${isLocked ? 'Unlock' : 'Lock'} ${slot}">
          <span class="tile-lock-pill">${isLocked ? lockSvgLocked : lockSvgUnlocked}</span>
        </button>

        <div class="mannequin-center">
          <div class="garment-frame" data-slot="${slot}" data-inspect-id="${it.id}" title="${escapeHtml(it.name)}">
            ${renderItemVisual(it)}
          </div>
          <div class="garment-tag">
            <span class="swatch-dot" style="background:${colObj.hex};"></span>
            <strong>${escapeHtml(it.name)}</strong>
          </div>
          <button type="button" class="tile-caption" data-caption-id="${it.id}">
            <span class="tile-slot-label">${slotLabels[slot]}</span>
            <span class="tile-caption-row">
              <span class="swatch-dot" style="background:${colObj.hex};"></span>
              <span class="tile-item-name">${escapeHtml(it.name)}</span>
            </span>
          </button>
        </div>

        <button class="rail-btn swap-btn" data-action="swap" data-slot="${slot}" ${canSwap ? '' : 'disabled'} aria-label="Swap ${slot}" title="Smart pseudo-random swap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>
        </button>
      </div>
    `;
  }).join('');

  const activeItems = slotOrder.map(s => look.slots[s]).filter(Boolean);
  const hasRealPhotos = activeItems.some(it => Boolean(it.image));
  const colorStoryHtml = activeItems.map(it => {
    const c = COLOR_MAP[it.color] || COLOR_PALETTE[0];
    return `
      <div class="color-story-item">
        <div class="color-bar-seg" style="background:${c.hex};"></div>
        <div class="color-seg-label" title="${c.name}">${c.name}</div>
      </div>
    `;
  }).join('');

  const creditsHtml = slotOrder.map((s) => {
    const it = look.slots[s];
    if (!it) return '';
    return `
      <div class="credit-row" data-credit-id="${it.id}" style="cursor:pointer;">
        <div class="credit-left">
          <span class="credit-idx">${slotLabels[s]}</span>
          <span class="credit-name">${escapeHtml(it.name)}</span>
        </div>
      </div>
    `;
  }).join('');

  const hasLayer = slotOrder.includes('layer');
  const hasAcc = slotOrder.includes('accessory');
  const lockedCount = Object.values(look.locked).filter(Boolean).length;

  spread.innerHTML = `
    <div class="spread-grid">
      <div class="mannequin-plate">
        <span class="plate-crop tl"></span><span class="plate-crop tr"></span>
        <span class="plate-crop bl"></span><span class="plate-crop br"></span>
        <span class="plate-meta-tr">${formatTemp(state.weather.tempF)} · ${(WEATHER_CONDS[state.weather.condition] || WEATHER_CONDS.cloudy).short}</span>
        ${hasRealPhotos ? '' : `<div class="mannequin-silhouette">${silhouetteSvg}</div>`}
        <div class="mannequin-stack count-${activeItems.length} ${hasLayer ? '' : 'no-layer'}">${tiersHtml}</div>
        <div class="studio-shadow"></div>
      </div>

      <div class="edit-column">
        <div class="edit-body">
          <div class="edit-header">
            <div class="edit-kicker">
              <span>THE DAILY EDIT · LOOK 0${state.activeLookIdx + 1}</span>
            </div>
            <h2 class="edit-headline">${escapeHtml(look.title)}</h2>
          </div>

          <div class="edit-toggles">
            <button class="hairline-chip ${hasLayer ? 'active' : ''}" id="toggleLayerChip">${hasLayer ? '− Outerwear' : '+ Outerwear'}</button>
            <button class="hairline-chip ${hasAcc ? 'active' : ''}" id="toggleAccChip">${hasAcc ? '− Accessory' : '+ Accessory'}</button>
          </div>

          <div class="color-story">
            <div class="micro-heading">Colors</div>
            <div class="color-story-grid" style="--cols:${Math.max(1, activeItems.length)};">
              ${colorStoryHtml}
            </div>
          </div>

          <div class="credits-list">
            <div class="micro-heading" style="margin-bottom:2px;">Items</div>
            ${creditsHtml}
          </div>
        </div>

        <div class="edit-actions">
          <button class="btn btn-primary" id="shuffleUnlockedBtn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>
            <span class="btn-label-short">Shuffle</span>
            <span class="btn-label-full">${lockedCount > 0 ? 'Shuffle Unlocked' : 'Shuffle Look'}</span>
          </button>
          <button class="btn btn-secondary" id="saveLookBtn">Save</button>
          <button class="btn btn-outline" id="woreThisBtn">Wear Today</button>
        </div>
      </div>
    </div>
  `;

  spread.querySelectorAll('[data-action="lock"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      look.locked[btn.dataset.slot] = !look.locked[btn.dataset.slot];
      renderToday();
    });
  });

  const triggerSlotSwap = (slot) => {
    if (look.locked[slot]) {
      showToast('Piece locked — tap lock to unlock');
      return;
    }
    swapSingleSlot(look, slot, state.occasion, state.weather, state.items, state.wearLog);
    renderToday();
    const row = document.querySelector(`[data-slot-row="${slot}"]`);
    if (row) { row.classList.remove('swapping'); void row.offsetWidth; row.classList.add('swapping'); }
  };

  spread.querySelectorAll('[data-action="swap"]').forEach(btn => {
    btn.addEventListener('click', () => triggerSlotSwap(btn.dataset.slot));
  });

  spread.querySelectorAll('[data-credit-id]').forEach(el => {
    el.addEventListener('click', () => openEditItemSheet(el.dataset.creditId));
  });

  spread.querySelectorAll('[data-caption-id]').forEach(el => {
    el.addEventListener('click', () => openEditItemSheet(el.dataset.captionId));
  });

  spread.querySelectorAll('[data-jump-item]').forEach(btn => {
    btn.addEventListener('click', () => openEditItemSheet(btn.dataset.jumpItem));
  });

  spread.querySelectorAll('[data-inspect-id]').forEach(el => {
    el.addEventListener('click', () => {
      if (window.matchMedia('(max-width: 759px)').matches) {
        triggerSlotSwap(el.dataset.slot);
      } else {
        openEditItemSheet(el.dataset.inspectId);
      }
    });
  });

  document.getElementById('toggleLayerChip').addEventListener('click', () => {
    setDailyToggle('showLayer', !hasLayer);
  });

  document.getElementById('toggleAccChip').addEventListener('click', () => {
    setDailyToggle('showAcc', !hasAcc);
  });

  document.getElementById('shuffleUnlockedBtn').addEventListener('click', () => {
    const plan = getDailyOptionPlans()[state.activeLookIdx] || { occasion: 'everyday', title: look.title };
    const next = generateOutfit(state.activeLookIdx, look.occasion || plan.occasion, state.weather, state.items, state.wearLog, null, look);
    next.title = look.title;
    next.occasion = look.occasion || plan.occasion;
    state.looks[state.activeLookIdx] = next;
    renderToday();
    showToast(lockedCount > 0 ? 'Shuffled unlocked pieces' : 'New look composed');
  });

  document.getElementById('saveLookBtn').addEventListener('click', async () => {
    const activePieces = ['accessory', 'layer', 'top', 'bottom', 'shoes']
      .map(s => look.slots[s])
      .filter(Boolean);
    const snapshot = {
      id: 'saved-' + Date.now(), title: look.title, occasion: state.occasion,
      weatherLabel: `${formatTemp(state.weather.tempF)} · ${(WEATHER_CONDS[state.weather.condition] || WEATHER_CONDS.cloudy).short}`,
      note: look.note,
      itemIds: activePieces.map(p => p.id),
      items: activePieces.map(p => ({ id: p.id, name: p.name, category: p.category, color: p.color, image: p.image })),
      ts: Date.now()
    };
    state.savedLooks.unshift(snapshot);
    await DB.set('savedLooks', state.savedLooks);
    SUPA.upsertSavedLook(snapshot).catch(() => {});
    showToast(`Saved ${activePieces.length}-piece pairing`);
    renderSaved();
  });

  document.getElementById('woreThisBtn').addEventListener('click', async () => {
    const entry = {
      id: 'wear-' + Date.now(), title: look.title, occasion: state.occasion,
      itemIds: slotOrder.map(s => look.slots[s] && look.slots[s].id).filter(Boolean), ts: Date.now()
    };
    state.wearLog.unshift(entry);
    state.wearLog = state.wearLog.slice(0, 30);
    await DB.set('wearLog', state.wearLog);
    SUPA.upsertWearLog(entry).catch(() => {});
    showToast('Logged — pieces rested for 3 days');
    renderSaved();
  });

  document.getElementById('demoBanner').style.display = state.items.some(i => i.isDemo) ? 'flex' : 'none';
}

const CAPSULE_RECOMMENDATIONS = [
  // Mid-weight casual layers (WFH & transitional bridges)
  { id: 'rec-chore-olive', name: 'Olive Waxed Chore Jacket', category: 'layer', silhouette: 'overshirt', color: 'olive', warmth: 'mid', formality: 2, rainSafe: true, pitch: 'The ultimate WFH-to-errands bridge layer — adds texture and rain protection without feeling stiff.' },
  { id: 'rec-overshirt-stone', name: 'Stone Twill Overshirt', category: 'layer', silhouette: 'overshirt', color: 'stone', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'Light warm-neutral shacket that breaks up dark navy/black rotations over any tee.' },
  { id: 'rec-overshirt-camel', name: 'Camel Brushed Overshirt', category: 'layer', silhouette: 'overshirt', color: 'camel', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'Adds warm earth-tone contrast over charcoal, navy, white, and indigo staples.' },
  { id: 'rec-bomber-navy', name: 'Midnight Suede Bomber', category: 'layer', silhouette: 'bomber', color: 'navy', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'Elevates a tee and jeans straight into dinner-ready territory without wearing a blazer.' },
  { id: 'rec-cardigan-cream', name: 'Oatmeal Shawl Cardigan', category: 'layer', silhouette: 'overshirt', color: 'cream', warmth: 'heavy', formality: 2, rainSafe: false, pitch: 'Cozy WFH desk layer that looks sharp on video calls and layers cleanly over tees or polos.' },
  { id: 'rec-rain-trench', name: 'Charcoal Bonded Mac Coat', category: 'layer', silhouette: 'trench', color: 'charcoal', warmth: 'mid', formality: 2, rainSafe: true, pitch: 'Clean minimalist rain shell that covers 45–65°F wet commutes and evening dinners.' },
  // Cool/mid-weight WFH & smart-casual tops
  { id: 'rec-ocbd-white', name: 'White Heavyweight OCBD', category: 'top', silhouette: 'oxford', color: 'white', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'Long-sleeve Oxford cloth works buttoned for calls or worn open over a tee on weekends.' },
  { id: 'rec-ocbd-ecru', name: 'Ecru Brushed Oxford Shirt', category: 'top', silhouette: 'oxford', color: 'cream', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'Warmer and softer than stark white — pairs effortlessly with navy, olive, and dark denim.' },
  { id: 'rec-chambray', name: 'Indigo Chambray Work Shirt', category: 'top', silhouette: 'oxford', color: 'denim', warmth: 'mid', formality: 1, rainSafe: false, pitch: 'Relaxed long-sleeve casual staple that brings texture to stone, olive, and charcoal bottoms.' },
  { id: 'rec-knit-navy', name: 'Midnight Merino Crewneck', category: 'top', silhouette: 'knit', color: 'navy', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'Breathable fine-gauge knit for 50–65°F days — instant polish over chinos or jeans.' },
  { id: 'rec-knit-forest', name: 'British Green Merino Sweater', category: 'top', silhouette: 'knit', color: 'forest', warmth: 'heavy', formality: 2, rainSafe: false, pitch: 'Rich cool-weather accent that pairs cleanly with stone, charcoal, denim, and tan.' },
  { id: 'rec-knit-camel', name: 'Camel Quarter-Zip Knit', category: 'top', silhouette: 'knit', color: 'camel', warmth: 'heavy', formality: 2, rainSafe: false, pitch: 'Warm neutral mid-layer that frames the collar cleanly on WFH calls and cool evenings.' },
  { id: 'rec-henley-olive', name: 'Olive Waffle Long-Sleeve Henley', category: 'top', silhouette: 'henley', color: 'olive', warmth: 'mid', formality: 1, rainSafe: false, pitch: 'Upgraded casual alternative to a plain tee for cool WFH days.' },
  // Everyday long bottoms
  { id: 'rec-chinos-olive', name: 'Olive Stretch Slim Chinos', category: 'bottom', silhouette: 'chinos', color: 'olive', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'Expands your everyday long-pant rotation — pairs with white, gray, navy, cream, and black tops.' },
  { id: 'rec-chinos-charcoal', name: 'Charcoal Brushed Twill Chinos', category: 'bottom', silhouette: 'chinos', color: 'charcoal', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'More relaxed than dress trousers but sharper than joggers — bridges WFH and dinner.' },
  { id: 'rec-chinos-tan', name: 'Sand Pleated Casual Chinos', category: 'bottom', silhouette: 'chinos', color: 'tan', warmth: 'light', formality: 2, rainSafe: false, pitch: 'Warm-weather long pant alternative to shorts that balances a cool-heavy closet.' },
  { id: 'rec-denim-black', name: 'Washed Black Straight Jeans', category: 'bottom', silhouette: 'denim', color: 'black', warmth: 'mid', formality: 1, rainSafe: false, pitch: 'High-mileage casual anchor for tees, knits, and evening outfits.' },
  { id: 'rec-cord-brown', name: 'Espresso Fine-Wale Corduroys', category: 'bottom', silhouette: 'chinos', color: 'brown', warmth: 'heavy', formality: 2, rainSafe: false, pitch: 'Adds tactile cool-weather warmth that pairs with cream, gray, navy, and olive tops.' },
  // Footwear (everyday + rain + smart-casual bridge)
  { id: 'rec-sneaker-white', name: 'Optic White Leather Sneakers', category: 'shoes', silhouette: 'sneaker', color: 'white', warmth: 'light', formality: 1, rainSafe: false, pitch: 'The highest-leverage everyday shoe — pairs with shorts, denim, chinos, and joggers.' },
  { id: 'rec-loafer-brown', name: 'Espresso Suede Penny Loafers', category: 'shoes', silhouette: 'loafer', color: 'brown', warmth: 'mid', formality: 2, rainSafe: false, pitch: 'Instantly elevates casual chinos, jeans, and polos into dinner-ready looks without a blazer.' },
  { id: 'rec-boot-black', name: 'Black Weatherproof Chelsea Boots', category: 'shoes', silhouette: 'boot', color: 'black', warmth: 'heavy', formality: 2, rainSafe: true, pitch: 'All-weather rain & cold boot that transitions cleanly from errands to night out.' },
  { id: 'rec-chukka-tan', name: 'Sand Weatherproof Suede Chukkas', category: 'shoes', silhouette: 'boot', color: 'tan', warmth: 'mid', formality: 2, rainSafe: true, pitch: 'Versatile warm-neutral boot that grounds dark denim, navy, and olive chinos.' },
  { id: 'rec-runner-gray', name: 'Flannel Gray Retro Runners', category: 'shoes', silhouette: 'sneaker', color: 'gray', warmth: 'light', formality: 1, rainSafe: false, pitch: 'Ultra-comfortable WFH & weekend sneaker for joggers, shorts, and casual denim.' }
];

function getEffectiveWfhPool(items) {
  return (items || []).filter(i => {
    if (isTuxedoOrBlackTie(i)) return false;
    if (isTailoredJacket(i)) return false;
    if (i.category === 'bottom' && (i.formality || 2) >= 3) return false;
    return true;
  });
}

function getWearCountMap(wearLog) {
  const counts = {};
  for (const e of (wearLog || [])) {
    for (const id of (e.itemIds || [])) {
      counts[id] = (counts[id] || 0) + 1;
    }
  }
  return counts;
}

function getWeatherCoverage(items) {
  const pool = getEffectiveWfhPool(items);
  const has = (fn) => pool.filter(fn).length;
  return [
    { key: 'warm', label: 'Warm 75°+', count: Math.min(has(i => i.category === 'top' && i.warmth === 'light'), has(i => i.category === 'bottom' && i.warmth === 'light')) },
    { key: 'mild', label: 'Mild 55–74°', count: has(i => i.category === 'layer' && i.warmth === 'mid') + Math.floor(has(i => i.category === 'top' && i.warmth === 'mid') / 2) },
    { key: 'cool', label: 'Cool <55°', count: Math.min(has(i => i.category === 'top' && (i.warmth === 'heavy' || i.warmth === 'mid')), has(i => i.category === 'bottom' && i.silhouette !== 'shorts')) },
    { key: 'rain', label: 'Rain Ready', count: has(i => i.category === 'layer' && i.rainSafe) + has(i => i.category === 'shoes' && i.rainSafe) }
  ];
}

function evaluateCandidateAgainstCloset(candidate, allItems, wearLog) {
  const pool = getEffectiveWfhPool(allItems);
  const wearCounts = getWearCountMap(wearLog);

  // Near-duplicate detection against existing closet
  const duplicates = allItems.filter(it =>
    it.category === candidate.category &&
    it.color === candidate.color &&
    (it.warmth === candidate.warmth || (it.silhouette && candidate.silhouette && it.silhouette === candidate.silhouette))
  );

  // Build real outfit combinations using candidate + user's actual pool
  const tops = candidate.category === 'top' ? [candidate] : pool.filter(i => i.category === 'top');
  const bottoms = candidate.category === 'bottom' ? [candidate] : pool.filter(i => i.category === 'bottom');
  const layers = candidate.category === 'layer' ? [candidate] : pool.filter(i => i.category === 'layer');
  const shoes = candidate.category === 'shoes' ? [candidate] : pool.filter(i => i.category === 'shoes');

  const validOutfits = [];
  const usedPairs = new Set();

  const topSample = tops.slice(0, 12);
  const botSample = bottoms.slice(0, 10);
  for (const t of topSample) {
    for (const b of botSample) {
      const slots = { top: t, bottom: b };
      if (candidate.category === 'layer') slots.layer = candidate;
      else if (candidate.category === 'shoes') slots.shoes = candidate;
      else if (candidate.category === 'accessory') slots.accessory = candidate;
      else if (layers.length && candidate.warmth !== 'light') slots.layer = layers[0];

      const harmony = computeOutfitHarmonyScore({ slots });
      const fSpread = Math.abs((t.formality || 2) - (b.formality || 2));
      if (harmony >= 86 && fSpread <= 1) {
        const key = `${t.id}|${b.id}`;
        if (!usedPairs.has(key)) {
          usedPairs.add(key);
          validOutfits.push({ slots, harmony });
        }
      }
    }
  }

  validOutfits.sort((a, b) => b.harmony - a.harmony);
  const marginalOutfits = validOutfits.length;

  // Pick 3 diverse preview outfits
  const previewLooks = [];
  const seenAnchor = new Set();
  for (const o of validOutfits) {
    const anchor = candidate.category === 'top' ? o.slots.bottom.id : o.slots.top.id;
    if (seenAnchor.has(anchor) && previewLooks.length < 2) continue;
    seenAnchor.add(anchor);
    previewLooks.push(o);
    if (previewLooks.length >= 3) break;
  }

  // Compatible items & orphan rescue
  const otherItems = pool.filter(i => i.category !== candidate.category);
  const compatible = [];
  let orphanRescues = 0;
  for (const it of otherItems) {
    const cScore = colorPairScore(candidate.color, it.color, candidate.category, it.category);
    const fSpread = Math.abs((candidate.formality || 2) - (it.formality || 2));
    if (cScore >= 0.7 && fSpread <= 1) {
      compatible.push(it);
      if ((wearCounts[it.id] || 0) === 0) orphanRescues++;
    }
  }

  // Weather gap & bridge bonuses
  const weatherHits = [];
  const hasMidLayer = pool.some(i => i.category === 'layer' && i.warmth === 'mid');
  const hasRainLayer = pool.some(i => i.category === 'layer' && i.rainSafe);
  const hasRainShoes = pool.some(i => i.category === 'shoes' && i.rainSafe);
  const midHeavyTops = pool.filter(i => i.category === 'top' && i.warmth !== 'light').length;
  const longPants = pool.filter(i => i.category === 'bottom' && i.silhouette !== 'shorts').length;
  const shoeCount = pool.filter(i => i.category === 'shoes').length;

  let gapScore = 0;
  if (candidate.category === 'layer' && candidate.warmth === 'mid' && !hasMidLayer) { gapScore += 28; weatherHits.push('Fills Mild Layer Gap'); }
  if (candidate.category === 'layer' && candidate.rainSafe && !hasRainLayer) { gapScore += 18; weatherHits.push('Rain Layer'); }
  if (candidate.category === 'shoes' && candidate.rainSafe && !hasRainShoes) { gapScore += 22; weatherHits.push('Rain Footwear'); }
  if (candidate.category === 'shoes' && shoeCount < 2) { gapScore += 24; weatherHits.push('Footwear Foundation'); }
  if (candidate.category === 'top' && candidate.warmth !== 'light' && midHeavyTops < 4) { gapScore += 22; weatherHits.push('Cool/Mid Top Gap'); }
  if (candidate.category === 'bottom' && candidate.silhouette !== 'shorts' && longPants < 5) { gapScore += 20; weatherHits.push('Everyday Pants Gap'); }

  const isBridge = (candidate.formality || 2) === 2 && (candidate.category === 'layer' || candidate.category === 'shoes' || candidate.silhouette === 'oxford' || candidate.silhouette === 'knit');
  const bridgeScore = isBridge ? 12 : 0;
  const colMeta = COLOR_MAP[candidate.color];
  const warmToneBonus = colMeta && colMeta.tone === 'warm' ? 8 : 0;
  const redundancyPenalty = duplicates.length * 26;

  const totalScore = Math.min(40, marginalOutfits * 1.4) + gapScore + bridgeScore + warmToneBonus + Math.min(12, orphanRescues * 0.6) - redundancyPenalty;

  return {
    candidate,
    marginalOutfits,
    passesThreeOutfitRule: marginalOutfits >= 3,
    previewLooks,
    compatible: compatible.slice(0, 3),
    orphanRescues,
    duplicates,
    weatherHits,
    isBridge,
    totalScore
  };
}

function computeNextBestPieces(items) {
  const dismissed = new Set(state.dismissedRecs || []);
  const scored = CAPSULE_RECOMMENDATIONS
    .filter(rec => !dismissed.has(rec.id))
    .map(rec => evaluateCandidateAgainstCloset(rec, items, state.wearLog))
    .filter(r => r.duplicates.length === 0);

  return scored.sort((a, b) => b.totalScore - a.totalScore).slice(0, 8);
}

function renderWardrobeHealthStrip(items) {
  const el = document.getElementById('wardrobeHealthStrip');
  if (!el) return;
  const pool = getEffectiveWfhPool(items);
  const total = Math.max(1, pool.length);

  const cats = [
    { key: 'top', label: 'Tops', target: 40 },
    { key: 'bottom', label: 'Bottoms', target: 20 },
    { key: 'layer', label: 'Layers', target: 20 },
    { key: 'shoes', label: 'Shoes', target: 10 },
    { key: 'accessory', label: 'Acc', target: 10 }
  ];

  const catHtml = cats.map(c => {
    const cnt = pool.filter(i => i.category === c.key).length;
    const pct = Math.round((cnt / total) * 100);
    const cls = cnt === 0 ? 'gap' : Math.abs(pct - c.target) <= 12 ? 'good' : 'warn';
    return `
      <div class="health-bar-row">
        <span>${c.label}</span>
        <div class="health-bar-track"><div class="health-bar-fill ${cls}" style="width:${Math.min(100, pct)}%;"></div></div>
        <span style="font-family:var(--mono);font-size:11px;text-align:right;color:var(--ink-muted);">${cnt} (${pct}%)</span>
      </div>
    `;
  }).join('');

  // Color balance (70/20/10)
  const neutralIds = new Set(['black', 'charcoal', 'gray', 'white', 'cream', 'stone', 'navy']);
  const supportIds = new Set(['tan', 'camel', 'brown', 'denim', 'slate', 'olive']);
  let nCnt = 0, sCnt = 0, aCnt = 0;
  for (const it of pool) {
    if (neutralIds.has(it.color)) nCnt++;
    else if (supportIds.has(it.color)) sCnt++;
    else aCnt++;
  }
  const colorRows = [
    { label: 'Neutrals', pct: Math.round((nCnt / total) * 100), target: '70%' },
    { label: 'Supporting', pct: Math.round((sCnt / total) * 100), target: '20%' },
    { label: 'Accents', pct: Math.round((aCnt / total) * 100), target: '10%' }
  ].map(r => `
    <div class="health-bar-row">
      <span>${r.label}</span>
      <div class="health-bar-track"><div class="health-bar-fill" style="width:${r.pct}%;"></div></div>
      <span style="font-family:var(--mono);font-size:11px;text-align:right;color:var(--ink-muted);">${r.pct}%</span>
    </div>
  `).join('');

  // Weather coverage matrix
  const wCov = getWeatherCoverage(items).map(w => {
    const cls = w.count >= 3 ? 'ok' : w.count >= 1 ? 'low' : 'none';
    const txt = w.count >= 3 ? 'Strong' : w.count >= 1 ? 'Thin' : 'Gap';
    return `<div class="weather-cell"><span>${w.label}</span><span class="w-status ${cls}">${txt}</span></div>`;
  }).join('');

  el.innerHTML = `
    <div class="health-strip">
      <div class="health-card">
        <div class="health-card-title">WFH Category Mix (${pool.length} active)</div>
        ${catHtml}
      </div>
      <div class="health-card">
        <div class="health-card-title">Color Balance (70/20/10)</div>
        ${colorRows}
      </div>
      <div class="health-card">
        <div class="health-card-title">Weather Coverage</div>
        <div class="weather-matrix">${wCov}</div>
      </div>
    </div>
  `;
}

function renderMissingBasicsBanner(items) {
  const el = document.getElementById('missingBasicsBanner');
  if (!el) return;
  const shoeCount = items.filter(i => i.category === 'shoes').length;
  if (shoeCount > 0) { el.innerHTML = ''; return; }
  el.innerHTML = `
    <div class="missing-basics-card">
      <div style="min-width:0;">
        <div style="font-family:var(--mono);font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#8A5A10;margin-bottom:2px;">Shop Your Closet First</div>
        <div style="font-size:13px;color:var(--ink);"><strong>0 Shoes cataloged</strong> — upload 2–3 pairs you already own so outfits and gap math are complete.</div>
      </div>
      <button class="btn btn-primary" id="bannerAddShoesBtn" style="flex:0 0 auto;min-height:40px;padding:0 12px;white-space:nowrap;">+ Add Shoes</button>
    </div>
  `;
  const btn = document.getElementById('bannerAddShoesBtn');
  if (btn) btn.addEventListener('click', () => document.getElementById('photoFileInput').click());
}

function itemRefLinkHtml(item, displayText = null) {
  return `<button type="button" class="item-ref-link" data-jump-item="${escapeHtml(item.id)}">${escapeHtml(displayText || item.name)}</button>`;
}

function linkifyItemMentions(text, items) {
  let html = escapeHtml(text || '');
  const sorted = [...(items || [])].sort((a, b) => b.name.length - a.name.length);
  for (const it of sorted) {
    if (!it || !it.name) continue;
    const escapedName = escapeHtml(it.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(${escapedName})`, 'gi');
    html = html.replace(re, match => itemRefLinkHtml(it, match));
  }
  return html;
}

function renderPreviewTrayHtml(evalRes) {
  if (!evalRes.previewLooks.length) return '';
  return `
    <div class="gap-preview-tray">
      ${evalRes.previewLooks.map((o, i) => {
        const pieces = ['layer', 'top', 'bottom', 'shoes', 'accessory'].map(s => o.slots[s]).filter(Boolean);
        return `
          <div class="preview-look-mini">
            <div class="preview-look-thumbs">
              ${pieces.map(p => p.image ? `<img src="${p.image}" alt="${escapeHtml(p.name)}" />` : renderGarmentSVG(p)).join('')}
            </div>
            <div class="preview-look-cap">Look ${i + 1} · ${o.harmony}% match</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderNextAdditions() {
  document.querySelectorAll('#additionsModeToggle .view-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.addTab === state.additionsTab);
  });
  const countEl = document.getElementById('wishlistTabCount');
  if (countEl) countEl.textContent = state.wishlist.length ? `(${state.wishlist.length})` : '';

  renderMissingBasicsBanner(state.items);
  renderWardrobeHealthStrip(state.items);

  const recGrid = document.getElementById('additionsGrid');
  const wishGrid = document.getElementById('wishlistGrid');
  if (!recGrid || !wishGrid) return;

  if (state.additionsTab === 'wishlist') {
    recGrid.style.display = 'none';
    wishGrid.style.display = 'grid';

    if (!state.wishlist.length) {
      wishGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No items in your Wishlist Sandbox yet. Tap <strong>+ Test Buy</strong> to upload a product photo and run the <strong>3-Outfit Rule</strong> against your real wardrobe.</div>`;
      return;
    }

    wishGrid.innerHTML = state.wishlist.map(wItem => {
      const ev = evaluateCandidateAgainstCloset(wItem, state.items, state.wearLog);
      const dupHtml = ev.duplicates.length
        ? `<span class="gap-badge dup">Overlap: ${ev.duplicates.length} similar owned</span>`
        : '';
      const priceStr = wItem.price ? ` · $${wItem.price}` : '';
      return `
        <div class="gap-card">
          <div class="gap-thumb">${wItem.image ? `<img src="${wItem.image}" alt="${escapeHtml(wItem.name)}" style="max-width:100%;max-height:100%;object-fit:contain;" />` : renderGarmentSVG(wItem)}</div>
          <div class="gap-body">
            <div class="gap-badges">
              <span class="gap-badge unlock">+${ev.marginalOutfits} Outfits</span>
              <span class="gap-badge ${ev.passesThreeOutfitRule ? 'pass' : 'fail'}">${ev.passesThreeOutfitRule ? '✓ Passes 3-Outfit Rule' : '✕ Fails 3-Outfit Rule'}</span>
              ${dupHtml}
            </div>
            <div class="gap-name">${escapeHtml(wItem.name)}${priceStr}</div>
            ${ev.duplicates.length ? `<p class="gap-why">Similar to: ${ev.duplicates.slice(0, 2).map(d => escapeHtml(d.name)).join(', ')}.</p>` : ''}
            ${renderPreviewTrayHtml(ev)}
            <div class="gap-actions">
              <button class="btn btn-primary" data-buy-wish="${wItem.id}" style="min-height:38px;padding:0 12px;font-size:11px;">Bought It → Wardrobe</button>
              <button class="hairline-chip" data-del-wish="${wItem.id}">Remove</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    wishGrid.querySelectorAll('[data-buy-wish]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const w = state.wishlist.find(x => x.id === btn.dataset.buyWish);
        if (!w) return;
        let newItem = {
          id: 'item-' + Date.now(),
          name: w.name, category: w.category, silhouette: w.silhouette || null,
          color: w.color, warmth: w.warmth || 'mid', formality: w.formality || 2,
          rainSafe: !!w.rainSafe, price: w.price || null, image: w.image || null, isDemo: false
        };
        if (SUPA.isSignedIn()) {
          try { newItem = await SUPA.uploadPhotoIfNeeded(newItem); } catch {}
          SUPA.upsertItems([newItem]).catch(() => {});
          SUPA.deleteWishlist(w.id).catch(() => {});
        }
        state.items.unshift(newItem);
        state.wishlist = state.wishlist.filter(x => x.id !== w.id);
        await DB.set('items', state.items);
        await DB.set('wishlist', state.wishlist);
        generateAllThreeLooks(false);
        renderCloset(); renderNextAdditions();
        showToast(`Moved "${newItem.name}" to Wardrobe`);
      });
    });

    wishGrid.querySelectorAll('[data-del-wish]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delWish;
        state.wishlist = state.wishlist.filter(x => x.id !== id);
        await DB.set('wishlist', state.wishlist);
        SUPA.deleteWishlist(id).catch(() => {});
        renderNextAdditions();
      });
    });
    return;
  }

  wishGrid.style.display = 'none';
  recGrid.style.display = 'grid';

  const recs = computeNextBestPieces(state.items);
  if (!recs.length) {
    recGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">All suggestions dismissed or covered. <button class="item-ref-link" id="resetDismissedBtn">Reset dismissed</button></div>`;
    const rb = document.getElementById('resetDismissedBtn');
    if (rb) rb.addEventListener('click', async () => {
      state.dismissedRecs = [];
      await DB.set('dismissedRecs', []);
      SUPA.upsertDismissedRecs([]).catch(() => {});
      renderNextAdditions();
    });
    return;
  }

  recGrid.innerHTML = recs.map((r) => {
    const rec = r.candidate;
    const isExpanded = state.expandedRecPreview === rec.id;
    const linksHtml = r.compatible.map(itemRefLinkHtml);
    const pairText = linksHtml.length ? `Pairs cleanly with ${linksHtml.join(', ')}. ` : '';
    const badges = [
      `<span class="gap-badge unlock">+${r.marginalOutfits} New Outfits</span>`,
      ...r.weatherHits.slice(0, 1).map(h => `<span class="gap-badge pass">${escapeHtml(h)}</span>`),
      r.isBridge ? `<span class="gap-badge">WFH Bridge</span>` : '',
      r.orphanRescues >= 3 ? `<span class="gap-badge">Rescues ${r.orphanRescues} unworn</span>` : ''
    ].filter(Boolean).join('');

    return `
      <div class="gap-card">
        <div class="gap-thumb">${renderGarmentSVG(rec)}</div>
        <div class="gap-body">
          <div class="gap-badges">${badges}</div>
          <div class="gap-name">${escapeHtml(rec.name)}</div>
          <p class="gap-why">${pairText}${escapeHtml(rec.pitch)}</p>
          <div class="gap-actions">
            <button class="hairline-chip ${isExpanded ? 'active' : ''}" data-preview-rec="${rec.id}">${isExpanded ? 'Hide Looks' : 'Preview Looks'}</button>
            <button class="hairline-chip" data-dismiss-rec="${rec.id}">Own / Dismiss</button>
          </div>
          ${isExpanded ? renderPreviewTrayHtml(r) : ''}
        </div>
      </div>
    `;
  }).join('');

  if (state.dismissedRecs.length) {
    recGrid.innerHTML += `<div style="grid-column:1/-1;text-align:center;padding:6px 0;"><button class="item-ref-link" id="resetDismissedBtn">Reset ${state.dismissedRecs.length} dismissed suggestion${state.dismissedRecs.length > 1 ? 's' : ''}</button></div>`;
    const rb = document.getElementById('resetDismissedBtn');
    if (rb) rb.addEventListener('click', async () => {
      state.dismissedRecs = [];
      await DB.set('dismissedRecs', []);
      SUPA.upsertDismissedRecs([]).catch(() => {});
      renderNextAdditions();
    });
  }

  recGrid.querySelectorAll('[data-jump-item]').forEach(btn => {
    btn.addEventListener('click', () => openEditItemSheet(btn.dataset.jumpItem));
  });
  recGrid.querySelectorAll('[data-preview-rec]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.previewRec;
      state.expandedRecPreview = state.expandedRecPreview === id ? null : id;
      renderNextAdditions();
    });
  });
  recGrid.querySelectorAll('[data-dismiss-rec]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.dismissRec;
      if (!state.dismissedRecs.includes(id)) state.dismissedRecs.push(id);
      await DB.set('dismissedRecs', state.dismissedRecs);
      SUPA.upsertDismissedRecs(state.dismissedRecs).catch(() => {});
      renderNextAdditions();
      showToast('Suggestion dismissed');
    });
  });
}

function styleThisPiece(itemId) {
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;

  const plans = getDailyOptionPlans();
  const used = new Set();
  const nextLooks = [];
  for (let i = 0; i < 3; i++) {
    const plan = plans[i];
    const seed = {
      slots: { [item.category]: item },
      locked: { [item.category]: true },
      showLayer: item.category === 'layer' ? true : getDailyToggles().showLayer,
      showAcc: item.category === 'accessory' ? true : getDailyToggles().showAcc
    };
    const look = generateOutfit(i, plan.occasion, state.weather, state.items, state.wearLog, used, seed);
    look.title = plan.title;
    look.occasion = plan.occasion;
    Object.values(look.slots).forEach(it => { if (it && it.id !== item.id) used.add(it.id); });
    nextLooks.push(look);
  }
  state.looks = nextLooks;
  state.activeLookIdx = 0;
  document.getElementById('editItemSheetBackdrop').classList.remove('open');
  switchTab('today');
  renderToday();
  showToast(`Styling 3 looks around ${item.name}`);
}

const SUBCAT_LABELS = {
  tee: 'Tees', polo: 'Polos', oxford: 'Shirts', knit: 'Sweaters', henley: 'Henleys',
  shorts: 'Shorts', chinos: 'Chinos', trousers: 'Trousers', denim: 'Jeans', joggers: 'Joggers',
  bomber: 'Jackets', blazer: 'Blazers', overshirt: 'Overshirts', trench: 'Coats',
  sneaker: 'Sneakers', boot: 'Boots', loafer: 'Loafers', derby: 'Derbies',
  sunglasses: 'Eyewear', watch: 'Watches', cap: 'Hats', other: 'Other'
};

function getItemSubcat(item) {
  const n = (item.name || '').toLowerCase();
  if (item.category === 'bottom' && /jogger|track/.test(n)) return 'joggers';
  if (item.silhouette && SUBCAT_LABELS[item.silhouette]) return item.silhouette;
  if (/polo/.test(n)) return 'polo';
  if (/sweater|crewneck|knit|cardigan|hoodie/.test(n)) return 'knit';
  if (/oxford|shirt|button/.test(n)) return 'oxford';
  if (/tee|t-shirt/.test(n)) return 'tee';
  if (/short/.test(n)) return 'shorts';
  if (/jean|denim/.test(n)) return 'denim';
  if (/trouser|dress pant|slack/.test(n)) return 'trousers';
  if (/chino|pant/.test(n)) return 'chinos';
  if (/blazer|suit|tuxedo/.test(n)) return 'blazer';
  if (/jacket|puff|bomber|parka|coat/.test(n)) return 'bomber';
  if (/glass|frame|shade/.test(n)) return 'sunglasses';
  if (/watch/.test(n)) return 'watch';
  if (/cap|beanie|hat/.test(n)) return 'cap';
  return 'other';
}

function renderHangerSVG() {
  return `<svg class="hanger-svg" viewBox="0 0 100 38" fill="none" aria-hidden="true">
    <path d="M50 3c0-1.5 1.8-2.5 3.5-2.5 2.4 0 4.2 1.7 4.2 3.8 0 2-1.3 3.2-3.2 4.3L50 11.2V14" stroke="#8C6E3F" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M50 14 9 32.5c-2.6 1.2-2 4.5.9 4.5h80.4c2.9 0 3.5-3.3.9-4.5L50 14z" fill="url(#woodHanger)" stroke="#7D6242" stroke-width="1.4"/>
    <defs>
      <linearGradient id="woodHanger" x1="10" y1="14" x2="90" y2="37" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#D7BE9A"/>
        <stop offset="50%" stop-color="#BA9A70"/>
        <stop offset="100%" stop-color="#9A7A51"/>
      </linearGradient>
    </defs>
  </svg>`;
}

function buildFoldedPiles(items, prefix) {
  const groups = new Map();
  for (const it of items) {
    const sub = getItemSubcat(it);
    if (!groups.has(sub)) groups.set(sub, []);
    groups.get(sub).push(it);
  }
  const piles = [];
  for (const [sub, list] of Array.from(groups.entries()).sort((a, b) => b[1].length - a[1].length)) {
    const label = SUBCAT_LABELS[sub] || sub;
    if (list.length > 8) {
      // Split large stacks into Dark & Light folded piles like a real closet
      const darks = list.filter(i => (COLOR_MAP[i.color] || {}).dark);
      const lights = list.filter(i => !(COLOR_MAP[i.color] || {}).dark);
      if (darks.length && lights.length) {
        piles.push({ id: `${prefix}-${sub}-dark`, label: `${label} · Dark`, items: darks });
        piles.push({ id: `${prefix}-${sub}-light`, label: `${label} · Light`, items: lights });
        continue;
      }
    }
    piles.push({ id: `${prefix}-${sub}`, label, items: list });
  }
  return piles;
}

function renderShelfBay(title, piles, bayId) {
  if (!piles.length) return '';
  const activePile = piles.find(p => p.id === state.expandedPile);
  const pilesHtml = piles.map(pile => {
    const isOpen = state.expandedPile === pile.id;
    const topItem = pile.items[0];
    const slabs = pile.items.slice(0, 7).map((it, idx) => {
      const col = COLOR_MAP[it.color] || COLOR_PALETTE[0];
      const offset = ((idx % 3) - 1) * 1.5;
      return `<div class="folded-slab" style="background:${col.hex};transform:translateX(${offset}px);"></div>`;
    }).join('');
    return `
      <button class="folded-pile ${isOpen ? 'open' : ''}" data-pile-id="${pile.id}">
        <div class="folded-top-preview">${renderItemVisual(topItem)}</div>
        <div class="folded-stack">${slabs}</div>
        <span class="pile-tag">${escapeHtml(pile.label)} <span class="pile-tag-count">${pile.items.length}</span></span>
      </button>
    `;
  }).join('');

  const drawerHtml = activePile ? `
    <div class="pile-drawer">
      <div class="pile-drawer-head">
        <span class="pile-drawer-title">${escapeHtml(activePile.label)} (${activePile.items.length}) · Tap any piece to edit</span>
        <button class="pile-drawer-close" data-close-pile="1">Close</button>
      </div>
      <div class="pile-drawer-grid">
        ${activePile.items.map(it => `
          <button class="pile-drawer-item" data-item-id="${it.id}">
            <div class="pile-drawer-img">${renderItemVisual(it)}</div>
            <div class="pile-drawer-name">${escapeHtml(it.name)}</div>
          </button>
        `).join('')}
      </div>
    </div>
  ` : '';

  return `
    <div class="armoire-bay" data-bay="${bayId}">
      <div class="armoire-bay-head">
        <span class="armoire-bay-title">${title}</span>
        <span class="armoire-bay-hint">Tap a stack to open</span>
      </div>
      <div class="piles-row">${pilesHtml}</div>
      <div class="shelf-plank"></div>
      ${drawerHtml}
    </div>
  `;
}

function renderArmoire(filtered) {
  const armoire = document.getElementById('closetArmoire');
  const isHung = (it) => {
    if (it.category === 'layer') return true;
    if (it.category === 'top') {
      const sub = getItemSubcat(it);
      return sub === 'oxford' || sub === 'polo';
    }
    return false;
  };

  const hung = filtered.filter(isHung);
  const foldedTops = filtered.filter(it => it.category === 'top' && !isHung(it));
  const foldedBottoms = filtered.filter(it => it.category === 'bottom');
  const accessories = filtered.filter(it => it.category === 'accessory');
  const shoes = filtered.filter(it => it.category === 'shoes');

  const sections = [];

  if (hung.length) {
    sections.push(`
      <div class="armoire-bay">
        <div class="armoire-bay-head">
          <span class="armoire-bay-title">Hanging Rail · ${hung.length}</span>
          <span class="armoire-bay-hint">Swipe rail · Tap to edit</span>
        </div>
        <div class="closet-rod-wrap">
          <div class="closet-rod"></div>
          <div class="hanger-rail">
            ${hung.map(it => `
              <button class="hung-item" data-item-id="${it.id}">
                ${renderHangerSVG()}
                <div class="hung-garment">${renderItemVisual(it)}</div>
                <span class="hung-label">${escapeHtml(it.name)}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="shelf-plank"></div>
      </div>
    `);
  }

  if (foldedTops.length) {
    sections.push(renderShelfBay(`Folded Tops · ${foldedTops.length}`, buildFoldedPiles(foldedTops, 'tops'), 'tops'));
  }

  if (foldedBottoms.length) {
    sections.push(renderShelfBay(`Folded Bottoms · ${foldedBottoms.length}`, buildFoldedPiles(foldedBottoms, 'bottoms'), 'bottoms'));
  }

  if (accessories.length) {
    sections.push(`
      <div class="armoire-bay">
        <div class="armoire-bay-head">
          <span class="armoire-bay-title">Valet Shelf · ${accessories.length}</span>
          <span class="armoire-bay-hint">Accessories</span>
        </div>
        <div class="valet-row">
          ${accessories.map(it => `
            <button class="valet-item" data-item-id="${it.id}">
              <div class="valet-visual">${renderItemVisual(it)}</div>
              <span class="valet-name">${escapeHtml(it.name)}</span>
            </button>
          `).join('')}
        </div>
        <div class="shelf-plank"></div>
      </div>
    `);
  }

  if (shoes.length) {
    sections.push(`
      <div class="armoire-bay">
        <div class="armoire-bay-head">
          <span class="armoire-bay-title">Shoe Rack · ${shoes.length}</span>
        </div>
        <div class="valet-row">
          ${shoes.map(it => `
            <button class="valet-item" data-item-id="${it.id}">
              <div class="valet-visual">${renderItemVisual(it)}</div>
              <span class="valet-name">${escapeHtml(it.name)}</span>
            </button>
          `).join('')}
        </div>
        <div class="shelf-plank"></div>
      </div>
    `);
  }

  armoire.innerHTML = sections.join('');

  armoire.querySelectorAll('[data-pile-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.pileId;
      state.expandedPile = state.expandedPile === id ? null : id;
      renderArmoire(filtered);
    });
  });

  armoire.querySelectorAll('[data-close-pile]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.expandedPile = null;
      renderArmoire(filtered);
    });
  });

  armoire.querySelectorAll('[data-item-id]').forEach(el => {
    el.addEventListener('click', () => openEditItemSheet(el.dataset.itemId));
  });
}

function renderCloset() {
  document.querySelectorAll('#closetCategoryTabs .occasion-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === state.closetFilter);
  });
  document.querySelectorAll('#closetViewToggle .view-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === state.closetView);
  });

  const hasDemo = state.items.some(i => i.isDemo);
  document.getElementById('clearDemoBtn').style.display = hasDemo ? 'inline-flex' : 'none';
  document.getElementById('restoreDemoBtn').style.display = !hasDemo ? 'inline-flex' : 'none';

  const catItems = state.closetFilter === 'all' ? state.items : state.items.filter(i => i.category === state.closetFilter);
  const subBar = document.getElementById('closetSubcatBar');
  let filtered = catItems;

  if (state.closetFilter !== 'all' && catItems.length > 8) {
    const counts = new Map();
    for (const it of catItems) {
      const sub = getItemSubcat(it);
      counts.set(sub, (counts.get(sub) || 0) + 1);
    }
    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    if (entries.length > 1) {
      if (state.closetSubFilter !== 'all' && !counts.has(state.closetSubFilter)) {
        state.closetSubFilter = 'all';
      }
      subBar.style.display = 'flex';
      subBar.innerHTML = [
        `<button class="subcat-pill ${state.closetSubFilter === 'all' ? 'active' : ''}" data-sub="all">All <span class="subcat-count">${catItems.length}</span></button>`,
        ...entries.map(([sub, cnt]) =>
          `<button class="subcat-pill ${state.closetSubFilter === sub ? 'active' : ''}" data-sub="${sub}">${SUBCAT_LABELS[sub] || sub} <span class="subcat-count">${cnt}</span></button>`
        )
      ].join('');
      subBar.querySelectorAll('.subcat-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          state.closetSubFilter = btn.dataset.sub;
          state.expandedPile = null;
          renderCloset();
        });
      });
      if (state.closetSubFilter !== 'all') {
        filtered = catItems.filter(i => getItemSubcat(i) === state.closetSubFilter);
      }
    } else {
      state.closetSubFilter = 'all';
      subBar.style.display = 'none';
    }
  } else {
    state.closetSubFilter = 'all';
    subBar.style.display = 'none';
  }

  const grid = document.getElementById('closetGrid');
  const armoire = document.getElementById('closetArmoire');

  if (!filtered.length) {
    armoire.style.display = 'none';
    grid.style.display = 'grid';
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No pieces in this section yet. Tap <strong>+ Add</strong> to import from your Pixel or iPad.</div>`;
    return;
  }

  if (state.closetView === 'wardrobe') {
    grid.style.display = 'none';
    armoire.style.display = 'flex';
    renderArmoire(filtered);
    return;
  }

  armoire.style.display = 'none';
  grid.style.display = 'grid';

  const catNames = { top: 'Top', bottom: 'Bottom', layer: 'Outerwear', shoes: 'Shoes', accessory: 'Accessory' };
  const showCatBadge = state.closetFilter === 'all';
  grid.innerHTML = filtered.map((item) => {
    const col = COLOR_MAP[item.color] || COLOR_PALETTE[0];
    return `
      <div class="archive-card" data-item-id="${item.id}">
        <div class="archive-img">
          ${showCatBadge ? `<span class="archive-cat">${catNames[item.category] || item.category}</span>` : ''}
          ${renderItemVisual(item)}
        </div>
        <div class="archive-body">
          <div class="archive-name">${escapeHtml(item.name)}</div>
          <div class="archive-meta">
            <span class="swatch-dot" style="background:${col.hex};"></span>
            <span>${col.name}</span>
            <span>·</span>
            ${renderWarmthIcon(item.warmth)}
          </div>
        </div>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.archive-card').forEach(card => {
    card.addEventListener('click', () => openEditItemSheet(card.dataset.itemId));
  });
}

function renderSaved() {
  const savedEl = document.getElementById('savedList');
  const byId = Object.fromEntries(state.items.map(i => [i.id, i]));

  if (!state.savedLooks.length) {
    savedEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No saved looks yet. Tap <strong>Save</strong> on any look in Today.</div>`;
  } else {
    savedEl.innerHTML = state.savedLooks.map(s => {
      const snapById = Object.fromEntries((s.items || []).map(i => [i.id, i]));
      const pieces = (s.itemIds || []).map(id => byId[id] || snapById[id]).filter(Boolean);
      return `
        <div class="saved-plate">
          <div class="saved-plate-head">
            <div>
              <div class="saved-plate-title">${escapeHtml(s.title)}</div>
              <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:var(--ink-muted);margin-top:2px;">${escapeHtml(s.weatherLabel || '')} · ${pieces.length} pieces</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="hairline-chip" data-load-saved="${s.id}">Load</button>
              <button class="hairline-chip" data-del-saved="${s.id}" aria-label="Delete">✕</button>
            </div>
          </div>
          <div class="saved-strip">
            ${pieces.map(p => `<div class="saved-thumb" title="${escapeHtml(p.name)}">${renderItemVisual(p)}</div>`).join('')}
          </div>
          <div style="font-size:12px;color:var(--ink-soft);margin-bottom:6px;line-height:1.45;">${pieces.map(p => escapeHtml(p.name)).join(' · ')}</div>
          <div style="font-family:var(--serif);font-style:italic;font-size:13px;color:var(--ink-muted);">${escapeHtml(s.note || '')}</div>
        </div>
      `;
    }).join('');

    savedEl.querySelectorAll('[data-del-saved]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delSaved;
        state.savedLooks = state.savedLooks.filter(x => x.id !== id);
        await DB.set('savedLooks', state.savedLooks);
        SUPA.deleteSavedLook(id).catch(() => {});
        renderSaved();
      });
    });

    savedEl.querySelectorAll('[data-load-saved]').forEach(btn => {
      btn.addEventListener('click', () => {
        const saved = state.savedLooks.find(x => x.id === btn.dataset.loadSaved);
        if (!saved) return;
        const slots = {};
        const snapById = Object.fromEntries((saved.items || []).map(i => [i.id, i]));
        (saved.itemIds || []).forEach(id => { const it = byId[id] || snapById[id]; if (it) slots[it.category] = it; });
        state.looks[0] = {
          id: 'look-1', title: saved.title, bias: 'classic', slots, locked: {},
          showLayer: !!slots.layer, showAcc: !!slots.accessory,
          matchScore: computeOutfitHarmonyScore({ slots }), note: saved.note || ''
        };
        state.activeLookIdx = 0;
        switchTab('today');
        renderToday();
        showToast('Loaded into Look 01');
      });
    });
  }

  // Utilization Stats & Orphan Rescue in Worn tab
  const utilEl = document.getElementById('utilizationPanel');
  if (utilEl) {
    const wearCounts = getWearCountMap(state.wearLog);
    const totalPieces = state.items.length;
    const wornPieces = state.items.filter(i => (wearCounts[i.id] || 0) > 0);
    const utilPct = totalPieces ? Math.round((wornPieces.length / totalPieces) * 100) : 0;

    const mostWorn = [...wornPieces]
      .sort((a, b) => (wearCounts[b.id] || 0) - (wearCounts[a.id] || 0))
      .slice(0, 4);

    const unwornPool = getEffectiveWfhPool(state.items)
      .filter(i => (wearCounts[i.id] || 0) === 0)
      .slice(0, 5);

    const cpwText = (it, wears) => {
      if (!it.price || !wears) return '';
      return ` · $${Math.round(it.price / wears)}/wear`;
    };

    utilEl.innerHTML = `
      <div class="health-card" style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
          <div class="health-card-title" style="margin:0;">Closet Utilization</div>
          <span style="font-family:var(--mono);font-size:12px;font-weight:700;">${wornPieces.length} / ${totalPieces} worn (${utilPct}%)</span>
        </div>
        <div class="health-bar-track" style="height:9px;"><div class="health-bar-fill ${utilPct >= 50 ? 'good' : 'warn'}" style="width:${utilPct}%;"></div></div>
      </div>
      <div class="util-grid">
        <div class="health-card">
          <div class="health-card-title">Unworn Pieces · Rescue One</div>
          ${unwornPool.length ? unwornPool.map(it => `
            <div class="util-row">
              <div class="util-item-left">
                <div class="util-thumb">${renderItemVisual(it)}</div>
                <div style="min-width:0;">
                  <div class="util-item-name">${escapeHtml(it.name)}</div>
                  <div class="util-item-meta">0 wears${it.price ? ` · $${it.price}` : ''}</div>
                </div>
              </div>
              <button class="hairline-chip" data-style-piece="${it.id}" style="flex-shrink:0;">Style This</button>
            </div>
          `).join('') : `<div style="font-size:13px;color:var(--ink-muted);">You've worn every active piece in your wardrobe!</div>`}
        </div>
        <div class="health-card">
          <div class="health-card-title">Most Worn &amp; Cost-Per-Wear</div>
          ${mostWorn.length ? mostWorn.map(it => {
            const w = wearCounts[it.id] || 0;
            return `
              <div class="util-row">
                <div class="util-item-left">
                  <div class="util-thumb">${renderItemVisual(it)}</div>
                  <div style="min-width:0;">
                    <div class="util-item-name">${escapeHtml(it.name)}</div>
                    <div class="util-item-meta">${w} wear${w > 1 ? 's' : ''}${cpwText(it, w)}</div>
                  </div>
                </div>
                <button class="hairline-chip" data-style-piece="${it.id}" style="flex-shrink:0;">Style</button>
              </div>
            `;
          }).join('') : `<div style="font-size:13px;color:var(--ink-muted);">Tap <strong>Wear Today</strong> on any outfit in Today to start tracking wears and cost-per-wear.</div>`}
        </div>
      </div>
    `;

    utilEl.querySelectorAll('[data-style-piece]').forEach(btn => {
      btn.addEventListener('click', () => styleThisPiece(btn.dataset.stylePiece));
    });
  }

  const logEl = document.getElementById('wearLogList');
  if (!state.wearLog.length) {
    logEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Tap <strong>Wear Today</strong> on an outfit to record it here.</div>`;
  } else {
    logEl.innerHTML = state.wearLog.slice(0, 8).map(e => {
      const dateStr = new Date(e.ts).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      const linkedNames = (e.itemIds || [])
        .map(id => byId[id])
        .filter(Boolean)
        .map(itemRefLinkHtml)
        .join(' · ');
      return `
        <div class="saved-plate" style="padding:11px 14px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;font-size:12px;margin-bottom:4px;">
            <strong style="font-family:var(--serif);font-size:15px;">${escapeHtml(e.title)}</strong>
            <span style="font-family:var(--mono);font-size:11px;color:var(--ink-muted);">${dateStr}</span>
          </div>
          <div style="font-size:12px;color:var(--ink-soft);">${linkedNames || 'Logged outfit'}</div>
        </div>
      `;
    }).join('');

    logEl.querySelectorAll('[data-jump-item]').forEach(btn => {
      btn.addEventListener('click', () => openEditItemSheet(btn.dataset.jumpItem));
    });
  }
}

/* ==========================================================================
   SHEETS (UPLOAD QUEUE, EDIT PIECE, SUPABASE SYNC)
   ========================================================================== */
function renderUploadQueue() {
  const container = document.getElementById('uploadQueueContainer');
  document.getElementById('uploadSheetTitle').textContent = `Catalog ${state.uploadQueue.length} Piece${state.uploadQueue.length === 1 ? '' : 's'}`;

  container.innerHTML = state.uploadQueue.map((item, idx) => `
    <div class="upload-queue-card" data-q-idx="${idx}">
      <div class="upload-queue-top">
        <img class="upload-preview" src="${item.image}" alt="Uploaded item" />
        <div style="flex:1;min-width:0;">
          <input type="text" class="text-input q-name" value="${escapeHtml(item.name)}" placeholder="Garment title" style="padding:7px 10px;font-size:13px;margin-bottom:7px;" />
          <div class="chip-row">
            ${['top', 'bottom', 'layer', 'shoes', 'accessory'].map(cat => `
              <button class="tag-chip q-cat ${item.category === cat ? 'selected' : ''}" data-val="${cat}">${cat}</button>
            `).join('')}
          </div>
        </div>
      </div>
      <div class="field-group" style="margin-bottom:8px;">
        <span class="field-label">Weight &amp; Weather</span>
        <div class="chip-row">
          ${['light', 'mid', 'heavy'].map(w => `<button class="tag-chip q-warmth ${item.warmth === w ? 'selected' : ''}" data-val="${w}" title="${w === 'light' ? 'Warm' : w === 'heavy' ? 'Cold' : 'All-season'}">${renderWarmthIcon(w)}</button>`).join('')}
          <button class="tag-chip q-rain ${item.rainSafe ? 'selected' : ''}">Rain-Safe</button>
        </div>
      </div>
      <div class="field-group" style="margin-bottom:8px;">
        <span class="field-label">Style</span>
        <div class="chip-row">
          ${[[1,'Casual'], [2,'Smart Casual'], [3,'Sharp']].map(([f, lbl]) => `<button class="tag-chip q-formality ${item.formality === f ? 'selected' : ''}" data-val="${f}">${lbl}</button>`).join('')}
        </div>
      </div>
      <div>
        <span class="field-label">Detected Tone</span>
        <div class="chip-row">
          ${COLOR_PALETTE.map(c => `<button class="color-chip q-color ${item.color === c.id ? 'selected' : ''}" data-val="${c.id}"><span class="swatch-dot" style="background:${c.hex};"></span>${c.name}</button>`).join('')}
        </div>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.upload-queue-card').forEach(card => {
    const item = state.uploadQueue[Number(card.dataset.qIdx)];
    card.querySelector('.q-name').addEventListener('input', e => { item.name = e.target.value; });
    card.querySelectorAll('.q-cat').forEach(b => b.addEventListener('click', () => { item.category = b.dataset.val; renderUploadQueue(); }));
    card.querySelectorAll('.q-warmth').forEach(b => b.addEventListener('click', () => { item.warmth = b.dataset.val; renderUploadQueue(); }));
    card.querySelector('.q-rain').addEventListener('click', () => { item.rainSafe = !item.rainSafe; renderUploadQueue(); });
    card.querySelectorAll('.q-formality').forEach(b => b.addEventListener('click', () => { item.formality = Number(b.dataset.val); renderUploadQueue(); }));
    card.querySelectorAll('.q-color').forEach(b => b.addEventListener('click', () => { item.color = b.dataset.val; renderUploadQueue(); }));
  });
}

function openEditItemSheet(itemId) {
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;
  const body = document.getElementById('editItemBody');
  body.innerHTML = `
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;">
      <div class="edit-item-thumb">${renderItemVisual(item)}</div>
      <div style="flex:1;">
        <label class="field-label">Garment Title</label>
        <input type="text" class="text-input" id="editNameInput" value="${escapeHtml(item.name)}" />
      </div>
    </div>
    <div class="field-group">
      <span class="field-label">Category</span>
      <div class="chip-row" id="editCatChips">
        ${['top', 'bottom', 'layer', 'shoes', 'accessory'].map(cat => `<button class="tag-chip ${item.category === cat ? 'selected' : ''}" data-val="${cat}">${cat}</button>`).join('')}
      </div>
    </div>
    <div class="field-group">
      <span class="field-label">Weight & Weather</span>
      <div class="chip-row" id="editWarmthChips">
        ${['light', 'mid', 'heavy'].map(w => `<button class="tag-chip ${item.warmth === w ? 'selected' : ''}" data-val="${w}" title="${w === 'light' ? 'Warm' : w === 'heavy' ? 'Cold' : 'All-season'}">${renderWarmthIcon(w)}</button>`).join('')}
        <button class="tag-chip ${item.rainSafe ? 'selected' : ''}" id="editRainChip">Rain-Safe</button>
      </div>
    </div>
    <div class="field-group">
      <span class="field-label">Style</span>
      <div class="chip-row" id="editFormalityChips">
        ${[[1,'Casual'], [2,'Smart Casual'], [3,'Sharp']].map(([f, lbl]) => `<button class="tag-chip ${item.formality === f ? 'selected' : ''}" data-val="${f}">${lbl}</button>`).join('')}
      </div>
    </div>
    <div class="field-group">
      <span class="field-label">Color</span>
      <div class="chip-row" id="editColorChips">
        ${COLOR_PALETTE.map(c => `<button class="color-chip ${item.color === c.id ? 'selected' : ''}" data-val="${c.id}"><span class="swatch-dot" style="background:${c.hex};"></span>${c.name}</button>`).join('')}
      </div>
    </div>
    <div class="field-group">
      <label class="field-label" for="editPriceInput">Price (optional, $ for Cost-Per-Wear)</label>
      <input type="number" min="0" step="1" class="text-input" id="editPriceInput" value="${item.price || ''}" placeholder="e.g. 95" />
    </div>
    <div class="sheet-footer">
      <button class="btn btn-outline" id="styleThisItemBtn" style="flex:0 0 auto;padding:0 12px;">Style This</button>
      <button class="btn btn-danger" id="deleteItemBtn" style="flex:0 0 auto;padding:0 12px;">Remove</button>
      <button class="btn btn-primary" id="saveEditItemBtn">Save</button>
    </div>
  `;

  const draft = { ...item };
  body.querySelector('#editNameInput').addEventListener('input', e => { draft.name = e.target.value; });
  body.querySelector('#editPriceInput').addEventListener('input', e => {
    const v = Number(e.target.value);
    draft.price = v > 0 ? v : null;
  });
  body.querySelector('#styleThisItemBtn').addEventListener('click', () => styleThisPiece(item.id));
  body.querySelectorAll('#editCatChips .tag-chip').forEach(b => b.addEventListener('click', () => {
    draft.category = b.dataset.val;
    body.querySelectorAll('#editCatChips .tag-chip').forEach(x => x.classList.toggle('selected', x === b));
  }));
  body.querySelectorAll('#editWarmthChips [data-val]').forEach(b => b.addEventListener('click', () => {
    draft.warmth = b.dataset.val;
    body.querySelectorAll('#editWarmthChips [data-val]').forEach(x => x.classList.toggle('selected', x === b));
  }));
  body.querySelector('#editRainChip').addEventListener('click', e => {
    draft.rainSafe = !draft.rainSafe;
    e.currentTarget.classList.toggle('selected', draft.rainSafe);
  });
  body.querySelectorAll('#editFormalityChips .tag-chip').forEach(b => b.addEventListener('click', () => {
    draft.formality = Number(b.dataset.val);
    body.querySelectorAll('#editFormalityChips .tag-chip').forEach(x => x.classList.toggle('selected', x === b));
  }));
  body.querySelectorAll('#editColorChips .color-chip').forEach(b => b.addEventListener('click', () => {
    draft.color = b.dataset.val;
    body.querySelectorAll('#editColorChips .color-chip').forEach(x => x.classList.toggle('selected', x === b));
  }));

  body.querySelector('#saveEditItemBtn').addEventListener('click', async () => {
    const idx = state.items.findIndex(i => i.id === item.id);
    if (idx >= 0) state.items[idx] = draft;
    await DB.set('items', state.items);
    SUPA.upsertItems([draft]).catch(() => {});
    document.getElementById('editItemSheetBackdrop').classList.remove('open');
    generateAllThreeLooks(false);
    renderCloset(); renderToday();
    showToast('Garment updated');
  });

  body.querySelector('#deleteItemBtn').addEventListener('click', async () => {
    state.items = state.items.filter(i => i.id !== item.id);
    await DB.set('items', state.items);
    SUPA.deleteItem(item).catch(() => {});
    document.getElementById('editItemSheetBackdrop').classList.remove('open');
    generateAllThreeLooks(false);
    renderCloset(); renderToday();
    showToast('Garment removed');
  });

  document.getElementById('editItemSheetBackdrop').classList.add('open');
}

function renderSyncSheet() {
  const signedIn = SUPA.isSignedIn();
  const realCount = state.items.filter(i => !i.isDemo).length;
  const hasDemo = state.items.some(i => i.isDemo);
  document.getElementById('clearDemoBtn').style.display = hasDemo ? 'inline-flex' : 'none';
  document.getElementById('restoreDemoBtn').style.display = !hasDemo ? 'inline-flex' : 'none';
  document.getElementById('syncStatusBox').innerHTML = signedIn
    ? `<strong style="color:var(--sage);">● Synced · ${realCount} piece${realCount === 1 ? '' : 's'}</strong><br/><span style="color:var(--ink-muted);font-size:12px;">Your wardrobe stays synced automatically across your Pixel and iPad.</span>`
    : `<strong style="color:var(--ink-muted);">● Offline / Local Mode</strong><br/><span style="color:var(--ink-muted);font-size:12px;">Changes are stored locally on this device until connected.</span>`;
}

async function syncFromCloud() {
  if (!SUPA.isSignedIn()) return;
  try {
    const localUnsynced = state.items.filter(i => !i.isDemo && i.image && i.image.startsWith('data:'));
    for (let i = 0; i < localUnsynced.length; i++) localUnsynced[i] = await SUPA.uploadPhotoIfNeeded(localUnsynced[i]);
    if (localUnsynced.length) await SUPA.upsertItems(localUnsynced);

    const pulled = await SUPA.pullAll();
    if (pulled) {
      if (pulled.cloudItems.length) { state.items = pulled.cloudItems; await DB.set('items', state.items); }
      if (pulled.cloudLooks.length) { state.savedLooks = pulled.cloudLooks; await DB.set('savedLooks', state.savedLooks); }
      if (pulled.cloudLogs.length) { state.wearLog = pulled.cloudLogs; await DB.set('wearLog', state.wearLog); }
      if (pulled.cloudDailyToggles && pulled.cloudDailyToggles.date === todayDateKey()) {
        state.dailyToggles = pulled.cloudDailyToggles;
        await DB.set('dailyToggles', state.dailyToggles);
      }
      if (pulled.cloudCalendarUrl && pulled.cloudCalendarUrl !== state.calendarUrl) {
        state.calendarUrl = pulled.cloudCalendarUrl;
        await DB.set('calendarUrl', state.calendarUrl);
        refreshCalendarEvents(true);
      }
      if (pulled.cloudWishlist && pulled.cloudWishlist.length) {
        state.wishlist = pulled.cloudWishlist;
        await DB.set('wishlist', state.wishlist);
      }
      if (pulled.cloudDismissedRecs && pulled.cloudDismissedRecs.length) {
        state.dismissedRecs = pulled.cloudDismissedRecs;
        await DB.set('dismissedRecs', state.dismissedRecs);
      }
      generateAllThreeLooks(false);
      renderMasthead(); renderToday(); renderCloset(); renderSaved(); renderSyncSheet();
      showToast(`Synced ${pulled.cloudItems.length} pieces`);
    }
  } catch (err) {
    showToast(err.message || 'Sync error');
  }
}

/* ==========================================================================
   NAVIGATION & WIRING
   ========================================================================== */
function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.view-section').forEach(s => s.classList.toggle('active', s.id === `view-${tab}`));
  if (tab === 'closet') renderCloset();
  if (tab === 'saved' || tab === 'worn') renderSaved();
  if (tab === 'additions') renderNextAdditions();
}

function wireEvents() {
  document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  // Next Additions mode toggle & Test Before You Buy Wishlist Sandbox
  document.querySelectorAll('#additionsModeToggle .view-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.additionsTab = btn.dataset.addTab;
      renderNextAdditions();
    });
  });

  const wishSheet = document.getElementById('wishlistSheetBackdrop');
  let wishDraft = { name: '', category: 'layer', color: 'olive', warmth: 'mid', formality: 2, rainSafe: false, price: null, image: null };

  const renderWishFormChips = () => {
    document.querySelectorAll('#wishCatChips .tag-chip').forEach(b => b.classList.toggle('selected', b.dataset.val === wishDraft.category));
    const wBox = document.getElementById('wishWarmthChips');
    wBox.innerHTML = [
      ...['light', 'mid', 'heavy'].map(w => `<button type="button" class="tag-chip ${wishDraft.warmth === w ? 'selected' : ''}" data-ww="${w}">${renderWarmthIcon(w)}</button>`),
      `<button type="button" class="tag-chip ${wishDraft.rainSafe ? 'selected' : ''}" id="wishRainToggle">Rain-Safe</button>`,
      ...[[1,'Casual'], [2,'Smart Casual'], [3,'Sharp']].map(([f, lbl]) => `<button type="button" class="tag-chip ${wishDraft.formality === f ? 'selected' : ''}" data-wf="${f}">${lbl}</button>`)
    ].join('');
    wBox.querySelectorAll('[data-ww]').forEach(b => b.addEventListener('click', () => { wishDraft.warmth = b.dataset.ww; renderWishFormChips(); }));
    wBox.querySelector('#wishRainToggle').addEventListener('click', () => { wishDraft.rainSafe = !wishDraft.rainSafe; renderWishFormChips(); });
    wBox.querySelectorAll('[data-wf]').forEach(b => b.addEventListener('click', () => { wishDraft.formality = Number(b.dataset.wf); renderWishFormChips(); }));

    const cBox = document.getElementById('wishColorChips');
    cBox.innerHTML = COLOR_PALETTE.map(c =>
      `<button type="button" class="color-chip ${wishDraft.color === c.id ? 'selected' : ''}" data-wc="${c.id}"><span class="swatch-dot" style="background:${c.hex};"></span>${c.name}</button>`
    ).join('');
    cBox.querySelectorAll('[data-wc]').forEach(b => b.addEventListener('click', () => { wishDraft.color = b.dataset.wc; renderWishFormChips(); }));
  };

  document.getElementById('openWishlistTestBtn').addEventListener('click', () => {
    wishDraft = { name: '', category: 'layer', color: 'olive', warmth: 'mid', formality: 2, rainSafe: false, price: null, image: null };
    document.getElementById('wishNameInput').value = '';
    document.getElementById('wishPriceInput').value = '';
    document.getElementById('wishPhotoPreview').innerHTML = '+ Photo';
    renderWishFormChips();
    wishSheet.classList.add('open');
  });
  document.getElementById('closeWishlistSheet').addEventListener('click', () => wishSheet.classList.remove('open'));
  document.querySelectorAll('#wishCatChips .tag-chip').forEach(b => b.addEventListener('click', () => {
    wishDraft.category = b.dataset.val;
    renderWishFormChips();
  }));
  document.getElementById('wishPhotoTrigger').addEventListener('click', () => document.getElementById('wishPhotoInput').click());
  document.getElementById('wishPhotoInput').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const parsed = await processUploadedPhoto(file);
      wishDraft.image = parsed.image;
      wishDraft.color = parsed.color;
      if (!document.getElementById('wishNameInput').value.trim()) {
        document.getElementById('wishNameInput').value = parsed.name;
      }
      document.getElementById('wishPhotoPreview').innerHTML = `<img src="${parsed.image}" alt="Preview" />`;
      renderWishFormChips();
    } catch {}
    e.target.value = '';
  });
  document.getElementById('runWishlistTestBtn').addEventListener('click', async () => {
    const name = document.getElementById('wishNameInput').value.trim() || `${(COLOR_MAP[wishDraft.color] || COLOR_PALETTE[0]).name} ${wishDraft.category}`;
    const priceVal = Number(document.getElementById('wishPriceInput').value);
    const entry = {
      id: 'wish-' + Date.now(),
      ...wishDraft,
      name,
      price: priceVal > 0 ? priceVal : null
    };
    state.wishlist.unshift(entry);
    state.additionsTab = 'wishlist';
    await DB.set('wishlist', state.wishlist);
    SUPA.upsertWishlist(entry).catch(() => {});
    wishSheet.classList.remove('open');
    renderNextAdditions();
    const ev = evaluateCandidateAgainstCloset(entry, state.items, state.wearLog);
    showToast(`Unlocks +${ev.marginalOutfits} outfits (${ev.passesThreeOutfitRule ? 'Passes' : 'Fails'} 3-Outfit Rule)`);
  });

  // Calendar sheet
  const calSheet = document.getElementById('calendarSheetBackdrop');
  const renderCalSheetEvents = () => {
    const box = document.getElementById('calendarEventsList');
    if (!state.calendarEvents.length) {
      box.innerHTML = `<div style="font-size:13px;color:var(--ink-muted);padding:10px 12px;background:var(--studio);border:1px solid var(--rule);border-radius:4px;">${state.calendarUrl ? 'No events found on your calendar for today.' : 'No calendar connected yet.'}</div>`;
    } else {
      box.innerHTML = state.calendarEvents.map(ev => `
        <div class="cal-event-item">
          <span>${escapeHtml(ev.summary)}</span>
          <span class="cal-event-time">${escapeHtml(ev.startLabel)}</span>
        </div>
      `).join('');
    }
  };
  document.getElementById('openCalendarBtn').addEventListener('click', () => {
    document.getElementById('calendarUrlInput').value = state.calendarUrl || '';
    renderCalSheetEvents();
    calSheet.classList.add('open');
  });
  document.getElementById('closeCalendarSheet').addEventListener('click', () => calSheet.classList.remove('open'));
  document.getElementById('saveCalendarBtn').addEventListener('click', async () => {
    const val = document.getElementById('calendarUrlInput').value.trim();
    state.calendarUrl = val;
    await DB.set('calendarUrl', val);
    SUPA.upsertCalendarUrl(val).catch(() => {});
    showToast('Syncing calendar…');
    await refreshCalendarEvents(true);
    renderCalSheetEvents();
    calSheet.classList.remove('open');
    showToast(state.calendarEvents.length ? `Found ${state.calendarEvents.length} event(s) today` : 'Calendar connected');
  });
  document.getElementById('clearCalendarBtn').addEventListener('click', async () => {
    state.calendarUrl = '';
    state.calendarEvents = [];
    await DB.set('calendarUrl', '');
    SUPA.upsertCalendarUrl('').catch(() => {});
    renderDayContextBar();
    generateAllThreeLooks(true);
    renderToday();
    calSheet.classList.remove('open');
    showToast('Calendar disconnected');
  });
  document.querySelectorAll('#closetCategoryTabs .occasion-tab').forEach(btn => btn.addEventListener('click', () => {
    state.closetFilter = btn.dataset.cat;
    state.closetSubFilter = 'all';
    state.expandedPile = null;
    renderCloset();
  }));
  document.querySelectorAll('#closetViewToggle .view-mode-btn').forEach(btn => btn.addEventListener('click', async () => {
    state.closetView = btn.dataset.mode;
    await DB.set('closetView', state.closetView);
    renderCloset();
  }));

  const fileInput = document.getElementById('photoFileInput');
  const openPicker = () => fileInput.click();
  document.getElementById('closetAddBtn').addEventListener('click', openPicker);
  document.getElementById('bannerUploadBtn').addEventListener('click', openPicker);
  document.getElementById('addMorePhotosBtn').addEventListener('click', openPicker);

  fileInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    showToast(`Scanning ${files.length} photo${files.length > 1 ? 's' : ''}…`);
    for (const f of files) { try { state.uploadQueue.push(await processUploadedPhoto(f)); } catch {} }
    fileInput.value = '';
    renderUploadQueue();
    document.getElementById('uploadSheetBackdrop').classList.add('open');
  });

  document.getElementById('closeUploadSheet').addEventListener('click', () => document.getElementById('uploadSheetBackdrop').classList.remove('open'));
  document.getElementById('saveUploadQueueBtn').addEventListener('click', async () => {
    if (!state.uploadQueue.length) return;
    const batch = [...state.uploadQueue];
    state.uploadQueue = [];
    document.getElementById('uploadSheetBackdrop').classList.remove('open');

    if (SUPA.isSignedIn()) {
      showToast(batch.length > 1 ? `Uploading ${batch.length} photos…` : 'Uploading photo…');
      for (let i = 0; i < batch.length; i++) {
        try { batch[i] = await SUPA.uploadPhotoIfNeeded(batch[i]); } catch {}
      }
      SUPA.upsertItems(batch).catch(() => {});
    }

    state.items = [...batch, ...state.items];
    await DB.set('items', state.items);
    generateAllThreeLooks(false);
    renderCloset(); renderToday();
    showToast(`Cataloged ${batch.length} piece${batch.length > 1 ? 's' : ''}`);
  });

  document.getElementById('closeEditSheet').addEventListener('click', () => document.getElementById('editItemSheetBackdrop').classList.remove('open'));

  document.getElementById('clearDemoBtn').addEventListener('click', async () => {
    state.items = state.items.filter(i => !i.isDemo);
    await DB.set('items', state.items);
    generateAllThreeLooks(false);
    renderCloset(); renderToday();
    showToast('Starter pieces cleared');
  });

  document.getElementById('restoreDemoBtn').addEventListener('click', async () => {
    const ids = new Set(state.items.map(i => i.id));
    state.items = [...state.items, ...DEMO_WARDROBE.filter(d => !ids.has(d.id))];
    await DB.set('items', state.items);
    generateAllThreeLooks(false);
    renderCloset(); renderToday();
    showToast('Starter capsule restored');
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ version: 1, items: state.items, savedLooks: state.savedLooks }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `atelier-archive-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
    showToast('Wardrobe exported');
  });

  const jsonInput = document.getElementById('jsonFileInput');
  document.getElementById('importJsonBtn').addEventListener('click', () => jsonInput.click());
  jsonInput.addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const imported = Array.isArray(parsed) ? parsed : parsed.items;
      if (!Array.isArray(imported)) throw new Error();
      state.items = imported;
      if (parsed.savedLooks) state.savedLooks = parsed.savedLooks;
      await DB.set('items', state.items);
      await DB.set('savedLooks', state.savedLooks);
      if (SUPA.isSignedIn()) SUPA.upsertItems(state.items).catch(() => {});
      generateAllThreeLooks(false);
      renderCloset(); renderToday(); renderSaved();
      showToast(`Imported ${imported.length} pieces`);
    } catch { showToast('Invalid JSON file'); }
    jsonInput.value = '';
  });

  // Swipe between Look 01 <-> 02 <-> 03 on Today spread
  const spreadEl = document.getElementById('editorialSpread');
  let touchStartX = 0, touchStartY = 0;
  spreadEl.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  spreadEl.addEventListener('touchend', (e) => {
    if (!e.changedTouches.length || state.looks.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 && state.activeLookIdx < state.looks.length - 1) {
        state.activeLookIdx++;
        renderToday();
      } else if (dx > 0 && state.activeLookIdx > 0) {
        state.activeLookIdx--;
        renderToday();
      }
    }
  }, { passive: true });

  // Sync sheet
  const syncSheet = document.getElementById('syncSheetBackdrop');
  document.getElementById('syncPillBtn').addEventListener('click', () => { renderSyncSheet(); syncSheet.classList.add('open'); });
  document.getElementById('closeSyncSheet').addEventListener('click', () => syncSheet.classList.remove('open'));
  document.getElementById('sbSyncNowBtn').addEventListener('click', syncFromCloud);

  // Weather sheet
  const weatherSheet = document.getElementById('weatherSheetBackdrop');
  const slider = document.getElementById('manualTempSlider');
  const readout = document.getElementById('manualTempReadout');
  let draftCond = state.weather.condition;

  document.getElementById('weatherPillBtn').addEventListener('click', () => {
    slider.value = state.weather.tempF;
    readout.textContent = formatTemp(Number(slider.value));
    draftCond = state.weather.condition;
    document.querySelectorAll('#manualConditionChips .tag-chip').forEach(c => c.classList.toggle('selected', c.dataset.cond === draftCond));
    weatherSheet.classList.add('open');
  });
  document.getElementById('closeWeatherSheet').addEventListener('click', () => weatherSheet.classList.remove('open'));
  slider.addEventListener('input', () => { readout.textContent = formatTemp(Number(slider.value)); });
  document.querySelectorAll('#manualConditionChips .tag-chip').forEach(chip => chip.addEventListener('click', () => {
    draftCond = chip.dataset.cond;
    document.querySelectorAll('#manualConditionChips .tag-chip').forEach(c => c.classList.toggle('selected', c === chip));
  }));

  document.getElementById('toggleUnitBtn').addEventListener('click', async () => {
    state.unit = state.unit === 'F' ? 'C' : 'F';
    await DB.set('unit', state.unit);
    readout.textContent = formatTemp(Number(slider.value));
    renderMasthead(); renderToday();
  });

  document.getElementById('applyManualWeatherBtn').addEventListener('click', async () => {
    state.weather = { tempF: Number(slider.value), condition: draftCond, city: 'Manual', isManual: true, updatedAt: Date.now() };
    await DB.set('weather', state.weather);
    weatherSheet.classList.remove('open');
    generateAllThreeLooks(true);
    renderMasthead(); renderToday();
    showToast(`Forecast set to ${formatTemp(state.weather.tempF)}`);
  });

  document.getElementById('useGpsBtn').addEventListener('click', () => {
    if (!navigator.geolocation) { showToast('Geolocation unavailable — use slider'); return; }
    showToast('Fetching live forecast…');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          state.weather = await fetchLiveWeather(pos.coords.latitude, pos.coords.longitude, 'Local');
          await DB.set('weather', state.weather);
          weatherSheet.classList.remove('open');
          generateAllThreeLooks(true);
          renderMasthead(); renderToday();
          showToast(`Live: ${formatTemp(state.weather.tempF)}`);
        } catch { showToast('Live weather offline — use manual override'); }
      },
      () => showToast('Location declined — search city or use slider')
    );
  });

  const resultsBox = document.getElementById('citySearchResults');
  const runCitySearch = async () => {
    const q = document.getElementById('citySearchInput').value.trim();
    if (!q) return;
    try {
      const results = await searchCities(q);
      resultsBox.style.display = 'block';
      if (!results.length) { resultsBox.innerHTML = `<div class="search-result-item">No cities found</div>`; return; }
      resultsBox.innerHTML = results.map((r, i) => `
        <div class="search-result-item" data-city-idx="${i}">
          ${escapeHtml(r.name)}${r.admin1 ? ', ' + escapeHtml(r.admin1) : ''} (${escapeHtml(r.country_code || '')})
        </div>
      `).join('');
      resultsBox.querySelectorAll('[data-city-idx]').forEach(el => {
        el.addEventListener('click', async () => {
          const r = results[Number(el.dataset.cityIdx)];
          try {
            state.weather = await fetchLiveWeather(r.latitude, r.longitude, r.name);
            await DB.set('weather', state.weather);
            resultsBox.style.display = 'none';
            weatherSheet.classList.remove('open');
            generateAllThreeLooks(true);
            renderMasthead(); renderToday();
            showToast(`${r.name}: ${formatTemp(state.weather.tempF)}`);
          } catch { showToast('Could not fetch city weather'); }
        });
      });
    } catch { showToast('City search unavailable offline'); }
  };
  document.getElementById('citySearchBtn').addEventListener('click', runCitySearch);
  document.getElementById('citySearchInput').addEventListener('keydown', e => { if (e.key === 'Enter') runCitySearch(); });

  ['wishlistSheetBackdrop', 'calendarSheetBackdrop', 'syncSheetBackdrop', 'weatherSheetBackdrop', 'uploadSheetBackdrop', 'editItemSheetBackdrop'].forEach(id => {
    document.getElementById(id).addEventListener('click', (e) => { if (e.target.id === id) e.target.classList.remove('open'); });
  });
}

async function init() {
  await SUPA.loadConfig();
  const savedItems = await DB.get('items', null);
  state.items = savedItems && savedItems.length ? savedItems : [...DEMO_WARDROBE];
  state.savedLooks = await DB.get('savedLooks', []);
  state.wearLog = await DB.get('wearLog', []);
  state.unit = await DB.get('unit', 'F');
  state.closetView = await DB.get('closetView', 'wardrobe');
  state.calendarUrl = await DB.get('calendarUrl', '');
  state.wishlist = await DB.get('wishlist', []);
  state.dismissedRecs = await DB.get('dismissedRecs', []);
  const savedWeather = await DB.get('weather', null);
  if (savedWeather) state.weather = savedWeather;
  const savedToggles = await DB.get('dailyToggles', null);
  if (savedToggles && savedToggles.date === todayDateKey()) {
    state.dailyToggles = savedToggles;
  }

  wireEvents();
  generateAllThreeLooks(false);
  renderMasthead();
  renderToday();

  if (SUPA.isSignedIn()) syncFromCloud();
  if (state.calendarUrl) refreshCalendarEvents(true);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

init();

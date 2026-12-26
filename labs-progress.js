/* Shared progress for the interactive labs: what you've explored, XP, ranks, badges and toasts.
   Saved in this browser only (localStorage). Nothing is sent anywhere. */
(function () {
  'use strict';
  const KEY = window.SITE_CONFIG.progressKey;
  const ICON = {"sparkles": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /> <path d=\"M20 2v4\" /> <path d=\"M22 4h-4\" /> <circle cx=\"4\" cy=\"20\" r=\"2\" /></svg>", "map": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" /></svg>", "route": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15\" /> <circle cx=\"18\" cy=\"19\" r=\"3\" /> <circle cx=\"6\" cy=\"5\" r=\"3\" /></svg>", "gem": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M10.5 3 8 9l4 13 4-13-2.5-6\" /> <path d=\"M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z\" /> <path d=\"M2 9h20\" /></svg>", "repeat": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m17 2 4 4-4 4\" /> <path d=\"M3 11v-1a4 4 0 0 1 4-4h14\" /> <path d=\"m7 22-4-4 4-4\" /> <path d=\"M21 13v1a4 4 0 0 1-4 4H3\" /></svg>", "shield-check": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" /></svg>", "crown": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" /></svg>", "wrench": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\" /></svg>", "scan-eye": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /> <circle cx=\"12\" cy=\"12\" r=\"1\" /> <path d=\"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0\" /></svg>", "layers": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /> <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /> <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" /></svg>", "award": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526\" /> <circle cx=\"12\" cy=\"8\" r=\"6\" /></svg>", "trophy": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\" /> <path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\" /> <path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\" /> <path d=\"M4 22h16\" /> <path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\" /> <path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\" /></svg>", "factory": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 16h.01\" /> <path d=\"M16 16h.01\" /> <path d=\"M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z\" /> <path d=\"M8 16h.01\" /></svg>", "languages": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m5 8 6 6\" /> <path d=\"m4 14 6-6 2-3\" /> <path d=\"M2 5h12\" /> <path d=\"M7 2h1\" /> <path d=\"m22 22-5-10-5 10\" /> <path d=\"M14 18h6\" /></svg>"};
  const ic = (n, c) => (ICON[n] || '').replace('<svg ', '<svg class="' + (c || 'lp-i') + '" ');

  const BADGES = [
    { id: 'first',       name: 'First contact',          desc: 'Inspect your first component.',                                    icon: 'sparkles' },
    { id: 'map-vehicle', name: 'Cartographer: vehicle',  desc: 'Explore every element of the vehicle overview.',                    icon: 'map' },
    { id: 'map-replay',  name: 'Cartographer: replay',   desc: 'Explore every element of the replay adapter diagram.',              icon: 'map' },
    { id: 'map-gateway', name: 'Cartographer: gateway',  desc: 'Explore every element of the gateway diagram.',                     icon: 'map' },
    { id: 'tracer',      name: 'Packet tracer',          desc: 'Complete a trace mission.',                                         icon: 'route' },
    { id: 'flawless',    name: 'Flawless',               desc: 'Finish a mission with no mistakes and no hints.',                   icon: 'gem' },
    { id: 'replayer',    name: 'Replay engineer',        desc: 'Complete every replay adapter mission.',                            icon: 'repeat' },
    { id: 'gatekeeper',  name: 'Gatekeeper',             desc: 'Complete every gateway mission.',                                   icon: 'shield-check' },
    { id: 'architect',   name: 'Systems architect',      desc: 'Complete every mission.',                                           icon: 'crown' },
    { id: 'mechanic',    name: 'Under the hood',         desc: 'Inspect 15 parts on the 3D car.',                                   icon: 'wrench' },
    { id: 'surface',     name: 'Attack surface spotter', desc: 'Inspect all six ways in on the 3D car.',                            icon: 'scan-eye' },
    { id: 'deepdive',    name: 'Deep dive',              desc: 'Open a component diagram straight from the 3D car.',                icon: 'layers' },
    { id: 'floor',       name: 'Floor walker',           desc: 'Inspect every machine on the factory floor.',                       icon: 'factory' },
    { id: 'polyglot',    name: 'Protocol polyglot',      desc: 'Inspect a connection of each of the five factory protocols.',      icon: 'languages' }
  ];
  const RANKS = [[0, 'Observer'], [60, 'Analyst'], [160, 'Reverse engineer'], [300, 'Architect']];

  const blank = () => ({ xp: 0, seen: {}, missions: {}, badges: {} });
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s.xp === 'number') return Object.assign(blank(), s); } catch (e) {}
    return blank();
  }
  let st = load();
  const subs = new Set();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    subs.forEach(f => { try { f(st); } catch (e) {} });
  }

  function rank(xp) {
    if (xp == null) xp = st.xp;
    let i = 0; RANKS.forEach((r, k) => { if (xp >= r[0]) i = k; });
    const nx = RANKS[i + 1];
    return { name: RANKS[i][1], level: i + 1, min: RANKS[i][0], next: nx ? nx[0] : null, nextName: nx ? nx[1] : null };
  }
  let lastLevel = rank().level;
  function checkRank() { const r = rank(); if (r.level > lastLevel) toast(ic('award', 'lp-ti') + '<span><small>Rank up</small><b>' + r.name + '</b></span>', 'badge'); lastLevel = r.level; }

  /* ---------- toasts ---------- */
  let box = null;
  function toast(html, kind) {
    if (!box) { box = document.createElement('div'); box.className = 'lp-toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'lp-toast lp-' + (kind || 'info');
    t.innerHTML = html;
    box.appendChild(t);
    requestAnimationFrame(() => t.classList.add('on'));
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, kind === 'badge' ? 4200 : 2600);
  }

  /* ---------- actions ---------- */
  function award(n, reason) {
    if (!n) return;
    st.xp += n; save();
    toast(ic('sparkles', 'lp-ti') + '<span><b>+' + n + ' XP</b>' + (reason ? ' · ' + reason : '') + '</span>', 'xp');
    checkRank();
  }
  let pend = { n: 0, xp: 0, t: 0 };
  function discover(scope, id, xp) {
    if (xp == null) xp = 5;
    const s = st.seen[scope] || (st.seen[scope] = []);
    if (s.includes(id)) return false;
    s.push(id); st.xp += xp; save();
    pend.n++; pend.xp += xp; clearTimeout(pend.t);
    pend.t = setTimeout(() => {
      toast(ic('sparkles', 'lp-ti') + '<span><b>+' + pend.xp + ' XP</b> · ' + pend.n + ' new ' + (pend.n > 1 ? 'finds' : 'find') + '</span>', 'xp');
      pend = { n: 0, xp: 0, t: 0 }; checkRank();
    }, 900);
    badge('first');
    return true;
  }
  function badge(id) {
    if (st.badges[id]) return false;
    const b = BADGES.find(x => x.id === id); if (!b) return false;
    st.badges[id] = Date.now(); save();
    toast('<span class="lp-bi">' + ic(b.icon, 'lp-ti') + '</span><span><small>Badge unlocked</small><b>' + b.name + '</b></span>', 'badge');
    return true;
  }
  function completeMission(id, perfect) {
    const m = st.missions[id];
    st.missions[id] = { done: true, perfect: !!(perfect || (m && m.perfect)) };
    save();
  }
  function reset() { st = blank(); lastLevel = 1; save(); }

  /* ---------- the rank chip ---------- */
  function mountHud(el, opt) {
    if (!el) return;
    opt = opt || {};
    const tag = opt.href ? 'a' : 'button';
    const hud = document.createElement(tag);
    hud.className = 'lp-hud';
    if (opt.href) hud.href = opt.href; else hud.type = 'button';
    if (opt.onClick) hud.addEventListener('click', opt.onClick);
    el.appendChild(hud);
    const draw = () => {
      const r = rank(), got = Object.keys(st.badges).length;
      const pct = r.next ? Math.round((st.xp - r.min) / (r.next - r.min) * 100) : 100;
      hud.innerHTML = '<span class="lp-hud-ic">' + ic('trophy', 'lp-i') + '</span><span class="lp-hud-txt"><b>' + r.name + '</b><span class="lp-bar"><i style="width:' + pct + '%"></i></span></span><span class="lp-hud-xp">' + st.xp + ' XP · ' + got + '/' + BADGES.length + '</span>';
      hud.setAttribute('aria-label', 'Lab rank ' + r.name + ', ' + st.xp + ' XP, ' + got + ' of ' + BADGES.length + ' badges' + (r.next ? ', ' + (r.next - st.xp) + ' XP to ' + r.nextName : '') + '. ' + (opt.label || 'Open missions and badges'));
      hud.title = r.next ? (r.next - st.xp) + ' XP to ' + r.nextName : 'Top rank reached';
    };
    draw(); subs.add(draw);
  }

  window.addEventListener('storage', e => { if (e.key === KEY) { st = load(); lastLevel = rank().level; subs.forEach(f => f(st)); } });

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `
.lp-i{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.lp-ti{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.lp-toasts{position:fixed;right:16px;bottom:16px;z-index:100;display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none;max-width:calc(100vw - 32px)}
.lp-toast{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;background:#121d29;border:1px solid #314656;color:#e9f0f5;font:500 14px/1.35 Manrope,system-ui,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.45);opacity:0;transform:translateY(8px);transition:opacity .22s,transform .22s}
.lp-toast.on{opacity:1;transform:none}
.lp-toast small{display:block;font:500 11px/1.3 'DM Mono',monospace;letter-spacing:.06em;text-transform:uppercase;color:#f0cf9c}
.lp-toast b{font-weight:700}
.lp-xp .lp-ti{color:#54ddce}
.lp-badge{border-color:rgba(240,207,156,.55);padding:12px 16px 12px 12px}
.lp-badge .lp-bi,.lp-badge>.lp-ti{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:rgba(240,207,156,.14);color:#f0cf9c}
.lp-badge>.lp-ti{padding:8px}
.lp-badge .lp-bi .lp-ti{width:20px;height:20px}
.lp-hud{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:4px 14px 4px 6px;border:1px solid #314656;border-radius:999px;background:#0d151f;color:#e9f0f5;font:500 13px/1.2 Manrope,system-ui,sans-serif;cursor:pointer;text-decoration:none;transition:border-color .16s}
.lp-hud:hover{border-color:#f0cf9c}
.lp-hud-ic{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(240,207,156,.12);color:#f0cf9c}
.lp-hud-txt{display:flex;flex-direction:column;gap:5px;min-width:96px}
.lp-hud-txt b{font-size:13.5px}
.lp-bar{display:block;height:4px;border-radius:4px;background:#243442;overflow:hidden}
.lp-bar i{display:block;height:100%;background:linear-gradient(90deg,#54ddce,#cbef8a);border-radius:4px;transition:width .4s}
.lp-hud-xp{font:500 12px 'DM Mono',monospace;color:#9aaab8;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.lp-toast,.lp-bar i{transition:none}}
`;
  document.head.appendChild(css);

  window.LabsProgress = {
    BADGES, RANKS, state: () => st, rank, award, discover, badge, completeMission, reset, toast, mountHud,
    seen: scope => (st.seen[scope] || []).slice(),
    has: id => !!st.badges[id],
    mission: id => st.missions[id],
    onChange: f => { subs.add(f); return () => subs.delete(f); }
  };
})();

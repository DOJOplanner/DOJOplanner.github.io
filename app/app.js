/* DOJO Planner – schermen */
(function () {
  'use strict';
  const L = window.Logic;
  const VERSIE = '3.12';
  // Als losse app geopend (snelkoppeling, zonder adresbalk): altijd schermvullend
  try { if (window.innerWidth > 900 && window.outerWidth < screen.availWidth - 8 || window.outerHeight < screen.availHeight - 8) { window.moveTo(screen.availLeft || 0, screen.availTop || 0); window.resizeTo(screen.availWidth, screen.availHeight); } } catch (e) {}
  const KEY = 'dojo-planner-v1';

  // ---------- hulpjes ----------
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const uid = p => (p || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const P = {
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.9.2 5 2.6 5 5.8"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/>',
    calg: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M8 13h2M12 13h2M16 13h1M8 17h2M12 17h2"/>',
    clip: '<path d="M9 4h6M9 4a1 1 0 0 0-1 1v1h8V5a1 1 0 0 0-1-1M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><path d="m9 14 2 2 4-4"/>',
    arch: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M8 7h8"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/>',
    dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    down: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', up: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
    chev: '<path d="m6 9 6 6 6-6"/>', chevr: '<path d="m9 6 6 6-6 6"/>', db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    minus: '<path d="M6 12h12"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'
  };
  const ic = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const LOGO_SVG = '<svg width="30" height="30" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="16" fill="#E3F3E9"/><rect x="12" y="15" width="40" height="36" rx="7" fill="#fff" stroke="#2F6F4A" stroke-width="3"/><path d="M12 25h40" stroke="#2F6F4A" stroke-width="3"/><path d="M22 10v9M42 10v9" stroke="#2F6F4A" stroke-width="3.2" stroke-linecap="round"/><path d="M24 45c0-8 5-13 15-14-.5 9-5 14-12 14z" fill="#5BAE7C"/></svg>';
  const TYPE_ICON = { Basisstof: 'book', Herhaling: 'repeat', Practicum: 'flask', Overig: 'dots' };

  // ---------- opslag (lokaal in de browser) ----------
  const Store = {
    ok: true,
    load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { this.ok = false; return null; } },
    save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); this.ok = true; } catch (e) { this.ok = false; } }
  };

  // ---------- staat ----------
  let state, M, rev = 0, cacheRev = -1, cache = null;
  let nowOverride = null; // alleen voor testen
  const now = () => nowOverride ? new Date(nowOverride) : new Date();
  const ui = { view: 'week', week: null, modal: null, datePop: null, tw: null, twCohort: null, twOpen: {}, arch: 'week', archWeek: null, archCluster: null, archType: '', inst: 'jaar', roosterId: null, methodeOpen: null, methodeBsOpen: {}, toast: null };

  function migrate(s) {
    if (s.ingesteld === undefined) s.ingesteld = true; // bestaande planner: geen startwizard
    const d = L.legeState(L.today(now()));
    Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
    ['lessen', 'termen', 'notities', 'blokken', 'dagen', 'dagUit', 'reeksen'].forEach(k => { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
    s.clusters.instap = s.clusters.instap || {};
    // v1.2 had een optie 'alle stof gedaan' (start '*'): die klopte niet en is vervallen
    Object.keys(s.clusters.instap).forEach(c => { const x = s.clusters.instap[c]; if (x && x.start === '*') { delete x.start; x.gedaan = []; if (!x.herh || !Object.keys(x.herh).length) delete s.clusters.instap[c]; } }); s.clusters.overig = s.clusters.overig || [];
    s.jaar.eigenDagen = s.jaar.eigenDagen || [];
    // v3.3: een instapstand hoort bij de toetsweek waarvoor hij gezet is (schone lei per periode).
    // Oude instapstanden zonder koppeling horen bij de eerstvolgende toetsweek.
    const vtw = L.volgendeToetsweek(s, now());
    if (vtw) Object.keys(s.clusters.instap).forEach(c => { const x = s.clusters.instap[c]; if (x && !x.tw) x.tw = vtw.id; });
    return s;
  }
  function methodeData() { return state.methode || window.METHODE; }
  let vorige = null; // momentopname voor tijdstempels per wijziging (synchroniseren)
  function commit(opts) {
    rev++; const nu = new Date().toISOString(); state.gewijzigd = nu;
    if (window.Sync) { Sync.api.stamp(vorige, state, nu); vorige = clone(state); }
    Store.save(state);
    if (window.Sync) Sync.gewijzigd();
    if (!opts || opts.render !== false) render();
  }
  function derived() {
    if (cacheRev !== rev) { const lessen = L.alleLessen(state); cache = { lessen, idx: L.bsIndex(lessen) }; cacheRev = rev; }
    return cache;
  }
  function toast(t) { ui.toast = t; renderToast(); clearTimeout(toast.tm); toast.tm = setTimeout(() => { ui.toast = null; renderToast(); }, 2600); }
  function renderToast() { let el = document.getElementById('toast'); if (!ui.toast) { if (el) el.remove(); return; } if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = ui.toast; }

  // ---------- opmaak ----------
  function clColor(c) { return L.kleur(state, c); }
  function mix(a, b, t) { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  // bi3 is al de lichtste tint; de andere clusters worden extra verzacht zodat ze binnen een cohort dicht bij elkaar liggen
  function zacht(k, cluster) { const t = /bi3$/i.test(cluster || '') ? 0.4 : 0.62; return { fill: mix(k[0], '#FFFFFF', t), rand: mix(k[0], k[1], 0.38) }; }
  function bsLabel(id) { const b = M.bs[id]; return b ? b.code + ' ' + b.titel : id.replace(/^[a-z]+\d-/, '') + ' (niet meer in methode)'; }
  function rangeText(ma, n) {
    const a = L.toDate(ma), e = L.toDate(L.addDays(ma, n));
    if (a.getMonth() === e.getMonth()) return a.getDate() + ' – ' + e.getDate() + ' ' + L.MAANDEN[e.getMonth()] + ' ' + e.getFullYear();
    if (a.getFullYear() === e.getFullYear()) return a.getDate() + ' ' + L.MAANDEN[a.getMonth()] + ' – ' + e.getDate() + ' ' + L.MAANDEN[e.getMonth()] + ' ' + e.getFullYear();
    return a.getDate() + ' ' + L.MAANDEN_KORT[a.getMonth()] + ' ' + a.getFullYear() + ' – ' + e.getDate() + ' ' + L.MAANDEN_KORT[e.getMonth()] + ' ' + e.getFullYear();
  }
  function periodText(van, tot) { return (!tot || tot === van) ? L.fmtKort(van) : L.fmtKort(van) + ' t/m ' + L.fmtKort(tot); }
  function twRange(tw) { const a = L.toDate(tw.van), b = L.toDate(tw.tot); return L.DAGEN_KORT[L.weekday(tw.van)] + ' ' + a.getDate() + (a.getMonth() !== b.getMonth() ? ' ' + L.MAANDEN_KORT[a.getMonth()] : '') + ' – ' + L.DAGEN_KORT[L.weekday(tw.tot)] + ' ' + b.getDate() + ' ' + L.MAANDEN_KORT[b.getMonth()]; }
  function lesDatum(lesId) { return lesId.slice(0, 10); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function stofSamenvatting(ids) {
    const per = {};
    ids.forEach(id => { const b = M.bs[id]; if (b) (per[b.themaKey] = per[b.themaKey] || []).push(b); });
    return Object.keys(per).sort((a, b) => M.themas[a].nr - M.themas[b].nr).map(tk => {
      const t = M.themas[tk], sel = per[tk].sort((a, b) => a.nr - b.nr);
      if (sel.length === t.bs.length) return 'T' + t.nr;
      const parts = []; let s = sel[0], p = sel[0];
      for (let i = 1; i <= sel.length; i++) { const c = sel[i]; if (c && c.nr === p.nr + 1) { p = c; continue; } parts.push(s === p ? s.code : s.code + '–' + p.code); s = p = c; }
      return parts.join(', ');
    }).join(', ') || '–';
  }

  // =========================================================
  // SYNCHRONISEREN (privé GitHub-opslagplek)
  // =========================================================
  const syncAan = () => !!(window.Sync && Sync.beschikbaar);
  function tijdKort(iso) { const d = new Date(iso); const t = L.today(now()); const dag = L.iso(d) === t ? '' : d.getDate() + ' ' + L.MAANDEN_KORT[d.getMonth()] + ' '; return dag + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function syncTekst() {
    const s = Sync.status;
    if (s === 'aanmelden') return { kl: 'warn', t: Sync.melding ? 'Nieuwe toegangscode nodig' : 'Niet gesynchroniseerd' };
    if (s === 'bezig') return { kl: 'bezig', t: 'Synchroniseren…' };
    if (s === 'keuze') return { kl: 'warn', t: 'Kies welke planning' };
    if (s === 'offline') return { kl: 'warn', t: 'Offline · wordt later bijgewerkt' };
    if (s === 'fout') return { kl: 'err', t: 'Synchroniseren mislukt' };
    if (s === 'ok') return { kl: 'ok', t: 'Bijgewerkt ' + (Sync.laatste ? tijdKort(Sync.laatste) : '') };
    return { kl: '', t: 'Synchroniseren' };
  }
  function syncChipHtml() {
    if (!syncAan()) return '';
    const x = syncTekst();
    return `<button type="button" class="syncchip ${x.kl}" data-a="syncOpen" title="Synchroniseren tussen laptop en telefoon"><i></i><span>${esc(x.t)}</span></button>`;
  }
  function renderSync() {
    document.querySelectorAll('#syncChip').forEach(el => { el.innerHTML = syncChipHtml(); });
    if (ui.modal && ui.modal.kind === 'sync') renderModal();
  }
  function syncModalHtml(m) {
    const x = syncTekst();
    const ingelogd = !!Sync.account;
    const form = `<label class="f">Toegangscode (token)<input class="inp" id="syToken" type="password" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
        <label class="f">Opslagplek <span class="small">(meestal niet nodig; bv. jouwnaam/dojo-data)</span><input class="inp" id="syRepo" value="${esc(m.repo != null ? m.repo : (Sync.repo || ''))}" placeholder="vanzelf gevonden" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
        ${m.fout ? `<div class="err">${esc(m.fout)}</div>` : ''}
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn pri" data-a="syncIn" ${m.bezig ? 'disabled' : ''}>${m.bezig ? 'Controleren…' : 'Verbinden'}</button></div>`;
    return `<div class="dialog" role="dialog" aria-modal="true" aria-label="Synchroniseren" style="max-width:480px"><div class="dhd"><div class="l"><h2>Synchroniseren</h2></div><button type="button" class="btn icon ghost" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div style="padding:18px 22px;display:flex;flex-direction:column;gap:12px">
        <div class="syncchip ${x.kl}" style="cursor:default;align-self:flex-start"><i></i><span>${esc(x.t)}</span></div>
        ${Sync.melding ? `<p style="margin:0">${esc(Sync.melding)}</p>` : ''}
        ${ingelogd && !m.nieuw ? `<p style="margin:0">Je planning wordt bewaard in je privé-opslagplek <b>${esc(Sync.repo)}</b> op GitHub, zodat laptop en telefoon gelijk lopen.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn pri" data-a="syncNu">Nu bijwerken</button><button type="button" class="btn" data-a="syncNieuw">Andere toegangscode</button><button type="button" class="btn danger" data-a="syncUit">Loskoppelen</button></div>`
        : `<p style="margin:0">Plak de toegangscode die je bij GitHub hebt gemaakt. Dat hoeft maar één keer per apparaat.</p>${form}`}
        <p class="small" style="margin:0">Ook zonder internet kun je gewoon verder. Je wijzigingen worden verstuurd zodra je weer online bent. Bij twee wijzigingen aan dezelfde les telt de nieuwste.</p>
      </div></div>`;
  }

  // =========================================================
  // STARTWIZARD (nieuwe gebruiker)
  // =========================================================
  const STAPPEN = [['welkom', 'Welkom'], ['jaar', 'Schooljaar'], ['clusters', 'Clusters'], ['rooster', 'Rooster'], ['klaar', 'Klaar']];
  function startView() {
    const st = ui.start || 'welkom'; const i = STAPPEN.findIndex(x => x[0] === st);
    const kop = `<div class="head"><div class="ttl"><span class="logo">${LOGO_SVG}</span><h1>DOJO Planner instellen</h1></div></div>
      ${i > 0 ? `<div class="subtabs wizsteps">${STAPPEN.slice(1).map((x, k) => `<button type="button" data-a="wizGa" data-v="${x[0]}" aria-pressed="${x[0] === st}">${k + 1}. ${x[1]}</button>`).join('')}</div>` : ''}`;
    const nav = (terug, verder, label) => `<div class="wiznav">${terug ? `<button type="button" class="btn" data-a="wizGa" data-v="${terug}">${ic('left', 's')}Terug</button>` : '<span></span>'}<button type="button" class="btn pri" data-a="${verder === 'klaar!' ? 'wizKlaar' : 'wizGa'}" data-v="${verder}">${label || 'Volgende'}${ic('right', 's')}</button></div>`;
    let body;
    if (st === 'welkom') {
      const mob = isMobiel();
      body = `<div class="panel" style="max-width:640px"><h2>Welkom!</h2>
        <p>DOJO Planner is een weekplanner voor je lessen: per les kies je de basisstof uit de methode, vink je vaktermen af en houd je bij hoe ver elk cluster is.</p>
        ${mob ? `<p><b>Gebruik je de planner al op je laptop?</b> Koppel dan deze telefoon, dan verschijnt je planning hier vanzelf.</p>
          <div style="display:flex;flex-direction:column;gap:10px"><button type="button" class="btn pri" data-a="syncOpen">Telefoon koppelen</button><button type="button" class="btn" data-a="wizGa" data-v="jaar">Toch hier een nieuwe planner instellen</button></div>
          <p class="small" style="margin-top:12px">Tip: het instellen gaat makkelijker op een laptop of computer.</p>`
        : `<p>In drie korte stappen stel je de planner in: schooljaar, clusters en je vaste rooster. Alles kun je later nog aanpassen bij Instellingen en Clusterplanning. Meer uitleg staat in de <a href="handleiding.html" target="_blank" rel="noopener">handleiding</a>.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button type="button" class="btn pri" data-a="wizGa" data-v="jaar">Nieuwe planner instellen${ic('right', 's')}</button></div>
          <p class="small" style="margin-top:16px">${syncAan() ? 'Gebruik je de planner al op een ander apparaat? <button type="button" class="linkbtn" data-a="syncOpen">Koppel dit apparaat</button>. ' : ''}Heb je een back-upbestand? <label class="linkbtn" style="position:relative;cursor:pointer">Back-up terugzetten<input type="file" accept=".json,application/json" id="backupFile" style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%"></label>.</p><div id="bMsg"></div>`}
      </div>`;
    } else if (st === 'jaar') body = instJaar() + nav('welkom', 'clusters');
    else if (st === 'clusters') body = instClusters().split('<div class="panel"><div class="ph2"><h2>Actieve clusters</h2>')[0] + `<div class="panel"><h2>Overige groepen</h2><p class="hint" style="margin:0">Heb je ook een mentoruur of andere groep zonder basisstoffen? Die voeg je later toe bij Clusterplanning.</p></div>` + nav('jaar', 'rooster');
    else if (st === 'rooster') body = instRooster() + nav('clusters', 'klaar');
    else {
      const n = state.clusters.actief.length; const nl = state.rooster[0] ? Object.values(state.rooster[0].slots).reduce((a, d) => a + Object.keys(d).length, 0) : 0;
      body = `<div class="panel" style="max-width:640px"><h2>Klaar om te beginnen</h2>
        <p>${plural(n, 'cluster', 'clusters')} aangevinkt en ${plural(nl, 'les', 'lessen')} per week in je rooster.</p>
        <p>Nog handig om te weten:</p><ul style="margin:0 0 6px;padding-left:20px;line-height:1.7"><li>Bij <b>Toetsweekplanning</b> vul je de data van de toetsweken en de toetsstof in.</li><li>Begin je halverwege het jaar? Zet bij <b>Clusterplanning</b> per cluster de <i>instapstand</i>.</li><li>Wil je de planner ook op je telefoon? Zie <b>Synchroniseren</b> links in het menu.</li></ul></div>` + nav('rooster', 'klaar!', 'Naar mijn weekplanner');
    }
    return kop + `<div class="stack">${body}</div>`;
  }
  function syncKeuzeHtml() {
    const k = Sync.keuze || {}; const g = k.remote && k.remote.gewijzigd ? new Date(k.remote.gewijzigd).toLocaleString('nl-NL') : 'onbekend';
    const n = st => Object.keys((st && st.lessen) || {}).length;
    return `<div class="dialog" role="dialog" aria-modal="true" aria-label="Welke planning?" style="max-width:520px"><div class="dhd"><div class="l"><h2>Welke planning wil je gebruiken?</h2></div></div>
      <div style="padding:18px 22px;display:flex;flex-direction:column;gap:12px">
        <p style="margin:0">In je opslagplek staat al een planning (laatst gewijzigd ${esc(g)}, ${plural(n(k.remote), 'ingevulde les', 'ingevulde lessen')}). Op dit apparaat staat ook een planning (${plural(n(state), 'ingevulde les', 'ingevulde lessen')}).</p>
        <button type="button" class="btn pri" data-a="syncKies" data-v="opslag" style="justify-content:flex-start;height:auto;padding:10px 14px;white-space:normal;text-align:left"><span><b>Planning uit de opslag gebruiken</b><br><span style="font-weight:400;opacity:.85">Aanbevolen. Wat nu op dit apparaat staat, wordt vervangen.</span></span></button>
        <button type="button" class="btn" data-a="syncKies" data-v="apparaat" style="justify-content:flex-start;height:auto;padding:10px 14px;white-space:normal;text-align:left"><span><b>Planning van dit apparaat gebruiken</b><br><span style="font-weight:400;color:var(--mute)">De planning in de opslag wordt vervangen door die van dit apparaat.</span></span></button>
        <button type="button" class="btn" data-a="syncKies" data-v="samen" style="justify-content:flex-start;height:auto;padding:10px 14px;white-space:normal;text-align:left"><span><b>Samenvoegen</b><br><span style="font-weight:400;color:var(--mute)">Beide houden. Bij dezelfde les wint de nieuwste wijziging.</span></span></button>
      </div></div>`;
  }

  // =========================================================
  // TELEFOON: één dag, swipen
  // =========================================================
  const isMobiel = () => window.innerWidth <= 760;
  function dagStap(d, r) {
    const wd = L.weekday(d), ma = L.mondayOf(d);
    if (r > 0) return wd >= 5 ? (wd === 5 ? L.addDays(ma, 5) : L.addDays(ma, 7)) : L.addDays(d, 1);
    return wd >= 6 ? L.addDays(ma, 4) : (wd === 1 ? L.addDays(ma, -2) : L.addDays(d, -1));
  }
  function mobielHtml() {
    const d = ui.dag, t = L.today(now()), ma = L.mondayOf(d), wd = L.weekday(d);
    const ro = ma < L.mondayOf(t);
    const details = ma >= L.addDays(L.mondayOf(t), -28);
    const dd = L.toDate(d);
    const titel = wd >= 6 ? 'Weekend' : L.DAGEN_LANG[wd].charAt(0).toUpperCase() + L.DAGEN_LANG[wd].slice(1) + ' ' + dd.getDate() + ' ' + L.MAANDEN[dd.getMonth()];
    const strip = [1, 2, 3, 4, 5, 6].map(i => { const x = L.addDays(ma, i - 1); const on = i === 6 ? wd >= 6 : x === d; const td = i === 6 ? (L.weekday(t) >= 6 && L.mondayOf(t) === ma) : x === t;
      return `<button type="button" data-a="dagGa" data-date="${x}" aria-pressed="${on}" class="${td ? 'td' : ''}"><span>${i === 6 ? 'wknd' : L.DAGEN_KORT[i]}</span><b>${L.toDate(x).getDate()}</b></button>`; }).join('');
    let body;
    if (wd >= 6) body = `<div class="week m1 wk">${weekendCol(ma, { ro })}</div>`;
    else {
      let startMin = 510, endMin = 970;
      blokkenOp(d).forEach(b => { if (b.start && b.eind) { startMin = Math.min(startMin, L.minutes(b.start)); endMin = Math.max(endMin, L.minutes(b.eind)); } });
      L.lessenOp(state, d).forEach(l => { startMin = Math.min(startMin, L.minutes(l.start)); endMin = Math.max(endMin, L.minutes(l.eind)); });
      startMin = Math.floor(startMin / 10) * 10; const zicht = Math.ceil(endMin / 10) * 10; endMin = Math.max(zicht, DAG_EINDE);
      const avail = Math.max(380, window.innerHeight - 200);
      const ppm = Math.min(2.2, Math.max(1.2, avail / (zicht - startMin)));
      const H = Math.round((endMin - startMin) * ppm); const y = m => Math.round((m - startMin) * ppm);
      const hours = []; for (let h = Math.ceil(startMin / 60); h * 60 <= endMin; h++) hours.push(h * 60);
      const nuDag = d === t && ['les', 'uit', 'toetsweek'].includes(L.dagInfo(state, t).type);
      const axis = `<div class="axis"><div style="height:58px"></div><div class="tl" style="height:${H}px"><span style="top:0">${L.hhmm(startMin)}</span>${hours.filter(m => m > startMin).map(m => `<span style="top:${y(m)}px">${L.hhmm(m)}</span>`).join('')}${nuDag ? nuAs({ s: startMin, ppm, H }) : ''}</div></div>`;
      const lines = `<div class="gridlines" style="top:58px;height:${H}px">${hours.filter(m => m > startMin).map(m => `<i style="top:${y(m)}px"></i>`).join('')}</div>`;
      body = `<div class="week m1">${axis}<div class="days">${lines}${dayCol(d, { y, ppm, H, ro, details, t, s: startMin })}</div></div>`;
    }
    return `<div class="mob"><header class="mhead">
        <div class="mrow"><span class="logo">${LOGO_SVG}</span><div class="mt"><small>Week ${L.isoWeek(ma)}${ro ? ' · alleen lezen' : ''}</small><b>${esc(titel)}</b></div>
          <span id="syncChip">${syncChipHtml()}</span></div>
        <div class="mrow2"><button type="button" class="btn icon" data-a="dagNav" data-d="-1" aria-label="Vorige dag">${ic('left', 's')}</button><div class="strip">${strip}</div><button type="button" class="btn icon" data-a="dagNav" data-d="1" aria-label="Volgende dag">${ic('right', 's')}</button></div>
        <div class="mrow3"><button type="button" class="btn" data-a="dagVandaag">Vandaag</button><label class="btn" style="position:relative">${ic('calg', 's')}Datum<input type="date" id="dagKies" value="${d}" aria-label="Ga naar datum" style="position:absolute;inset:0;opacity:0"></label><button type="button" class="btn" data-a="weekVooruit" aria-label="Volgende week" title="Volgende week">Week${ic('right', 's')}</button></div>${ui.hlTel ? hlTelChip() : ''}
      </header><main id="main">${body}<div class="mver">DOJO Planner versie ${VERSIE}</div></main></div>`;
  }

  // =========================================================
  // MENU
  // =========================================================
  function navHtml() {
    const item = (v, icn, t) => `<button type="button" data-a="nav" data-v="${v}" ${ui.view === v ? 'aria-current="page"' : ''}>${ic(icn)}${t}</button>`;
    return `<nav class="side" aria-label="Menu">
      <div class="brand"><span class="logo" style="background:none">${LOGO_SVG}</span>DOJO Planner</div>
      <div class="menu">${item('week', 'cal', 'Week')}${item('toets', 'clip', 'Toetsweekplanning')}${item('clusters', 'users', 'Clusterplanning')}${item('archief', 'arch', 'Archief')}${item('inst', 'gear', 'Instellingen')}</div>
      <div id="syncChip">${syncChipHtml()}</div>
      ${twBox()}
      ${backupHint()}
    </nav>`;
  }
  function backupHint() {
    const lb = state.laatsteBackup;
    const dagen = lb ? Math.floor((now() - new Date(lb)) / 86400000) : null;
    if (Store.ok && dagen !== null && dagen < 14) return '';
    const txt = !Store.ok ? 'Let op: deze browser bewaart je gegevens niet. Maak een back-up.' : (dagen === null ? 'Nog geen back-up gemaakt.' : 'Laatste back-up: ' + dagen + ' dagen geleden.');
    return `<div class="small" style="margin-top:auto;padding:0 8px">${esc(txt)} <button type="button" class="linkbtn" data-a="gotoBackup">Back-up maken</button></div>`;
  }
  function twBox() {
    const T = L.tellers(state, now(), derived());
    if (!T.tw) return `<div class="twbox"><h3>Toetsweek</h3><div class="sub">Nog geen toetsweekdata ingevuld.</div><div style="padding:0 0 8px"><button type="button" class="linkbtn" data-a="nav" data-v="toets">Naar Toetsweekplanning</button></div></div>`;
    const sub = T.bezig ? twRange(T.tw) + ' · nu bezig' : twRange(T.tw) + ' · nog ' + plural(T.lesweken, 'lesweek', 'lesweken');
    const rows = L.lesClusters(state).map(c => {
      const t = T.clusters[c]; const k = clColor(c);
      const pct = Math.round(100 * t.voortgang);
      return `<div class="twrow"><div class="top"><span class="nm"><span class="dot" style="background:${k[1]};opacity:.7"></span>${esc(c)}</span><span class="small">${plural(t.nieuw, 'les', 'lessen')} · ${t.bsTotaal ? t.bsTeDoen + ' BS' : '– BS'}</span></div>
        <div class="bar"><i style="width:${pct}%;background:${k[1]}"></i></div>${t.gereserveerd ? `<div class="small" style="margin-top:3px">Herhaling: ${t.herhGegeven} van ${t.gereserveerd} gegeven</div>` : ''}</div>`;
    }).join('');
    const geenStof = L.lesClusters(state).every(c => !T.clusters[c].bsTotaal && !T.clusters[c].gereserveerd);
    return `<div class="twbox"><h3>${esc(T.tw.naam)}</h3><div class="sub">${esc(sub)}</div>${rows}
      ${geenStof ? `<div class="small" style="padding:4px 0 6px">Nog geen stof gekozen. <button type="button" class="linkbtn" data-a="nav" data-v="toets">Stof kiezen</button></div>` : ''}
      <div class="twlegend">Lessen: voor nieuwe stof, tot de toetsweek (zonder herhaling, Practicum en Overig).<br>BS: basisstoffen nog te doen.<br>Balk: basisstoffen en herhaallessen samen.<br>Gedaan: de les is voorbij.</div></div>`;
  }

  // =========================================================
  // WEEKOVERZICHT
  // =========================================================
  function weekView() {
    const ma = ui.week, t = L.today(now());
    const ro = ma < L.mondayOf(t);
    return `<div class="head"><div class="ttl"><h1>Week ${L.isoWeek(ma)}</h1><span>${rangeText(ma, 4)}</span>${ro ? '<span class="ro-pill">Voorbij · alleen lezen</span>' : ''}</div>
      <div class="tools"><button type="button" class="btn icon" data-a="wk" data-d="-7" aria-label="Vorige week">${ic('left', 's')}</button><button type="button" class="btn icon" data-a="wk" data-d="7" aria-label="Volgende week">${ic('right', 's')}</button>
      <button type="button" class="btn" data-a="wkToday">Vandaag</button><button type="button" class="btn" data-a="datePop" aria-expanded="${!!ui.datePop}">${ic('calg', 's')}Datum kiezen</button>${ui.datePop ? datePopHtml() : ''}</div></div>
      ${weekGrid(ma, { ro, archief: false })}`;
  }

  // oplichten: lessen van één cluster. Pc: zolang de muis op een les staat.
  // Telefoon: les ingedrukt houden -> dat cluster licht op (alle dagen) tot je een les van dat cluster aantikt (andere clusters: les opent, oplichten blijft).
  function hlZet() {
    const main = document.getElementById('main'); if (!main) return;
    const doel = isMobiel() ? ui.hlTel : ui.hlHover;
    main.classList.toggle('hlaan', !!doel);
    main.querySelectorAll('.les').forEach(e => e.classList.toggle('hlon', !!doel && e.dataset.cl === doel));
  }

  function hlTelChip() {
    const k = clColor(ui.hlTel), z = zacht(k, ui.hlTel);
    return `<div class="hltel"><span class="hlchip" style="background:${z.fill};border-color:${z.rand}"><i style="background:${z.rand}"></i><b style="color:${k[1]}">${esc(ui.hlTel)}</b> licht op<button type="button" data-a="hlTelUit" aria-label="Niet meer oplichten">${ic('x', 's')}</button></span></div>`;
  }

  const DAG_EINDE = 18 * 60;
  function weekGrid(ma, opts) {
    const t = L.today(now());
    const dates = [0, 1, 2, 3, 4].map(i => L.addDays(ma, i));
    const detailGrens = L.addDays(L.mondayOf(t), -28);
    const details = ma >= detailGrens; // oudere weken: alleen overzicht
    // tijdas
    let startMin = 510, endMin = 970;
    dates.forEach(d => {
      blokkenOp(d).forEach(b => { if (b.start && b.eind) { startMin = Math.min(startMin, L.minutes(b.start)); endMin = Math.max(endMin, L.minutes(b.eind)); } });
      L.lessenOp(state, d).forEach(l => { startMin = Math.min(startMin, L.minutes(l.start)); endMin = Math.max(endMin, L.minutes(l.eind)); });
    });
    startMin = Math.floor(startMin / 10) * 10; endMin = Math.ceil(endMin / 10) * 10;
    // standaard in beeld tot het einde van de lessen (16:10); naar beneden scrollen tot 18:00 voor aantekeningen
    const zicht = endMin;
    endMin = Math.max(endMin, DAG_EINDE);
    const avail = Math.max(420, window.innerHeight - 190);
    const ppm = Math.min(1.9, Math.max(1.15, avail / (zicht - startMin)));
    const H = Math.round((endMin - startMin) * ppm);
    const y = m => Math.round((m - startMin) * ppm);
    const hours = []; for (let h = Math.ceil(startMin / 60); h * 60 <= endMin; h++) hours.push(h * 60);
    const nuDag = dates.includes(t) && ['les', 'uit', 'toetsweek'].includes(L.dagInfo(state, t).type);
    const axis = `<div class="axis"><div style="height:58px"></div><div class="tl" style="height:${H}px"><span style="top:0">${L.hhmm(startMin)}</span>${hours.filter(m => m > startMin).map(m => `<span style="top:${y(m)}px">${L.hhmm(m)}</span>`).join('')}${nuDag ? nuAs({ s: startMin, ppm, H }) : ''}</div></div>`;
    const lines = `<div class="gridlines" style="top:58px;height:${H}px">${hours.filter(m => m > startMin).map(m => `<i style="top:${y(m)}px"></i>`).join('')}</div>`;
    const cols = dates.map(d => dayCol(d, { y, ppm, H, ro: opts.ro, details, t, s: startMin })).join('');
    return `<div class="week">${axis}<div class="days">${lines}${cols}</div>${weekendCol(ma, opts)}</div>
      ${opts.archief ? `<p class="hint" style="margin-top:10px">Weken tot 4 weken terug: klik op een les om de details te zien (alleen lezen). Oudere weken: alleen het weekoverzicht, zonder details.</p>` : (!details ? '<p class="hint" style="margin-top:10px">Deze week is langer dan 4 weken geleden: alleen het weekoverzicht, zonder details.</p>' : '')}`;
  }

  // Tijdlijn "nu": rode lijn met bolletje op vandaag, achter de lessen; tijdlabel in de tijdas
  function nuMin() { const n = now(); return n.getHours() * 60 + n.getMinutes(); }
  function nuAs(g) { return `<div class="nupill" data-s="${g.s}" data-ppm="${g.ppm}" data-h="${g.H}"></div>`; }
  function nuZet() {
    const m = nuMin();
    document.querySelectorAll('.nulijn,.nupill').forEach(e => {
      const y = Math.round((m - +e.dataset.s) * +e.dataset.ppm), ok = y >= 0 && y <= +e.dataset.h;
      e.style.display = ok ? '' : 'none'; e.style.top = y + 'px';
      if (e.classList.contains('nupill')) {
        e.textContent = L.hhmm(m);
        e.parentNode.querySelectorAll('span').forEach(sp => { sp.style.visibility = ok && Math.abs(parseFloat(sp.style.top) - y) < 12 ? 'hidden' : ''; });
      }
    });
  }
  function dayCol(d, g) {
    const info = L.dagInfo(state, d);
    const isToday = d === g.t;
    const dd = L.toDate(d);
    const modusSeg = info.type === 'les' ? `<span style="display:inline-flex;align-items:center;gap:5px"><span class="seg" role="group" aria-label="Rooster ${L.DAGEN_KORT[L.weekday(d)]}">${[40, 50].map(m => `<button type="button" ${g.ro ? 'disabled' : ''} data-a="modus" data-date="${d}" data-m="${m}" aria-pressed="${info.modus === m}">${m}</button>`).join('')}</span>${info.aangepast ? '<span class="aang">aangepast</span>' : ''}</span>` : '';
    const uitKnop = g.ro ? '' : (info.type === 'les' ? `<button type="button" class="daguit" data-a="dagUit" data-date="${d}" title="Hele dag uitschakelen" aria-label="Hele dag uitschakelen">${ic('ban', 's')}</button>`
      : info.type === 'uit' ? `<button type="button" class="daguit on" data-a="dagUit" data-date="${d}" title="Dag weer inschakelen" aria-label="Dag weer inschakelen">${ic('ban', 's')}</button>` : '');
    const head = `<div class="dh"><div class="d1"><span class="wd">${L.DAGEN_KORT[L.weekday(d)]}</span><span class="dt ${isToday ? 'today' : ''}">${dd.getDate()} ${L.MAANDEN_KORT[dd.getMonth()]}</span>${uitKnop}</div>${modusSeg || (info.type === 'uit' ? '<span class="small">uitgeschakeld</span>' : '')}</div>`;
    let body = '';
    if (info.type === 'vakantie' || info.type === 'feestdag' || info.type === 'vrij' || info.type === 'buiten') {
      const v = info.vakantie;
      const sub = v ? periodText(v.van, v.tot) : (info.type === 'vrij' ? 'Vrije dag' : '');
      body = `<div class="dayfill ${info.type === 'vakantie' ? 'vak' : ''}"><b>${esc(info.label)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    } else if (info.type === 'toetsweek') {
      body = `<div class="twbanner">${esc(info.toetsweek.naam)}</div>` + blokkenHtml(d, info, g, 'Overig') + (g.ro ? '' : `<button type="button" class="twadd" data-a="newTwOv" data-date="${d}">${ic('plus', 's')} Overig</button>`);
    } else if (info.type === 'les') {
      body = pauzesHtml(info, g) + naSchoolHtml(d, info, g) + lesItemsHtml(d, info, g);
    } else if (info.type === 'uit') {
      const eind = L.minutes(L.lesTijden(info.modus, 8)[1]);
      const tag = g.ro ? 'div' : `button type="button" data-a="dagUit" data-date="${d}"`;
      body = `<${tag} class="uitdag" style="top:1px;height:${g.y(eind) - 3}px"><b>${esc(info.label)}</b><span>Hele dag uitgeschakeld${g.ro ? '' : ' · klik om te wijzigen'}</span></${g.ro ? 'div' : 'button'}>` + naSchoolHtml(d, info, g) + blokkenHtml(d, info, g, 'Opmerking');
    }
    const nowl = isToday && g.s !== undefined && (info.type === 'les' || info.type === 'uit' || info.type === 'toetsweek') ? `<div class="nulijn" data-s="${g.s}" data-ppm="${g.ppm}" data-h="${g.H}" aria-hidden="true"><i></i></div><div class="nulijn door" data-s="${g.s}" data-ppm="${g.ppm}" data-h="${g.H}" aria-hidden="true"></div>` : '';
    return `<div class="day">${head}<div class="dcol" style="height:${g.H}px">${body}${nowl}</div></div>`;
  }
  // ruimte na de lessen tot 18:00 voor aantekeningen (Opmerking met eigen tijden)
  function naSchoolHtml(d, info, g) {
    const a = L.minutes(L.lesTijden(info.modus, 8)[1]);
    if (a >= DAG_EINDE) return '';
    const st = `top:${g.y(a) + 4}px;height:${g.y(DAG_EINDE) - g.y(a) - 6}px`;
    return g.ro ? '' : `<button type="button" class="slot na" style="${st}" data-a="openNa" data-date="${d}" aria-label="Aantekening na schooltijd"><span class="plus">+ aantekening na schooltijd</span></button>`;
  }
  function pauzesHtml(info, g) {
    return L.PAUZES[info.modus].map(p => { const a = L.minutes(p[0]), b = L.minutes(p[1]); return `<div class="pauze" style="top:${g.y(a) + 1}px;height:${Math.max(6, g.y(b) - g.y(a) - 2)}px">${(b - a) * g.ppm > 14 ? 'pauze' : ''}</div>`; }).join('');
  }
  function blokTijden(b, info) {
    if (b.start && b.eind) return [b.start, b.eind];
    const t = L.lesTijden(info.modus, b.uur || 1); return t;
  }
  function blokkenHtml(d, info, g, kind) {
    const items = blokkenOp(d).filter(b => (b.kind || 'Opmerking') === kind).map(b => { const t = blokTijden(b, info); return { b, s: L.minutes(t[0]), e: L.minutes(t[1]) }; });
    L.lanes(items);
    return items.map(it => blokCard(it, g, info)).join('');
  }
  // Losse blokken van deze dag + vastgezette (wekelijkse) opmerkingen
  function reeksOp(rk, d) { return L.weekday(d) === rk.wd && d >= rk.van && (!rk.tot || d <= rk.tot) && (rk.skip || []).indexOf(d) < 0; }
  function blokkenOp(d) {
    const out = Object.values(state.blokken).filter(b => b.date === d);
    Object.values(state.reeksen || {}).forEach(rk => { if (reeksOp(rk, d)) out.push({ id: 'r:' + rk.id + ':' + d, reeks: rk.id, date: d, kind: 'Opmerking', tekst: rk.tekst, uur: rk.uur, start: rk.start, eind: rk.eind }); });
    return out;
  }
  function posStyle(it, g) {
    const top = g.y(it.s) + 1, h = Math.max(18, g.y(it.e) - g.y(it.s) - 3);
    const lanes = it.lanes || 1, lane = it.lane || 0;
    return { top, h, css: `top:${top}px;height:${h}px;left:calc(4px + (100% - 8px) * ${lane} / ${lanes});width:calc((100% - 8px) / ${lanes} - ${lanes > 1 ? 2 : 0}px)` };
  }
  function blokCard(it, g, info) {
    const b = it.b, p = posStyle(it, g);
    const ov = (b.kind || 'Opmerking') === 'Overig';
    const tijd = (b.start && b.eind) ? b.start + '–' + b.eind : '';
    const tag = g.ro ? 'div' : 'button type="button"';
    const endTag = g.ro ? 'div' : 'button';
    const lines = Math.max(1, Math.floor((p.h - 20 - (tijd ? 13 : 0)) / 14));
    return `<${tag} class="les ${ov ? 'ovblok' : 'opm'}" ${g.ro ? '' : `data-a="${ov ? 'openTwOv' : 'openOpm'}" data-id="${b.id}"`} style="${p.css}">
      <div class="l1"><span class="a">${ov ? '<span class="cl" style="color:#3E4652">Overig</span>' : `<span class="cl">${ic(b.reeks ? 'repeat' : 'note', 's')}Opmerking</span>`}</span></div>
      <div class="tx" style="-webkit-line-clamp:${lines};display:-webkit-box;-webkit-box-orient:vertical">${esc(b.tekst || '')}</div>${tijd && p.h > 44 ? `<div class="small">${tijd}</div>` : ''}</${endTag}>`;
  }

  function lesItemsHtml(d, info, g) {
    const lessen = L.lessenOp(state, d);
    const blokken = blokkenOp(d).filter(b => (b.kind || 'Opmerking') === 'Opmerking');
    const items = lessen.map(l => ({ l, s: L.minutes(l.start), e: L.minutes(l.eind) }))
      .concat(blokken.map(b => { const t = blokTijden(b, info); return { b, s: L.minutes(t[0]), e: L.minutes(t[1]) }; }));
    L.lanes(items);
    const bezet = new Set(); lessen.forEach(l => bezet.add(l.uur)); blokken.forEach(b => { if (!b.start && b.uur) bezet.add(b.uur); });
    let html = '';
    L.UREN.forEach(u => {
      if (bezet.has(u)) return;
      const tt = L.lesTijden(info.modus, u); const a = L.minutes(tt[0]), e = L.minutes(tt[1]);
      // verberg leeg uur als een opmerking met afwijkende tijd het overlapt
      if (blokken.some(b => b.start && L.minutes(b.start) < e && L.minutes(b.eind) > a)) return;
      const st = `top:${g.y(a) + 1}px;height:${g.y(e) - g.y(a) - 3}px`;
      html += g.ro ? `<div class="slot" style="${st}">${u}</div>` : `<button type="button" class="slot" style="${st}" data-a="openLeeg" data-date="${d}" data-uur="${u}" aria-label="Leeg ${u}e uur, ${tt[0]}"><span>${u}</span> <span class="plus">· toevoegen</span></button>`;
    });
    items.forEach(it => { html += it.l ? lesCard(it, g) : blokCard(it, g, info); });
    return html;
  }

  function lesInhoud(l, maxLines) {
    const r = l.rec;
    if (!r || !r.type) return "";
    let txt;
    if (r.type === 'Basisstof') txt = (r.bs || []).map(id => esc(bsLabel(id))).join(' · ');
    else if (r.type === 'Herhaling') { const th = M.themas[r.thema]; txt = `<b>Herhaling</b>${th ? ' · T' + th.nr + ' ' + esc(th.titel) : ''}`; }
    else txt = `<b>${esc(r.type)}</b>${r.tekst ? ' · ' + esc(r.tekst) : ''}`;
    return txt;
  }
  function lesCard(it, g) {
    const l = it.l, p = posStyle(it, g), k = clColor(l.cluster);
    const gevuld = L.isGevuld(l), uit = L.isUit(l);
    const leeg = !gevuld && !uit && !l.overig;
    const z = zacht(k, l.cluster); const bg = `background:${z.fill};border-left:3px solid ${z.rand}`;
    const klik = !(g.ro && !g.details);
    const tag = klik ? `button type="button" data-a="openLes" data-id="${l.id}"` : 'div';
    const endTag = klik ? 'button' : 'div';
    const voorbij = L.isVoorbij(l, now());
    const vink = voorbij && gevuld && !uit ? `<span class="vink" title="Gedaan: de les is voorbij" style="color:#AEB5BF">${ic('check')}</span>` : '';
    const noot = l.rec && l.rec.notitie ? l.rec.notitie.replace(/\s*\n\s*/g, ' · ') : '';
    const lines = Math.max(1, Math.floor((p.h - 9) / 16) - (noot ? 1 : 0));
    let inhoud;
    if (l.overig && !gevuld) inhoud = `<b>Overig</b> · ${esc(L.overigLabel(state, l.cluster))}`;
    else inhoud = lesInhoud(l, lines);
    const uitLbl = uit ? `<div class="uitlabel" style="top:${p.top + p.h - 17}px"><span>${ic('ban', 's')}Uitgezet${l.rec.reden ? ' · ' + esc(l.rec.reden) : ''}</span></div>` : '';
    return `<${tag} class="les ${uit ? 'uit' : ''}" data-cl="${esc(l.cluster)}" style="${p.css};${bg};--hl:${z.rand}" aria-label="${esc(l.cluster)} ${l.uur}e uur">
      <div class="in" style="max-height:${lines * 16}px"><span class="rt">${esc(l.lokaal)}${vink}</span>${l.extra ? '' : `<span class="uur">${l.uur}</span>`}<span class="cl" style="color:${l.overig ? '#3E4652' : k[1]}">${esc(l.cluster)}</span>${l.extra ? `<span class="badge" style="color:${k[1]}">extra</span>` : ''}${inhoud ? ` <span class="tx">${inhoud}</span>` : ''}</div>${noot ? `<div class="noot" title="${esc(noot)}">${esc(noot)}</div>` : ''}</${endTag}>${uitLbl}`;
  }

  function weekendCol(ma, opts) {
    const za = L.addDays(ma, 5), zo = L.addDays(ma, 6);
    const notes = state.notities[ma] || [];
    const ro = opts.ro;
    const list = notes.map(n => `<div class="note ${n.done ? 'done' : ''}">${ro ? `<span class="t" style="flex:1;padding:7px 0;font-size:12.5px;line-height:17px;${n.done ? 'color:#8C939D;text-decoration:line-through' : ''}">${esc(n.t)}</span>` : `<button type="button" class="t" data-a="noteToggle" data-ma="${ma}" data-id="${n.id}">${esc(n.t)}</button><button type="button" class="x" data-a="noteDel" data-ma="${ma}" data-id="${n.id}" aria-label="Aantekening verwijderen">${ic('x', 's')}</button>`}</div>`).join('');
    const zd = L.toDate(za), zod = L.toDate(zo);
    const sub = (zd.getMonth() === zod.getMonth() ? zd.getDate() + '–' + zod.getDate() + ' ' + L.MAANDEN_KORT[zod.getMonth()] : zd.getDate() + ' ' + L.MAANDEN_KORT[zd.getMonth()] + ' – ' + zod.getDate() + ' ' + L.MAANDEN_KORT[zod.getMonth()]) + ' · alleen werk';
    const vak = (state.jaar.vakanties || []).filter(v => v.soort !== 'feestdag' && v.van && v.van <= zo && (v.tot || v.van) >= ma)
      .map(v => `<div class="vakinfo">${esc(v.naam)}: ${esc(L.fmtKort(v.van))} t/m ${esc(L.fmtKort(v.tot))}</div>`).join('');
    return `<div class="wkend"><div class="dh"><span style="font-size:13px;font-weight:700">Weekend</span><span class="small">${sub}</span></div>
      <div class="notes"><div class="cap">Aantekeningen</div>${list}${ro ? (notes.length ? '' : '<div class="small" style="border-top:1px solid var(--line);padding-top:6px">Geen aantekeningen.</div>') : `<input type="text" id="noteInput" data-ma="${ma}" placeholder="Typ een aantekening…" aria-label="Nieuwe aantekening voor het weekend" maxlength="200"><div class="hint">Enter om toe te voegen. Klik op een aantekening om hem door te strepen.</div>`}</div>
      ${vak}</div>`;
  }

  // Datum kiezen
  function datePopHtml() {
    const m0 = ui.datePop.month; const m1 = (() => { const d = L.toDate(m0); d.setMonth(d.getMonth() + 1); return L.iso(d); })();
    const t = L.today(now());
    return `<div class="popover" role="dialog" aria-label="Ga naar datum"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b>Ga naar datum</b><span style="display:flex;gap:6px"><button type="button" class="btn icon" data-a="dpMonth" data-d="-1" aria-label="Vorige maand">${ic('left', 's')}</button><button type="button" class="btn icon" data-a="dpMonth" data-d="1" aria-label="Volgende maand">${ic('right', 's')}</button><button type="button" class="btn icon" data-a="datePopClose" aria-label="Sluiten">${ic('x', 's')}</button></span></div>
      <div class="minical">${miniMonth(m0, t)}${miniMonth(m1, t)}</div>
      <div class="legend"><span><i style="background:#1F2933"></i>Vandaag</span><span><i style="box-shadow:inset 0 0 0 1.5px #2C5F9E"></i>Getoonde week</span><span><i style="background:#F1F2F5"></i>Vakantie</span><span><i style="background:#FFF4D6"></i>Toetsweek</span></div>
      <p class="hint" style="margin:8px 0 0">Klik op een dag of weeknummer om naar die week te springen.</p></div>`;
  }
  function miniMonth(first, t) {
    const d0 = L.toDate(first); const mo = d0.getMonth();
    let ma = L.mondayOf(first);
    let rows = '';
    for (let w = 0; w < 6; w++) {
      const days = [0, 1, 2, 3, 4, 5, 6].map(i => L.addDays(ma, i));
      if (w > 0 && L.toDate(days[0]).getMonth() !== mo) break;
      rows += `<tr><td><button type="button" class="wk" data-a="gotoWeek" data-date="${ma}">${L.isoWeek(ma)}</button></td>` + days.map(d => {
        const dd = L.toDate(d); const info = L.dagInfo(state, d);
        const isVak = info.type === 'vakantie' || info.type === 'feestdag' || info.type === 'vrij' || (state.jaar.vakanties || []).some(v => v.van && L.inRange(d, v.van, v.tot));
        const cls = [dd.getMonth() !== mo ? 'out' : '', isVak ? 'vak' : '', info.type === 'toetsweek' ? 'tw' : '', L.mondayOf(d) === ui.week ? 'shown' : '', d === t ? 'today' : ''].join(' ');
        return `<td><button type="button" class="${cls}" data-a="gotoWeek" data-date="${d}" aria-label="${L.fmtLang(d)}">${dd.getDate()}</button></td>`;
      }).join('') + '</tr>';
      ma = L.addDays(ma, 7);
    }
    return `<div class="mc"><h4>${L.MAANDEN[mo]} ${d0.getFullYear()}</h4><table><thead><tr><th>wk</th>${['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // =========================================================
  // LESVENSTER
  // =========================================================
  function vindLes(id) {
    const date = id.slice(0, 10);
    return L.lessenOp(state, date).find(l => l.id === id) || null;
  }
  function nieuwDraft(l) {
    const r = l.rec || {};
    return {
      type: r.type || (l.overig ? 'Overig' : 'Basisstof'),
      bs: (r.bs || []).slice(), thema: r.thema || '', tekst: r.tekst != null ? r.tekst : (l.overig ? L.overigLabel(state, l.cluster) : ''),
      notitie: r.notitie || '', uit: !!r.uit, reden: r.reden || '', termen: {}, hLeerjaar: null
    };
  }
  function openLes(id) {
    const l = vindLes(id); if (!l) return;
    const t = L.today(now());
    const ro = l.date < L.mondayOf(t);
    ui.modal = { kind: 'les', les: l, ro, draft: nieuwDraft(l), picker: null };
    renderModal();
  }

  function lesTabs(d, l, ro) {
    return `<div class="tabs" role="group" aria-label="Lestype">${L.LESTYPEN.map(t => `<button type="button" data-a="dType" data-t="${t}" aria-pressed="${d.type === t}" ${(ro || (l.overig && t !== 'Overig')) ? 'disabled' : ''}>${ic(TYPE_ICON[t], 's')}${t}</button>`).join('')}</div>`;
  }
  function lesInhoudForm(m) {
    const d = m.draft, l = m.les, ro = m.ro;
    let html = '';
    if (d.uit) html += `<div class="uitbanner"><b>${ic('ban', 's')}Les uitgezet</b><label class="f">Reden (optioneel)<input class="inp" data-m="reden" value="${esc(d.reden)}" ${ro ? 'disabled' : ''} placeholder="bv. Excursie" maxlength="80"></label>
      <span class="hint">Een uitgezette les vervaagt in het weekoverzicht en telt niet mee bij ‘lessen tot toetsweek’. De basisstof die je had gepland telt gewoon als niet gedaan. Je kiest hem bij een volgende les zelf opnieuw (of iets anders).</span></div>`;
    let inner = lesTabs(d, l, ro);
    if (l.overig) inner += `<div class="info">${esc(l.cluster)} is een ${esc(L.overigLabel(state, l.cluster).toLowerCase() || 'vaste groep')}: een vast Overig-blok uit je rooster (Instellingen › Rooster). Andere lestypen zijn hier niet mogelijk.</div>`;
    if (d.type === 'Basisstof' || d.type === 'Herhaling') {
      const rechts = d.type === 'Basisstof' ? basisstofForm(m) : herhalingForm(m);
      const lijst = toetsstofLijst(m);
      if (!lijst) inner += rechts;
      else if (isMobiel()) inner += toetsstofKnoppen(m) + rechts;
      else inner += `<div class="lvcols"><div class="lvlinks">${lijst}</div><div class="lvrechts stack">${rechts}</div></div>`;
    }
    else inner += `<label class="f">Omschrijving<input class="inp" data-m="tekst" value="${esc(d.tekst)}" ${ro ? 'disabled' : ''} maxlength="120" placeholder="${d.type === 'Practicum' ? 'bv. DNA-isolatie uit kiwi' : 'bv. Mentoruur, film, toets nabespreken'}"></label>
      ${opmVeld(d, ro)}
      ${!l.overig ? `<div class="info">Een ${d.type}-les heeft geen basisstof. Hij telt niet mee voor de voortgang en gaat af van de lessen voor nieuwe stof.</div>` : ''}`;
    html += d.uit ? `<div class="dimmed stack">${inner}</div>` : inner;
    return html;
  }

  function idxZonder(lesId) {
    const lessen = derived().lessen.filter(x => x.id !== lesId);
    return L.bsIndex(lessen);
  }
  function termKey(cluster, id) { return cluster + '|' + id; }
  function termStand(m, id, term) {
    const p = m.draft.termen[id];
    if (p && Object.prototype.hasOwnProperty.call(p, term)) return p[term];
    const c = state.termen[termKey(m.les.cluster, id)];
    const v = c ? (c[term] || null) : null;
    if (!v || v === m.les.id) return v;
    // schone lei: alleen vinkjes uit een les die nog bestaat, niet uit staat en in dezelfde periode valt
    return L.termTelt(state, lesById(), v, m.les.date) ? v : null;
  }
  function lesById() { const D = derived(); if (!D.byId) { D.byId = {}; D.lessen.forEach(l => { D.byId[l.id] = l; }); } return D.byId; }
  // periode van een les (voor BS-status in lesvenster en kiezer)
  function perLes(l) { return L.periodeVanDatum(state, l.date); }
  function twVoorLes(l) { return (state.toetsweken || []).filter(t => t.van && t.tot && t.van > l.date).sort((a, b) => a.van < b.van ? -1 : 1)[0] || null; }
  // Toetsstof van de eerstvolgende toetsweek: basisstoffen + gereserveerde herhaalthema's, klaar om te kiezen
  function toetsstofData(m) {
    const l = m.les;
    if (m.ro || l.overig) return null;
    const tw = twVoorLes(l); if (!tw) return null;
    const D = derived(); const nu = now();
    const idx = idxZonder(l.id);
    const bs = L.stofVoorCluster(tw, l.cluster).filter(id => M.bs[id]);
    const hs = L.herhaalStatus(state, D.lessen, tw, l.cluster, nu).filter(h => M.themas[h.thema]);
    if (!bs.length && !hs.length) return null;
    const pLes = perLes(l);
    const rij = id => { const s = L.bsStatus(state, idx, l.cluster, id, nu, pLes); return { id, b: M.bs[id], st: s.status, les: s.les, inLes: m.draft.type === 'Basisstof' && m.draft.bs.indexOf(id) >= 0 }; };
    const themas = []; const per = {};
    bs.forEach(id => { const tk = M.bs[id].themaKey; if (!per[tk]) { per[tk] = []; themas.push(tk); } per[tk].push(rij(id)); });
    return { tw, themas, per, hs, alle: themas.reduce((a, tk) => a.concat(per[tk]), []) };
  }
  function tsRij(r, k) {
    const lab = r.inLes ? `<span class="st hier" style="color:${k[1]}">in deze les</span>` : r.st === 'gedaan' ? `<span class="st">${ic('check', 's')}</span>` : r.st === 'gepland' ? `<span class="st">gepland ${esc(L.fmtKort(r.les.date))}</span>` : '<span class="add">+ kiezen</span>';
    return `<button type="button" class="tsrij ${r.st === 'gedaan' && !r.inLes ? 'done' : ''} ${r.inLes ? 'in' : ''}" data-a="tsBs" data-id="${r.id}" style="${r.inLes ? `background:${zacht(k, '').fill};box-shadow:inset 0 0 0 1px ${k[1]}55` : ''}" title="${r.inLes ? 'Klik om uit deze les te halen' : 'Klik om aan deze les toe te voegen'}"><span class="nr">${esc(r.b.code)}</span><span class="tt">${esc(r.b.titel)}</span>${lab}</button>`;
  }
  // PC: toetsstof als lijst per thema, met titels
  function toetsstofLijst(m) {
    const T = toetsstofData(m); if (!T) return '';
    const k = clColor(m.les.cluster); m.tsOpen = m.tsOpen || {};
    // standaard open: thema's met stof in deze les, anders het eerste thema met open stof
    const standaard = T.themas.filter(tk => T.per[tk].some(r => r.inLes));
    if (!standaard.length) { const f = T.themas.find(tk => T.per[tk].some(r => r.st !== 'gedaan')); if (f) standaard.push(f); }
    const groepen = T.themas.map(tk => {
      const rows = T.per[tk]; const th = M.themas[tk]; const g = rows.filter(r => r.st === 'gedaan').length;
      const open = m.tsOpen[tk] !== undefined ? m.tsOpen[tk] : standaard.indexOf(tk) >= 0;
      return `<div class="tsgroep"><button type="button" class="tskop" data-a="tsThema" data-tk="${tk}" aria-expanded="${open}"><span>Thema ${th.nr} · ${esc(th.titel)}</span><span class="small">${g}/${rows.length} gedaan ${ic(open ? 'chev' : 'chevr', 's')}</span></button>${open ? rows.map(r => tsRij(r, k)).join('') : ''}</div>`;
    }).join('');
    const herh = T.hs.map(h => { const t = M.themas[h.thema]; const sel = m.draft.type === 'Herhaling' && m.draft.thema === h.thema;
      return `<button type="button" class="tskop herh ${sel ? 'in' : ''}" data-a="tsHerh" data-tk="${h.thema}" style="${sel ? `background:${zacht(k, '').fill};box-shadow:inset 0 0 0 1px ${k[1]}55` : ''}"><span>Herhaling thema ${t.nr} · ${esc(t.titel)}</span><span class="small">${sel ? 'in deze les · ' : ''}${h.gegeven} van ${plural(h.n, 'les', 'lessen')}</span></button>`; }).join('');
    return `<span class="cap">Toetsstof ${esc(T.tw.naam)}</span><div class="tslijst">${groepen}${herh}</div>`;
  }
  // Telefoon: eerstvolgende basisstoffen als knoppen met titel; alles tonen klapt de lijst uit
  function toetsstofKnoppen(m) {
    const T = toetsstofData(m); if (!T) return '';
    const k = clColor(m.les.cluster);
    const nogTeDoen = T.alle.filter(r => r.st !== 'gedaan');
    const herhOpen = T.hs.filter(h => h.gegeven < h.n);
    const kop = `<span class="cap">Nog te doen voor ${esc(T.tw.naam)} · ${plural(nogTeDoen.length, 'basisstof', 'basisstoffen')}${herhOpen.length ? ', ' + plural(herhOpen.length, 'herhaling', 'herhalingen') : ''}</span>`;
    if (m.tsAlles) return `<div class="tsstrip">${kop}${toetsstofLijst(m).replace(/^<span class="cap">.*?<\/span>/, '')}<button type="button" class="tschip more" data-a="tsAlles">Minder tonen</button></div>`;
    const inLes = T.alle.filter(r => r.inLes);
    const volgende = nogTeDoen.filter(r => !r.inLes).slice(0, 3);
    const chip = r => `<button type="button" class="tschip" data-a="tsBs" data-id="${r.id}" aria-pressed="${r.inLes}" style="${r.inLes ? `background:${zacht(k, '').fill};border-color:${k[1]}55` : ''}"><b>${esc(r.b.code)}</b><span class="tt">${esc(r.b.titel)}</span>${r.inLes ? ic('check', 's') : ''}</button>`;
    const hchips = herhOpen.slice(0, 1).map(h => { const t = M.themas[h.thema]; const sel = m.draft.type === 'Herhaling' && m.draft.thema === h.thema;
      return `<button type="button" class="tschip" data-a="tsHerh" data-tk="${h.thema}" aria-pressed="${sel}" style="${sel ? `background:${zacht(k, '').fill};border-color:${k[1]}55` : ''}"><b>H${t.nr}</b><span class="tt">Herhaling ${esc(t.titel)} · ${h.gegeven}/${h.n}</span></button>`; }).join('');
    const rest = T.alle.length + T.hs.length - inLes.length - volgende.length - Math.min(1, herhOpen.length);
    return `<div class="tsstrip">${kop}<div class="tschips">${inLes.concat(volgende).map(chip).join('')}${hchips}${rest > 0 ? `<button type="button" class="tschip more" data-a="tsAlles">nog ${rest} · alles tonen ${ic('chev', 's')}</button>` : ''}</div></div>`;
  }
  // korte opmerking die in het lesblok onder de inhoud staat (bv. huiswerk)
  function opmVeld(d, ro) {
    return `<label class="opmrij">Opmerking in lesblok<input class="inp" data-m="notitie" value="${esc((d.notitie || '').replace(/\s*\n\s*/g, ' · '))}" ${ro ? 'disabled' : ''} maxlength="100" placeholder="bv. check hw 51"></label>`;
  }
  function basisstofForm(m) {
    const d = m.draft, l = m.les, k = clColor(l.cluster), ro = m.ro;
    let h = `<span class="cap">In deze les</span>`;
    if (!d.bs.length && !m.picker) h += `<div class="hint">${toetsstofData(m) ? (isMobiel() ? 'Tik hierboven op een basisstof' : 'Klik links op een basisstof') + ' om hem aan deze les toe te voegen, of zoek een andere.' : 'Kies een of meer basisstoffen voor deze les. Daarna zie je per basisstof welke vaktermen al behandeld zijn.'}</div>`;
    d.bs.forEach(id => { h += termCard(m, id); });
    if (!ro) h += `<button type="button" class="addbtn" data-a="pickerToggle" aria-expanded="${!!m.picker}" style="align-self:flex-start">${ic('plus', 's')}${d.bs.length ? 'Andere basisstof zoeken' : 'Basisstof zoeken'}</button>`;
    if (m.picker && !ro) h += pickerHtml(m);
    h += opmVeld(d, ro);
    if (d.bs.length && !ro) h += `<div class="hint">Vink na de les af wat je behandeld hebt, of sleep het bolletje (of tik op de lijn) tot de term waar je gekomen bent. Wat open blijft, staat de volgende keer weer klaar.</div>`;
    return h;
  }
  function termCard(m, id) {
    const b = M.bs[id]; const k = clColor(m.les.cluster); const ro = m.ro;
    if (!b) return `<div class="bscard"><b>${esc(bsLabel(id))}</b><div class="hint">Deze basisstof staat niet meer in de methode-inhoud.</div></div>`;
    const st = b.termen.map(t => termStand(m, id, t));
    const n = st.filter(Boolean).length;
    let hdl = -1; st.forEach((s, i) => { if (s) hdl = i; });
    // eerder behandelde termen aan het begin inklappen
    let eerder = 0; while (eerder < st.length && st[eerder] && st[eerder] !== m.les.id) eerder++;
    m.fold = m.fold || {};
    const ingeklapt = eerder >= 3 && !m.fold[id];
    const rows = b.termen.map((t, i) => {
      if (ingeklapt && i < eerder) return '';
      const s = st[i]; const deze = s === m.les.id; const old = s && !deze;
      const ca = i === 0 ? 'transparent' : (i <= hdl ? k[1] : '#DDE1E6');
      const cb = i === b.termen.length - 1 ? 'transparent' : (i < hdl ? k[1] : '#DDE1E6');
      const pt = i < hdl ? `<span class="pt" style="background:${k[1]}"></span>` : '';
      const hd = i === hdl ? `<span class="hd" style="border-color:${k[1]}"></span>` : '';
      const cbox = s ? `<span class="cb ${deze ? 'on' : 'old'}">${ic('check')}</span>` : `<span class="cb"></span>`;
      return `<div class="trm" data-bs="${id}" data-i="${i}"><span class="tl" ${ro ? '' : `data-drag="${id}" data-i="${i}" title="Sleep of klik: t/m deze term"`}><i class="a" style="background:${ca}"></i><i class="b" style="background:${cb}"></i>${pt}${hd}</span>
        ${ro ? cbox : `<button type="button" class="cb ${s ? (deze ? 'on' : 'old') : ''}" data-a="termToggle" data-bs="${id}" data-i="${i}" aria-pressed="${!!s}" aria-label="${esc(t)}">${s ? ic('check') : ''}</button>`}
        <span class="nm ${old ? 'old' : ''}">${esc(t)}</span>${deze ? `<span class="dz" style="color:${k[1]};background:${k[0]}">deze les</span>` : (old ? `<span class="dd">${esc(L.fmtKort(lesDatum(s)))}</span>` : '')}</div>`;
    }).join('');
    // ingeklapt: het bolletje staat op de regel 'eerder behandeld', zodat je er vanaf kunt slepen
    const foldHd = ingeklapt && hdl === eerder - 1 ? `<span class="hd" style="border-color:${k[1]}"></span>` : '';
    const fold = eerder >= 3 ? `<div class="trm foldrow" data-bs="${id}" data-i="${eerder - 1}"><span class="tl" ${ro || !ingeklapt ? '' : `data-drag="${id}" data-i="${eerder - 1}"`}>${ingeklapt ? `<i class="b" style="background:${hdl >= eerder ? k[1] : '#DDE1E6'}"></i>${foldHd}` : ''}</span><button type="button" class="fold" data-a="termFold" data-bs="${id}">${ic(ingeklapt ? 'chevr' : 'chev', 's')}${plural(eerder, 'term', 'termen')} eerder behandeld<span>${ingeklapt ? 'tonen' : 'verbergen'}</span></button></div>` : '';
    return `<div class="bscard"><div class="h"><b>${esc(b.code + ' ' + b.titel)}</b><span class="small">${n} van ${b.termen.length}${ro ? '' : `<button type="button" class="bsx" data-a="bsDel" data-id="${id}" title="Uit deze les halen" aria-label="${esc(b.code)} uit deze les halen">${ic('x', 's')}<span>weghalen</span></button>`}</span></div>
      <div class="bar" style="margin:8px 0 8px"><i style="width:${b.termen.length ? Math.round(100 * n / b.termen.length) : 0}%;background:${k[1]}"></i></div>${fold}<div class="trmscroll" data-bs="${id}">${rows || '<div class="hint">Geen vaktermen bekend voor deze basisstof.</div>'}</div></div>`;
  }
  function setTerm(m, id, term, val) { const p = m.draft.termen[id] = m.draft.termen[id] || {}; p[term] = val; }
  function setHandle(m, id, i) {
    const b = M.bs[id]; if (!b) return;
    b.termen.forEach((t, j) => {
      const s = termStand(m, id, t);
      if (j <= i && !s) setTerm(m, id, t, m.les.id);
      if (j > i && s === m.les.id) setTerm(m, id, t, null);
    });
  }

  function pickerHtml(m) {
    const pk = m.picker, l = m.les;
    const coh = L.cohortVan(l.cluster);
    const lj = pk.leerjaar;
    const idx = idxZonder(l.id);
    const q = (pk.q || '').trim().toLowerCase();
    const ljOpts = Object.keys(M.leerjaren).map(k => `<option value="${k}" ${k === lj ? 'selected' : ''}>${L.leerjaarLabel(k)}</option>`).join('');
    const lij = M.leerjaren[lj];
    let list = '';
    if (lij) lij.themas.forEach(t => {
      const tk = lj + '-' + t.nr; const ids = M.themas[tk].bs;
      const stats = ids.map(id => L.bsStatus(state, idx, l.cluster, id, now(), perLes(l)).status);
      const gedaan = stats.filter(s => s === 'gedaan').length;
      let rows = ids.map((id, i) => {
        const b = M.bs[id];
        let hit = '';
        if (q) {
          const inTitel = (b.code + ' ' + b.titel).toLowerCase().indexOf(q) >= 0;
          const th = b.termen.filter(x => x.toLowerCase().indexOf(q) >= 0);
          if (!inTitel && !th.length) return '';
          if (!inTitel) hit = `<span class="termhit">vakterm: ${esc(th.slice(0, 3).join(', '))}</span>`;
        }
        const inLes = m.draft.bs.indexOf(id) >= 0;
        const s = L.bsStatus(state, idx, l.cluster, id, now(), perLes(l));
        let lab;
        if (inLes) lab = '<span class="st hier">in deze les · klik om weg te halen</span>';
        else if (s.status === 'gedaan') lab = `<span class="st gedaan">gedaan${s.les ? ' · ' + esc(L.fmtKort(s.les.date)) : ''}</span>`;
        else if (s.status === 'gepland') lab = `<span class="st gepland">gepland ${esc(L.fmtKort(s.les.date))}</span>`;
        else lab = '<span class="st open">nog niet</span>';
        return `<button type="button" class="bsrow ${s.status === 'gedaan' && !inLes ? 'done' : ''}" data-a="bsPick" data-id="${id}" title="${inLes ? 'Klik om uit deze les te halen' : 'Klik om aan deze les toe te voegen'}"><span class="nr">${esc(b.code)}</span><span class="tt">${esc(b.titel)}${hit}</span>${lab}</button>`;
      }).join('');
      if (q && !rows) return;
      const open = q ? true : (pk.open[tk] !== undefined ? pk.open[tk] : pk.autoOpen.indexOf(tk) >= 0);
      list += `<div class="thm"><button type="button" data-a="pkTheme" data-tk="${tk}" aria-expanded="${open}">Thema ${t.nr} · ${esc(t.titel)}<span>${gedaan} van ${ids.length} gedaan ${ic(open ? 'chev' : 'chevr', 's')}</span></button>${open ? rows : ''}</div>`;
    });
    if (!list) list = `<div class="empty-state">Niets gevonden voor “${esc(pk.q)}”.</div>`;
    return `<div class="picker"><div class="ph"><input class="inp" id="pkSearch" data-pk="q" value="${esc(pk.q || '')}" placeholder="Zoek basisstof of vakterm" aria-label="Zoek basisstof of vakterm">
      <select class="inp" data-pk="leerjaar" aria-label="Leerjaar" style="flex:0 0 auto">${ljOpts}</select><button type="button" class="btn" data-a="pickerToggle">Sluiten</button></div>
      <div class="pl">${list}</div><div class="hint" style="padding:8px 14px;border-top:1px solid var(--line)">${esc(M.naam || 'Methode')} · ${coh ? 'standaard ' + coh.label : ''}. Gedane basisstoffen staan grijs, maar blijven kiesbaar. Je mag dus ook eerst een latere basisstof doen.</div></div>`;
  }
  function openPicker(m) {
    const coh = L.cohortVan(m.les.cluster);
    const lj = coh ? coh.leerjaar : Object.keys(M.leerjaren)[0];
    m.picker = { leerjaar: lj, q: '', open: {}, autoOpen: autoOpenThemes(m, lj) };
  }
  function autoOpenThemes(m, lj) {
    const idx = idxZonder(m.les.id); const lij = M.leerjaren[lj]; if (!lij) return [];
    const res = []; let firstOpen = null;
    lij.themas.forEach(t => {
      const tk = lj + '-' + t.nr; const st = M.themas[tk].bs.map(id => L.bsStatus(state, idx, m.les.cluster, id, now(), perLes(m.les)).status);
      const some = st.some(s => s !== 'open'), open = st.some(s => s === 'open');
      if (some && open) res.push(tk);
      if (open && !firstOpen) firstOpen = tk;
    });
    m.draft.bs.forEach(id => { const b = M.bs[id]; if (b && b.leerjaar === lj && res.indexOf(b.themaKey) < 0) res.push(b.themaKey); });
    if (!res.length && firstOpen) res.push(firstOpen);
    return res;
  }

  function herhalingForm(m) {
    const d = m.draft, l = m.les, ro = m.ro;
    const coh = L.cohortVan(l.cluster);
    const ljs = Object.keys(M.leerjaren).filter(k => !coh || (M.leerjaren[k].niveau === coh.niveau && M.leerjaren[k].jaar <= coh.jaar));
    // reservering uit de eerstvolgende toetsweek na deze les
    const tw = twVoorLes(l);
    const res = tw && coh ? L.herhaalVoorCohort(tw, coh.code) : {};
    const eersteRes = Object.keys(res).find(tk => Number(res[tk]) > 0 && M.themas[tk]);
    const cur = d.hLeerjaar || (d.thema && M.themas[d.thema] ? M.themas[d.thema].leerjaar : (eersteRes ? M.themas[eersteRes].leerjaar : (ljs.length > 1 ? ljs[ljs.length - 2] : ljs[0])));
    let hl = [];
    if (tw) hl = L.herhaalLessen(state, derived().lessen, tw, l.cluster).filter(x => x.id !== l.id);
    const lij = M.leerjaren[cur];
    const opts = lij ? lij.themas.map(t => {
      const tk = cur + '-' + t.nr; const sel = d.thema === tk; const n = Number(res[tk]) || 0;
      let ex = '';
      if (n) {
        ex = 'gereserveerd: ' + plural(n, 'les', 'lessen');
        if (sel) { const lst = hl.filter(x => x.rec.thema === tk).map(x => ({ dt: L.dateTime(x.date, x.start) })).concat([{ dt: L.dateTime(l.date, l.start), me: true }]).sort((a, b) => a.dt - b.dt); const k = lst.findIndex(x => x.me) + 1; ex += ' · dit is les ' + k + ' van ' + n; }
      }
      return `<button type="button" class="opt" role="radio" aria-checked="${sel}" data-a="hThema" data-tk="${tk}" ${ro ? 'disabled' : ''}><span class="rd"></span>Thema ${t.nr} · ${esc(t.titel)}${ex ? `<span class="ex">${ex}</span>` : ''}</button>`;
    }).join('') : '';
    return `<span class="cap">Kies een thema om te herhalen</span>
      ${ljs.length > 1 ? `<div class="seg" role="group" aria-label="Leerjaar" style="align-self:flex-start">${ljs.map(k => `<button type="button" data-a="hLj" data-lj="${k}" aria-pressed="${k === cur}" style="font-size:12.5px;padding:4px 12px">${L.leerjaarLabel(k)}</button>`).join('')}</div>` : ''}
      <div class="optlist" role="radiogroup">${opts}</div>
      ${opmVeld(d, ro)}
      <div class="info">Een Herhaling-les gaat af van de herhaallessen die je in de Toetsweekplanning hebt gereserveerd en telt mee in de voortgangsbalk zodra de les voorbij is.</div>`;
  }

  function lesModalHtml(m) {
    const l = m.les, k = clColor(l.cluster), d = m.draft, ro = m.ro;
    const meta = `${isMobiel() ? L.DAGEN_KORT[L.weekday(l.date)] + ' ' + L.fmtKort(l.date).replace(/^\S+\s/, '') : L.fmtLang(l.date)} · ${l.extra ? 'extra les' : l.uur + 'e uur'} · ${l.start}–${l.eind}${l.lokaal ? ' · lokaal ' + esc(l.lokaal) : ''}`;
    const heeftInhoud = !!(l.rec && (l.rec.type || l.rec.uit || l.rec.notitie));
    const breed = !isMobiel() && (d.type === 'Basisstof' || d.type === 'Herhaling') && !!toetsstofData(m);
    return `<div class="dialog ${breed ? 'lv2' : ''}" role="dialog" aria-modal="true" aria-label="Les ${esc(l.cluster)}">
      <div class="dhd"><div class="l"><span class="chip" style="background:${k[0]};color:${l.overig ? '#3E4652' : k[1]}">${esc(l.cluster)}</span><span class="meta">${meta}</span>${ro ? '<span class="ro-pill">Alleen lezen</span>' : ''}</div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div class="dbd">${lesInhoudForm(m)}</div>
      <div class="dft">${ro ? '' : `<button type="button" class="toggle" role="switch" aria-checked="${d.uit}" data-a="dUit"><span class="sw"><i></i></span><span class="tt"><b>Les uitzetten</b><span>bv. excursie of studiedag</span></span></button>`}
        <div class="r">${ro ? '<button type="button" class="btn pri" data-a="close">Sluiten</button>' : `${l.extra ? '<button type="button" class="btn danger" data-a="lesDelExtra">Extra les verwijderen</button>' : (heeftInhoud ? '<button type="button" class="btn ghost" data-a="lesClear">Leegmaken</button>' : '')}<button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="lesSave">Opslaan</button>`}</div></div></div>`;
  }

  function recUitDraft(l, d) {
    const rec = { cluster: l.cluster };
    if (l.extra) Object.assign(rec, { extra: true, date: l.date, uur: l.uur, lokaal: l.lokaal, start: l.rec && l.rec.start, eind: l.rec && l.rec.eind });
    let type = d.type;
    if (type === 'Basisstof' && !d.bs.length) type = null;
    if (type === 'Herhaling' && !d.thema) type = null;
    if (type) rec.type = type;
    if (type === 'Basisstof') rec.bs = d.bs.slice();
    if (type === 'Herhaling') rec.thema = d.thema;
    if (type === 'Practicum' || type === 'Overig') rec.tekst = (d.tekst || '').trim();
    if (d.notitie && d.notitie.trim()) rec.notitie = d.notitie.trim();
    if (d.uit) { rec.uit = true; if (d.reden.trim()) rec.reden = d.reden.trim(); }
    if (!rec.start) delete rec.start; if (!rec.eind) delete rec.eind;
    return rec;
  }
  function bewaarTermen(l, d, rec) {
    // pending wijzigingen toepassen
    Object.keys(d.termen).forEach(id => {
      const key = termKey(l.cluster, id); const cur = Object.assign({}, state.termen[key] || {});
      Object.keys(d.termen[id]).forEach(t => { const v = d.termen[id][t]; if (v) cur[t] = v; else delete cur[t]; });
      if (Object.keys(cur).length) state.termen[key] = cur; else delete state.termen[key];
    });
    // markeringen van deze les opruimen voor BS die niet (meer) in de les staan, of als de les uit staat
    const houd = (rec.type === 'Basisstof' && !rec.uit) ? (rec.bs || []) : [];
    Object.keys(state.termen).forEach(key => {
      const [c, id] = key.split('|'); if (c !== l.cluster || houd.indexOf(id) >= 0) return;
      const cur = state.termen[key]; let ch = false;
      Object.keys(cur).forEach(t => { if (cur[t] === l.id) { delete cur[t]; ch = true; } });
      if (ch && !Object.keys(cur).length) delete state.termen[key];
    });
  }
  function lesOpslaan(m) {
    const l = m.les, d = m.draft;
    const rec = recUitDraft(l, d);
    const leeg = !rec.type && !rec.uit && !rec.notitie && !l.extra;
    if (leeg) delete state.lessen[l.id]; else state.lessen[l.id] = rec;
    bewaarTermen(l, d, rec);
    ui.modal = null; commit();
  }

  // ---------- Leeg uur ----------
  function openLeeg(date, uur) {
    const info = L.dagInfo(state, date); const tt = L.lesTijden(info.modus, uur);
    const eerste = L.lesClusters(state)[0] || '';
    const fake = { id: date + '_' + uur + 'x', date, uur, cluster: eerste, lokaal: '039', extra: true, rec: null, start: tt[0], eind: tt[1], overig: false };
    ui.modal = { kind: 'leeg', date, uur, tab: 'Opmerking', tekst: '', afwijkend: false, start: tt[0], eind: tt[1], les: fake, draft: nieuwDraft(fake), picker: null, ro: false };
    renderModal();
  }
  function openNa(date) {
    const info = L.dagInfo(state, date); const a = L.minutes(L.lesTijden(info.modus, 8)[1]);
    const start = L.hhmm(Math.ceil(a / 15) * 15), eind = L.hhmm(Math.min(DAG_EINDE, Math.ceil(a / 15) * 15 + 60));
    openLeeg(date, 8); Object.assign(ui.modal, { na: true, afwijkend: true, start, eind }); renderModal();
  }
  function dagUitHtml(m) {
    return `<div class="dialog" role="dialog" aria-modal="true" aria-label="Dag uitschakelen">
      <div class="dhd"><div class="l"><h2>${m.bestaand ? 'Uitgeschakelde dag' : 'Hele dag uitschakelen'}</h2><span class="meta">${L.fmtLang(m.date)}</span></div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div class="dbd"><label class="f">Notitie<input class="inp" id="duTekst" data-du="1" value="${esc(m.tekst)}" maxlength="60" placeholder="bv. Studiedag, Verlof"></label>
        <div class="info">Alle lessen van deze dag vervallen en tellen niet mee in de tellers. Wat je in die lessen had ingevuld blijft bewaard: schakel je de dag weer in, dan staat alles terug. Na schooltijd kun je tot 18:00 nog aantekeningen maken.</div></div>
      <div class="dft">${m.bestaand ? `<button type="button" class="btn" data-a="dagUitAan">Dag weer inschakelen</button>` : '<span></span>'}<div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="dagUitSave">${m.bestaand ? 'Opslaan' : 'Dag uitschakelen'}</button></div></div></div>`;
  }
  function herhaalKeuze(m) {
    const seg = (a, opts) => `<div class="seg" role="group" style="align-self:flex-start">${opts.map(o => `<button type="button" data-a="${a}" data-v="${o[0]}" aria-pressed="${o[2]}" style="font-size:12.5px;padding:5px 12px">${o[1]}</button>`).join('')}</div>`;
    let h = `<div class="stack" style="gap:8px"><span class="cap">Herhalen</span>${seg('lgHerh', [['0', 'Alleen deze dag', !m.herhaal], ['1', 'Elke ' + L.DAGEN_LANG[L.weekday(m.date)] + ' vastzetten', !!m.herhaal]])}`;
    if (m.herhaal) h += `${seg('lgTot', [['0', 'Voor onbepaalde tijd', !m.totMode], ['1', 'Tot een datum', !!m.totMode]])}${m.totMode ? `<label class="f" style="max-width:220px">Tot en met<input type="date" class="inp" data-lg="totDatum" value="${m.totDatum || ''}" min="${m.date}"></label>` : ''}`;
    return h + '</div>';
  }
  function tijdKeuze(m) {
    return `<div class="seg" role="group" aria-label="Tijden" style="align-self:flex-start"><button type="button" data-a="lgTijd" data-v="0" aria-pressed="${!m.afwijkend}" style="font-size:12.5px;padding:5px 12px">Lesuren (standaard)</button><button type="button" data-a="lgTijd" data-v="1" aria-pressed="${m.afwijkend}" style="font-size:12.5px;padding:5px 12px">Afwijkende tijden</button></div>
      ${m.afwijkend ? `<div class="row"><label class="f">Begintijd<input type="time" class="inp" data-lg="start" value="${m.start}" step="300"></label><label class="f">Eindtijd<input type="time" class="inp" data-lg="eind" value="${m.eind}" step="300"></label></div>` : ''}`;
  }
  function leegModalHtml(m) {
    const info = L.dagInfo(state, m.date); const tt = L.lesTijden(info.modus, m.uur);
    let body = m.na ? '' : `<div class="tabs" role="group" aria-label="Soort">${['Opmerking', 'Extra les'].map(t => `<button type="button" data-a="lgTab" data-t="${t}" aria-pressed="${m.tab === t}">${ic(t === 'Opmerking' ? 'note' : 'plus', 's')}${t}</button>`).join('')}</div>`;
    if (m.tab === 'Opmerking') {
      body += `<label class="f">Tekst<input class="inp" data-lg="tekst" value="${esc(m.tekst)}" maxlength="120" placeholder="bv. Bijles 5H, sectievergadering" id="lgTekst"></label>${herhaalKeuze(m)}${m.na ? `<div class="row"><label class="f">Begintijd<input type="time" class="inp" data-lg="start" value="${m.start}" step="300"></label><label class="f">Eindtijd<input type="time" class="inp" data-lg="eind" value="${m.eind}" step="300"></label></div>` : tijdKeuze(m)}
        <div class="info">${m.herhaal ? 'Deze opmerking staat elke week op dezelfde dag en tijd, behalve in vakanties, op vrije of uitgeschakelde dagen en in toetsweken. Je kunt hem later vanaf een bepaalde week stoppen.' : 'Een opmerking geldt alleen voor deze dag. Hij komt niet terug in andere weken'} Opmerkingen tellen niet mee in de tellers.</div>`;
    } else {
      const opts = L.lesClusters(state).concat((state.clusters.overig || []).map(g => g.naam)).map(c => `<option ${c === m.les.cluster ? 'selected' : ''}>${esc(c)}</option>`).join('');
      body += `<div class="row"><label class="f">Cluster<select class="inp" data-lg="cluster">${opts}</select></label><label class="f">Lokaal<input class="inp" data-lg="lokaal" value="${esc(m.les.lokaal)}" maxlength="12"></label></div>${tijdKeuze(m)}
        ${lesInhoudForm(m)}
        <div class="info">Een extra les staat alleen op deze dag en telt mee in de teller van dit cluster, net als een gewone les. Het vaste rooster verandert niet.</div>`;
    }
    return `<div class="dialog" role="dialog" aria-modal="true" aria-label="Leeg uur">
      <div class="dhd"><div class="l"><h2>${m.na ? 'Aantekening na schooltijd' : 'Leeg uur'}</h2><span class="meta">${L.fmtLang(m.date)}${m.na ? '' : ` · ${m.uur}e uur · ${tt[0]}–${tt[1]}`}</span></div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div class="dbd">${body}<div id="lgErr"></div></div>
      <div class="dft">${m.tab === 'Extra les' ? `<button type="button" class="toggle" role="switch" aria-checked="${m.draft.uit}" data-a="dUit"><span class="sw"><i></i></span><span class="tt"><b>Les uitzetten</b><span>bv. excursie of studiedag</span></span></button>` : ''}<div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="lgSave">Opslaan</button></div></div></div>`;
  }
  function tijdenOk(a, b) { return /^\d\d:\d\d$/.test(a) && /^\d\d:\d\d$/.test(b) && L.minutes(b) > L.minutes(a); }
  function leegOpslaan(m) {
    if (m.afwijkend && !tijdenOk(m.start, m.eind)) return fout('De eindtijd moet na de begintijd liggen.');
    if (m.tab === 'Opmerking') {
      if (!m.tekst.trim()) return fout('Typ eerst een tekst voor de opmerking.');
      if (m.herhaal) {
        if (m.totMode && (!m.totDatum || m.totDatum < m.date)) return fout('Kies een einddatum op of na ' + L.fmtKort(m.date) + '.');
        const id = uid('r');
        const rk = { id, tekst: m.tekst.trim(), wd: L.weekday(m.date), van: m.date, tot: m.totMode ? m.totDatum : null, skip: [] };
        if (m.afwijkend) { rk.start = m.start; rk.eind = m.eind; } else rk.uur = m.uur;
        state.reeksen[id] = rk;
      } else {
        const id = uid('o');
        const b = { id, date: m.date, kind: 'Opmerking', tekst: m.tekst.trim() };
        if (m.afwijkend) { b.start = m.start; b.eind = m.eind; } else b.uur = m.uur;
        state.blokken[id] = b;
      }
    } else {
      const l = m.les;
      if (!l.cluster) return fout('Kies een cluster.');
      const id = L.extraLesId(state, m.date, m.uur);
      l.id = id;
      const rec = recUitDraft(l, m.draft);
      Object.assign(rec, { extra: true, date: m.date, uur: m.uur, cluster: l.cluster, lokaal: l.lokaal });
      if (m.afwijkend) { rec.start = m.start; rec.eind = m.eind; } else { delete rec.start; delete rec.eind; }
      state.lessen[id] = rec;
      bewaarTermen(l, m.draft, rec);
    }
    ui.modal = null; commit();
  }
  function fout(t) { const el = document.getElementById('lgErr') || document.getElementById('mErr'); if (el) { el.className = 'err'; el.textContent = t; } return false; }

  // ---------- Opmerking bewerken ----------
  function openOpm(id) {
    if (id.indexOf('r:') === 0) {
      const [, rid, d] = id.split(':'); const rk = state.reeksen[rid]; if (!rk) return;
      const info = L.dagInfo(state, d); const t = blokTijden(rk, info);
      ui.modal = { kind: 'opm', id, reeks: rid, date: d, uur: rk.uur, tekst: rk.tekst, afwijkend: !!rk.start, start: t[0], eind: t[1], totDatum: rk.tot || '' };
      return renderModal();
    }
    const b = state.blokken[id]; if (!b) return;
    const info = L.dagInfo(state, b.date); const t = blokTijden(b, info);
    ui.modal = { kind: 'opm', id, date: b.date, uur: b.uur, tekst: b.tekst || '', afwijkend: !!b.start, start: t[0], eind: t[1] };
    renderModal();
  }
  function opmModalHtml(m) {
    return `<div class="dialog sm" role="dialog" aria-modal="true" aria-label="Opmerking">
      <div class="dhd"><div class="l"><h2>${m.reeks ? 'Vaste opmerking' : 'Opmerking'}</h2><span class="meta">${L.fmtLang(m.date)}</span></div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div class="dbd"><label class="f">Tekst<input class="inp" data-lg="tekst" value="${esc(m.tekst)}" maxlength="120"></label>${m.uur ? tijdKeuze(m) : `<div class="row"><label class="f">Begintijd<input type="time" class="inp" data-lg="start" value="${m.start}"></label><label class="f">Eindtijd<input type="time" class="inp" data-lg="eind" value="${m.eind}"></label></div>`}
        ${m.reeks ? (() => { const rk = state.reeksen[m.reeks]; return `<div class="info">Staat elke ${L.DAGEN_LANG[rk.wd]} vast sinds ${esc(L.fmtKortJaar(rk.van))}. Wijzig je tekst of tijd, dan geldt dat voor alle weken.</div>
          <label class="f" style="max-width:240px">Tot en met (leeg = onbepaalde tijd)<input type="date" class="inp" data-lg="totDatum" value="${m.totDatum}" min="${rk.van}"></label>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-a="rkSkip">Alleen deze week weghalen</button><button type="button" class="btn" data-a="rkStop">Stoppen vanaf deze week</button></div>`; })() : ''}<div id="mErr"></div></div>
      <div class="dft"><button type="button" class="btn danger" data-a="opmDel">${m.reeks ? 'Hele reeks verwijderen' : 'Verwijderen'}</button><div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="opmSave">Opslaan</button></div></div></div>`;
  }

  // ---------- Overig in toetsweek ----------
  function openTwOv(id, date) {
    const b = id ? state.blokken[id] : null;
    const info = L.dagInfo(state, date || b.date);
    ui.modal = { kind: 'twov', id: id || null, date: date || b.date, tw: info.toetsweek, tekst: b ? b.tekst : '', start: b ? b.start : '09:00', eind: b ? b.eind : '10:30', notitie: b ? (b.notitie || '') : '' };
    renderModal();
  }
  function twovModalHtml(m) {
    return `<div class="dialog sm" role="dialog" aria-modal="true" aria-label="Overig in toetsweek">
      <div class="dhd"><div class="l"><h2>Overig in toetsweek</h2><span class="meta">${L.fmtLang(m.date)}${m.tw ? ' · ' + esc(m.tw.naam) : ''}</span></div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div class="dbd"><div class="info">In de toetsweek zijn er geen lessen. Je kiest zelf de begin- en eindtijd, los van de lesuren.</div>
        <label class="f">Omschrijving<input class="inp" data-lg="tekst" value="${esc(m.tekst)}" maxlength="120" placeholder="bv. Surveilleren (aula), Toets biologie 5H" id="twTekst"></label>
        <div class="row"><label class="f">Begintijd<input type="time" class="inp" data-lg="start" value="${m.start}"></label><label class="f">Eindtijd<input type="time" class="inp" data-lg="eind" value="${m.eind}"></label></div>
        <label class="f">Notitie (optioneel)<textarea class="inp" data-lg="notitie" maxlength="1000">${esc(m.notitie)}</textarea></label><div id="mErr"></div></div>
      <div class="dft">${m.id ? '<button type="button" class="btn danger" data-a="twovDel">Verwijderen</button>' : ''}<div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="twovSave">Opslaan</button></div></div></div>`;
  }

  // =========================================================
  // TOETSWEEKPLANNING
  // =========================================================
  function twStatus(tw) {
    const t = L.today(now());
    if (!tw.van || !tw.tot) return ['geen data', ''];
    if (tw.tot < t) return ['geweest', ''];
    if (tw.van <= t) return ['nu bezig', 'volg'];
    const v = L.volgendeToetsweek(state, now());
    return v && v.id === tw.id ? ['volgende', 'volg'] : ['gepland', ''];
  }
  function actieveCohorten() { return L.COHORTEN.filter(c => L.lesClusters(state).some(x => x.slice(0, 2) === c.code)); }
  function toetsView() {
    const tws = state.toetsweken;
    if (!ui.tw) { const v = L.volgendeToetsweek(state, now()); ui.tw = v ? v.id : (tws.find(t => !t.van) || tws[0]).id; }
    const tw = tws.find(t => t.id === ui.tw) || tws[0];
    const cohs0 = actieveCohorten();
    const extra = t => {
      if (!t.van || !t.tot || t.tot < L.today(now())) return '';
      const T0 = L.tellers(state, now(), derived(), t);
      const n = cohs0.filter(c => { const x = t.stof && t.stof[c.code]; return x && ((x.bs || []).length || Object.values(x.perCluster || {}).some(a => a.length)) || Object.values((t.herhaal || {})[c.code] || {}).some(v => v > 0); }).length;
      return `<span class="small" style="margin-top:4px">${T0.bezig ? 'nu bezig' : 'nog ' + plural(T0.lesweken, 'lesweek', 'lesweken')} · stof gekozen voor ${n} van ${plural(cohs0.length, 'cohort', 'cohorten')}</span>`;
    };
    const cards = tws.map(t => { const s = twStatus(t); const sel = t.id === tw.id; return `<button type="button" class="twcard ${sel ? 'nu' : 'uit'}" data-a="twSel" data-id="${t.id}" aria-pressed="${sel}"><b>${esc(t.naam)}</b><span class="s ${s[1]}">${s[0]}</span><span class="d">${t.van && t.tot ? esc(L.fmtKort(t.van) + ' – ' + L.fmtKortJaar(t.tot)) : 'nog in te vullen'}</span>${sel ? extra(t) : ''}</button>`; }).join('');
    const kolommen = tws.map(t => t.id === tw.id ? '2.2fr' : 'minmax(0,1fr)').join(' ');
    // ingevulde lessen in de periode
    let verborgen = 0;
    if (tw.van && tw.tot) Object.keys(state.lessen).forEach(id => { const r = state.lessen[id]; const d = id.slice(0, 10); if (r.type && d >= tw.van && d <= tw.tot) verborgen++; });
    const bewerk = !tw.van || !tw.tot || ui.twEdit === tw.id;
    const datum = !bewerk ? `<div class="panel"><div class="twkort"><h2>${esc(tw.naam)}</h2><span>${esc(L.fmtKort(tw.van) + ' – ' + L.fmtKortJaar(tw.tot))}</span><span class="small">op deze dagen geen lessen</span><button type="button" class="btn" data-a="twEdit" style="margin-left:auto">Data wijzigen</button></div>
      ${verborgen ? `<div class="warn" style="margin-top:10px">Er ${verborgen === 1 ? 'staat 1 ingevulde les' : 'staan ' + verborgen + ' ingevulde lessen'} in deze periode. Die zijn verborgen zolang dit een toetsweek is.</div>` : ''}<div id="twErr"></div></div>`
      : `<div class="panel"><div class="ph2"><h2>${esc(tw.naam)}</h2><span style="display:flex;gap:8px">${tw.van ? '<button type="button" class="btn ghost" data-a="twClear">Data wissen</button>' : ''}${tw.van && tw.tot ? '<button type="button" class="btn" data-a="twEditKlaar">Klaar</button>' : ''}</span></div>
      <div class="row" style="max-width:520px"><label class="f">Startdatum<input type="date" class="inp" data-tw="van" value="${tw.van}" min="${state.jaar.eersteLesdag}" max="${state.jaar.laatsteLesdag}"></label><label class="f">Einddatum<input type="date" class="inp" data-tw="tot" value="${tw.tot}" min="${tw.van || state.jaar.eersteLesdag}" max="${state.jaar.laatsteLesdag}"></label></div>
      <p class="hint" style="margin:10px 0 0">Op deze dagen zijn er geen lessen. Je kunt alleen Overig-blokken plaatsen (surveilleren, toets afnemen).</p>
      ${verborgen ? `<div class="warn" style="margin-top:10px">Er ${verborgen === 1 ? 'staat 1 ingevulde les' : 'staan ' + verborgen + ' ingevulde lessen'} in deze periode. Die zijn verborgen zolang dit een toetsweek is.</div>` : ''}<div id="twErr"></div></div>`;
    const cohs = actieveCohorten();
    if (!ui.twCohort || !cohs.some(c => c.code === ui.twCohort)) ui.twCohort = cohs[0] ? cohs[0].code : null;
    const stof = cohs.length ? `<div class="panel"><div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:12px"><h2 style="margin:0">Stof per cohort</h2><div class="subtabs" style="margin:0">${cohs.map(c => `<button type="button" data-a="twCoh" data-c="${c.code}" aria-pressed="${c.code === ui.twCohort}">${c.code}</button>`).join('')}</div></div>${cohortPanel(tw, L.COHORTEN.find(c => c.code === ui.twCohort))}</div>` : '';
    return `<div class="head"><div class="ttl"><h1>Toetsweekplanning</h1><span>schooljaar ${esc(state.jaar.naam)} · 4 toetsweken</span></div></div>
      <div class="stack"><div class="twcards rust" style="grid-template-columns:${kolommen}">${cards}</div>${datum}${stof}${tellerTabel(tw)}</div>`;
  }
  function twStof(tw, code) { tw.stof = tw.stof || {}; if (!tw.stof[code]) tw.stof[code] = { alle: true, bs: [], perCluster: {} }; return tw.stof[code]; }
  function cohortPanel(tw, coh) {
    const s = (tw.stof && tw.stof[coh.code]) || { alle: true, bs: [], perCluster: {} };
    const clusters = L.lesClusters(state).filter(c => c.slice(0, 2) === coh.code);
    const alle = s.alle !== false;
    const nieuw = `<div class="stack" style="gap:8px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><b>Nieuwe stof · ${coh.label}</b>
      <button type="button" class="toggle" role="switch" aria-checked="${alle}" data-a="twAlle" data-c="${coh.code}"><span class="sw"><i></i></span><span class="tt"><b>Alle clusters zelfde stof</b></span></button></div>
      ${alle ? themaLijst(tw, coh, null, s.bs || []) : `<div class="cols">${clusters.map(c => `<div class="coh"><div class="h"><span class="dot" style="background:${clColor(c)[1]}"></span>${esc(c)}</div>${themaLijst(tw, coh, c, (s.perCluster && s.perCluster[c]) || [])}</div>`).join('')}</div>`}
      <p class="hint" style="margin:0">${alle ? 'Vink eerst thema\'s aan, of klap een thema open en kies losse basisstoffen.' : '“Alle clusters zelfde stof” staat uit: elk cluster heeft zijn eigen basisstoffen.'}${coh.herhaal ? '' : ' ' + coh.code + ' heeft geen herhaalstof.'}</p></div>`;
    const herh = coh.herhaal ? herhaalBlok(tw, coh) : '';
    const T = (tw.van && tw.tot && tw.tot >= L.today(now())) ? L.tellers(state, now(), derived(), tw) : null;
    const tel = clusters.map(c => {
      if (!T) return '';
      const t = T.clusters[c]; const k = clColor(c);
      return `<div class="tellercard"><div style="display:flex;justify-content:space-between;align-items:center"><b style="color:${k[1]}">${esc(c)}</b><span class="small">${t.bsGedaan} van ${t.bsTotaal} BS gedaan${t.gereserveerd ? ` · herhaling ${t.herhGegeven} van ${t.gereserveerd}` : ''}</span></div>
        <div class="bar"><i style="width:${Math.round(100 * t.voortgang)}%;background:${k[1]}"></i></div>
        <div class="big"><div><b>${t.nieuw}</b><span>lessen voor nieuwe stof</span></div><div><b>${t.bsTeDoen}</b><span>basisstoffen nog te doen</span></div></div>${t.herhaling ? `<span class="small">+${plural(t.herhaling, 'herhaalles', 'herhaallessen')} nog te geven</span>` : ''}${t.anders ? `<span class="small">${plural(t.anders, 'les', 'lessen')} al Practicum/Overig</span>` : ''}</div>`;
    }).join('');
    const side = T ? `<div class="stack" style="gap:10px"><span class="cap">Teller</span>${tel}</div>` : `<div class="info">${tw.van ? 'Deze toetsweek is al geweest.' : 'Vul eerst de start- en einddatum in, dan verschijnt hier de teller.'}</div>`;
    return `<div class="grid2"><div class="stack">${nieuw}${herh}</div>${side}</div>`;
  }
  function themaLijst(tw, coh, cluster, sel) {
    const lj = M.leerjaren[coh.leerjaar]; if (!lj) return '<div class="hint">Geen methode-inhoud voor dit leerjaar.</div>';
    const idx = derived().idx;
    return '<div>' + lj.themas.map(t => {
      const tk = coh.leerjaar + '-' + t.nr; const ids = M.themas[tk].bs;
      const n = ids.filter(id => sel.indexOf(id) >= 0).length;
      const okey = tw.id + coh.code + (cluster || '') + tk;
      const open = ui.twOpen[okey] !== undefined ? ui.twOpen[okey] : (n > 0 && n < ids.length);
      const getoetst = L.themaGetoetstIn(state, tw, coh.code, tk, M);
      const chk = `<button type="button" class="chk ${n === ids.length ? 'on' : (n ? 'half' : '')}" data-a="twTheme" data-c="${coh.code}" data-cl="${cluster || ''}" data-tk="${tk}" aria-label="Thema ${t.nr} ${n === ids.length ? 'uitvinken' : 'aanvinken'}">${n ? ic(n === ids.length ? 'check' : 'minus') : ''}</button>`;
      let rows = '';
      if (open) rows = ids.map(id => {
        const b = M.bs[id]; const on = sel.indexOf(id) >= 0;
        let st = '';
        if (cluster && tw.van) { const s = L.bsStatus(state, idx, cluster, id, now(), L.periodeVoorTw(state, tw)).status; st = s === 'gedaan' ? '<span class="st gedaan">gedaan</span>' : (s === 'gepland' ? '<span class="st gepland">gepland</span>' : ''); }
        return `<div class="bsline"><button type="button" class="chk ${on ? 'on' : ''}" data-a="twBs" data-c="${coh.code}" data-cl="${cluster || ''}" data-id="${id}" aria-pressed="${on}" aria-label="${esc(b.code + ' ' + b.titel)}">${on ? ic('check') : ''}</button><span class="nr">${esc(b.code)}</span><span style="flex:1">${esc(b.titel)}</span>${st}</div>`;
      }).join('');
      return `<div class="thline ${getoetst && !n ? 'vaag' : ''}">${chk}<button type="button" class="nm" data-a="twOpen" data-k="${okey}" data-v="${open ? 0 : 1}" aria-expanded="${open}">${ic(open ? 'chev' : 'chevr', 's')}Thema ${t.nr} · ${esc(t.titel)}</button>${getoetst ? `<span class="lab">getoetst in ${esc(getoetst.replace('Toetsweek ', 'TW'))}</span>` : ''}<span class="small">${n ? n + ' van ' + ids.length : ''}</span></div>${rows}`;
    }).join('') + '</div>';
  }
  function herhaalBlok(tw, coh) {
    const res = (tw.herhaal && tw.herhaal[coh.code]) || {};
    const ljs = Object.keys(M.leerjaren).filter(k => M.leerjaren[k].niveau === coh.niveau && M.leerjaren[k].jaar < coh.jaar);
    const tot = Object.values(res).reduce((a, b) => a + (Number(b) || 0), 0);
    const rows = ljs.map(k => M.leerjaren[k].themas.map(t => {
      const tk = k + '-' + t.nr; const n = Number(res[tk]) || 0;
      return `<div class="thline"><span style="flex:1;font-size:13.5px">Thema ${t.nr} · ${esc(t.titel)} <span class="small">(${L.leerjaarLabel(k)})</span></span><span class="stepper"><button type="button" data-a="twHerh" data-c="${coh.code}" data-tk="${tk}" data-d="-1" aria-label="Minder" ${n ? '' : 'disabled'}>−</button><b>${n || '–'}</b><button type="button" data-a="twHerh" data-c="${coh.code}" data-tk="${tk}" data-d="1" aria-label="Meer">+</button></span><span class="small" style="width:40px">${n ? (n === 1 ? 'les' : 'lessen') : ''}</span></div>`;
    }).join('')).join('');
    return `<div class="stack" style="gap:6px;border-top:1px solid var(--line);padding-top:14px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>Herhaalstof</b><span class="small">hele thema's uit eerdere leerjaren · totaal ${plural(tot, 'les', 'lessen')} gereserveerd</span></div>${rows}
      <p class="hint" style="margin:6px 0 0">Herhaallessen gaan af van de beschikbare lessen en gelden voor alle ${coh.code}-clusters. Een gegeven Herhaling-les verlaagt de reservering. In de voortgangsbalk tellen basisstoffen en gegeven herhaallessen samen.</p></div>`;
  }
  function tellerTabel(tw) {
    if (!tw.van || !tw.tot || tw.tot < L.today(now())) return '';
    const T = L.tellers(state, now(), derived(), tw);
    const rows = L.lesClusters(state).map(c => {
      const t = T.clusters[c]; const k = clColor(c);
      const ander = ui.twCohort && c.slice(0, 2) !== ui.twCohort;
      return `<tr class="${ander ? 'vaag' : ''}"><td><span style="display:inline-flex;align-items:center;gap:6px;font-weight:600"><span class="dot" style="background:${k[1]}"></span>${esc(c)}</span></td><td>${esc(stofSamenvatting(L.stofVoorCluster(tw, c)))}</td><td class="num">${t.lessen}</td><td class="num">${t.herhaling ? '−' + t.herhaling : '–'}</td><td class="num">${t.anders ? '−' + t.anders : '–'}</td><td class="num"><b>${t.nieuw}</b></td><td class="num">${t.bsTotaal ? t.bsTeDoen + ' <span class="small">van ' + t.bsTotaal + '</span>' : '–'}</td>
        <td style="min-width:150px"><div style="display:flex;align-items:center;gap:8px"><div class="bar" style="margin:0;flex:1"><i style="width:${Math.round(100 * t.voortgang)}%;background:${k[1]}"></i></div><span class="small">${t.bsGedaan + t.herhGegeven}/${t.bsTotaal + t.gereserveerd}</span></div></td></tr>`;
    }).join('');
    return `<div class="panel"><div class="ph2"><h2>Teller per cluster</h2><span class="small">stand op ${esc(L.fmtKortJaar(L.today(now())))}</span></div>
      <div style="overflow-x:auto"><table class="t"><thead><tr><th>Cluster</th><th>Stof</th><th style="text-align:right">Lessen tot TW</th><th style="text-align:right">Herhaling</th><th style="text-align:right">Practicum/Overig</th><th style="text-align:right">Voor nieuwe stof</th><th style="text-align:right">BS nog te doen</th><th>Voortgang (BS + herhaling)</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="hint" style="margin:12px 0 0">Lessen tot toetsweek: vanaf nu (voor een latere toetsweek: vanaf het einde van de vorige toetsweek), zonder vakanties, vrije dagen en uitgezette lessen; de les van vandaag telt mee tot hij voorbij is. Lessen die al als Practicum of Overig zijn ingevuld (of als Herhaling boven de reservering) gaan af van de lessen voor nieuwe stof. Elke periode begint met een schone lei: alleen lessen na de vorige toetsweek tellen mee. Een basisstof telt als gedaan zodra de les waarin hij gepland stond voorbij is, ook als je geen termen hebt aangevinkt. Plan je hem later opnieuw voor hetzelfde cluster, dan telt hij weer als open tot die latere les voorbij is.</p></div>`;
  }

  // =========================================================
  // ARCHIEF
  // =========================================================
  function archiefView() {
    const tabs = `<div class="subtabs"><button type="button" data-a="archTab" data-v="week" aria-pressed="${ui.arch === 'week'}">Per week</button><button type="button" data-a="archTab" data-v="cluster" aria-pressed="${ui.arch === 'cluster'}">Per cluster</button></div>`;
    if (ui.arch === 'week') {
      const deze = L.mondayOf(L.today(now()));
      if (!ui.archWeek) ui.archWeek = L.addDays(deze, -7);
      const ma = ui.archWeek;
      const eerste = L.mondayOf(state.jaar.eersteLesdag);
      return `<div class="head"><div class="ttl"><h1>Archief · week ${L.isoWeek(ma)}</h1><span>${rangeText(ma, 4)}</span><span class="ro-pill">Alleen lezen</span></div>
        <div class="tools"><button type="button" class="btn icon" data-a="archWk" data-d="-7" aria-label="Vorige week" ${ma <= eerste ? 'disabled' : ''}>${ic('left', 's')}</button><button type="button" class="btn icon" data-a="archWk" data-d="7" aria-label="Volgende week" ${L.addDays(ma, 7) >= deze ? 'disabled' : ''}>${ic('right', 's')}</button><button type="button" class="btn" data-a="archLast">Vorige week</button></div></div>
        ${tabs}${weekGrid(ma, { ro: true, archief: true })}`;
    }
    const opties = L.lesClusters(state).concat((state.clusters.overig || []).map(g => g.naam));
    if (!ui.archCluster || opties.indexOf(ui.archCluster) < 0) ui.archCluster = opties[0];
    const n = now();
    const [van] = L.jaarGrenzen(state);
    const lessen = L.lessenTussen(state, van, L.today(n)).filter(l => l.cluster === ui.archCluster && L.isVoorbij(l, n));
    const termPer = {};
    Object.keys(state.termen).forEach(key => { const [c, id] = key.split('|'); if (c !== ui.archCluster) return; const m = state.termen[key]; Object.keys(m).forEach(t => { (termPer[m[t]] = termPer[m[t]] || []).push({ id, t }); }); });
    const filt = lessen.filter(l => {
      const ty = l.rec && l.rec.uit ? 'Uitgezet' : (l.rec && l.rec.type) || (l.overig ? 'Overig' : 'Niet ingevuld');
      return ui.archType ? ui.archType === ty : ty !== 'Niet ingevuld';
    });
    const rows = filt.map(l => {
      const r = l.rec || {};
      const ty = r.uit ? 'Uitgezet' : r.type || (l.overig ? 'Overig' : '');
      let inh = '';
      if (r.type === 'Basisstof') inh = (r.bs || []).map(id => esc(bsLabel(id))).join('<br>');
      else if (r.type === 'Herhaling') { const th = M.themas[r.thema]; inh = th ? 'T' + th.nr + ' ' + esc(th.titel) : ''; }
      else if (r.type) inh = esc(r.tekst || '');
      else if (l.overig) inh = esc(L.overigLabel(state, l.cluster));
      if (r.uit && r.reden) inh = esc(r.reden) + (inh ? ' · <s>' + inh + '</s>' : '');
      const terms = (termPer[l.id] || []).map(x => esc(x.t)).join(', ');
      return `<tr><td>${L.isoWeek(l.date)}</td><td style="white-space:nowrap">${esc(L.fmtKort(l.date))}</td><td>${l.extra ? 'extra' : l.uur}</td><td>${ty ? esc(ty) : '<span class="small">niet ingevuld</span>'}</td><td>${inh}</td><td class="small">${terms}</td></tr>`;
    }).join('');
    return `<div class="head"><div class="ttl"><h1>Archief</h1><span>alle afgelopen lessen per cluster</span></div></div>${tabs}
      <div class="panel"><div class="row" style="max-width:640px;margin-bottom:14px"><label class="f">Cluster<select class="inp" data-arch="cluster">${opties.map(c => `<option ${c === ui.archCluster ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="f">Periode<select class="inp" disabled><option>Schooljaar ${esc(state.jaar.naam)}</option></select></label>
      <label class="f">Lestype<select class="inp" data-arch="type"><option value="">Alle ingevulde lessen</option>${['Basisstof', 'Herhaling', 'Practicum', 'Overig', 'Uitgezet', 'Niet ingevuld'].map(t => `<option ${t === ui.archType ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      ${filt.length ? `<div class="scrollbox" id="archScroll"><table class="t"><thead><tr><th>Week</th><th>Datum</th><th>Uur</th><th>Lestype</th><th>Inhoud</th><th>Behandelde termen</th></tr></thead><tbody>${rows}</tbody></table></div><p class="hint" style="margin:10px 0 0">${plural(filt.length, 'les', 'lessen')} · nieuwste onderaan · alleen lezen.</p>` : '<div class="empty-state">Nog geen afgelopen lessen voor deze keuze. Kies bij Lestype “Niet ingevuld” om ook lege lessen te zien.</div>'}</div>`;
  }

  // =========================================================
  // INSTELLINGEN
  // =========================================================
  function instView() {
    const tabs = [['jaar', 'Schooljaar'], ['rooster', 'Rooster'], ['methode', 'Methode'], ['gegevens', 'Gegevens en back-up']];
    const body = { jaar: instJaar, rooster: instRooster, methode: instMethode, gegevens: instGegevens }[ui.inst]();
    return `<div class="head"><div class="ttl"><h1>Instellingen</h1></div></div><div class="subtabs">${tabs.map(t => `<button type="button" data-a="instTab" data-v="${t[0]}" aria-pressed="${ui.inst === t[0]}">${t[1]}</button>`).join('')}</div><div class="stack">${body}</div>`;
  }
  function instJaar() {
    const j = state.jaar;
    const vak = j.vakanties.map((v, i) => `<tr><td><b>${esc(v.naam)}</b></td><td><input type="date" class="inp" data-vak="${i}" data-k="van" value="${v.van}" aria-label="${esc(v.naam)} vanaf"></td><td>${v.soort === 'feestdag' ? '' : `<input type="date" class="inp" data-vak="${i}" data-k="tot" value="${v.tot}" aria-label="${esc(v.naam)} tot en met">`}</td><td class="small">${v.soort === 'feestdag' ? 'feestdag' : 'regio ' + esc(j.regio)}</td></tr>`).join('');
    const eigen = j.eigenDagen.map((e, i) => `<tr><td><input class="inp" data-eigen="${i}" data-k="omschrijving" value="${esc(e.omschrijving)}" placeholder="Omschrijving" aria-label="Omschrijving"></td><td><input type="date" class="inp" data-eigen="${i}" data-k="van" value="${e.van}" aria-label="Datum"></td><td><input type="date" class="inp" data-eigen="${i}" data-k="tot" value="${e.tot || ''}" aria-label="Tot en met (optioneel)"></td>
      <td><select class="inp" data-eigen="${i}" data-k="soort" aria-label="Soort">${['Vrij', '40-minutenrooster', '50-minutenrooster'].map(s => `<option ${s === e.soort ? 'selected' : ''}>${s}</option>`).join('')}</select></td><td><button type="button" class="btn icon ghost" data-a="eigenDel" data-i="${i}" aria-label="Verwijderen">${ic('trash', 's')}</button></td></tr>`).join('');
    return `<div class="panel"><h2>Schooljaar ${esc(j.naam)}</h2><div class="row" style="max-width:720px;margin-top:12px"><label class="f">Eerste lesdag<input type="date" class="inp" data-jaar="eersteLesdag" value="${j.eersteLesdag}"></label><label class="f">Laatste lesdag<input type="date" class="inp" data-jaar="laatsteLesdag" value="${j.laatsteLesdag}"></label><label class="f">Vakantieregio<input class="inp" value="${esc(j.regio)}" disabled></label></div></div>
      <div class="panel"><div class="ph2"><div><h2>Vakanties en feestdagen</h2><span class="small">automatisch ingevuld</span></div><button type="button" class="btn" data-a="vakReset">Standaarddata terugzetten</button></div>
        <p class="hint" style="margin:0 0 10px">Staan al klaar in de app (data van rijksoverheid.nl, regio Zuid, schooljaar ${esc(j.naam)}). Je hoeft niets in te typen; alleen aanpassen als jouw school afwijkt.</p>
        <table class="t"><thead><tr><th>Vakantie / feestdag</th><th>Van</th><th>Tot en met</th><th></th></tr></thead><tbody>${vak}</tbody></table></div>
      <div class="panel"><div class="ph2"><div><h2>Eigen vrije dagen en afwijkingen</h2><span class="small">alleen wat jouw school extra heeft</span></div><button type="button" class="btn" data-a="eigenAdd">${ic('plus', 's')}Toevoegen</button></div>
        ${eigen ? `<table class="t"><thead><tr><th>Omschrijving</th><th>Datum</th><th>Tot en met (optioneel)</th><th>Soort</th><th></th></tr></thead><tbody>${eigen}</tbody></table>` : '<p class="hint">Nog niets toegevoegd. Denk aan studiedagen, de vrijdag na Hemelvaart of een ouderavond met 40-minutenrooster.</p>'}
        <p class="hint" style="margin:10px 0 0">Soort “Vrij”: geen lessen, telt niet mee. Soort “40-minutenrooster”: die dag staat standaard op 40 (en andersom).</p></div>
      <div class="panel"><h2>Nieuw schooljaar</h2><p class="hint">Begint met een schone lei: nieuwe clusters en een nieuw rooster. Dit schooljaar gaat in zijn geheel naar het Archief.</p><button type="button" class="btn" disabled>Nieuw schooljaar starten</button><p class="small" style="margin:8px 0 0">Komt in een volgende versie, ruim voor de zomer. Tot die tijd blijft alles gewoon staan.</p></div>`;
  }
  function bsSort(a, b) { const x = M.bs[a], y = M.bs[b]; return x.leerjaar !== y.leerjaar ? (x.leerjaar < y.leerjaar ? -1 : 1) : (x.thema - y.thema || x.nr - y.nr); }
  // Toetsstof van de komende toetsweek voor één cluster (basis voor de instapstand)
  function instapStof(c) {
    const tw = L.volgendeToetsweek(state, now()); const coh = L.cohortVan(c);
    if (!tw || !coh) return { tw, bs: [], herh: [], res: {} };
    const bs = L.stofVoorCluster(tw, c).filter(id => M.bs[id]).sort(bsSort);
    const res = L.herhaalVoorCohort(tw, coh.code);
    return { tw, bs, res, herh: Object.keys(res).filter(tk => Number(res[tk]) > 0 && M.themas[tk]) };
  }
  function instapTekst(c) {
    const S = instapStof(c);
    const ins = state.clusters.instap[c]; if (!ins || (ins.tw && (!S.tw || ins.tw !== S.tw.id))) return 'vanaf begin';
    const hz = S.herh.filter(tk => (ins.herh || {})[tk] > 0).map(tk => 'herhaling T' + M.themas[tk].nr + ': ' + ins.herh[tk] + ' gegeven');
    const hzt = hz.length ? ' · ' + hz.join(', ') : '';
    if (ins.start === 'herh') return 'vanaf herhaling' + hzt;
    if (M.bs[ins.start]) return 'begint bij ' + M.bs[ins.start].code + hzt;
    const n = S.bs.filter(id => (ins.gedaan || []).indexOf(id) >= 0).length;
    return (n ? plural(n, 'basisstof', 'basisstoffen') + ' gedaan' : 'vanaf begin') + hzt;
  }
  function instClusters() {
    const actief = state.clusters.actief;
    const coh = L.COHORTEN.map(c => {
      const on = [1, 2, 3, 4, 5].filter(i => actief.indexOf(c.code + '.bi' + i) >= 0);
      return `<div class="coh"><div class="h"><span class="dot" style="background:${L.KLEUREN[c.code][1][1]}"></span>${c.code} <span class="small" style="font-weight:500">${c.label}</span>${on.length ? '' : '<span class="small" style="margin-left:auto">dit jaar niet</span>'}</div>
        <div class="chipsel">${[1, 2, 3, 4, 5].map(i => { const nm = c.code + '.bi' + i; const k = L.KLEUREN[c.code][i - 1]; const a = actief.indexOf(nm) >= 0; return `<button type="button" data-a="clToggle" data-c="${nm}" aria-pressed="${a}" style="${a ? `background:${k[0]};border-color:${k[0]};color:${k[1]}` : ''}">bi${i}</button>`; }).join('')}</div></div>`;
    }).join('');
    const rows = L.lesClusters(state).map(c => { const k = clColor(c); const co = L.cohortVan(c); return `<tr><td><span class="chip" style="font-size:13px;background:${k[0]};color:${k[1]}">${esc(c)}</span></td><td>${esc((M.naam || '').replace(/ MAX.*/, ''))} · ${co ? co.label : ''}</td><td>${esc(instapTekst(c))}</td><td><button type="button" class="btn" data-a="openInstap" data-c="${c}">Instapstand</button></td></tr>`; }).join('');
    const ov = (state.clusters.overig || []).map((g, i) => `<tr><td><span class="chip" style="font-size:13px;background:#ECEEF2;color:#3E4652">${esc(g.naam)}</span></td><td><input class="inp" data-ovg="${i}" value="${esc(g.label)}" aria-label="Omschrijving ${esc(g.naam)}" style="max-width:220px"></td><td class="small">alleen Overig</td><td><button type="button" class="btn icon ghost" data-a="ovgDel" data-i="${i}" aria-label="${esc(g.naam)} verwijderen">${ic('trash', 's')}</button></td></tr>`).join('');
    return `<div class="panel"><h2>Clusters per cohort</h2><p class="hint" style="margin:0 0 12px">Vink aan welke clusters je dit schooljaar hebt. Elk cohort heeft een eigen kleur; clusters zijn tinten daarvan.</p><div class="cols">${coh}</div></div>
      <div class="panel"><div class="ph2"><h2>Actieve clusters</h2></div><table class="t"><thead><tr><th>Cluster</th><th>Methode</th><th>Instapstand</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="4" class="small">Nog geen clusters aangevinkt.</td></tr>'}</tbody></table>
        <p class="hint" style="margin:10px 0 0">Instapstand: gebruik dit als je halverwege het jaar begint met de planner of een klas overneemt. Je ziet daar alleen de toetsstof van de komende toetsweek; vul die dus eerst in bij Toetsweekplanning.</p></div>
      <div class="panel"><div class="ph2"><div><h2>Overige groepen</h2><span class="small">bv. mentoruur: alleen Overig, geen basisstoffen</span></div></div>
        ${ov ? `<table class="t"><thead><tr><th>Groep</th><th>Omschrijving</th><th></th><th></th></tr></thead><tbody>${ov}</tbody></table>` : ''}
        <div class="row" style="max-width:560px;margin-top:12px;align-items:flex-end"><label class="f">Naam<input class="inp" id="ovgNaam" placeholder="bv. 5H.mentor" maxlength="20"></label><label class="f">Omschrijving<input class="inp" id="ovgLabel" placeholder="bv. Mentoruur" maxlength="40"></label><button type="button" class="btn" data-a="ovgAdd" style="flex:0 0 auto">${ic('plus', 's')}Overige groep toevoegen</button></div><div id="ovgErr"></div></div>`;
  }
  function instRooster() {
    const vs = state.rooster.slice().sort((a, b) => a.vanaf < b.vanaf ? -1 : 1);
    if (!ui.roosterId || !vs.some(v => v.id === ui.roosterId)) { const act = L.roosterVoor(state, L.today(now())) || vs[0]; ui.roosterId = act.id; }
    const r = vs.find(v => v.id === ui.roosterId);
    const eerste = vs[0].id === r.id;
    const head = [1, 2, 3, 4, 5].map(wd => `<th><div style="display:flex;flex-direction:column;gap:4px">${L.DAGEN_LANG[wd]}<select class="inp" data-rmodus="${wd}" style="height:30px;font-size:12px;padding:0 6px" aria-label="Standaard ${L.DAGEN_LANG[wd]}"><option value="50" ${Number(r.modus[wd]) === 50 ? 'selected' : ''}>standaard 50 min</option><option value="40" ${Number(r.modus[wd]) === 40 ? 'selected' : ''}>standaard 40 min</option></select></div></th>`).join('');
    const rows = L.UREN.map(u => `<tr><td class="uurlbl">${u}e uur</td>${[1, 2, 3, 4, 5].map(wd => {
      const s = r.slots[wd] && r.slots[wd][u];
      if (!s || !s.cluster) return `<td><button type="button" class="rcell" data-a="openRcell" data-wd="${wd}" data-u="${u}" aria-label="${L.DAGEN_LANG[wd]} ${u}e uur: leeg"><span>&nbsp;</span></button></td>`;
      const k = clColor(s.cluster); const ov = L.isOverigGroep(state, s.cluster);
      return `<td><button type="button" class="rcell f" style="background:${k[0]}" data-a="openRcell" data-wd="${wd}" data-u="${u}"><b style="color:${ov ? '#3E4652' : k[1]}">${esc(s.cluster)}</b><span>${ov ? 'Overig · ' + esc(L.overigLabel(state, s.cluster)) : 'lokaal ' + esc(s.lokaal || '')}</span></button></td>`;
    }).join('')}</tr>`).join('');
    return `<div class="panel"><div class="ph2"><div><h2>Vast rooster</h2><span class="small">${esc(r.naam)} · geldig vanaf ${esc(L.fmtKortJaar(r.vanaf))}</span></div><button type="button" class="btn" data-a="roosterNieuw">${ic('plus', 's')}Roosterwijziging met startdatum</button></div>
      <div class="subtabs">${vs.map(v => `<button type="button" data-a="roosterSel" data-id="${v.id}" aria-pressed="${v.id === r.id}">${esc(v.naam)} · vanaf ${esc(L.fmtKort(v.vanaf))}</button>`).join('')}</div>
      <div style="overflow-x:auto"><table class="rgrid"><thead><tr><th></th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="hint" style="margin:10px 0 0">Klik op een vak om cluster en lokaal te kiezen, of om een vast Overig-blok te maken (zoals het mentoruur). Lestijden volgen het 40- of 50-minutenrooster van die dag.</p>
      ${eerste ? '' : `<div class="row" style="max-width:520px;margin-top:12px;align-items:flex-end"><label class="f">Startdatum van deze versie<input type="date" class="inp" data-rvanaf="1" value="${r.vanaf}"></label><button type="button" class="btn danger" data-a="roosterDel" style="flex:0 0 auto">Deze roosterversie verwijderen</button></div>`}</div>
      <div class="panel"><h2>Lestijden</h2><div class="row" style="margin-top:8px">${[50, 40].map(m => `<div><b>${m}-minutenrooster</b><table class="t" style="margin-top:6px"><tbody>${L.UREN.map(u => `<tr><td>${u}e uur</td><td>${L.TIJDEN[m][u][0]} – ${L.TIJDEN[m][u][1]}</td></tr>`).join('')}</tbody></table><p class="small">Pauzes: ${L.PAUZES[m].map(p => p[0] + '–' + p[1]).join(', ')}</p></div>`).join('')}</div></div>`;
  }
  function instMethode() {
    const md = methodeData();
    const rows = Object.keys(M.leerjaren).map(k => { const l = M.leerjaren[k]; const nb = l.themas.reduce((a, t) => a + t.bs.length, 0); const nt = l.themas.reduce((a, t) => a + t.bs.reduce((x, b) => x + b.termen.length, 0), 0); return `<tr><td><b>${L.leerjaarLabel(k)}</b></td><td class="num">${l.themas.length}</td><td class="num">${nb}</td><td class="num">${nt}</td><td><button type="button" class="btn" data-a="mOpen" data-k="${k}">${ui.methodeOpen === k ? 'sluiten' : 'bekijken'}</button></td></tr>`; }).join('');
    let inhoud = '';
    if (ui.methodeOpen && M.leerjaren[ui.methodeOpen]) {
      const lj = M.leerjaren[ui.methodeOpen];
      inhoud = `<div class="panel"><h2>${L.leerjaarLabel(ui.methodeOpen)} · inhoud</h2>${lj.themas.map(t => `<div class="thline" style="font-weight:600">Thema ${t.nr} · ${esc(t.titel)}<span class="small" style="margin-left:auto">${t.boekdeel ? esc(t.boekdeel) + ' · ' : ''}${t.bs.length} BS</span></div>` + M.themas[ui.methodeOpen + '-' + t.nr].bs.map(id => { const b = M.bs[id]; const o = ui.methodeBsOpen[id]; return `<div class="bsline"><button type="button" class="nm" style="border:0;background:none;padding:0;display:flex;gap:6px;align-items:center;text-align:left;flex:1" data-a="mBs" data-id="${id}" aria-expanded="${!!o}">${ic(o ? 'chev' : 'chevr', 's')}<span class="nr">${esc(b.code)}</span>${esc(b.titel)}</button><span class="small">${plural(b.termen.length, 'term', 'termen')}</span></div>${o ? `<div class="small" style="padding:2px 0 8px 70px">${b.termen.map(esc).join(' · ')}</div>` : ''}`; }).join('')).join('')}</div>`;
    }
    return `<div class="panel"><div class="ph2"><div><h2>${esc(md.naam || 'Methode')}</h2><span class="small">${state.methode ? 'eigen import van ' + esc(L.fmtKortJaar(state.methode.importDatum || L.today(now()))) : 'standaardinhoud (dec 2026)'}</span></div>${state.methode ? '<button type="button" class="btn" data-a="mReset">Terug naar standaardinhoud</button>' : ''}</div>
      <table class="t"><thead><tr><th>Leerjaar</th><th style="text-align:right">Thema's</th><th style="text-align:right">Basisstoffen</th><th style="text-align:right">Vaktermen</th><th></th></tr></thead><tbody>${rows}</tbody></table>
      <p class="hint" style="margin:10px 0 0">Thema's “Samenhang in de biologie” zijn weggelaten (oefenhoofdstuk).</p></div>${inhoud}
      <div class="panel"><div class="ph2"><h2>Nieuwe of gewijzigde stof importeren</h2><button type="button" class="btn" data-a="mTemplate">${ic('down', 's')}Sjabloon downloaden</button></div>
        <label class="drop" id="dropzone">${ic('up')}<b>Sleep een Excel-bestand hierheen</b><span>of <span class="linkbtn">kies een bestand</span> · .xlsx met tabbladen Basisstoffen en Vaktermen</span><input type="file" accept=".xlsx" id="mFile" style="position:absolute;width:1px;height:1px;opacity:0"></label>
        <p class="hint" style="margin:10px 0 0">Voor het opslaan zie je eerst wat er verandert (nieuw, gewijzigd, verdwenen). Voortgang die al bij een basisstof hoort blijft bewaard.</p>
        <details style="margin-top:10px"><summary class="small" style="cursor:pointer">Het vaste Excel-format</summary><div class="small" style="padding:8px 0 0;line-height:1.6">
          Het sjabloon is de huidige inhoud, zodat je hem kunt aanpassen en terug kunt importeren.<br>
          <b>Tabblad Basisstoffen</b>, één rij per basisstof: Niveau (havo of vwo) · Leerjaar (4, 5 of 6) · Boekdeel (optioneel, bv. 4A) · Thema nr · Thema · Basisstof nr · Basisstof titel.<br>
          <b>Tabblad Vaktermen</b>, één rij per vakterm, in de volgorde van de theorie: Niveau · Leerjaar · Thema nr · Basisstof nr · Basisstof titel (alleen ter controle) · Vakterm.<br>
          De kolomnamen in de eerste rij moeten zo blijven; de volgorde van de kolommen mag anders. Extra kolommen worden genegeerd. Een basisstof herken je aan niveau + leerjaar + thema nr + basisstof nr; houd die gelijk als je alleen een titel of term aanpast.</div></details><div id="mMsg"></div></div>`;
  }
  function instGegevens() {
    const lb = state.laatsteBackup;
    const n = Object.keys(state.lessen).length;
    const syncPanel = syncAan() ? `<div class="panel"><h2>Synchroniseren</h2><p style="margin:6px 0 10px;max-width:720px">Je planning wordt ook bewaard in je privé-opslagplek op GitHub, zodat laptop en telefoon gelijk lopen. Een back-up blijft verstandig.</p>${syncChipHtml()} <button type="button" class="btn" data-a="syncOpen" style="margin-left:8px">Details</button></div>` : '';
    return syncPanel + `<div class="panel"><h2>Waar staan je gegevens?</h2><p style="margin:6px 0 0;max-width:720px">${syncAan() && Sync.account ? 'Alles wat je invult, staat in deze browser (' + esc(browserNaam()) + ') en wordt ook bewaard in je privé-opslagplek op GitHub.' : 'Alles wat je in de planner invult, staat alleen op dit apparaat, in deze browser (' + esc(browserNaam()) + '). Er gaat niets via internet.'} Daarom is een back-up belangrijk: als je de browsergeschiedenis wist, een andere browser of laptop gebruikt, of Windows opnieuw installeert, haal je je planning terug met een back-upbestand.</p>
      <p class="small" style="margin:10px 0 0">${Store.ok ? 'Opslag werkt.' : '<b style="color:#8A1F1F">Deze browser bewaart je gegevens nu niet. Maak direct een back-up.</b>'} ${plural(n, 'les', 'lessen')} met invulling · laatst gewijzigd ${state.gewijzigd ? esc(new Date(state.gewijzigd).toLocaleString('nl-NL')) : '–'}.</p></div>
      <div class="panel"><h2>Back-up</h2><p class="hint" style="margin:4px 0 12px">Tip: zet back-ups in je OneDrive-map, bijvoorbeeld in de map <i>beheer</i> naast de planner. Maak er één per week (bv. op vrijdag).</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn pri" data-a="backupSave">${ic('down', 's')}Back-up downloaden</button><label class="btn" style="position:relative">${ic('up', 's')}Back-up terugzetten<input type="file" accept=".json,application/json" id="backupFile" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>
        <p class="small" style="margin:10px 0 0">Laatste back-up: ${lb ? esc(new Date(lb).toLocaleString('nl-NL')) : 'nog nooit'}.</p><div id="bMsg"></div></div>
      <div class="panel"><h2>Opnieuw beginnen</h2><p class="hint" style="margin:4px 0 12px">Wist alles (lessen, aantekeningen, toetsweken, rooster en clusters). Daarna stel je de planner opnieuw in. Maak eerst een back-up.</p><button type="button" class="btn danger" data-a="resetAll">Alles wissen</button></div>
      <p class="small">DOJO Planner versie ${VERSIE}${syncAan() ? ' · <a href="handleiding.html" target="_blank" rel="noopener">Handleiding</a>' : ''}</p>`;
  }
  function browserNaam() { const u = navigator.userAgent; return /Edg\//.test(u) ? 'Microsoft Edge' : /Chrome\//.test(u) ? 'Google Chrome' : /Firefox\//.test(u) ? 'Firefox' : 'deze browser'; }

  // ---------- Instapstand ----------
  // Alleen de toetsstof van de komende toetsweek: nieuwe stof (basisstoffen) en herhaalthema's.
  function openInstap(c) {
    const S = instapStof(c); let ins = state.clusters.instap[c] || {};
    if (ins.tw && (!S.tw || ins.tw !== S.tw.id)) ins = {}; // gezet voor een eerdere toetsweek: schone lei
    ui.modal = { kind: 'instap', cluster: c, start: ins.start || null, gedaan: (ins.gedaan || []).slice(), herh: Object.assign({}, ins.herh || {}) };
    renderModal();
  }
  function instapZetStart(m, start) {
    const S = instapStof(m.cluster);
    const rest = m.gedaan.filter(id => S.bs.indexOf(id) < 0);
    let voor = [];
    if (start === 'herh') voor = S.bs.slice();
    else if (start) { const i = S.bs.indexOf(start); voor = i > 0 ? S.bs.slice(0, i) : []; }
    m.start = start || null; m.gedaan = rest.concat(voor);
  }
  function instapModalHtml(m) {
    const k = clColor(m.cluster); const S = instapStof(m.cluster); const coh = L.cohortVan(m.cluster);
    const kop = `<div class="dhd"><div class="l"><span class="chip" style="background:${k[0]};color:${k[1]}">${esc(m.cluster)}</span><h2>instapstand zetten</h2></div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>`;
    const naarTw = (tekst) => `<div class="dialog" role="dialog" aria-modal="true" aria-label="Instapstand">${kop}<div class="dbd"><div class="info">${tekst}</div></div>
      <div class="dft"><span></span><div class="r"><button type="button" class="btn" data-a="close">Sluiten</button><button type="button" class="btn pri" data-a="insNaarTw">Naar Toetsweekplanning</button></div></div></div>`;
    if (!S.tw) return naarTw('Er staat nog geen komende toetsweek in de planner. Vul eerst in de Toetsweekplanning de data van de volgende toetsweek in en kies de toetsstof. Daarna kun je hier de instapstand zetten.');
    if (!S.bs.length && !S.herh.length) return naarTw(`Voor ${esc(S.tw.naam)} is nog geen toetsstof voor ${esc(coh ? coh.code : m.cluster)} ingevuld. Kies eerst in de Toetsweekplanning de thema's, basisstoffen en eventuele herhaalthema's. Daarna kun je hier aangeven waar je nu bent.`);
    const opts = S.bs.map(id => `<option value="${id}" ${m.start === id ? 'selected' : ''}>Bij ${esc(M.bs[id].code + ' ' + M.bs[id].titel)}</option>`).join('')
      + `<option value="herh" ${m.start === 'herh' ? 'selected' : ''}>Vanaf herhaling (alle nieuwe stof van deze periode gedaan)</option>`;
    let lijst = '', th = null;
    S.bs.forEach(id => {
      const b = M.bs[id];
      if (b.themaKey !== th) { th = b.themaKey; const t = M.themas[th]; lijst += `<div class="small" style="font-weight:600;padding:8px 0 2px">Thema ${t.nr} · ${esc(t.titel)}</div>`; }
      const on = m.gedaan.indexOf(id) >= 0;
      lijst += `<div class="bsline"><button type="button" class="chk ${on ? 'on' : ''}" data-a="insBs" data-id="${id}" aria-pressed="${on}" aria-label="${esc(b.code)}">${on ? ic('check') : ''}</button><span class="nr">${esc(b.code)}</span><span style="flex:1">${esc(b.titel)}</span>${id === m.start ? `<span class="st hier">hier begin je</span>` : `<button type="button" class="linkbtn beginhier" data-a="insStart" data-id="${id}">hier begin ik</button>`}</div>`;
    });
    const herh = S.herh.map(tk => { const n = Number(S.res[tk]); const v = Math.min(n, Number(m.herh[tk]) || 0); const t = M.themas[tk];
      return `<div class="thline"><span style="flex:1">Thema ${t.nr} · ${esc(t.titel)} <span class="small">(${L.leerjaarLabel(t.leerjaar)})</span></span><span class="stepper"><button type="button" data-a="insHerh" data-tk="${tk}" data-d="-1" aria-label="Minder" ${v ? '' : 'disabled'}>−</button><b>${v}</b><button type="button" data-a="insHerh" data-tk="${tk}" data-d="1" aria-label="Meer" ${v < n ? '' : 'disabled'}>+</button></span><span class="small" style="width:130px">van ${plural(n, 'les', 'lessen')} gegeven</span></div>`; }).join('');
    return `<div class="dialog" role="dialog" aria-modal="true" aria-label="Instapstand">${kop}
      <div class="dbd"><p class="hint" style="margin:0">Hier zie je alleen de toetsstof van ${esc(S.tw.naam)} (${esc(twRange(S.tw))}). Geef aan waar je met deze klas nu bent, dan kloppen voortgang en teller.</p>
        <label class="f">Waar ben je nu?<select class="inp" data-ins="start"><option value="">— kies —</option>${opts}</select></label>

        ${S.bs.length ? `<span class="cap">Nieuwe stof · telt als gedaan</span><div>${lijst}</div><p class="hint" style="margin:0">Je kunt losse basisstoffen aan- of uitvinken. Lessen die al in de planner staan veranderen niet.</p>` : ''}
        ${herh ? `<span class="cap">Herhaling · al gegeven lessen</span><div>${herh}</div><p class="hint" style="margin:0">Geef per herhaalthema aan hoeveel herhaallessen je al gegeven hebt voordat je met de planner begon. Die tellen mee in de voortgang.</p>` : (coh && coh.herhaal ? `<p class="hint" style="margin:0">Voor ${esc(S.tw.naam)} zijn nog geen herhaalthema's gereserveerd. Dat doe je in de Toetsweekplanning.</p>` : '')}</div>
      <div class="dft"><button type="button" class="btn ghost" data-a="insClear">Instapstand wissen</button><div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="insSave">Opslaan</button></div></div></div>`;
  }

  // ---------- Roostervak ----------
  function rcellModalHtml(m) {
    const opts = ['', ...L.lesClusters(state), ...(state.clusters.overig || []).map(g => g.naam)].map(c => `<option value="${esc(c)}" ${c === m.cluster ? 'selected' : ''}>${c ? esc(c) + (L.isOverigGroep(state, c) ? ' (Overig · ' + esc(L.overigLabel(state, c)) + ')' : '') : '— leeg —'}</option>`).join('');
    return `<div class="dialog sm" role="dialog" aria-modal="true" aria-label="Roostervak"><div class="dhd"><div class="l"><h2>${L.DAGEN_LANG[m.wd]} · ${m.u}e uur</h2></div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div class="dbd"><label class="f">Cluster of groep<select class="inp" data-rc="cluster">${opts}</select></label><label class="f">Lokaal<input class="inp" data-rc="lokaal" value="${esc(m.lokaal)}" maxlength="12"></label>
      <p class="hint" style="margin:0">Een overige groep (zoals het mentoruur) wordt een vast Overig-blok. Nieuwe groepen maak je bij Instellingen › Clusters.</p></div>
      <div class="dft"><div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="rcSave">Opslaan</button></div></div></div>`;
  }
  function roosterNieuwHtml(m) {
    return `<div class="dialog sm" role="dialog" aria-modal="true" aria-label="Roosterwijziging"><div class="dhd"><div class="l"><h2>Roosterwijziging met startdatum</h2></div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div class="dbd"><p class="hint" style="margin:0">Je vult een nieuw rooster in dat geldt vanaf de startdatum. Tot die datum blijft het huidige rooster gelden. Het nieuwe rooster begint als kopie van het rooster dat dan geldt.</p>
      <label class="f">Startdatum<input type="date" class="inp" data-rn="vanaf" value="${m.vanaf}"></label><div id="mErr"></div></div>
      <div class="dft"><div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="rnSave">Aanmaken</button></div></div></div>`;
  }
  function confirmHtml(m) {
    return `<div class="dialog sm" role="alertdialog" aria-modal="true" aria-label="${esc(m.title)}"><div class="dhd"><div class="l"><h2>${esc(m.title)}</h2></div></div><div class="dbd"><p style="margin:0">${esc(m.text)}</p></div>
      <div class="dft"><div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn ${m.danger ? 'danger' : 'pri'}" data-a="confirmOk">${esc(m.ok)}</button></div></div></div>`;
  }
  function vraag(title, text, ok, fn, danger) { ui.modal = { kind: 'confirm', title, text, ok, fn, danger }; renderModal(); }
  function importHtml(m) {
    const d = m.diff;
    const lst = (arr, f) => arr.slice(0, 12).map(f).join('') + (arr.length > 12 ? `<li class="small">… en nog ${arr.length - 12}</li>` : '');
    return `<div class="dialog" role="dialog" aria-modal="true" aria-label="Import controleren"><div class="dhd"><div class="l"><h2>Import controleren</h2><span class="meta">${esc(m.naam)}</span></div><button type="button" class="btn icon" data-a="close" aria-label="Sluiten">${ic('x', 's')}</button></div>
      <div class="dbd">${m.waarsch.length ? `<div class="warn">${m.waarsch.map(esc).join('<br>')}</div>` : ''}
        <div class="row"><div class="tellercard"><b style="font-size:22px">${d.nieuw.length}</b><span class="small">nieuwe basisstoffen</span></div><div class="tellercard"><b style="font-size:22px">${d.gewijzigd.length}</b><span class="small">gewijzigd (titel of termen)</span></div><div class="tellercard"><b style="font-size:22px">${d.verdwenen.length}</b><span class="small">verdwenen</span></div></div>
        <p class="small" style="margin:0">Vaktermen: ${d.termenErbij} erbij, ${d.termenEraf} eraf.</p>
        ${d.nieuw.length ? `<div><b>Nieuw</b><ul>${lst(d.nieuw, b => `<li>${esc(L.leerjaarLabel(b.leerjaar) + ' ' + b.code + ' ' + b.titel)}</li>`)}</ul></div>` : ''}
        ${d.gewijzigd.length ? `<div><b>Gewijzigd</b><ul>${lst(d.gewijzigd, g => `<li>${esc(L.leerjaarLabel(g.nieuw.leerjaar) + ' ' + g.nieuw.code + ' ' + g.nieuw.titel)}${g.oud.titel !== g.nieuw.titel ? ' <span class="small">(was: ' + esc(g.oud.titel) + ')</span>' : ''}${g.erbij || g.eraf ? ` <span class="small">+${g.erbij} / −${g.eraf} termen</span>` : ''}</li>`)}</ul></div>` : ''}
        ${d.verdwenen.length ? `<div><b>Verdwenen</b><ul>${lst(d.verdwenen, b => `<li>${esc(L.leerjaarLabel(b.leerjaar) + ' ' + b.code + ' ' + b.titel)}</li>`)}</ul><p class="small">Lessen waarin een verdwenen basisstof gepland stond, blijven staan met de oude code.</p></div>` : ''}
        ${!d.nieuw.length && !d.gewijzigd.length && !d.verdwenen.length ? '<div class="okmsg">Er verandert niets: de inhoud is gelijk aan wat er nu in de planner staat.</div>' : ''}</div>
      <div class="dft"><div class="r"><button type="button" class="btn" data-a="close">Annuleren</button><button type="button" class="btn pri" data-a="importOk">Importeren</button></div></div></div>`;
  }

  // =========================================================
  // RENDER
  // =========================================================
  function viewHtml() {
    if (state.ingesteld === false) return startView();
    if (ui.view === 'toets') return toetsView();
    if (ui.view === 'archief') return archiefView();
    if (ui.view === 'inst') return instView();
    if (ui.view === 'clusters') return `<div class="head"><div class="ttl"><h1>Clusterplanning</h1></div></div><div class="stack">${instClusters()}</div>`;
    return weekView();
  }
  function render() {
    const app = document.getElementById('app');
    const scroll = window.scrollY; const as = document.getElementById('archScroll');
    ui.renderLater = false;
    const mob = isMobiel(); document.body.classList.toggle('mobiel', mob);
    app.innerHTML = (mob && state.ingesteld === false) ? `<div class="mob"><main id="main">${startView()}</main></div>` : mob ? mobielHtml() : `<div class="app">${navHtml()}<main id="main">${viewHtml()}</main></div>`;
    window.scrollTo(0, scroll);
    const as2 = document.getElementById('archScroll'); if (as2) as2.scrollTop = (as && !ui.archNaarOnder) ? as.scrollTop : as2.scrollHeight;
    ui.archNaarOnder = false;
    renderModal();
    bindDrop();
    ui.hlHover = null; ui.hlWacht = null; clearTimeout(ui.hlTimer); hlZet(); nuZet();
  }
  function renderModal() {
    let root = document.getElementById('modal');
    if (!ui.modal) { if (root) root.innerHTML = ''; return; }
    const m = ui.modal;
    const ov = root.querySelector('.overlay'); const st = ov ? ov.scrollTop : 0;
    const pl = root.querySelector('.pl'); const pst = pl ? pl.scrollTop : 0;
    const tsc = {}; root.querySelectorAll('.trmscroll, .tslijst').forEach(el => { tsc[(el.dataset.bs || 'ts')] = el.scrollTop; });
    const fn = { les: lesModalHtml, leeg: leegModalHtml, opm: opmModalHtml, twov: twovModalHtml,  instap: instapModalHtml, daguit: dagUitHtml, rcell: rcellModalHtml, rnieuw: roosterNieuwHtml, confirm: confirmHtml, import: importHtml, sync: syncModalHtml, keuze: syncKeuzeHtml }[m.kind];
    const first = !ov;
    root.innerHTML = `<div class="overlay" data-a="overlay">${fn(m)}</div>`;
    const ov2 = root.querySelector('.overlay'); ov2.scrollTop = st;
    const pl2 = root.querySelector('.pl'); if (pl2) pl2.scrollTop = pst;
    root.querySelectorAll('.trmscroll, .tslijst').forEach(el => {
      const key = el.dataset.bs || 'ts';
      if (tsc[key] !== undefined) el.scrollTop = tsc[key];
      else if (el.dataset.bs) { const h = el.querySelector('.tl .hd'); if (h) { const r = h.closest('.trm'); if (r.offsetTop + r.offsetHeight > el.clientHeight) el.scrollTop = r.offsetTop - 60; } }
    });
    if (first && !isMobiel()) { const f = root.querySelector('#lgTekst, #twTekst, .dialog input:not([type=file]):not([disabled]):not([data-m=notitie]), .dialog .btn.pri'); if (f && f.tagName === 'INPUT') f.focus(); }
  }

  // =========================================================
  // ACTIES
  // =========================================================
  const A = {
    syncOpen() { ui.modal = { kind: 'sync' }; renderModal(); },
    async syncIn() {
      const m = ui.modal; const tok = document.getElementById('syToken').value, repo = document.getElementById('syRepo').value;
      m.repo = repo; m.fout = null; m.bezig = true; renderModal();
      try { await Sync.verbind(tok, repo); m.bezig = false; m.nieuw = false; renderModal(); toast('Verbonden. Je planning wordt nu gesynchroniseerd.'); }
      catch (e) { m.bezig = false; m.fout = e.message; renderModal(); }
    },
    wizGa(ds) { ui.start = ds.v; render(); window.scrollTo(0, 0); },
    wizKlaar() { state.ingesteld = true; ui.start = null; ui.view = 'week'; commit(); window.scrollTo(0, 0); },
    syncKies(ds) { ui.modal = null; Sync.kies(ds.v); render(); },
    syncNieuw() { ui.modal.nieuw = true; renderModal(); },
    syncUit() { vraag('Loskoppelen?', 'Je planning blijft op dit apparaat staan, maar wordt niet meer gelijkgehouden met je andere apparaat. Je kunt later opnieuw verbinden met de toegangscode.', 'Loskoppelen', () => { Sync.afmelden(); ui.modal = null; render(); }); },
    syncNu() { Sync.nu(); },
    dagNav(ds) { ui.dag = dagStap(ui.dag, Number(ds.d)); render(); window.scrollTo(0, 0); },
    dagGa(ds) { ui.dag = ds.date; render(); },
    dagVandaag() { ui.dag = L.today(now()); render(); },
    nav(ds) { ui.view = ds.v; ui.datePop = null; render(); window.scrollTo(0, 0); },
    gotoBackup() { ui.view = 'inst'; ui.inst = 'gegevens'; render(); },
    wk(ds) { ui.week = L.addDays(ui.week, Number(ds.d)); render(); },
    wkToday() { ui.week = L.mondayOf(L.today(now())); ui.datePop = null; render(); },
    datePop() { ui.datePop = ui.datePop ? null : { month: L.iso(new Date(L.toDate(ui.week).getFullYear(), L.toDate(ui.week).getMonth(), 1)) }; render(); },
    datePopClose() { ui.datePop = null; render(); },
    dpMonth(ds) { const d = L.toDate(ui.datePop.month); d.setMonth(d.getMonth() + Number(ds.d)); ui.datePop.month = L.iso(d); render(); },
    gotoWeek(ds) { ui.week = L.mondayOf(ds.date); ui.datePop = null; render(); },
    modus(ds) {
      const d = ds.date, m = Number(ds.m);
      const zonder = Object.assign({}, state.dagen); delete zonder[d];
      const basis = L.dagInfo(Object.assign({}, state, { dagen: zonder }), d).modus;
      if (m === basis) delete state.dagen[d]; else state.dagen[d] = m;
      commit();
    },
    noteToggle(ds) { const n = (state.notities[ds.ma] || []).find(x => x.id === ds.id); if (n) { n.done = !n.done; commit(); } },
    noteDel(ds) { state.notities[ds.ma] = (state.notities[ds.ma] || []).filter(x => x.id !== ds.id); if (!state.notities[ds.ma].length) delete state.notities[ds.ma]; commit(); },
    openLes(ds) { if (ui.hlLang) { ui.hlLang = false; return; } if (isMobiel() && ui.hlTel && ds.cl === ui.hlTel) { ui.hlTel = null; render(); } openLes(ds.id); },
    hlTelUit() { ui.hlTel = null; render(); },
    weekVooruit() { ui.dag = L.addDays(ui.dag, 7); render(); window.scrollTo(0, 0); },
    openLeeg(ds) { openLeeg(ds.date, Number(ds.uur)); },
    openOpm(ds) { openOpm(ds.id); },
    openTwOv(ds) { openTwOv(ds.id); },
    newTwOv(ds) { openTwOv(null, ds.date); },
    close() { ui.modal = null; if (ui.renderLater) render(); else renderModal(); },
    overlay(ds, el, e) { if (e.target === el) { ui.modal = null; if (ui.renderLater) render(); else renderModal(); } },
    dType(ds) { ui.modal.draft.type = ds.t; ui.modal.picker = null; renderModal(); },
    dUit() { ui.modal.draft.uit = !ui.modal.draft.uit; renderModal(); },
    pickerToggle() { const m = ui.modal; if (m.picker) m.picker = null; else openPicker(m); renderModal(); if (m.picker) { const s = document.getElementById('pkSearch'); if (s) s.focus(); } },
    pkTheme(ds, el) { const pk = ui.modal.picker; const cur = el.getAttribute('aria-expanded') === 'true'; pk.open[ds.tk] = !cur; renderModal(); },
    // klik op een gekozen basisstof haalt hem weer uit de les (zoeklijst blijft dan open)
    bsPick(ds) { const m = ui.modal; const i = m.draft.bs.indexOf(ds.id); if (i >= 0) m.draft.bs.splice(i, 1); else { m.draft.bs.push(ds.id); m.picker = null; } renderModal(); },
    bsDel(ds) { const m = ui.modal; m.draft.bs = m.draft.bs.filter(x => x !== ds.id); renderModal(); },
    termToggle(ds) { const m = ui.modal; const b = M.bs[ds.bs]; const t = b.termen[Number(ds.i)]; const s = termStand(m, ds.bs, t); setTerm(m, ds.bs, t, s ? null : m.les.id); renderModal(); },
    tsBs(ds) { const m = ui.modal; const d = m.draft; if (d.type !== 'Basisstof') { d.type = 'Basisstof'; } const i = d.bs.indexOf(ds.id); if (i >= 0) d.bs.splice(i, 1); else d.bs.push(ds.id); m.picker = null; renderModal(); },
    tsThema(ds) { const m = ui.modal; m.tsOpen = m.tsOpen || {}; const el = document.querySelector(`[data-a=tsThema][data-tk="${ds.tk}"]`); m.tsOpen[ds.tk] = !(el && el.getAttribute('aria-expanded') === 'true'); renderModal(); },
    tsAlles() { ui.modal.tsAlles = !ui.modal.tsAlles; renderModal(); },
    termFold(ds) { const m = ui.modal; m.fold = m.fold || {}; m.fold[ds.bs] = !m.fold[ds.bs]; renderModal(); },
    tsHerh(ds) { const m = ui.modal; const d = m.draft; d.type = 'Herhaling'; d.thema = ds.tk; d.hLeerjaar = M.themas[ds.tk] ? M.themas[ds.tk].leerjaar : d.hLeerjaar; m.picker = null; renderModal(); },
    hThema(ds) { ui.modal.draft.thema = ds.tk; renderModal(); },
    hLj(ds) { ui.modal.draft.hLeerjaar = ds.lj; renderModal(); },
    lesSave() { lesOpslaan(ui.modal); },
    lesClear() { const m = ui.modal; vraag('Les leegmaken?', 'De invulling van deze les wordt gewist (lestype, basisstoffen, notitie, uitzetten). Aangevinkte termen van deze les worden ook gewist.', 'Leegmaken', () => { delete state.lessen[m.les.id]; bewaarTermen(m.les, { termen: {} }, {}); commit(); }); },
    lesDelExtra() { const m = ui.modal; vraag('Extra les verwijderen?', 'Deze extra les en wat erin staat worden verwijderd.', 'Verwijderen', () => { delete state.lessen[m.les.id]; bewaarTermen(m.les, { termen: {} }, {}); commit(); }, true); },
    lgTab(ds) { ui.modal.tab = ds.t; renderModal(); },
    lgTijd(ds) { ui.modal.afwijkend = ds.v === '1'; renderModal(); },
    lgSave() { leegOpslaan(ui.modal); },
    openNa(ds) { openNa(ds.date); },
    dagUit(ds) { const x = state.dagUit[ds.date]; ui.modal = { kind: 'daguit', date: ds.date, tekst: x ? (x.notitie || '') : '', bestaand: !!x }; renderModal(); const i = document.getElementById('duTekst'); if (i) i.focus(); },
    dagUitSave() { const m = ui.modal; const i = document.getElementById('duTekst'); state.dagUit[m.date] = { notitie: (i ? i.value : m.tekst).trim() }; ui.modal = null; commit(); },
    dagUitAan() { delete state.dagUit[ui.modal.date]; ui.modal = null; commit(); },
    lgHerh(ds) { ui.modal.herhaal = ds.v === '1'; renderModal(); },
    lgTot(ds) { ui.modal.totMode = ds.v === '1'; renderModal(); },
    rkSkip() { const m = ui.modal; const rk = state.reeksen[m.reeks]; rk.skip = (rk.skip || []).concat([m.date]); ui.modal = null; commit(); },
    rkStop() { const m = ui.modal; const rk = state.reeksen[m.reeks]; const tot = L.addDays(m.date, -1);
      vraag('Vaste opmerking stoppen?', `“${rk.tekst}” staat dan vanaf ${L.fmtKort(m.date)} niet meer in je planner. Eerdere weken blijven staan.`, 'Stoppen', () => { if (tot < rk.van) delete state.reeksen[m.reeks]; else rk.tot = tot; commit(); }); },
    opmSave() { const m = ui.modal;
      if (m.reeks) { if (!m.tekst.trim()) return fout('Typ een tekst.'); if (m.afwijkend && !tijdenOk(m.start, m.eind)) return fout('De eindtijd moet na de begintijd liggen.');
        const rk = state.reeksen[m.reeks]; rk.tekst = m.tekst.trim(); if (m.afwijkend || !m.uur) { rk.start = m.start; rk.eind = m.eind; delete rk.uur; } else { delete rk.start; delete rk.eind; rk.uur = m.uur; }
        if (m.totDatum && m.totDatum < rk.van) return fout('De einddatum ligt vóór de start van de reeks.'); rk.tot = m.totDatum || null; ui.modal = null; return commit(); } if (!m.tekst.trim()) return fout('Typ een tekst.'); if (m.afwijkend && !tijdenOk(m.start, m.eind)) return fout('De eindtijd moet na de begintijd liggen.'); const b = state.blokken[m.id]; b.tekst = m.tekst.trim(); if (m.afwijkend || !m.uur) { b.start = m.start; b.eind = m.eind; } else { delete b.start; delete b.eind; b.uur = m.uur; } ui.modal = null; commit(); },
    opmDel() { const m = ui.modal; if (m.reeks) { const rk = state.reeksen[m.reeks]; return vraag('Hele reeks verwijderen?', `“${rk.tekst}” verdwijnt uit alle weken, ook uit eerdere. Wil je alleen stoppen vanaf nu? Kies dan “Stoppen vanaf deze week”.`, 'Verwijderen', () => { delete state.reeksen[m.reeks]; commit(); }); } delete state.blokken[m.id]; ui.modal = null; commit(); },
    twovSave() { const m = ui.modal; if (!m.tekst.trim()) return fout('Typ een omschrijving.'); if (!tijdenOk(m.start, m.eind)) return fout('De eindtijd moet na de begintijd liggen.'); const id = m.id || uid('t'); state.blokken[id] = { id, date: m.date, kind: 'Overig', tekst: m.tekst.trim(), start: m.start, eind: m.eind, notitie: m.notitie.trim() }; ui.modal = null; commit(); },
    twovDel() { delete state.blokken[ui.modal.id]; ui.modal = null; commit(); },
    confirmOk() { const fn = ui.modal.fn; ui.modal = null; fn(); renderModal(); },
    // toetsweek
    twSel(ds) { ui.tw = ds.id; ui.twEdit = null; render(); },
    twEdit() { ui.twEdit = ui.tw; render(); },
    twEditKlaar() { ui.twEdit = null; render(); },
    twCoh(ds) { ui.twCohort = ds.c; render(); },
    twClear() { const tw = state.toetsweken.find(t => t.id === ui.tw); vraag('Data van ' + tw.naam + ' wissen?', 'De start- en einddatum worden leeggemaakt. De gekozen stof blijft bewaard.', 'Wissen', () => { tw.van = ''; tw.tot = ''; commit(); }); },
    twAlle(ds) {
      const tw = state.toetsweken.find(t => t.id === ui.tw); const s = twStof(tw, ds.c);
      if (s.alle !== false) { s.alle = false; s.perCluster = s.perCluster || {}; L.lesClusters(state).filter(c => c.slice(0, 2) === ds.c).forEach(c => { if (!s.perCluster[c] || !s.perCluster[c].length) s.perCluster[c] = (s.bs || []).slice(); }); }
      else s.alle = true;
      commit();
    },
    twTheme(ds) {
      const tw = state.toetsweken.find(t => t.id === ui.tw); const s = twStof(tw, ds.c);
      let arr = ds.cl ? ((s.perCluster = s.perCluster || {})[ds.cl] = s.perCluster[ds.cl] || []) : (s.bs = s.bs || []);
      const ids = M.themas[ds.tk].bs; const all = ids.every(id => arr.indexOf(id) >= 0);
      const nw = all ? arr.filter(id => ids.indexOf(id) < 0) : arr.concat(ids.filter(id => arr.indexOf(id) < 0));
      if (ds.cl) s.perCluster[ds.cl] = nw; else s.bs = nw;
      commit();
    },
    twBs(ds) {
      const tw = state.toetsweken.find(t => t.id === ui.tw); const s = twStof(tw, ds.c);
      const arr = ds.cl ? ((s.perCluster = s.perCluster || {})[ds.cl] || []) : (s.bs || []);
      const nw = arr.indexOf(ds.id) >= 0 ? arr.filter(x => x !== ds.id) : arr.concat([ds.id]);
      if (ds.cl) s.perCluster[ds.cl] = nw; else s.bs = nw;
      commit();
    },
    twOpen(ds) { ui.twOpen[ds.k] = ds.v === '1'; render(); },
    twHerh(ds) {
      const tw = state.toetsweken.find(t => t.id === ui.tw); tw.herhaal = tw.herhaal || {}; const h = tw.herhaal[ds.c] = tw.herhaal[ds.c] || {};
      const n = Math.max(0, (Number(h[ds.tk]) || 0) + Number(ds.d)); if (n) h[ds.tk] = n; else delete h[ds.tk];
      commit();
    },
    // archief
    archTab(ds) { ui.arch = ds.v; render(); },
    archWk(ds) { ui.archWeek = L.addDays(ui.archWeek, Number(ds.d)); render(); },
    archLast() { ui.archWeek = L.addDays(L.mondayOf(L.today(now())), -7); render(); },
    // instellingen
    instTab(ds) { ui.inst = ds.v; render(); },
    vakReset() { vraag('Standaarddata terugzetten?', 'De vakanties en feestdagen worden teruggezet naar de data van rijksoverheid.nl (regio Zuid). Je eigen vrije dagen blijven staan.', 'Terugzetten', () => { const v = L.vakantiesVoor(state.jaar.naam); if (v) state.jaar.vakanties = v.vakanties; commit(); }); },
    eigenAdd() { state.jaar.eigenDagen.push({ id: uid('e'), omschrijving: '', van: L.today(now()), tot: '', soort: 'Vrij' }); commit(); },
    eigenDel(ds) { state.jaar.eigenDagen.splice(Number(ds.i), 1); commit(); },
    clToggle(ds) {
      const a = state.clusters.actief; const i = a.indexOf(ds.c);
      if (i < 0) { a.push(ds.c); commit(); return; }
      const inRooster = state.rooster.some(r => Object.values(r.slots).some(d => Object.values(d).some(s => s && s.cluster === ds.c)));
      const doe = () => { a.splice(a.indexOf(ds.c), 1); commit(); };
      if (inRooster) vraag(ds.c + ' uitzetten?', ds.c + ' staat nog in je rooster. Als je het cluster uitzet, verdwijnt het uit de tellers en de toetsweekplanning, maar blijven de lessen in het rooster staan. Haal het ook uit het rooster als je het cluster niet meer hebt.', 'Uitzetten', doe);
      else doe();
    },
    openInstap(ds) { openInstap(ds.c); },
    insBs(ds) { const m = ui.modal; m.gedaan = m.gedaan.indexOf(ds.id) >= 0 ? m.gedaan.filter(x => x !== ds.id) : m.gedaan.concat([ds.id]); renderModal(); },
    insStart(ds) { instapZetStart(ui.modal, ds.id); renderModal(); },
    insNaarTw() { ui.modal = null; ui.view = 'toets'; render(); window.scrollTo(0, 0); },
    insClear() { delete state.clusters.instap[ui.modal.cluster]; ui.modal = null; commit(); },
    insSave() { const m = ui.modal; const herh = {}; Object.keys(m.herh || {}).forEach(tk => { if (m.herh[tk] > 0) herh[tk] = m.herh[tk]; });
      if (!m.start && !m.gedaan.length && !Object.keys(herh).length) delete state.clusters.instap[m.cluster];
      else { const tw = instapStof(m.cluster).tw; state.clusters.instap[m.cluster] = { start: m.start || null, gedaan: m.gedaan.slice(), herh, tw: tw ? tw.id : null }; }
      ui.modal = null; commit(); },
    insHerh(ds) { const m = ui.modal; m.herh[ds.tk] = Math.max(0, (Number(m.herh[ds.tk]) || 0) + Number(ds.d)); renderModal(); },
    ovgAdd() {
      const nm = document.getElementById('ovgNaam').value.trim(), lb = document.getElementById('ovgLabel').value.trim();
      const err = document.getElementById('ovgErr');
      if (!nm) { err.className = 'err'; err.textContent = 'Vul een naam in.'; return; }
      if (state.clusters.overig.some(g => g.naam === nm) || state.clusters.actief.indexOf(nm) >= 0) { err.className = 'err'; err.textContent = 'Die naam bestaat al.'; return; }
      state.clusters.overig.push({ naam: nm, label: lb || 'Overig' }); commit();
    },
    ovgDel(ds) { const g = state.clusters.overig[Number(ds.i)]; vraag(g.naam + ' verwijderen?', 'De groep verdwijnt uit de lijst. Haal hem ook uit je rooster als hij daar nog in staat.', 'Verwijderen', () => { state.clusters.overig.splice(Number(ds.i), 1); commit(); }, true); },
    roosterSel(ds) { ui.roosterId = ds.id; render(); },
    roosterNieuw() { const last = state.rooster.slice().sort((a, b) => a.vanaf < b.vanaf ? -1 : 1).pop(); let d = L.addDays(L.mondayOf(L.today(now())), 7); if (d <= last.vanaf) d = L.addDays(last.vanaf, 7); ui.modal = { kind: 'rnieuw', vanaf: d }; renderModal(); },
    rnSave() {
      const m = ui.modal; const first = state.rooster.slice().sort((a, b) => a.vanaf < b.vanaf ? -1 : 1)[0];
      if (!m.vanaf || m.vanaf <= first.vanaf) return fout('Kies een startdatum na ' + L.fmtKortJaar(first.vanaf) + '.');
      if (state.rooster.some(r => r.vanaf === m.vanaf)) return fout('Er is al een rooster met deze startdatum.');
      const basis = L.roosterVoor(state, m.vanaf);
      const nr = { id: uid('r'), naam: 'Rooster ' + (state.rooster.length + 1), vanaf: m.vanaf, modus: clone(basis.modus), slots: clone(basis.slots) };
      state.rooster.push(nr); ui.roosterId = nr.id; ui.modal = null; commit();
    },
    roosterDel() { const r = state.rooster.find(x => x.id === ui.roosterId); vraag(r.naam + ' verwijderen?', 'Deze roosterversie wordt verwijderd. Vanaf ' + L.fmtKortJaar(r.vanaf) + ' geldt dan weer het vorige rooster.', 'Verwijderen', () => { state.rooster = state.rooster.filter(x => x.id !== r.id); ui.roosterId = null; commit(); }, true); },
    openRcell(ds) { const r = state.rooster.find(x => x.id === ui.roosterId); const s = (r.slots[ds.wd] || {})[ds.u] || {}; ui.modal = { kind: 'rcell', wd: Number(ds.wd), u: Number(ds.u), cluster: s.cluster || '', lokaal: s.lokaal || '039' }; renderModal(); },
    rcSave() { const m = ui.modal; const r = state.rooster.find(x => x.id === ui.roosterId); r.slots[m.wd] = r.slots[m.wd] || {}; if (m.cluster) r.slots[m.wd][m.u] = { cluster: m.cluster, lokaal: m.lokaal.trim() }; else delete r.slots[m.wd][m.u]; ui.modal = null; commit(); },
    mOpen(ds) { ui.methodeOpen = ui.methodeOpen === ds.k ? null : ds.k; render(); },
    mBs(ds) { ui.methodeBsOpen[ds.id] = !ui.methodeBsOpen[ds.id]; render(); },
    mReset() { vraag('Terug naar standaardinhoud?', 'Je eigen import wordt vervangen door de standaardinhoud van Biologie voor Jou MAX 7.0 (dec 2026).', 'Terugzetten', () => { state.methode = null; M = L.indexMethode(methodeData()); commit(); }); },
    mTemplate() { const R = L.methodeNaarRijen(methodeData()); const data = window.XLSX.write([{ name: 'Basisstoffen', rows: R.bs, widths: [8, 9, 10, 9, 34, 12, 40] }, { name: 'Vaktermen', rows: R.vt, widths: [8, 9, 9, 12, 36, 40] }, { name: 'Uitleg', rows: uitlegRijen(), widths: [110] }]); bestandOpslaan('DOJO-methode-sjabloon.xlsx', data, 'mMsg'); },
    importOk() { const m = ui.modal; state.methode = Object.assign({}, m.methode, { importDatum: L.today(now()) }); M = L.indexMethode(methodeData()); ui.modal = null; commit(); toast('Methode-inhoud geïmporteerd.'); },
    backupSave() { const data = JSON.stringify({ app: 'DOJO Planner', versie: VERSIE, gemaakt: new Date().toISOString(), state }, null, 1); bestandOpslaan('DOJO-Planner-backup-' + L.today(now()) + '.json', data, 'bMsg', () => { state.laatsteBackup = new Date().toISOString(); commit(); toast('Back-up gemaakt.'); }); },
    resetAll() { vraag('Alles wissen?', 'Alle invulling, het rooster en de clusters worden gewist. Daarna stel je de planner opnieuw in. Dit kun je alleen ongedaan maken met een back-up.', 'Alles wissen', () => { const lb = state.laatsteBackup; state = L.legeState(L.today(now())); state.laatsteBackup = lb; M = L.indexMethode(methodeData()); commit(); toast('Planner gewist.'); }, true); }
  };
  function uitlegRijen() {
    return [['Uitleg DOJO Planner – methode-import'], ['Dit bestand is het vaste format om basisstoffen en vaktermen in de planner te zetten (Instellingen › Methode › importeren).'], [''],
      ['Tabblad Basisstoffen: één rij per basisstof.'], ['  Niveau = havo of vwo · Leerjaar = 4, 5 of 6 · Boekdeel = optioneel (bv. 4A) · Thema nr · Thema · Basisstof nr · Basisstof titel'], [''],
      ['Tabblad Vaktermen: één rij per vakterm, in de volgorde van de theorie (zo verschijnen ze in het lesvenster).'], ['  Niveau · Leerjaar · Thema nr · Basisstof nr · Basisstof titel (alleen ter controle) · Vakterm'], [''],
      ['Regels'], ['  De kolomnamen in rij 1 niet veranderen. De volgorde van kolommen mag anders; extra kolommen worden genegeerd.'], ['  Een basisstof wordt herkend aan niveau + leerjaar + thema nr + basisstof nr. Houd die gelijk als je alleen een titel of term aanpast, dan blijft je voortgang gekoppeld.'],
      ['  Laat je een basisstof weg, dan verdwijnt hij uit de keuzelijst. Lessen waarin hij al gepland stond, blijven staan.'], ['  Voor het opslaan toont de planner wat er verandert.']];
  }
  async function bestandOpslaan(naam, data, msgId, done) {
    const msg = document.getElementById(msgId);
    try {
      const dl = window.claude && window.claude.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 3000))]) : null;
      if (dl) { await dl.save({ filename: naam, data: typeof data === 'string' ? data : new Blob([data]) }); if (done) done(); return; }
    } catch (e) { if (e && e.code === 'declined') return; }
    const blob = new Blob([data], { type: naam.endsWith('.json') ? 'application/json' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = naam; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    if (done) done();
    if (msg) { msg.className = 'okmsg'; msg.style.marginTop = '10px'; msg.textContent = naam + ' staat in je map Downloads.'; }
  }

  // ---------- bestanden inlezen ----------
  async function leesMethodeBestand(file) {
    const msg = document.getElementById('mMsg');
    try {
      const wb = await window.XLSX.read(await file.arrayBuffer());
      const bs = wb['Basisstoffen'], vt = wb['Vaktermen'];
      if (!bs || !vt) { msg.className = 'err'; msg.style.marginTop = '10px'; msg.textContent = 'Het bestand moet de tabbladen “Basisstoffen” en “Vaktermen” hebben.'; return; }
      const r = L.rijenNaarMethode(bs, vt, methodeData().naam);
      if (r.fouten.length) { msg.className = 'err'; msg.style.marginTop = '10px'; msg.innerHTML = '<b>Niet geïmporteerd.</b><br>' + r.fouten.slice(0, 8).map(esc).join('<br>') + (r.fouten.length > 8 ? '<br>… en nog ' + (r.fouten.length - 8) + ' fouten.' : ''); return; }
      ui.modal = { kind: 'import', naam: file.name, methode: r.methode, waarsch: r.waarsch, diff: L.methodeVerschil(methodeData(), r.methode) };
      renderModal();
    } catch (e) { msg.className = 'err'; msg.style.marginTop = '10px'; msg.textContent = 'Dit bestand kon niet gelezen worden: ' + (e.message || e); }
  }
  async function leesBackup(file) {
    const msg = document.getElementById('bMsg');
    try {
      const obj = JSON.parse(await file.text());
      const st = obj && obj.state;
      if (!st || !st.jaar || !st.rooster || !st.lessen) throw new Error('Dit is geen back-up van de DOJO Planner.');
      vraag('Back-up terugzetten?', 'Alles in de planner wordt vervangen door de back-up van ' + (obj.gemaakt ? new Date(obj.gemaakt).toLocaleString('nl-NL') : 'onbekende datum') + '. Wat je daarna hebt ingevuld, gaat verloren.', 'Terugzetten', () => { state = migrate(st); M = L.indexMethode(methodeData()); commit(); toast('Back-up teruggezet.'); });
    } catch (e) { msg.className = 'err'; msg.style.marginTop = '10px'; msg.textContent = e.message || 'Bestand kon niet gelezen worden.'; }
  }
  function bindDrop() {
    const dz = document.getElementById('dropzone'); if (!dz) return;
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('over'));
    dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) leesMethodeBestand(f); });
  }

  // ---------- events ----------
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]');
    if (ui.datePop && !e.target.closest('.popover') && !(el && el.dataset.a === 'datePop')) { ui.datePop = null; render(); if (!el || el.closest('.popover')) return; }
    if (!el || el.disabled) return;
    const fn = A[el.dataset.a]; if (fn) { fn(el.dataset, el, e); }
  });
  document.addEventListener('input', e => {
    const t = e.target; const m = ui.modal;
    if (t.dataset.m && m && m.draft) m.draft[t.dataset.m] = t.value;
    else if (t.dataset.lg && m) { if (t.dataset.lg === 'cluster' || t.dataset.lg === 'lokaal') { m.les[t.dataset.lg] = t.value; if (t.dataset.lg === 'cluster') { m.les.overig = L.isOverigGroep(state, t.value); m.draft = nieuwDraft(m.les); m.picker = null; renderModal(); } } else m[t.dataset.lg] = t.value; }
    else if (t.dataset.pk && m && m.picker) {
      m.picker[t.dataset.pk] = t.value;
      if (t.dataset.pk === 'leerjaar') { m.picker.open = {}; m.picker.autoOpen = autoOpenThemes(m, t.value); }
      const pos = t.selectionStart; renderModal(); const s = document.getElementById('pkSearch'); if (t.dataset.pk === 'q' && s) { s.focus(); try { s.setSelectionRange(pos, pos); } catch (x) { } }
    }
    else if (t.dataset.rc && m) m[t.dataset.rc] = t.value;
    else if (t.dataset.rn && m) m[t.dataset.rn] = t.value;
  });
  document.addEventListener('change', e => {
    const t = e.target; const m = ui.modal;
    if (t.id === 'dagKies' && /^\d{4}-\d\d-\d\d$/.test(t.value)) { ui.dag = t.value; render(); return; }
    if (t.dataset.ins && m) {
      instapZetStart(m, t.value);
      renderModal(); return;
    }
    if (t.dataset.tw) {
      const tw = state.toetsweken.find(x => x.id === ui.tw); const v = t.value;
      tw[t.dataset.tw] = v;
      if (t.dataset.tw === 'van' && v && (!tw.tot || tw.tot < v)) tw.tot = L.addDays(v, Math.max(0, 5 - L.weekday(v)));
      const err = document.getElementById('twErr');
      if (tw.van && tw.tot && tw.tot < tw.van) { tw.tot = tw.van; }
      const overlap = tw.van && tw.tot && state.toetsweken.some(x => x !== tw && x.van && x.tot && x.van <= tw.tot && x.tot >= tw.van);
      if (overlap) { tw[t.dataset.tw] = ''; commit(); const e2 = document.getElementById('twErr'); if (e2) { e2.className = 'err'; e2.style.marginTop = '10px'; e2.textContent = 'Deze periode overlapt met een andere toetsweek.'; } return; }
      if (err) err.textContent = '';
      commit(); return;
    }
    if (t.dataset.jaar) { if (t.value) { state.jaar[t.dataset.jaar] = t.value; commit(); } return; }
    if (t.dataset.vak !== undefined) { const v = state.jaar.vakanties[Number(t.dataset.vak)]; if (t.value) { v[t.dataset.k] = t.value; if (v.soort === 'feestdag') v.tot = t.value; if (v.tot < v.van) v.tot = v.van; commit(); } return; }
    if (t.dataset.eigen !== undefined) { const v = state.jaar.eigenDagen[Number(t.dataset.eigen)]; v[t.dataset.k] = t.value; if (v.tot && v.van && v.tot < v.van) v.tot = ''; commit({ render: t.dataset.k !== 'omschrijving' }); if (t.dataset.k === 'omschrijving') rev++; return; }
    if (t.dataset.ovg !== undefined) { state.clusters.overig[Number(t.dataset.ovg)].label = t.value.trim() || 'Overig'; commit(); return; }
    if (t.dataset.rmodus) { const r = state.rooster.find(x => x.id === ui.roosterId); r.modus[t.dataset.rmodus] = Number(t.value); commit(); return; }
    if (t.dataset.rvanaf) { const r = state.rooster.find(x => x.id === ui.roosterId); const first = state.rooster.slice().sort((a, b) => a.vanaf < b.vanaf ? -1 : 1)[0]; if (t.value && t.value > first.vanaf && !state.rooster.some(x => x !== r && x.vanaf === t.value)) { r.vanaf = t.value; commit(); } else render(); return; }
    if (t.dataset.arch) { if (t.dataset.arch === 'cluster') ui.archCluster = t.value; else ui.archType = t.value; ui.archNaarOnder = true; render(); return; }
    if (t.id === 'mFile' && t.files[0]) { leesMethodeBestand(t.files[0]); t.value = ''; return; }
    if (t.id === 'backupFile' && t.files[0]) { leesBackup(t.files[0]); t.value = ''; return; }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (ui.modal) { if (ui.modal.picker) { ui.modal.picker = null; } else ui.modal = null; renderModal(); } else if (ui.datePop) { ui.datePop = null; render(); } return; }
    const t = e.target;
    if (t.id === 'noteInput' && e.key === 'Enter') {
      const v = t.value.trim(); if (!v) return;
      const ma = t.dataset.ma; (state.notities[ma] = state.notities[ma] || []).push({ id: uid('n'), t: v, done: false });
      commit(); const ni = document.getElementById('noteInput'); if (ni) ni.focus();
    }
    if (e.key === 'Enter' && t.dataset && (t.dataset.lg === 'tekst') && ui.modal && t.tagName === 'INPUT') { e.preventDefault(); const b = document.querySelector('.dialog .btn.pri'); if (b) b.click(); }
    if (!ui.modal && ui.view === 'week' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName || '')) {
      if (e.key === 'ArrowLeft') A.wk({ d: -7 }); if (e.key === 'ArrowRight') A.wk({ d: 7 });
    }
  });
  document.addEventListener('mouseover', e => {
    if (ui.modal || isMobiel()) return;
    const l = e.target.closest && e.target.closest('#main .les[data-cl]'); const cl = l ? l.dataset.cl : null;
    if (cl === ui.hlWacht) return; ui.hlWacht = cl; clearTimeout(ui.hlTimer);
    // kleine vertraging: alleen oplichten als de muis even blijft staan (geen geflikker bij overbewegen)
    if (!cl) { ui.hlHover = null; hlZet(); } else ui.hlTimer = setTimeout(() => { ui.hlHover = cl; hlZet(); }, 350);
  });
  // slepen met het bolletje in de termenlijst
  let drag = null;
  document.addEventListener('pointerdown', e => {
    const tl = e.target.closest('[data-drag]'); if (!tl || !ui.modal) return;
    e.preventDefault(); drag = { bs: tl.dataset.drag, last: -1 };
    dragTo(Number(tl.dataset.i));
  });
  function dragAt(x, y) { const el = document.elementFromPoint(x, y); const row = el && el.closest('.trm'); if (row && row.dataset.bs === drag.bs) dragTo(Number(row.dataset.i)); }
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    drag.x = e.clientX; drag.y = e.clientY;
    dragAt(e.clientX, e.clientY);
    // bij de rand van het termenvak: vanzelf meeschuiven
    if (!drag.timer) drag.timer = setInterval(() => {
      if (!drag) return; const box = document.querySelector(`.trmscroll[data-bs="${drag.bs}"]`); if (!box) return;
      const r = box.getBoundingClientRect(); let dy = 0;
      if (drag.y > r.bottom - 28) dy = Math.min(18, drag.y - (r.bottom - 28) + 4); else if (drag.y < r.top + 28) dy = -Math.min(18, (r.top + 28) - drag.y + 4);
      if (dy) { box.scrollTop += dy; dragAt(drag.x, Math.max(r.top + 4, Math.min(r.bottom - 4, drag.y))); }
    }, 40);
  });
  document.addEventListener('pointerup', () => { if (drag && drag.timer) clearInterval(drag.timer); drag = null; });
  function dragTo(i) { if (drag.last === i) return; drag.last = i; setHandle(ui.modal, drag.bs, i); renderModal(); }

  let lastW = window.innerWidth, lastH = window.innerHeight;
  // ---------- Swipen naar vorige/volgende week (touchpad en touchscreen) ----------
  function kanSwipen() { return (ui.view === 'week' || isMobiel()) && !ui.modal && !ui.datePop; }
  function swipeWeek(richting) { if (isMobiel()) { ui.dag = dagStap(ui.dag, richting); render(); window.scrollTo(0, 0); return; } ui.week = L.addDays(ui.week, 7 * richting); render(); }
  let swAcc = 0, swLock = false, swTimer = null;
  window.addEventListener('wheel', e => {
    if (!kanSwipen() || e.ctrlKey) return;
    const f = e.deltaMode === 1 ? 16 : 1; const dx = e.deltaX * f, dy = e.deltaY * f;
    if (Math.abs(dx) < Math.abs(dy) * 0.8) return; // vooral verticaal: gewoon scrollen
    e.preventDefault();
    clearTimeout(swTimer); swTimer = setTimeout(() => { swAcc = 0; swLock = false; }, 250); // gebaar afgelopen
    if (swLock) return;
    swAcc += dx;
    if (Math.abs(swAcc) > 35) { swipeWeek(swAcc > 0 ? 1 : -1); swAcc = 0; swLock = true; }
  }, { passive: false });
  let tStart = null;
  // telefoon: les ingedrukt houden = cluster laten oplichten
  let hlDruk = null;
  document.addEventListener('pointerdown', e => {
    if (!isMobiel() || ui.modal) return; ui.hlLang = false;
    const l = e.target.closest && e.target.closest('#main .les[data-cl]'); if (!l) return;
    const cl = l.dataset.cl, x = e.clientX, y = e.clientY;
    hlDruk = { x, y, t: setTimeout(() => hlAan(cl), 450) };
  });
  function hlAan(cl) {
    if (hlDruk) { clearTimeout(hlDruk.t); hlDruk = null; }
    if (ui.hlLang && ui.hlTel === cl) return;
    ui.hlTel = cl; ui.hlLang = true; if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) { } render();
  }
  const hlStop = () => { if (hlDruk) { clearTimeout(hlDruk.t); hlDruk = null; } };
  document.addEventListener('pointermove', e => { if (hlDruk && Math.hypot(e.clientX - hlDruk.x, e.clientY - hlDruk.y) > 10) hlStop(); });
  document.addEventListener('pointerup', hlStop); document.addEventListener('pointercancel', hlStop);
  // Android meldt een lange druk als contextmenu: ook dan oplichten (vangnet als de timer is afgebroken)
  document.addEventListener('contextmenu', e => { const l = isMobiel() && e.target.closest && e.target.closest('#main .les'); if (!l) return; e.preventDefault(); if (l.dataset.cl && !ui.modal) hlAan(l.dataset.cl); });
  window.addEventListener('touchstart', e => { tStart = (kanSwipen() && e.touches.length === 1) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  window.addEventListener('touchend', e => {
    if (!tStart || !kanSwipen()) return; const t = e.changedTouches[0]; const dx = t.clientX - tStart.x, dy = t.clientY - tStart.y; tStart = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) swipeWeek(dx < 0 ? 1 : -1);
  }, { passive: true });
  window.addEventListener('resize', () => { if (Math.abs(window.innerHeight - lastH) > 40 || Math.abs(window.innerWidth - lastW) > 40) { lastW = window.innerWidth; lastH = window.innerHeight; if (ui.view !== 'inst' && ui.view !== 'clusters') render(); } });
  window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { state = migrate(JSON.parse(e.newValue)); vorige = clone(state); M = L.indexMethode(methodeData()); rev++; render(); } catch (x) { } } });
  // elke minuut: nu-lijn en 'voorbij' bijwerken
  setInterval(() => { nuZet(); const a = document.activeElement; if (ui.modal || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) return; rev++; if (ui.view === 'week' || ui.view === 'toets') render(); }, 60000);

  // ---------- start ----------
  function start() {
    const saved = Store.load();
    state = saved ? migrate(saved) : L.legeState(L.today(now()));
    if (!saved) { state.gemaakt = new Date().toISOString(); Store.save(state); }
    M = L.indexMethode(methodeData());
    vorige = clone(state);
    ui.week = L.mondayOf(L.today(now()));
    ui.dag = L.today(now());
    // in het weekend: toon de komende week
    if (L.weekday(L.today(now())) >= 6) ui.week = L.addDays(ui.week, 7);
    render();
    if (window.Sync) {
      Sync.onChange = () => { if (Sync.status === 'keuze' && !(ui.modal && ui.modal.kind === 'keuze')) { ui.modal = { kind: 'keuze' }; renderModal(); } renderSync(); };
      Sync.init({
        get: () => state,
        set: st => { state = migrate(st); vorige = clone(state); Store.save(state); M = L.indexMethode(methodeData()); rev++; if (ui.modal || bezigMetTypen()) { ui.renderLater = true; renderSync(); } else render(); }
      });
    }
  }
  function bezigMetTypen() { const a = document.activeElement; return !!(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }
  window.DOJO = { get state() { return state; }, ui, commit, setNow(d) { nowOverride = d; rev++; ui.week = L.mondayOf(L.today(now())); render(); }, render, A, openLes, reload() { state = migrate(Store.load() || L.legeState(L.today(now()))); M = L.indexMethode(methodeData()); rev++; render(); } };
  start();
})();

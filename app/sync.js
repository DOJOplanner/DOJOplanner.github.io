/* DOJO Planner – synchroniseren via een privé GitHub-opslagplek (één JSON-bestand)
 * Merge-regel: per onderdeel (les, termen, notities, blok, dag, reeks; en elke instelling als geheel)
 * wint de nieuwste wijziging. Elke wijziging krijgt een tijdstempel in state._ts.
 * Vaktermen gaan per term (niet per basisstof), zodat vinkjes van twee apparaten allebei blijven.
 */
(function (root) {
  'use strict';
  const COLL = ['lessen', 'termen', 'notities', 'blokken', 'dagen', 'dagUit', 'reeksen'];
  const TOP = ['jaar', 'clusters', 'rooster', 'toetsweken', 'methode', 'laatsteBackup', 'gemaakt', 'versie', 'ingesteld'];
  const NUL = '1970-01-01T00:00:00.000Z';
  const js = v => JSON.stringify(v === undefined ? null : v);
  // Zelfde inhoud = zelfde tekst, ongeacht de volgorde van de sleutels (die verschilt per apparaat)
  const canon = v => Array.isArray(v) ? v.map(canon) : (v && typeof v === 'object') ? Object.keys(v).sort().reduce((o, k) => { o[k] = canon(v[k]); return o; }, {}) : v;
  const cjs = v => JSON.stringify(canon(v === undefined ? null : v));
  // tijdstempel van één vakterm: 'termen/<cluster|bs>\n<term>'
  const TK = (k, t) => 'termen/' + k + '\n' + t;

  // Vergelijk vorige en nieuwe staat; zet tijdstempel bij alles wat veranderd is.
  function stamp(prev, st, nu) {
    st._ts = st._ts || {};
    COLL.forEach(c => {
      const a = (prev && prev[c]) || {}, b = st[c] || {};
      const keys = new Set(Object.keys(a).concat(Object.keys(b)));
      keys.forEach(k => {
        if (cjs(a[k]) === cjs(b[k])) return;
        if (c !== 'termen') { st._ts[c + '/' + k] = nu; return; }
        const ta = a[k] || {}, tb = b[k] || {};
        new Set(Object.keys(ta).concat(Object.keys(tb))).forEach(t => { if (js(ta[t]) !== js(tb[t])) st._ts[TK(k, t)] = nu; });
      });
    });
    TOP.forEach(k => { if (cjs(prev ? prev[k] : undefined) !== cjs(st[k])) st._ts['$/' + k] = nu; });
    return st;
  }
  function tsVan(st, key) { return (st._ts && st._ts[key]) || NUL; }

  // Voeg lokale en externe staat samen. Geeft nieuw object terug.
  function merge(local, remote) {
    const out = JSON.parse(JSON.stringify(local));
    out._ts = out._ts || {};
    const rts = remote._ts || {};
    COLL.forEach(c => {
      out[c] = out[c] || {};
      if (c === 'termen') { mergeTermen(local, remote, out); return; }
      const rc = remote[c] || {};
      const keys = new Set(Object.keys(out[c]).concat(Object.keys(rc)));
      Object.keys(rts).forEach(k => { if (k.indexOf(c + '/') === 0) keys.add(k.slice(c.length + 1)); });
      keys.forEach(k => {
        const key = c + '/' + k, tl = tsVan(local, key), tr = tsVan(remote, key);
        const inL = Object.prototype.hasOwnProperty.call(out[c], k), inR = Object.prototype.hasOwnProperty.call(rc, k);
        if (tr > tl || (tr === tl && !inL && inR && tl === NUL)) {
          if (inR) out[c][k] = JSON.parse(js(rc[k])); else delete out[c][k];
          if (rts[key]) out._ts[key] = rts[key];
        }
      });
    });
    TOP.forEach(k => {
      const key = '$/' + k;
      if (tsVan(remote, key) > tsVan(local, key)) {
        if (remote[k] === undefined) delete out[k]; else out[k] = JSON.parse(js(remote[k]));
        out._ts[key] = rts[key];
      }
    });
    const g = [local.gewijzigd || '', remote.gewijzigd || ''].sort();
    out.gewijzigd = g[1] || out.gewijzigd;
    return out;
  }
  // Vaktermen per term samenvoegen. Oude tijdstempels per basisstof ('termen/<key>') gelden voor alle termen ervan.
  function mergeTermen(local, remote, out) {
    const lc = local.termen || {}, rc = remote.termen || {}, rts = remote._ts || {};
    const per = {}; // key -> Set(term)
    const add = (k, t) => { (per[k] = per[k] || new Set()); if (t !== undefined) per[k].add(t); };
    [lc, rc].forEach(c => Object.keys(c).forEach(k => { add(k); Object.keys(c[k] || {}).forEach(t => add(k, t)); }));
    [local._ts || {}, rts].forEach(ts => Object.keys(ts).forEach(x => {
      if (x.indexOf('termen/') !== 0) return;
      const r = x.slice(7), i = r.indexOf('\n');
      if (i < 0) add(r); else add(r.slice(0, i), r.slice(i + 1));
    }));
    const ts = (st, k, t) => { const a = tsVan(st, TK(k, t)), b = tsVan(st, 'termen/' + k); return a > b ? a : b; };
    const res = {};
    Object.keys(per).forEach(k => {
      const lk = lc[k] || {}, rk = rc[k] || {}, o = {};
      per[k].forEach(t => {
        const tl = ts(local, k, t), tr = ts(remote, k, t);
        const inL = Object.prototype.hasOwnProperty.call(lk, t), inR = Object.prototype.hasOwnProperty.call(rk, t);
        const neemR = tr > tl || (tr === tl && !inL && inR && tl === NUL);
        if (neemR) { if (inR) o[t] = rk[t]; if (rts[TK(k, t)]) out._ts[TK(k, t)] = rts[TK(k, t)]; }
        else if (inL) o[t] = lk[t];
      });
      if (tsVan(remote, 'termen/' + k) > tsVan(local, 'termen/' + k)) out._ts['termen/' + k] = rts['termen/' + k];
      if (Object.keys(o).length) res[k] = o;
    });
    out.termen = res;
  }
  // Inhoud vergelijken zonder vluchtige velden, los van de volgorde van sleutels
  function zelfde(a, b) {
    const k = s => { const c = Object.assign({}, s); delete c.gewijzigd; delete c._sync; return cjs(c); };
    return k(a) === k(b);
  }
  // Heeft dit apparaat nog nooit iets eigens ingevuld? (nieuwe telefoon)
  function isLeeg(st) { return !st._ts || !Object.keys(st._ts).length; }

  const api = { COLL, TOP, stamp, merge, zelfde, isLeeg };

  // ================= Engine (alleen in de browser) =================
  if (typeof window === 'undefined') { module.exports = api; return; }

  const CFG = window.DOJO_CONFIG || {};
  const BESTAND = 'dojo-planner.json';
  const KEY_GH = 'dojo-sync-github'; // {token, repo} – alleen op dit apparaat
  const META_KEY = 'dojo-sync-meta'; // {sha, laatste}
  const lj = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const sj = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const lees = () => lj(META_KEY), schrijf = m => sj(META_KEY, m);

  const S = {
    api,
    beschikbaar: /^https?:$/.test(location.protocol),
    status: 'uit', // uit | aanmelden | bezig | ok | offline | fout
    melding: '', account: null, repo: null, laatste: lees().laatste || null,
    keuze: null,
    onChange: null, hooks: null, timer: null, loopt: false, nogEens: false, gestart: false
  };
  function zet(status, melding) { S.status = status; S.melding = melding || ''; if (S.onChange) S.onChange(); }
  const gh = () => lj(KEY_GH);

  function init(hooks) {
    S.hooks = hooks;
    if (!S.beschikbaar) { zet('uit'); return; }
    const c = gh();
    if (!c.token) { zet('aanmelden'); return; }
    S.account = c.repo; S.repo = c.repo;
    start();
  }
  function start() {
    nu();
    if (S.gestart) return; S.gestart = true;
    window.addEventListener('online', () => nu());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') nu(); });
    setInterval(() => { if (document.visibilityState === 'visible') nu(); }, 60000);
  }
  // Toegangscode controleren en bewaren
  async function verbind(token, repo) {
    token = (token || '').trim(); repo = (repo || '').trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
    if (!token) throw new Error('Plak eerst de toegangscode.');
    if (!repo) repo = await zoekRepo(token);
    const r = await fetch('https://api.github.com/repos/' + repo, { headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    if (r.status === 401) throw new Error('Deze toegangscode werkt niet. Controleer of je hem helemaal hebt gekopieerd.');
    if (r.status === 404 || r.status === 403) throw new Error('Met deze toegangscode kan ik ' + repo + ' niet openen. Kies bij het aanmaken "Only select repositories" met ' + repo.split('/')[1] + ', en bij Contents "Read and write".');
    if (!r.ok) throw new Error('GitHub gaf een fout (' + r.status + ').');
    sj(KEY_GH, { token, repo }); schrijf({});
    S.account = repo; S.repo = repo;
    start();
  }
  // Welke opslagplek mag deze toegangscode beschrijven? (fine-grained token met één repo)
  async function zoekRepo(token) {
    const r = await fetch('https://api.github.com/user/repos?per_page=100&sort=updated', { headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    if (r.status === 401) throw new Error('Deze toegangscode werkt niet. Controleer of je hem helemaal hebt gekopieerd.');
    if (!r.ok) throw new Error('Vul hieronder ook de opslagplek in (bv. jouwnaam/dojo-data).');
    const lijst = (await r.json()).filter(x => x.private && (!x.permissions || x.permissions.push));
    const dojo = lijst.filter(x => /dojo/i.test(x.name));
    const kies = lijst.length === 1 ? lijst : dojo.length === 1 ? dojo : [];
    if (!kies.length) throw new Error(lijst.length ? 'Deze code geeft toegang tot meerdere opslagplekken. Vul hieronder in welke (bv. jouwnaam/dojo-data).' : 'Met deze code vind ik geen privé-opslagplek. Kies bij het aanmaken van de code "Only select repositories" met je dojo-data, en bij Contents "Read and write".');
    return kies[0].full_name;
  }
  // Eerste koppeling met al gevulde opslag én gevuld apparaat: de gebruiker kiest
  async function kies(v) {
    const k = S.keuze; S.keuze = null; if (!k) return;
    const meta = lees();
    if (v === 'opslag') { S.hooks.set(JSON.parse(JSON.stringify(k.remote))); schrijf(Object.assign(meta, { sha: k.sha })); clean(gen()); zet('ok'); }
    else if (v === 'apparaat') { schrijf(Object.assign(meta, { sha: k.sha, forceer: true })); nu(); }
    else { schrijf(Object.assign(meta, { sha: k.sha, samen: true })); nu(); }
  }
  function afmelden() { localStorage.removeItem(KEY_GH); schrijf({}); S.account = null; S.repo = null; zet('aanmelden'); }

  function uitleg(e) { return 'Synchroniseren lukte niet: ' + ((e && e.message) || '').slice(0, 160); }
  // wijziging lokaal -> even wachten en dan versturen
  const DIRTY = 'dojo-sync-dirty';
  const gen = () => Number(localStorage.getItem(DIRTY) || 0);
  function gewijzigd() { try { localStorage.setItem(DIRTY, String(gen() + 1)); } catch (e) { } if (!S.account) return; clearTimeout(S.timer); S.timer = setTimeout(nu, 2500); }
  async function nu() {
    if (!S.account) return;
    if (S.loopt) { S.nogEens = true; return; }
    if (!navigator.onLine) { zet('offline'); return; }
    S.loopt = true; zet('bezig');
    try {
      let klaar = false;
      for (let poging = 0; poging < 4 && !klaar; poging++) klaar = await ronde();
      S.laatste = new Date().toISOString(); const m = lees(); m.laatste = S.laatste; schrijf(m);
      zet('ok');
    } catch (e) {
      if (e && e.keuze) zet('keuze');
      else if (e && e.opnieuw) zet('aanmelden', e.message);
      else if (!navigator.onLine || (e && e.name === 'TypeError')) zet('offline');
      else zet('fout', uitleg(e));
    } finally {
      S.loopt = false;
      if (S.nogEens) { S.nogEens = false; setTimeout(nu, 300); }
    }
  }
  function b64(str) { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(b) { const s = atob(b.replace(/\s/g, '')); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new TextDecoder().decode(a); }
  function clean(g0) { if (gen() === g0) localStorage.removeItem(DIRTY); }
  async function github(pad, opt) {
    const c = gh(); opt = opt || {};
    opt.headers = Object.assign({ Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json' }, opt.headers || {});
    opt.cache = 'no-store';
    const r = await fetch('https://api.github.com/repos/' + c.repo + '/contents/' + pad, opt);
    if (r.status === 401) { const x = new Error('De toegangscode werkt niet meer (verlopen?). Maak een nieuwe aan en plak die hier.'); x.opnieuw = true; throw x; }
    return r;
  }
  // Eén ronde: ophalen, samenvoegen, terugschrijven. true = klaar, false = opnieuw (tussendoor gewijzigd)
  async function ronde() {
    const meta = lees();
    let r = await github(BESTAND + '?t=' + Date.now());
    let remote = null, sha = null;
    if (r.status === 404) remote = null;
    else if (!r.ok) throw new Error('ophalen mislukt (' + r.status + ')');
    else {
      const j = await r.json(); sha = j.sha;
      let txt;
      if (j.content && j.encoding === 'base64') txt = unb64(j.content);
      else { const raw = await github(BESTAND + '?t=' + Date.now(), { headers: { Accept: 'application/vnd.github.raw' } }); txt = await raw.text(); }
      remote = JSON.parse(txt);
    }
    const g0 = gen();
    if (remote && meta.sha === sha && !g0 && !meta.forceer && !meta.samen) return true; // niets nieuws
    const local = S.hooks.get();
    if (!remote && api.isLeeg(local)) return true; // nog niets om te bewaren
    const eerste = !meta.sha;
    if (remote && eerste && !api.isLeeg(local) && !api.isLeeg(remote) && !api.zelfde(local, remote)) {
      S.keuze = { remote, sha }; const x = new Error('keuze'); x.keuze = true; throw x;
    }
    let merged;
    if (!remote || meta.forceer) merged = local;
    else if (api.isLeeg(local) && eerste) merged = JSON.parse(JSON.stringify(remote)); // nieuw apparaat: neem alles over
    else merged = api.merge(local, remote);
    delete meta.forceer; delete meta.samen;
    if (!api.zelfde(merged, local)) S.hooks.set(merged);
    if (remote && api.zelfde(merged, remote)) { schrijf(Object.assign(meta, { sha })); clean(g0); return true; }
    const body = { message: 'Planner bijgewerkt (' + (/Mobi|Android/i.test(navigator.userAgent) ? 'telefoon' : 'laptop') + ')', content: b64(JSON.stringify(merged)) };
    if (sha) body.sha = sha;
    r = await github(BESTAND, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) return false; // iemand anders was net eerder
    if (!r.ok) throw new Error('opslaan mislukt (' + r.status + ')');
    const j = await r.json();
    schrijf(Object.assign(meta, { sha: j.content.sha })); clean(g0);
    return true;
  }
  Object.assign(S, { init, verbind, afmelden, gewijzigd, nu, kies });
  root.Sync = S;
})(typeof window !== 'undefined' ? window : globalThis);

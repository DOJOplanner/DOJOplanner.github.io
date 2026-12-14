/* DOJO Planner – synchroniseren via OneDrive (Microsoft Graph, app-map)
 * Merge-regel: per onderdeel (les, termen, notities, blok, dag, reeks; en elke instelling als geheel)
 * wint de nieuwste wijziging. Elke wijziging krijgt een tijdstempel in state._ts.
 */
(function (root) {
  'use strict';
  const COLL = ['lessen', 'termen', 'notities', 'blokken', 'dagen', 'dagUit', 'reeksen'];
  const TOP = ['jaar', 'clusters', 'rooster', 'toetsweken', 'methode', 'laatsteBackup', 'gemaakt', 'versie'];
  const NUL = '1970-01-01T00:00:00.000Z';
  const js = v => JSON.stringify(v === undefined ? null : v);

  // Vergelijk vorige en nieuwe staat; zet tijdstempel bij alles wat veranderd is.
  function stamp(prev, st, nu) {
    st._ts = st._ts || {};
    COLL.forEach(c => {
      const a = (prev && prev[c]) || {}, b = st[c] || {};
      const keys = new Set(Object.keys(a).concat(Object.keys(b)));
      keys.forEach(k => { if (js(a[k]) !== js(b[k])) st._ts[c + '/' + k] = nu; });
    });
    TOP.forEach(k => { if (js(prev ? prev[k] : undefined) !== js(st[k])) st._ts['$/' + k] = nu; });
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
  // Inhoud vergelijken zonder vluchtige velden
  function zelfde(a, b) {
    const k = s => { const c = Object.assign({}, s); delete c.gewijzigd; delete c._sync; return js(c); };
    return k(a) === k(b);
  }
  // Heeft dit apparaat nog nooit iets eigens ingevuld? (nieuwe telefoon)
  function isLeeg(st) { return !st._ts || !Object.keys(st._ts).length; }

  const api = { COLL, TOP, stamp, merge, zelfde, isLeeg };

  // ================= Engine (alleen in de browser) =================
  if (typeof window === 'undefined') { module.exports = api; return; }

  const CFG = window.DOJO_CONFIG || {};
  const BESTAND = 'dojo-planner.json';
  const ITEM = 'https://graph.microsoft.com/v1.0/me/drive/special/approot:/' + BESTAND;
  const SCOPES = ['User.Read', 'Files.ReadWrite.AppFolder'];
  const META_KEY = 'dojo-sync-meta'; // {eTag, account, laatste}
  const lees = () => { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { return {}; } };
  const schrijf = m => { try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (e) { } };

  const S = {
    api,
    beschikbaar: !!(CFG.clientId && /^https?:$/.test(location.protocol) && window.msal),
    status: 'uit', // uit | aanmelden | bezig | ok | offline | fout
    melding: '', account: null, laatste: lees().laatste || null,
    onChange: null, hooks: null, // hooks: {get(), set(state), dirty}
    pca: null, timer: null, loopt: false, nogEens: false
  };
  function zet(status, melding) { S.status = status; S.melding = melding || ''; if (S.onChange) S.onChange(); }

  async function init(hooks) {
    S.hooks = hooks;
    if (!S.beschikbaar) { zet('uit'); return; }
    S.pca = new window.msal.PublicClientApplication({
      auth: { clientId: CFG.clientId, authority: 'https://login.microsoftonline.com/' + (CFG.tenantId || 'organizations'), redirectUri: location.origin + location.pathname.replace(/index\.html$/, '') },
      cache: { cacheLocation: 'localStorage' }
    });
    await S.pca.initialize();
    try { const r = await S.pca.handleRedirectPromise(); if (r && r.account) S.pca.setActiveAccount(r.account); } catch (e) { zet('fout', uitleg(e)); }
    const acc = S.pca.getActiveAccount() || S.pca.getAllAccounts()[0];
    if (acc) { S.pca.setActiveAccount(acc); S.account = acc.username; }
    if (!S.account) { zet('aanmelden'); return; }
    nu();
    window.addEventListener('online', () => nu());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') nu(); });
    setInterval(() => { if (document.visibilityState === 'visible') nu(); }, 60000);
  }
  function aanmelden() { if (S.pca) S.pca.loginRedirect({ scopes: SCOPES, prompt: 'select_account' }); }
  async function afmelden() {
    if (!S.pca) return; const acc = S.pca.getActiveAccount();
    schrijf({}); S.account = null;
    try { await S.pca.logoutRedirect({ account: acc, postLogoutRedirectUri: location.href.split('#')[0] }); } catch (e) { zet('aanmelden'); }
  }
  async function token() {
    try { return (await S.pca.acquireTokenSilent({ scopes: SCOPES })).accessToken; }
    catch (e) {
      if (e && /interaction_required|login_required|consent_required|no_account|monitor_window_timeout/i.test((e.errorCode || '') + ' ' + e.message)) { const x = new Error('opnieuw'); x.opnieuw = true; throw x; }
      throw e;
    }
  }
  function uitleg(e) {
    const t = (e && (e.errorCode || '') + ' ' + (e.message || '')) || '';
    if (/AADSTS65001|consent|90094|admin/i.test(t)) return 'De school moet eerst toestemming geven voor DOJO Planner (ICT).';
    if (/AADSTS53003|AADSTS530/i.test(t)) return 'De school blokkeert inloggen op dit apparaat.';
    return 'Synchroniseren lukte niet: ' + t.slice(0, 140);
  }
  // wijziging lokaal -> even wachten en dan versturen
  function gewijzigd() { if (!S.account) return; clearTimeout(S.timer); S.timer = setTimeout(nu, 2500); }
  async function nu() {
    if (!S.pca || !S.account) return;
    if (S.loopt) { S.nogEens = true; return; }
    if (!navigator.onLine) { zet('offline'); return; }
    S.loopt = true; zet('bezig');
    try {
      for (let poging = 0; poging < 4; poging++) { if (await ronde()) break; }
      S.laatste = new Date().toISOString(); const m = lees(); m.laatste = S.laatste; schrijf(m);
      zet('ok');
    } catch (e) {
      if (e && e.opnieuw) zet('aanmelden', 'Log opnieuw in om verder te synchroniseren. Je wijzigingen blijven bewaard.');
      else if (!navigator.onLine || (e && e.name === 'TypeError')) zet('offline');
      else zet('fout', uitleg(e));
    } finally {
      S.loopt = false;
      if (S.nogEens) { S.nogEens = false; setTimeout(nu, 300); }
    }
  }
  async function graph(url, opt) {
    const t = await token();
    opt = opt || {}; opt.headers = Object.assign({ Authorization: 'Bearer ' + t }, opt.headers || {});
    return fetch(url, opt);
  }
  // Eén ronde: ophalen, samenvoegen, terugschrijven. true = klaar, false = opnieuw (iemand anders schreef tussendoor)
  async function ronde() {
    const meta = lees();
    let r = await graph(ITEM + ':/content', { cache: 'no-store' });
    let remote = null, eTag = null;
    if (r.status === 404) { remote = null; }
    else if (!r.ok) throw new Error('Ophalen mislukt (' + r.status + ')');
    else { eTag = r.headers.get('ETag'); remote = await r.json(); }
    let local = S.hooks.get();
    let merged;
    if (!remote) merged = local;
    else if (api.isLeeg(local) && !meta.eTag) merged = JSON.parse(JSON.stringify(remote)); // nieuw apparaat: neem alles over
    else merged = api.merge(local, remote);
    if (!api.zelfde(merged, local)) S.hooks.set(merged);
    if (remote && api.zelfde(merged, remote)) { schrijf(Object.assign(meta, { eTag })); return true; }
    // terugschrijven; If-Match voorkomt dat we een tussentijdse wijziging overschrijven
    const h = { 'Content-Type': 'application/json' };
    if (eTag) h['If-Match'] = eTag; else h['If-None-Match'] = '*';
    const body = JSON.stringify(Object.assign({}, merged, { _sync: { door: S.account, op: new Date().toISOString() } }));
    r = await graph(ITEM + ':/content', { method: 'PUT', headers: h, body });
    if (r.status === 412 || r.status === 409) return false;
    if (!r.ok) throw new Error('Opslaan mislukt (' + r.status + ')');
    const item = await r.json();
    schrijf(Object.assign(meta, { eTag: item.eTag }));
    return true;
  }
  Object.assign(S, { init, aanmelden, afmelden, gewijzigd, nu });
  root.Sync = S;
})(typeof window !== 'undefined' ? window : globalThis);

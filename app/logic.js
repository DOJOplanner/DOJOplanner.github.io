/* DOJO Planner – rekenlogica (los van opslag en scherm) */
(function (root) {
  'use strict';

  // ---------- Lestijden ----------
  const TIJDEN = {
    50: { 1: ['08:30', '09:20'], 2: ['09:20', '10:10'], 3: ['10:10', '11:00'], 4: ['11:20', '12:10'], 5: ['12:10', '13:00'], 6: ['13:30', '14:20'], 7: ['14:20', '15:10'], 8: ['15:20', '16:10'] },
    40: { 1: ['08:30', '09:10'], 2: ['09:10', '09:50'], 3: ['09:50', '10:30'], 4: ['10:50', '11:30'], 5: ['11:30', '12:10'], 6: ['12:10', '12:50'], 7: ['13:20', '14:00'], 8: ['14:00', '14:40'] }
  };
  const PAUZES = {
    50: [['11:00', '11:20'], ['13:00', '13:30'], ['15:10', '15:20']],
    40: [['10:30', '10:50'], ['12:50', '13:20']]
  };
  const UREN = [1, 2, 3, 4, 5, 6, 7, 8];
  const LESTYPEN = ['Basisstof', 'Herhaling', 'Practicum', 'Overig'];

  const COHORTEN = [
    { code: '4H', label: '4 havo', leerjaar: 'havo4', niveau: 'havo', jaar: 4, herhaal: false },
    { code: '5H', label: '5 havo', leerjaar: 'havo5', niveau: 'havo', jaar: 5, herhaal: true },
    { code: '4V', label: '4 vwo', leerjaar: 'vwo4', niveau: 'vwo', jaar: 4, herhaal: false },
    { code: '5V', label: '5 vwo', leerjaar: 'vwo5', niveau: 'vwo', jaar: 5, herhaal: true },
    { code: '6V', label: '6 vwo', leerjaar: 'vwo6', niveau: 'vwo', jaar: 6, herhaal: true }
  ];

  // Pastelkleuren: elk cohort een eigen kleur, clusters bi1–bi5 tinten daarvan.
  const KLEUREN = {
    '4H': [['#D3E3F8', '#24508A'], ['#BCD6F6', '#2A5A96'], ['#E9F2FD', '#2C5F9E'], ['#A3C1EC', '#1E4677'], ['#DFE6F6', '#38518A']],
    '5H': [['#CFEBD9', '#1D5836'], ['#B5E0C4', '#1F5E3A'], ['#E8F6ED', '#22663F'], ['#9AD1AE', '#17492C'], ['#DCEFE2', '#2D6246']],
    '4V': [['#FADBC0', '#783C0E'], ['#F7CBA5', '#7E3F0F'], ['#FEF1E6', '#8A4612'], ['#F1B583', '#6C350B'], ['#FBE5D3', '#7F4720']],
    '5V': [['#E1D7F5', '#53348C'], ['#D1C2EF', '#4C2E84'], ['#F1ECFB', '#583B92'], ['#BFAAE7', '#432878'], ['#E8E0F7', '#5B448E']],
    '6V': [['#F8D9E6', '#8E325B'], ['#F1BFD4', '#82284E'], ['#FCEDF3', '#933A62'], ['#EBA9C5', '#762346'], ['#F8E1EB', '#894365']]
  };
  const OVERIG_KLEUR = ['#ECEEF2', '#3E4652'];
  const OPMERKING_KLEUR = ['#FFF0B3', '#6A5200'];

  // ---------- Datums ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(s, n) { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); }
  function weekday(s) { const w = toDate(s).getDay(); return w === 0 ? 7 : w; } // 1=ma … 7=zo
  function mondayOf(s) { return addDays(s, 1 - weekday(s)); }
  function isoWeek(s) {
    const d = toDate(s);
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 4 - (d.getDay() || 7));
    const y0 = new Date(t.getFullYear(), 0, 1);
    return Math.ceil(((t - y0) / 86400000 + 1) / 7);
  }
  function minutes(hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; }
  function hhmm(min) { return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  function dateTime(s, t) { const d = toDate(s); const m = minutes(t); d.setHours(Math.floor(m / 60), m % 60, 0, 0); return d; }
  function inRange(s, van, tot) { return s >= van && s <= (tot || van); }
  function today(now) { return iso(now || new Date()); }

  const DAGEN_KORT = ['', 'ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
  const DAGEN_LANG = ['', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const MAANDEN_KORT = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  function fmtKort(s) { const d = toDate(s); return DAGEN_KORT[weekday(s)] + ' ' + d.getDate() + ' ' + MAANDEN_KORT[d.getMonth()]; }
  function fmtKortJaar(s) { return fmtKort(s) + ' ' + toDate(s).getFullYear(); }
  function fmtLang(s) { const d = toDate(s); return DAGEN_LANG[weekday(s)] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()] + ' ' + d.getFullYear(); }
  function fmtDagMaand(s) { const d = toDate(s); return d.getDate() + ' ' + MAANDEN_KORT[d.getMonth()]; }

  // ---------- Methode ----------
  function bsId(lj, themaNr, bsNr) { return lj + '-' + themaNr + '.' + bsNr; }
  function indexMethode(methode) {
    const bs = {}, themas = {}, leerjaren = {};
    (methode.leerjaren || []).forEach(l => {
      leerjaren[l.key] = l;
      l.themas.forEach(t => {
        const tk = l.key + '-' + t.nr;
        themas[tk] = { key: tk, leerjaar: l.key, nr: t.nr, titel: t.titel, bs: [] };
        t.bs.forEach((b, i) => {
          const id = bsId(l.key, t.nr, b.nr);
          bs[id] = { id, leerjaar: l.key, thema: t.nr, themaKey: tk, themaTitel: t.titel, nr: b.nr, code: t.nr + '.' + b.nr, titel: b.titel, termen: b.termen || [], volg: i };
          themas[tk].bs.push(id);
        });
      });
    });
    return { bs, themas, leerjaren, naam: methode.naam };
  }
  function leerjaarLabel(key) { const m = /^(havo|vwo)(\d)$/.exec(key); return m ? m[2] + ' ' + m[1] : key; }

  // ---------- Clusters ----------
  function cohortVan(cluster) { const code = String(cluster).slice(0, 2).toUpperCase(); return COHORTEN.find(c => c.code === code) || null; }
  function isOverigGroep(state, cluster) { return (state.clusters.overig || []).some(g => g.naam === cluster); }
  function overigLabel(state, cluster) { const g = (state.clusters.overig || []).find(g => g.naam === cluster); return g ? g.label : ''; }
  function kleur(state, cluster) {
    if (isOverigGroep(state, cluster)) return OVERIG_KLEUR;
    const c = cohortVan(cluster); const m = /bi(\d)/i.exec(cluster);
    if (!c || !m) return OVERIG_KLEUR;
    return KLEUREN[c.code][(Number(m[1]) - 1) % 5];
  }
  function lesClusters(state) { return (state.clusters.actief || []).slice().sort(clusterSort); }
  function clusterSort(a, b) {
    const ia = COHORTEN.findIndex(c => c.code === a.slice(0, 2)), ib = COHORTEN.findIndex(c => c.code === b.slice(0, 2));
    return ia - ib || a.localeCompare(b);
  }

  // ---------- Kalender ----------
  function roosterVoor(state, date) {
    const vs = (state.rooster || []).filter(v => v.vanaf <= date).sort((a, b) => a.vanaf < b.vanaf ? -1 : 1);
    return vs.length ? vs[vs.length - 1] : null;
  }
  function standaardModus(state, date) {
    const r = roosterVoor(state, date) || (state.rooster || [])[0];
    const wd = weekday(date);
    const m = r && r.modus && r.modus[wd];
    return m ? Number(m) : (wd === 2 ? 40 : 50);
  }
  // Dag-info: wat voor dag is het?
  function dagInfo(state, date) {
    const wd = weekday(date);
    const jaar = state.jaar || {};
    const res = { date, type: 'les', label: '', modus: 50, standaard: 50, aangepast: false, toetsweek: null };
    let eigenModus = null;
    (jaar.eigenDagen || []).forEach(e => {
      if (!e.van || !inRange(date, e.van, e.tot)) return;
      if (e.soort === 'Vrij' && wd <= 5) { res.type = 'vrij'; res.label = e.omschrijving || 'Vrije dag'; }
      else if (e.soort === '40-minutenrooster') eigenModus = 40;
      else if (e.soort === '50-minutenrooster') eigenModus = 50;
    });
    res.standaard = standaardModus(state, date);
    res.modus = (state.dagen && state.dagen[date]) ? Number(state.dagen[date]) : (eigenModus || res.standaard);
    res.aangepast = res.modus !== res.standaard;
    if (wd >= 6) { res.type = 'weekend'; return res; }
    if (jaar.eersteLesdag && date < jaar.eersteLesdag) { res.type = 'buiten'; res.label = 'Buiten het schooljaar'; return res; }
    if (jaar.laatsteLesdag && date > jaar.laatsteLesdag) { res.type = 'buiten'; res.label = 'Buiten het schooljaar'; }
    for (const v of (jaar.vakanties || [])) {
      if (v.van && inRange(date, v.van, v.tot)) { res.type = v.soort === 'feestdag' ? 'feestdag' : 'vakantie'; res.label = v.naam; res.vakantie = v; return res; }
    }
    if (res.type === 'buiten') return res;
    if (res.type === 'vrij') return res;
    // dag in één keer uitgeschakeld (studiedag, verlof): geen lessen, telt niet mee
    if (state.dagUit && state.dagUit[date]) { res.type = 'uit'; res.label = state.dagUit[date].notitie || 'Dag uitgeschakeld'; return res; }
    const tw = (state.toetsweken || []).find(t => t.van && t.tot && inRange(date, t.van, t.tot));
    if (tw) { res.type = 'toetsweek'; res.toetsweek = tw; res.label = tw.naam; return res; }
    return res;
  }

  function lesTijden(modus, uur) { return TIJDEN[modus][uur]; }

  // Alle lessen (instanties) op een datum
  function lessenOp(state, date) {
    const info = dagInfo(state, date);
    if (info.type !== 'les') return [];
    const out = [];
    const r = roosterVoor(state, date);
    const wd = weekday(date);
    const slots = (r && r.slots && r.slots[wd]) || {};
    Object.keys(slots).forEach(u => {
      const s = slots[u]; if (!s || !s.cluster) return;
      const uur = Number(u);
      const id = date + '_' + uur;
      let rec = state.lessen[id];
      if (rec && rec.cluster && rec.cluster !== s.cluster) rec = null; // rooster gewijzigd
      const t = lesTijden(info.modus, uur);
      out.push({ id, date, uur, cluster: s.cluster, lokaal: (rec && rec.lokaal) || s.lokaal || '', extra: false, rec: rec || null, start: t[0], eind: t[1], overig: isOverigGroep(state, s.cluster) });
    });
    Object.keys(state.lessen).forEach(id => {
      const rec = state.lessen[id];
      if (!rec.extra || rec.date !== date) return;
      const t = (rec.start && rec.eind) ? [rec.start, rec.eind] : lesTijden(info.modus, rec.uur);
      out.push({ id, date, uur: rec.uur, cluster: rec.cluster, lokaal: rec.lokaal || '', extra: true, rec, start: t[0], eind: t[1], overig: isOverigGroep(state, rec.cluster) });
    });
    out.sort((a, b) => minutes(a.start) - minutes(b.start) || a.uur - b.uur);
    return out;
  }

  // Alle lessen in een periode (inclusief grenzen). Zonder grenzen: hele schooljaar.
  function lessenTussen(state, van, tot) {
    const out = [];
    let d = van;
    let guard = 0;
    while (d <= tot && guard++ < 800) { lessenOp(state, d).forEach(l => out.push(l)); d = addDays(d, 1); }
    return out;
  }
  function jaarGrenzen(state) {
    const j = state.jaar || {};
    let van = j.eersteLesdag || '2026-08-24', tot = j.laatsteLesdag || '2027-07-23';
    // extra lessen of gevulde lessen buiten de grenzen tellen niet; grenzen zijn leidend
    return [van, tot];
  }
  function alleLessen(state) { const [v, t] = jaarGrenzen(state); return lessenTussen(state, v, t); }

  function isVoorbij(les, now) { return (now || new Date()) >= dateTime(les.date, les.eind); }
  function isGevuld(les) { return !!(les.rec && les.rec.type); }
  function isUit(les) { return !!(les.rec && les.rec.uit); }

  // ---------- Voortgang ----------
  // Index per cluster: bsId -> lijst lessen (niet uitgezet) waarin de BS gepland staat
  function bsIndex(lessen) {
    const idx = {};
    lessen.forEach(l => {
      if (!l.rec || l.rec.uit || l.rec.type !== 'Basisstof') return;
      (l.rec.bs || []).forEach(id => {
        const k = l.cluster + '|' + id;
        (idx[k] = idx[k] || []).push(l);
      });
    });
    Object.values(idx).forEach(a => a.sort((x, y) => dateTime(x.date, x.start) - dateTime(y.date, y.start)));
    return idx;
  }
  // Status van één basisstof voor één cluster.
  // Regel: gedaan zodra de laatste les waarin hij gepland stond voorbij is.
  // Later opnieuw gepland = weer open tot die latere les voorbij is.
  // per: optionele periode {van, tot, tw} (zie periodeVoorTw/periodeVanDatum): alleen lessen in die periode
  // tellen, en de instapstand alleen als hij voor die periode is gezet (schone lei per periode).
  function bsStatus(state, idx, cluster, id, now, per) {
    let ls = idx[cluster + '|' + id] || [];
    if (per) ls = ls.filter(l => inPeriode(per, l.date));
    if (ls.length) {
      const last = ls[ls.length - 1];
      if (isVoorbij(last, now)) return { status: 'gedaan', les: last, lessen: ls };
      return { status: 'gepland', les: last, lessen: ls };
    }
    const inst = instapVoor(state, cluster, per);
    if (inst && (inst.gedaan || []).indexOf(id) >= 0) return { status: 'gedaan', instap: true, lessen: [] };
    return { status: 'open', lessen: [] };
  }

  // ---------- Toetsweken en tellers ----------
  function volgendeToetsweek(state, now) {
    const t = today(now);
    const tws = (state.toetsweken || []).filter(x => x.van && x.tot && x.tot >= t).sort((a, b) => a.van < b.van ? -1 : 1);
    return tws[0] || null;
  }
  function vorigeToetsweekEinde(state, tw) {
    const tws = (state.toetsweken || []).filter(x => x.van && x.tot && x.tot < tw.van).sort((a, b) => a.tot < b.tot ? -1 : 1);
    return tws.length ? tws[tws.length - 1].tot : null;
  }

  // ---------- De periode: één regel voor alle tellers ----------
  // Een periode loopt van het einde van de vorige toetsweek tot het begin van de volgende
  // (beide grenzen niet meegerekend). Alles wat telt (BS gedaan, herhaling, instapstand,
  // aangevinkte vaktermen, lessen tot toetsweek) telt alleen binnen de eigen periode.
  function twsMetData(state) { return (state.toetsweken || []).filter(x => x.van && x.tot).sort((a, b) => a.van < b.van ? -1 : 1); }
  function periodeVoorTw(state, tw) {
    return { van: vorigeToetsweekEinde(state, tw) || '0000-00-00', tot: tw.van, tw };
  }
  // Periode waarin een lesdatum valt (de toetsweek erna, of na de laatste toetsweek: tot het einde van het jaar)
  function periodeVanDatum(state, d) {
    const tw = twsMetData(state).find(t => t.van > d);
    if (tw) return periodeVoorTw(state, tw);
    const vor = twsMetData(state).filter(t => t.tot < d).pop();
    return { van: vor ? vor.tot : '0000-00-00', tot: '9999-12-31', tw: null };
  }
  function inPeriode(per, d) { return !per || (d > per.van && d < per.tot); }
  // Instapstand van een cluster, alleen als hij bij deze periode hoort.
  // Een instapstand hoort bij de toetsweek waarvoor hij is gezet (inst.tw). Zonder tw (oude gegevens): altijd.
  function instapVoor(state, cluster, per) {
    const inst = state.clusters && state.clusters.instap && state.clusters.instap[cluster];
    if (!inst) return null;
    if (!per || !inst.tw) return inst;
    return per.tw && per.tw.id === inst.tw ? inst : null;
  }
  // Telt een aangevinkte vakterm (gemarkeerd in les lesId) mee voor een les op datum d?
  // Alleen als die les nog bestaat, niet uit staat en in dezelfde periode valt.
  function termTelt(state, lesById, lesId, d) {
    const l = lesById[lesId];
    if (!l || isUit(l)) return false;
    return inPeriode(periodeVanDatum(state, d), l.date);
  }
  // Uniek nummer voor een extra les (ook als laptop en telefoon tegelijk een extra les in hetzelfde uur maken)
  function extraLesId(state, date, uur) {
    let id;
    do { id = date + '_' + uur + 'x' + Math.random().toString(36).slice(2, 7); } while (state.lessen && state.lessen[id]);
    return id;
  }
  // Is een geplande les een les voor nieuwe stof? Leeg of Basisstof: ja. Practicum, Overig, Herhaling: nee.
  function isStofles(l) { return !(l.rec && l.rec.type && l.rec.type !== 'Basisstof'); }

  function stofVoorCluster(tw, cluster) {
    const c = cohortVan(cluster); if (!c || !tw || !tw.stof) return [];
    const s = tw.stof[c.code]; if (!s) return [];
    if (s.alle !== false) return s.bs || [];
    return (s.perCluster && s.perCluster[cluster]) || [];
  }
  function herhaalVoorCohort(tw, cohortCode) { return (tw && tw.herhaal && tw.herhaal[cohortCode]) || {}; }

  // Herhaling-lessen van een cluster in de periode vóór deze toetsweek
  function herhaalLessen(state, lessen, tw, cluster) {
    const per = periodeVoorTw(state, tw);
    return lessen.filter(l => l.cluster === cluster && l.rec && !l.rec.uit && l.rec.type === 'Herhaling' && inPeriode(per, l.date))
      .sort((x, y) => dateTime(x.date, x.start) - dateTime(y.date, y.start));
  }

  // Herhaling per gereserveerd thema voor één cluster: gegeven (les voorbij + instapstand) en gepland
  function herhaalStatus(state, lessen, tw, cluster, now) {
    const coh = cohortVan(cluster); const reserv = herhaalVoorCohort(tw, coh ? coh.code : '');
    const hl = herhaalLessen(state, lessen, tw, cluster);
    const ins = instapVoor(state, cluster, periodeVoorTw(state, tw));
    const inst = (ins && ins.herh) || {};
    return Object.keys(reserv).filter(th => Number(reserv[th]) > 0).map(th => {
      const n = Number(reserv[th]);
      const ls = hl.filter(l => l.rec.thema === th);
      const voorbij = ls.filter(l => isVoorbij(l, now)).length;
      const vooraf = Math.max(0, Number(inst[th]) || 0);
      const gegeven = Math.min(n, voorbij + vooraf);
      return { thema: th, n, gegeven, lesGegeven: voorbij, instap: vooraf, gepland: ls.length - voorbij, plekOver: n - gegeven };
    });
  }

  function tellers(state, now, cache, twArg) {
    now = now || new Date();
    const t = today(now);
    const tw = twArg || volgendeToetsweek(state, now);
    const lessen = (cache && cache.lessen) || alleLessen(state);
    const idx = (cache && cache.idx) || bsIndex(lessen);
    const res = { tw, lesweken: 0, clusters: {}, bezig: false };
    if (!tw) return res;
    res.bezig = t >= tw.van;
    const per = periodeVoorTw(state, tw);
    res.periode = per;
    // telling begint vandaag, of (voor een latere toetsweek) pas na het einde van de vorige toetsweek
    const start = t > per.van ? t : addDays(per.van, 1);
    // lesweken: weken vanaf de start tot en met de week waarin de toetsweek begint, met minstens één lesdag ervóór
    const twMa = mondayOf(tw.van);
    let ma = mondayOf(start);
    while (ma <= twMa) {
      let heeftLes = false;
      for (let i = 0; i < 5; i++) { const d = addDays(ma, i); if (d >= start && d < tw.van && dagInfo(state, d).type === 'les') { heeftLes = true; break; } }
      if (heeftLes) res.lesweken++;
      ma = addDays(ma, 7);
    }
    lesClusters(state).forEach(c => {
      const coh = cohortVan(c);
      const komend = lessen.filter(l => l.cluster === c && !isUit(l) && !isVoorbij(l, now) && l.date >= start && inPeriode(per, l.date));
      const hs = herhaalStatus(state, lessen, tw, c, now);
      let resterend = 0, gereserveerd = 0, herhGegeven = 0;
      hs.forEach(h => { gereserveerd += h.n; herhGegeven += h.gegeven; resterend += h.n - h.gegeven; });
      // komende lessen die al als iets anders dan Basisstof zijn ingevuld, gaan af van "lessen voor nieuwe stof":
      // Practicum, Overig, en Herhaling voor zover die niet al in de nog openstaande reservering zit
      const plek = {}; hs.forEach(h => { plek[h.thema] = h.plekOver; });
      let anders = 0, herhExtra = 0;
      komend.forEach(l => {
        if (isStofles(l)) return;
        if (l.rec.type === 'Herhaling' && plek[l.rec.thema] > 0) { plek[l.rec.thema]--; return; }
        anders++; if (l.rec.type === 'Herhaling') herhExtra++;
      });
      const stof = stofVoorCluster(tw, c);
      let gedaan = 0;
      stof.forEach(id => { if (bsStatus(state, idx, c, id, now, per).status === 'gedaan') gedaan++; });
      res.clusters[c] = {
        lessen: komend.length,
        herhaling: resterend,
        anders,
        herhExtra,
        gereserveerd,
        nieuw: Math.max(0, komend.length - resterend - anders),
        bsTotaal: stof.length,
        bsGedaan: gedaan,
        bsTeDoen: stof.length - gedaan,
        herhGegeven,
        herhThemas: hs,
        // voortgang: nieuwe stof (basisstoffen) + herhaallessen samen
        voortgang: (stof.length + gereserveerd) ? (gedaan + herhGegeven) / (stof.length + gereserveerd) : 0
      };
    });
    return res;
  }

  // Welke toetsweek toetste een thema al? (voor 'getoetst in TW1')
  function themaGetoetstIn(state, tw, cohortCode, themaKey, M) {
    const eerder = (state.toetsweken || []).filter(x => x !== tw && x.van && tw.van && x.van < tw.van);
    for (const x of eerder) {
      const s = x.stof && x.stof[cohortCode]; if (!s) continue;
      const ids = (s.bs || []).concat(...Object.values(s.perCluster || {}));
      if (ids.some(id => M.bs[id] && M.bs[id].themaKey === themaKey)) return x.naam;
    }
    return null;
  }

  // ---------- Overlap-indeling binnen een dag ----------
  function lanes(items) {
    // items: {start,eind} in minuten; geeft lane en lanes per item
    const sorted = items.slice().sort((a, b) => a.s - b.s || b.e - a.e);
    const groups = []; let cur = null;
    sorted.forEach(it => {
      if (!cur || it.s >= cur.end) { cur = { end: it.e, items: [] }; groups.push(cur); }
      cur.items.push(it); cur.end = Math.max(cur.end, it.e);
    });
    groups.forEach(g => {
      const laneEnds = [];
      g.items.forEach(it => {
        let i = laneEnds.findIndex(e => e <= it.s);
        if (i < 0) { i = laneEnds.length; laneEnds.push(0); }
        laneEnds[i] = it.e; it.lane = i;
      });
      g.items.forEach(it => { it.lanes = laneEnds.length; });
    });
    return sorted;
  }


  // ---------- Schoolvakanties regio Zuid (rijksoverheid.nl) en feestdagen ----------
  const VAKANTIES_ZUID = {
    '2026–2027': { eerste: '2026-08-24', laatste: '2027-07-23', v: [['Herfstvakantie', '2026-10-17', '2026-10-25'], ['Kerstvakantie', '2026-12-19', '2027-01-03'], ['Voorjaarsvakantie', '2027-02-13', '2027-02-21'], ['Meivakantie', '2027-04-24', '2027-05-02'], ['Zomervakantie', '2027-07-24', '2027-09-05']] },
    '2027–2028': { eerste: '2027-09-06', laatste: '2028-07-21', v: [['Herfstvakantie', '2027-10-23', '2027-10-31'], ['Kerstvakantie', '2027-12-25', '2028-01-09'], ['Voorjaarsvakantie', '2028-02-26', '2028-03-05'], ['Meivakantie', '2028-04-29', '2028-05-07'], ['Zomervakantie', '2028-07-22', '2028-09-03']] },
    '2028–2029': { eerste: '2028-09-04', laatste: '2029-07-13', v: [['Herfstvakantie', '2028-10-21', '2028-10-29'], ['Kerstvakantie', '2028-12-23', '2029-01-07'], ['Voorjaarsvakantie', '2029-02-10', '2029-02-18'], ['Meivakantie', '2029-04-28', '2029-05-06'], ['Zomervakantie', '2029-07-14', '2029-08-26']] },
    '2029–2030': { eerste: '2029-08-27', laatste: '2030-07-05', v: [['Herfstvakantie', '2029-10-13', '2029-10-21'], ['Kerstvakantie', '2029-12-22', '2030-01-06'], ['Voorjaarsvakantie', '2030-02-23', '2030-03-03'], ['Meivakantie', '2030-04-27', '2030-05-05'], ['Zomervakantie', '2030-07-06', '2030-08-18']] }
  };
  function pasen(y) { // Gauss/Meeus
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return y + '-' + pad(mo) + '-' + pad(da);
  }
  function vakantiesVoor(naam) {
    const j = VAKANTIES_ZUID[naam]; if (!j) return null;
    const out = j.v.map((x, i) => ({ id: 'v' + (i + 1), naam: x[0], van: x[1], tot: x[2], soort: 'vakantie' }));
    const y = Number(j.laatste.slice(0, 4)); const p = pasen(y);
    let kd = y + '-04-27'; if (weekday(kd) === 7) kd = y + '-04-26';
    const fd = [['Goede Vrijdag', addDays(p, -2)], ['Tweede Paasdag', addDays(p, 1)], ['Koningsdag', kd], ['Hemelvaartsdag', addDays(p, 39)], ['Tweede Pinksterdag', addDays(p, 50)]];
    if (y % 5 === 0) fd.push(['Bevrijdingsdag', y + '-05-05']);
    fd.forEach((f, i) => {
      if (weekday(f[1]) >= 6) return;
      if (out.some(v => v.soort === 'vakantie' && f[1] >= v.van && f[1] <= v.tot)) return; // valt al in een vakantie
      out.push({ id: 'f' + (i + 1), naam: f[0], van: f[1], tot: f[1], soort: 'feestdag' });
    });
    return { eersteLesdag: j.eerste, laatsteLesdag: j.laatste, vakanties: out };
  }

  // ---------- Standaardgegevens (eerste keer openen) ----------
  function standaardState() {
    const slot = (cluster, lokaal) => ({ cluster, lokaal: lokaal || '039' });
    return {
      versie: 1,
      jaar: {
        naam: '2026–2027',
        eersteLesdag: '2026-08-24',
        laatsteLesdag: '2027-07-23',
        regio: 'Zuid',
        vakanties: vakantiesVoor('2026–2027').vakanties,
        eigenDagen: []
      },
      clusters: {
        actief: ['4H.bi2', '4H.bi3', '5H.bi2', '5H.bi3', '4V.bi2', '4V.bi3', '6V.bi1'],
        overig: [{ naam: '4H.bmmdj', label: 'Mentoruur' }],
        instap: {}
      },
      rooster: [{
        id: 'r1', naam: 'Rooster 1', vanaf: '2026-08-24',
        modus: { 1: 50, 2: 40, 3: 50, 4: 50, 5: 50 },
        slots: {
          1: { 5: slot('5H.bi2', '237'), 7: slot('4V.bi2', '033') },
          2: { 2: slot('4H.bi3'), 3: slot('4V.bi3'), 4: slot('4H.bmmdj'), 5: slot('6V.bi1'), 6: slot('5H.bi3'), 7: slot('5H.bi2') },
          3: { 3: slot('5H.bi3'), 5: slot('6V.bi1'), 6: slot('4V.bi2'), 7: slot('4H.bi2') },
          4: { 2: slot('5H.bi3'), 3: slot('4H.bi3'), 4: slot('4V.bi3'), 5: slot('4H.bi2'), 6: slot('5H.bi2'), 7: slot('6V.bi1') },
          5: { 3: slot('4V.bi3'), 4: slot('4H.bi3'), 5: slot('4H.bi2'), 6: slot('5H.bi2'), 7: slot('4V.bi2'), 8: slot('5H.bi3') }
        }
      }],
      toetsweken: [1, 2, 3, 4].map(n => ({ id: 'tw' + n, naam: 'Toetsweek ' + n, van: '', tot: '', stof: {}, herhaal: {} })),
      lessen: {},
      termen: {},
      notities: {},
      blokken: {},
      dagen: {},
      methode: null
    };
  }


  // Lege planner voor een nieuwe gebruiker: schooljaar van vandaag, geen clusters, leeg rooster
  function schooljaarVoor(t) {
    const ks = Object.keys(VAKANTIES_ZUID);
    for (const k of ks) { const j = VAKANTIES_ZUID[k]; if (t >= addDays(j.eerste, -60) && t <= addDays(j.laatste, 40)) return k; }
    return t < VAKANTIES_ZUID[ks[0]].eerste ? ks[0] : ks[ks.length - 1];
  }
  function legeState(t) {
    const naam = schooljaarVoor(t), j = VAKANTIES_ZUID[naam];
    const st = standaardState();
    st.jaar = { naam, eersteLesdag: j.eerste, laatsteLesdag: j.laatste, regio: 'Zuid', vakanties: vakantiesVoor(naam).vakanties, eigenDagen: [] };
    st.clusters = { actief: [], overig: [], instap: {} };
    st.rooster = [{ id: 'r1', naam: 'Rooster 1', vanaf: j.eerste, modus: { 1: 50, 2: 50, 3: 50, 4: 50, 5: 50 }, slots: { 1: {}, 2: {}, 3: {}, 4: {}, 5: {} } }];
    st.ingesteld = false;
    return st;
  }

  // ---------- Methode <-> Excel ----------
  const KOP_BS = ['Niveau', 'Leerjaar', 'Boekdeel', 'Thema nr', 'Thema', 'Basisstof nr', 'Basisstof titel'];
  const KOP_VT = ['Niveau', 'Leerjaar', 'Thema nr', 'Basisstof nr', 'Basisstof titel', 'Vakterm'];
  function methodeNaarRijen(methode) {
    const bs = [KOP_BS], vt = [KOP_VT];
    methode.leerjaren.forEach(l => l.themas.forEach(t => t.bs.forEach(b => {
      bs.push([l.niveau, l.jaar, t.boekdeel || '', t.nr, t.titel, b.nr, b.titel]);
      (b.termen || []).forEach(term => vt.push([l.niveau, l.jaar, t.nr, b.nr, b.titel, term]));
    })));
    return { bs, vt };
  }
  function rijenNaarMethode(bsRows, vtRows, naam) {
    const fouten = [], waarsch = [];
    function kolommen(rows, nodig, blad) {
      const kop = (rows[0] || []).map(x => String(x == null ? '' : x).trim().toLowerCase());
      const m = {};
      nodig.forEach(k => { const i = kop.indexOf(k.toLowerCase()); if (i < 0) fouten.push('Tabblad ' + blad + ': kolom "' + k + '" ontbreekt.'); m[k] = i; });
      return m;
    }
    const kb = kolommen(bsRows, ['Niveau', 'Leerjaar', 'Thema nr', 'Thema', 'Basisstof nr', 'Basisstof titel'], 'Basisstoffen');
    const kv = kolommen(vtRows, ['Niveau', 'Leerjaar', 'Thema nr', 'Basisstof nr', 'Vakterm'], 'Vaktermen');
    const kBoek = (bsRows[0] || []).map(x => String(x || '').trim().toLowerCase()).indexOf('boekdeel');
    if (fouten.length) return { methode: null, fouten, waarsch };
    const L = {}, volg = [];
    const txt = v => String(v == null ? '' : v).trim();
    bsRows.slice(1).forEach((r, i) => {
      if (!r || r.every(v => v === null || v === undefined || txt(v) === '')) return;
      const niv = txt(r[kb['Niveau']]).toLowerCase(), jr = Number(r[kb['Leerjaar']]), tn = Number(r[kb['Thema nr']]), bn = Number(r[kb['Basisstof nr']]);
      const rij = 'Basisstoffen rij ' + (i + 2) + ': ';
      if (niv !== 'havo' && niv !== 'vwo') { fouten.push(rij + 'niveau moet havo of vwo zijn.'); return; }
      if (!(jr >= 4 && jr <= 6) || (niv === 'havo' && jr > 5)) { fouten.push(rij + 'leerjaar klopt niet.'); return; }
      if (!Number.isInteger(tn) || !Number.isInteger(bn) || tn < 1 || bn < 1) { fouten.push(rij + 'thema nr en basisstof nr moeten hele getallen zijn.'); return; }
      const key = niv + jr;
      if (!L[key]) { L[key] = { key, niveau: niv, jaar: jr, themas: [] }; volg.push(key); }
      let th = L[key].themas.find(t => t.nr === tn);
      if (!th) { th = { nr: tn, titel: txt(r[kb['Thema']]), boekdeel: kBoek >= 0 ? txt(r[kBoek]) : '', bs: [] }; L[key].themas.push(th); }
      if (th.bs.some(b => b.nr === bn)) { fouten.push(rij + 'basisstof ' + tn + '.' + bn + ' staat er twee keer in.'); return; }
      const titel = txt(r[kb['Basisstof titel']]);
      if (!titel) { fouten.push(rij + 'basisstof titel ontbreekt.'); return; }
      th.bs.push({ nr: bn, titel, termen: [] });
    });
    let zonder = 0;
    vtRows.slice(1).forEach((r, i) => {
      if (!r || r.every(v => v === null || v === undefined || txt(v) === '')) return;
      const niv = txt(r[kv['Niveau']]).toLowerCase(), jr = Number(r[kv['Leerjaar']]), tn = Number(r[kv['Thema nr']]), bn = Number(r[kv['Basisstof nr']]);
      const term = txt(r[kv['Vakterm']]); if (!term) return;
      const th = L[niv + jr] && L[niv + jr].themas.find(t => t.nr === tn);
      const b = th && th.bs.find(x => x.nr === bn);
      if (!b) { zonder++; if (zonder <= 5) waarsch.push('Vaktermen rij ' + (i + 2) + ': basisstof ' + tn + '.' + bn + ' (' + niv + ' ' + jr + ') bestaat niet; term "' + term + '" overgeslagen.'); return; }
      if (b.termen.indexOf(term) < 0) b.termen.push(term);
    });
    if (zonder > 5) waarsch.push('… en nog ' + (zonder - 5) + ' vaktermen zonder bestaande basisstof.');
    const order = ['havo4', 'havo5', 'vwo4', 'vwo5', 'vwo6'];
    const leerjaren = volg.sort((a, b) => order.indexOf(a) - order.indexOf(b)).map(k => { L[k].themas.sort((a, b) => a.nr - b.nr); L[k].themas.forEach(t => t.bs.sort((a, b) => a.nr - b.nr)); return L[k]; });
    if (!leerjaren.length) fouten.push('Er staan geen basisstoffen in het bestand.');
    return { methode: fouten.length ? null : { naam: naam || 'Biologie voor Jou MAX 7.0', leerjaren }, fouten, waarsch };
  }
  function methodeVerschil(oud, nieuw) {
    const A = indexMethode(oud), B = indexMethode(nieuw);
    const res = { nieuw: [], gewijzigd: [], verdwenen: [], termenErbij: 0, termenEraf: 0 };
    Object.keys(B.bs).forEach(id => {
      const b = B.bs[id], a = A.bs[id];
      if (!a) { res.nieuw.push(b); return; }
      const erbij = b.termen.filter(t => a.termen.indexOf(t) < 0).length, eraf = a.termen.filter(t => b.termen.indexOf(t) < 0).length;
      res.termenErbij += erbij; res.termenEraf += eraf;
      if (a.titel !== b.titel || erbij || eraf || a.termen.join('|') !== b.termen.join('|')) res.gewijzigd.push({ oud: a, nieuw: b, erbij, eraf });
    });
    Object.keys(A.bs).forEach(id => { if (!B.bs[id]) res.verdwenen.push(A.bs[id]); });
    return res;
  }

  const api = {
    TIJDEN, PAUZES, UREN, LESTYPEN, COHORTEN, KLEUREN, OVERIG_KLEUR, OPMERKING_KLEUR,
    pad, toDate, iso, addDays, weekday, mondayOf, isoWeek, minutes, hhmm, dateTime, inRange, today,
    DAGEN_KORT, DAGEN_LANG, MAANDEN, MAANDEN_KORT, fmtKort, fmtKortJaar, fmtLang, fmtDagMaand,
    bsId, indexMethode, leerjaarLabel, cohortVan, isOverigGroep, overigLabel, kleur, lesClusters, clusterSort,
    roosterVoor, standaardModus, dagInfo, lesTijden, lessenOp, lessenTussen, alleLessen, jaarGrenzen,
    isVoorbij, isGevuld, isUit, bsIndex, bsStatus, volgendeToetsweek, vorigeToetsweekEinde, stofVoorCluster,
    periodeVoorTw, periodeVanDatum, inPeriode, instapVoor, termTelt, extraLesId, isStofles,
    herhaalVoorCohort, herhaalLessen, herhaalStatus, tellers, themaGetoetstIn, lanes, standaardState, legeState, schooljaarVoor,
    KOP_BS, KOP_VT, VAKANTIES_ZUID, vakantiesVoor, pasen, methodeNaarRijen, rijenNaarMethode, methodeVerschil
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Logic = api;
})(typeof window !== 'undefined' ? window : globalThis);

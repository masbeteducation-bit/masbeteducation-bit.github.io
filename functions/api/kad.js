// Masbet — CADRE LIVE À LOUER (masbet.me/kad). Fichier séparé : ne touche pas au cadre principal de Masbet.
// Base de données Cloudflare D1 (liaison « KAD ») et clé KAD_SECRET (la même que dans Kad.gs du distributeur).
// Un code = 30 jours à partir de sa PREMIÈRE utilisation, 1 appareil de réglage + 1 affichage à la fois.
// Tout passe en POST (le service worker de l'application ne met donc rien en mémoire), sauf les images.
const JOUR = 864e5, DUREE = 30 * JOUR, GRAS = 4 * 3600e3, GARDE = 90 * JOUR;
const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', MAX_IMG = 90, MAX_IMG_OCTETS = 160000, MAX_ETAT = 24000, MAX_LIG = 90000, MAX_CHANJE = 10;
const EN = new TextEncoder();
let PRET = false;

const rep = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
class Er extends Error {}
const ko = (m) => { throw new Er(m); };

async function hmac(secret, texte) {
  const k = await crypto.subtle.importKey('raw', EN.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, EN.encode(texte)));
}
export const normKod = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^KAD(?=.{12}$)/, '');
export async function kodBon(secret, kod) {   // 6 caractères au hasard + 6 caractères de signature
  if (!/^[A-HJ-NP-Z2-9]{12}$/.test(kod)) return false;
  const h = await hmac(secret, 'kad1:' + kod.slice(0, 6)); let d = 0;
  for (let i = 0; i < 6; i++) d |= AL.charCodeAt(h[i] & 31) ^ kod.charCodeAt(6 + i);
  return d === 0;
}
const hazard = (n) => { const b = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (const x of b) s += AL[x & 31]; return s; };

async function preparer(db) {
  if (PRET) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS kont (kod TEXT PRIMARY KEY, premye INTEGER, fen INTEGER, ses TEXT, app TEXT, chanje INTEGER DEFAULT 0, vue TEXT, live TEXT DEFAULT \'\', etat TEXT DEFAULT \'\', rev INTEGER DEFAULT 0, kous INTEGER DEFAULT 0, maj INTEGER DEFAULT 0, bloke INTEGER DEFAULT 0)'),
    db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS kont_vue ON kont(vue)'),
    db.prepare('CREATE INDEX IF NOT EXISTS kont_ses ON kont(ses)'),
    db.prepare('CREATE TABLE IF NOT EXISTS sevi (kod TEXT PRIMARY KEY, pou TEXT, le INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS img (kod TEXT, k TEXT, data TEXT, le INTEGER, PRIMARY KEY (kod, k))'),
    db.prepare('CREATE TABLE IF NOT EXISTS lig (kod TEXT PRIMARY KEY, data TEXT, le INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS ese (ip TEXT PRIMARY KEY, n INTEGER, le INTEGER)')
  ]);
  PRET = true;
}
async function limite(db, ip) {   // 12 codes faux par 10 minutes et par adresse
  const r = await db.prepare('SELECT n, le FROM ese WHERE ip = ?').bind(ip).first();
  if (r && Date.now() - r.le < 600e3 && r.n >= 12) ko('twop');
}
async function faute(db, ip) {
  const t = Date.now();
  await db.prepare('INSERT INTO ese (ip, n, le) VALUES (?1, 1, ?2) ON CONFLICT(ip) DO UPDATE SET n = CASE WHEN ?2 - le < 600000 THEN n + 1 ELSE 1 END, le = CASE WHEN ?2 - le < 600000 THEN le ELSE ?2 END').bind(ip, t).run();
}

// ---------- État du cadre : on ne garde que les champs connus, avec une longueur maximale ----------
const tx = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const nb = (v, a, b, d) => { const x = Math.floor(Number(v)); return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d; };
const coul = (v, d) => /^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v).toLowerCase() : d;
const cle = (v) => /^[a-z0-9]{6,20}$/.test(String(v || '')) ? String(v) : '';
const un = (v, l, d) => l.indexOf(v) >= 0 ? v : d;
const T = 4102444800000, gwo = (v) => /^[A-L]$/.test(String(v || '')) ? String(v) : '';
const dat = (v) => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '', ler = (v) => /^\d\d:\d\d$/.test(v) ? v : '';
const ekip = (e) => ({ i: cle(e && e.i), n: tx(e && e.n, 40), s: tx(e && e.s, 5), c: coul(e && e.c, '#1f6feb'), lo: cle(e && e.lo) });
export function nettoyer(x) {
  x = x && typeof x === 'object' ? x : {}; const ch = x.ch || {}, ev = x.ev || {}, mg = x.mg || {}, l = (v) => Array.isArray(v) ? v : [];
  return {
    la: un(x.la, ['ht', 'fr'], 'ht'), sp: un(x.sp, ['foot', 'futsal', 'basket', 'volley', 'hand', 'lot'], 'foot'), spn: tx(x.spn, 24),
    kon: tx(x.kon, 60), ed: tx(x.ed, 24), dat: /^\d{4}-\d\d-\d\d$/.test(x.dat) ? x.dat : '', le: /^\d\d:\d\d$/.test(x.le) ? x.le : '', kote: tx(x.kote, 80), org: tx(x.org, 80),
    a: ekip(x.a), b: ekip(x.b), sa: nb(x.sa, 0, 999, 0), sb: nb(x.sb, 0, 999, 0), fa: nb(x.fa, 0, 99, 0), fb: nb(x.fb, 0, 99, 0), ta: nb(x.ta, 0, 99, 0), tb: nb(x.tb, 0, 99, 0),
    sets: l(x.sets).slice(0, 7).map((s) => [nb(s && s[0], 0, 99, 0), nb(s && s[1], 0, 99, 0)]), sv: un(x.sv, ['a', 'b'], ''),
    p: /^(av|mt|fn|p[1-9]|tb)$/.test(x.p) ? x.p : 'av', D: nb(x.D, 1, 90, 45), dir: un(x.dir, ['up', 'dn'], 'up'),
    ch: { on: ch.on ? 1 : 0, t: nb(ch.t, 0, T, 0), acc: nb(ch.acc, 0, 864e5, 0) },
    c1: coul(x.c1, '#0e7c66'), c2: coul(x.c2, '#ffc53d'), fo: un(x.fo, ['won', 'kare', 'panche'], 'won'), po: un(x.po, ['g', 'm', 'b'], 'g'),
    med: tx(x.med, 40), lm: cle(x.lm), dk: x.dk === 0 ? 0 : 1, fot: x.fot === 0 ? 0 : 1, ani: x.ani === 0 ? 0 : 1,
    sps: l(x.sps).slice(0, 8).map((s) => ({ n: tx(s && s.n, 40), s: tx(s && s.s, 60), lo: cle(s && s.lo) })).filter((s) => s.n || s.lo), spm: nb(x.spm, 0, 30, 0), spo: x.spo === 0 ? 0 : 1,
    ev: { ty: un(ev.ty, ['but', 'jon', 'wouj', 'ran'], ''), e: un(ev.e, ['a', 'b'], 'a'), n: tx(ev.n, 40), n2: tx(ev.n2, 40), m: tx(ev.m, 8), id: nb(ev.id, 0, T, 0) },
    mg: { x: tx(mg.x, 240), n: nb(mg.n, 0, 9, 2), id: nb(mg.id, 0, T, 0) }, ekr: un(x.ekr, ['', 'av', 'mt', 'fn', 'off', 'kl', 'pw'], ''),
    mid: cle(x.mid), kl: x.kl ? 1 : 0, kg: x.kg === 0 ? 0 : 1, klg: gwo(x.klg),
    prog: l(x.prog).slice(0, 8).map((m) => ({ a: ekip(m && m.a), b: ekip(m && m.b), dat: dat(m && m.dat), le: ler(m && m.le), kote: tx(m && m.kote, 80) })),
    tabl: l(x.tabl).slice(0, 12).map((g) => ({ g: gwo(g && g.g), l: l(g && g.l).slice(0, 20).map((q) => Object.assign(ekip(q), { v: l(q && q.v).slice(0, 6).map((n) => nb(n, -9999, 9999, 0)) })) })).filter((g) => g.g)
  };
}
/** Équipes gardées (groupe, joueurs) et résultats du championnat : enregistrés à part, l'affichage ne les charge pas. */
export function nettoyerLig(x) {
  x = x && typeof x === 'object' ? x : {}; const l = (v) => Array.isArray(v) ? v : [], pt = x.pt || {}, vu = new Set();
  const ek = l(x.ek).slice(0, 40).map((e) => Object.assign(ekip(e), { g: gwo(e && e.g), jw: l(e && e.jw).slice(0, 30).map((j) => [String(j && j[0] || '').replace(/\D/g, '').slice(0, 3), tx(j && j[1], 40)]).filter((j) => j[1]) })).filter((e) => e.i && e.n && !vu.has(e.i) && vu.add(e.i));
  return { ek: ek, mt: l(x.mt).slice(-300).map((m) => ({ i: cle(m && m.i), a: cle(m && m.a), b: cle(m && m.b), x: nb(m && m.x, 0, 999, 0), y: nb(m && m.y, 0, 999, 0), h: m && m.h ? 1 : 0 })).filter((m) => m.i && m.a !== m.b && vu.has(m.a) && vu.has(m.b)), pr: l(x.pr).slice(-150).map((m) => ({ i: cle(m && m.i), a: cle(m && m.a), b: cle(m && m.b), dat: dat(m && m.dat), le: ler(m && m.le), kote: tx(m && m.kote, 80), h: m && m.h ? 1 : 0 })).filter((m) => m.i && m.a !== m.b && vu.has(m.a) && vu.has(m.b)), pt: { g: nb(pt.g, 0, 9, 3), n: nb(pt.n, 0, 9, 1), p: nb(pt.p, 0, 9, 0) } };
}
const enKous = (e) => e.p !== 'av' && e.p !== 'fn' ? 1 : 0;
/** Le cadre ne s'arrête jamais en plein match : il finit le match en cours (4 h au plus), puis reste 10 min sur l'écran de fin. */
export function louvri(r, t) {
  if (r.bloke) return false; if (t < r.fen) return true;
  if (r.kous) return t < r.fen + GRAS;
  return r.maj > r.fen && t < r.maj + 600e3;
}
const imgs = (e) => [e.a.lo, e.b.lo, e.lm].concat(e.sps.map((s) => s.lo)).filter(Boolean);
const lireEtat = (r) => { try { return r.etat ? JSON.parse(r.etat) : null; } catch (e) { return null; } };
const kontPou = (r) => ({ kod: 'KAD-••••-••••-' + r.kod.slice(8), premye: r.premye, fen: r.fen, louvri: louvri(r, Date.now()), vue: r.vue, rev: r.rev, etat: lireEtat(r), live: !!r.live });

async function avecLig(db, r) { const x = await db.prepare('SELECT data FROM lig WHERE kod = ?').bind(r.kod).first(); let g = null; try { g = x ? JSON.parse(x.data) : null; } catch (e) { g = null; } return Object.assign(kontPou(r), { lig: g }); }
async function parSes(db, ses) {
  ses = String(ses || ''); if (!/^[A-Z2-9]{32}$/.test(ses)) ko('ses');
  const r = await db.prepare('SELECT * FROM kont WHERE ses = ?').bind(ses).first(); if (!r) ko('ses');
  if (r.bloke) ko('bloke'); return r;
}

const AKSYON = {
  /** Première ouverture ou nouvel appareil : { kod, app } → session. Le mois commence ici, à la première utilisation. */
  async louvri(db, env, p, ip) {
    await limite(db, ip);
    const kod = normKod(p.kod), app = String(p.app || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40), t = Date.now();
    if (app.length < 12) ko('app');
    if (!await kodBon(env.KAD_SECRET, kod)) { await faute(db, ip); ko('kod'); }
    const sv = await db.prepare('SELECT kod FROM sevi WHERE kod = ?').bind(kod).first(); if (sv) ko('sevi');
    const ses = hazard(32);
    await db.prepare('INSERT INTO kont (kod, premye, fen, ses, app, vue, maj) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?2) ON CONFLICT(kod) DO NOTHING').bind(kod, t, t + DUREE, ses, app, hazard(24).toLowerCase()).run();
    let r = await db.prepare('SELECT * FROM kont WHERE kod = ?').bind(kod).first();
    if (r.bloke) ko('bloke');
    if (r.ses !== ses) {   // code déjà ouvert : le même appareil revient, ou le réglage passe sur un autre appareil
      const lot = r.app !== app;
      if (lot && r.chanje >= MAX_CHANJE) ko('aparey');
      await db.prepare('UPDATE kont SET ses = ?1, app = ?2, chanje = chanje + ?3 WHERE kod = ?4').bind(ses, app, lot ? 1 : 0, kod).run();
      r = await db.prepare('SELECT * FROM kont WHERE kod = ?').bind(kod).first();
    }
    // Ménage : réglages effacés 3 mois après la fin (le code reste connu, il ne peut pas resservir)
    await db.batch([db.prepare('DELETE FROM img WHERE kod IN (SELECT kod FROM kont WHERE fen < ?)').bind(t - GARDE), db.prepare('DELETE FROM lig WHERE kod IN (SELECT kod FROM kont WHERE fen < ?)').bind(t - GARDE), db.prepare('UPDATE kont SET etat = \'\' WHERE fen < ? AND etat <> \'\' AND kod <> ?').bind(t - GARDE, kod), db.prepare('DELETE FROM ese WHERE le < ?').bind(t - 864e5)]);
    return Object.assign({ ses: ses }, await avecLig(db, r));
  },
  async li(db, env, p) { return avecLig(db, await parSes(db, p.ses)); },
  /** Enregistre l'état. Après la fin du mois : seulement pour finir le match en cours. */
  async mete(db, env, p) {
    const r = await parSes(db, p.ses), t = Date.now(); if (t >= r.fen && !(r.kous && t < r.fen + GRAS)) ko('fini');
    const e = nettoyer(p.etat), x = JSON.stringify(e); if (x.length > MAX_ETAT) ko('gwo');
    await db.prepare('UPDATE kont SET etat = ?1, rev = rev + 1, kous = ?2, maj = ?3 WHERE kod = ?4').bind(x, enKous(e), t, r.kod).run();
    return { rev: r.rev + 1 };
  },
  /** Équipes, groupes, joueurs et résultats. */
  async metlig(db, env, p) {
    const r = await parSes(db, p.ses), t = Date.now(); if (t >= r.fen && !(r.kous && t < r.fen + GRAS)) ko('fini');
    const x = JSON.stringify(nettoyerLig(p.lig)); if (x.length > MAX_LIG) ko('gwo');
    await db.prepare('INSERT INTO lig (kod, data, le) VALUES (?1, ?2, ?3) ON CONFLICT(kod) DO UPDATE SET data = ?2, le = ?3').bind(r.kod, x, t).run();
    return {};
  },
  async img(db, env, p) {
    const r = await parSes(db, p.ses), t = Date.now(), d = String(p.data || ''); if (t >= r.fen) ko('fini');
    if (d.length > MAX_IMG_OCTETS || !/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(d)) ko('imaj');
    const n = await db.prepare('SELECT COUNT(*) AS n FROM img WHERE kod = ?').bind(r.kod).first();
    if (n.n >= MAX_IMG) {   // efface les images qui ne servent plus (gardées 10 min : réglage en cours)
      const e = lireEtat(r), g = (await avecLig(db, r)).lig, bon = new Set((e ? imgs(e) : []).concat(g ? g.ek.map((q) => q.lo) : [])), l = (await db.prepare('SELECT k, le FROM img WHERE kod = ?').bind(r.kod).all()).results;
      const out = l.filter((i) => !bon.has(i.k) && t - i.le > 600e3); if (!out.length) ko('imajplen');
      await db.batch(out.map((i) => db.prepare('DELETE FROM img WHERE kod = ? AND k = ?').bind(r.kod, i.k)));
    }
    const k = hazard(12).toLowerCase(); await db.prepare('INSERT INTO img (kod, k, data, le) VALUES (?, ?, ?, ?)').bind(r.kod, k, d, t).run();
    return { k: k };
  },
  /** Renouvellement : un nouveau code acheté prolonge le même compte d'un mois ; ce nouveau code est alors consommé. */
  async renouvle(db, env, p, ip) {
    await limite(db, ip); const r = await parSes(db, p.ses), kod = normKod(p.kod), t = Date.now();
    if (!await kodBon(env.KAD_SECRET, kod)) { await faute(db, ip); ko('kod'); }
    if (kod === r.kod) ko('memkod');
    if (await db.prepare('SELECT kod FROM kont WHERE kod = ?').bind(kod).first()) ko('sevi');
    const u = await db.prepare('INSERT INTO sevi (kod, pou, le) VALUES (?, ?, ?) ON CONFLICT(kod) DO NOTHING').bind(kod, r.kod, t).run();
    if (!u.meta || !u.meta.changes) ko('sevi');
    await db.prepare('UPDATE kont SET fen = MAX(fen, ?1) + ?2, chanje = 0 WHERE kod = ?3').bind(t, DUREE, r.kod).run();
    return kontPou(await db.prepare('SELECT * FROM kont WHERE kod = ?').bind(r.kod).first());
  },
  /** Nouvelle adresse d'affichage, si l'ancienne a été partagée par erreur. */
  async nouvolyen(db, env, p) {
    const r = await parSes(db, p.ses); await db.prepare('UPDATE kont SET vue = ?, live = \'\' WHERE kod = ?').bind(hazard(24).toLowerCase(), r.kod).run();
    return kontPou(await db.prepare('SELECT * FROM kont WHERE kod = ?').bind(r.kod).first());
  },
  /** Affichage (Prism / OBS) : le dernier ouvert prend la place, l'ancien s'efface → un seul live à la fois. */
  async we(db, env, p) {
    const vue = String(p.k || ''), l = String(p.l || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24), t = Date.now(); if (!/^[a-z2-9]{24}$/.test(vue) || l.length < 8) ko('lyen');
    const r = await db.prepare('SELECT * FROM kont WHERE vue = ?').bind(vue).first(); if (!r) ko('lyen');
    if (p.pran) await db.prepare('UPDATE kont SET live = ? WHERE vue = ?').bind(l, vue).run();
    else if (r.live !== l) return { lot: true, t: t };
    if (!louvri(r, t)) return { fini: true, t: t };
    if (!p.pran && Number(p.rev) === r.rev) return { meme: true, t: t };
    return { rev: r.rev, etat: lireEtat(r), t: t };
  },
  /** Outils de Masbet, appelés seulement par Kad.gs (signature, valable 5 minutes). */
  async admin(db, env, p) {
    const op = String(p.op || ''), t = Number(p.t) || 0, kod = normKod(p.kod); if (Math.abs(Date.now() - t) > 300e3) ko('sig');
    const h = Array.from(await hmac(env.KAD_SECRET, 'admin:' + t + ':' + op + ':' + kod)).map((b) => b.toString(16).padStart(2, '0')).join(''); if (h !== String(p.sig || '')) ko('sig');
    if (op === 'lis') return { t: Date.now(), l: (await db.prepare('SELECT substr(kod, 9) AS fen_kod, premye, fen, kous, maj, bloke, chanje FROM kont ORDER BY premye DESC LIMIT 200').all()).results };
    if (op === 'bloke' || op === 'debloke') { const u = await db.prepare('UPDATE kont SET bloke = ? WHERE kod = ?').bind(op === 'bloke' ? 1 : 0, kod).run(); return { n: u.meta.changes }; }
    ko('op');
  }
};

export async function onRequestPost(ctx) {
  const env = ctx.env; if (!env.KAD || !env.KAD_SECRET) return rep({ ok: false, erreur: 'konfig' }, 503);
  try {
    const b = await ctx.request.text(); if (b.length > 260000) ko('gwo');
    let p; try { p = JSON.parse(b); } catch (e) { ko('demann'); }
    if (!p || !Object.prototype.hasOwnProperty.call(AKSYON, p.a)) ko('demann');
    await preparer(env.KAD);
    const d = await AKSYON[p.a](env.KAD, env, p, ctx.request.headers.get('cf-connecting-ip') || '0');
    return rep({ ok: true, data: d, t: Date.now() });   // t : heure du serveur, pour un chrono juste même si l'heure du téléphone est fausse
  } catch (e) {
    if (e instanceof Er) return rep({ ok: false, erreur: e.message });
    console.log('kad : ' + (e && e.message)); return rep({ ok: false, erreur: 'sevis' }, 500);
  }
}
/** Images (logos) : /api/kad?k=<affichage>&i=<image>. L'adresse change à chaque nouvelle image, donc longue mémoire. */
export async function onRequestGet(ctx) {
  const u = new URL(ctx.request.url), vue = u.searchParams.get('k') || '', i = u.searchParams.get('i') || '';
  if (!ctx.env.KAD || !/^[a-z2-9]{24}$/.test(vue) || !cle(i)) return new Response('', { status: 404 });
  try {
    const r = await ctx.env.KAD.prepare('SELECT img.data AS d FROM img JOIN kont ON kont.kod = img.kod WHERE kont.vue = ? AND img.k = ?').bind(vue, i).first(); if (!r) return new Response('', { status: 404 });
    const m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(r.d), s = atob(m[2]), o = new Uint8Array(s.length); for (let j = 0; j < s.length; j++) o[j] = s.charCodeAt(j);
    return new Response(o, { headers: { 'content-type': m[1], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  } catch (e) { return new Response('', { status: 500 }); }
}

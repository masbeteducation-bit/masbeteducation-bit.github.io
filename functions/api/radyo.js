/* ============================================================================
   RADYO MASBET — liste des morceaux d'un dossier Bunny Storage
   ----------------------------------------------------------------------------
   Fonction Cloudflare : /api/radyo?d=<dossier>
   Lit le contenu d'un dossier Bunny Storage et renvoie la liste des fichiers
   audio, avec leur URL publique (CDN). La CLÉ Bunny reste ICI, côté serveur
   (variable d'environnement) — JAMAIS dans la page.

   Variables d'environnement à définir dans Cloudflare Pages
   (Settings → Environment variables) :
     BUNNY_STORAGE_ZONE    nom de la Storage Zone Bunny (ex. "masbet")
     BUNNY_STORAGE_KEY     mot de passe / clé de la Storage Zone (SECRET, Read-only suffit)
     BUNNY_CDN_HOST        hôte du Pull Zone public (ex. "masbet.b-cdn.net")
     BUNNY_STORAGE_REGION  (facultatif) hôte de stockage selon la région
                           ex. "storage.bunnycdn.com" (défaut), "ny.storage.bunnycdn.com",
                           "la.storage.bunnycdn.com", "sg.storage.bunnycdn.com"…
     BUNNY_BASE            (facultatif) préfixe de chemin commun, ex. "radyo/"
                           (défaut : vide). Le dossier demandé est ajouté après.

   Exemple : BUNNY_BASE="radyo/" et ?d=reveil  →  liste le dossier  radyo/reveil
   ========================================================================== */

const EXT = /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i;
const FRAIS = 300;   // secondes de cache (un nouveau morceau apparaît sous ~5 min)

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

// "Artiste - Titre.mp3" -> {t:"Titre", a:"Artiste"} ; sinon tout = titre
function infos(nom) {
  var base = nom.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim();
  // v212 : titres plus propres — « 01 Bo Dlo a », « 03-Bezwen », « Copy of … », « - Track » (un nombre sans zéro devant est gardé) ; v237 : « 008. Dvorak », « 100. Bach »
  var propre = base.replace(/^copy of\s+/i, '').replace(/^(?:\d{1,3}\s*[.)]\s+|0\d{1,2}\s*[-.)]?\s*)(?=\D)/, '').replace(/^[-\s]+/, '').trim();
  if (propre) base = propre;
  var m = base.split(/\s+-\s+/);
  if (m.length >= 2) return { t: m.slice(1).join(' - ').trim(), a: m[0].trim() };
  return { t: base, a: '' };
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // dossier demandé, nettoyé (lettres/chiffres/_/-/ et /, pas de ".." ni de "/" en tête)
  let d = (url.searchParams.get('d') || '').toLowerCase();
  d = d.replace(/[^a-z0-9/_-]/g, '').replace(/\.\.+/g, '').replace(/^\/+/, '').replace(/\/+$/, '');
  if (!d) return json({ ok: false, err: 'dossier' }, 400);

  const zone = env.BUNNY_STORAGE_ZONE, key = env.BUNNY_STORAGE_KEY, cdn = env.BUNNY_CDN_HOST;
  if (!zone || !key || !cdn) return json({ ok: false, err: 'config' }, 500);
  const region = env.BUNNY_STORAGE_REGION || 'storage.bunnycdn.com';
  const base = (env.BUNNY_BASE || '').replace(/^\/+/, '');
  const chemin = (base + d).replace(/\/+/g, '/').replace(/\/+$/, '');

  // cache Cloudflare (stale-while-revalidate léger)
  const cache = caches.default;
  const cleCache = new Request(url.origin + '/api/radyo?d=' + encodeURIComponent(d), request);
  const enCache = await cache.match(cleCache);
  if (enCache) return enCache;

  let r;
  try {
    r = await fetch('https://' + region + '/' + zone + '/' + chemin + '/', {
      headers: { AccessKey: key, Accept: 'application/json' }
    });
  } catch (e) { return json({ ok: false, err: 'reseau' }, 502); }
  if (!r.ok) return json({ ok: false, err: 'bunny ' + r.status }, 502);

  let items;
  try { items = await r.json(); } catch (e) { return json({ ok: false, err: 'json' }, 502); }
  if (!Array.isArray(items)) items = [];

  const pistes = items
    .filter(function (x) { return x && !x.IsDirectory && EXT.test(x.ObjectName || ''); })
    .sort(function (a, b) { return (a.ObjectName || '').localeCompare(b.ObjectName || ''); })
    .map(function (x) {
      var i = infos(x.ObjectName);
      return {
        u: 'https://' + cdn + '/' + chemin + '/' + encodeURIComponent(x.ObjectName),
        t: i.t, a: i.a
      };
    });

  const sortie = json({ ok: true, d: d, n: pistes.length, pistes: pistes });
  const aMettre = new Response(sortie.body, sortie);
  aMettre.headers.set('cache-control', 'public, max-age=' + FRAIS);
  context.waitUntil(cache.put(cleCache, aMettre.clone()));
  return aMettre;
}

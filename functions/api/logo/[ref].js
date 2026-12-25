// Masbet v224 — LOGO D'UNE ÉQUIPE pour l'app : /api/logo/<clé>.<version>
// Le logo est celui mis dans la page du cadre. L'image est gardée longtemps (téléphone + Cloudflare) : la version change
// quand le logo change, donc un nouveau logo a une nouvelle adresse. Google n'est appelé qu'à la première demande.
async function adresseContenu(ctx) {
  try {
    const r = await ctx.env.ASSETS.fetch(new Request(new URL('/config.js', ctx.request.url).toString()));
    const m = /MASBET_CONTENU\s*=\s*["'](https:\/\/script\.google\.com\/[^"']+)["']/.exec(await r.text());
    return m ? m[1] : '';
  } catch (e) { return ''; }
}
function version(d) { let h = 5381; for (let i = 0; i < d.length; i++) h = ((h * 33) ^ d.charCodeAt(i)) >>> 0; return h.toString(36); }
const rien = (st) => new Response('', { status: st, headers: { 'cache-control': 'public, max-age=60' } });
export async function onRequestGet(ctx) {
  const m = /^([a-z0-9]{1,40})\.([a-z0-9]{1,8})$/.exec(String(ctx.params.ref || '')); if (!m) return rien(404);
  const cle = new Request('https://masbet.me/api/logo/' + m[1] + '.' + m[2]);
  const garde = await caches.default.match(cle); if (garde) return garde;
  const url = await adresseContenu(ctx); if (!url) return rien(503);
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(url + '?api=tablo_logo&k=' + m[1] + '&_=' + Date.now(), { redirect: 'follow', signal: ctl.signal });
    const j = JSON.parse(await r.text()), d = String(j && j.ok && j.data && j.data.data || '');
    const x = /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+\/=]+)$/.exec(d); if (!x) return rien(404);
    const bin = atob(x[2]), o = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i);
    const bon = version(d) === m[2];   // sinon : logo changé entre-temps → gardé 1 minute seulement
    const rep = new Response(o, { headers: { 'content-type': x[1], 'x-content-type-options': 'nosniff', 'cache-control': bon ? 'public, max-age=31536000, immutable' : 'public, max-age=60' } });
    if (bon) ctx.waitUntil(caches.default.put(cle, rep.clone()));
    return rep;
  } catch (e) { return rien(503); } finally { clearTimeout(t); }
}

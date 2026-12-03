// Masbet v180 — aperçu de partage de la rubrique Matchs : https://masbet.me/match
// WhatsApp et Facebook ne lisent pas ce qui suit « # » dans un lien : masbet.me/#match
// leur montrait l'aperçu général de l'accueil (Wi-Fi, MonCash/NatCash, TV…).
// Cette petite page donne un titre, une description et une image propres aux MATCHS,
// puis renvoie la personne vers /#match dans l'application.
const SITE = 'https://masbet.me';
const IMAGE = SITE + '/photos/og/match.jpg?v=1';

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function onRequestGet() {
  const cible = '/#match';
  const titre = '⚽ Match yo sou Masbet';
  const desc = 'Swiv match chanpyona Ansavo yo an dirèk : klasman, rezilta, pwochen match ak estatistik.';
  const html = `<!doctype html>
<html lang="ht"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Masbet"><meta property="og:locale" content="fr_HT">
<meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/match"><meta property="og:image" content="${IMAGE}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Match yo sou Masbet">
<meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${SITE}/match">
<meta http-equiv="refresh" content="0;url=${cible}">
<style>body{font-family:system-ui,sans-serif;background:#0a142d;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:20px}a{color:#ffd447;font-weight:800}</style>
</head><body><div><p>${esc(titre)}</p><p><a href="${cible}">Swiv match yo sou Masbet →</a></p></div>
<script>location.replace(${JSON.stringify(cible)});</script></body></html>
`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

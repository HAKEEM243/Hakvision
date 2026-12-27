// Sert le film du livre par morceaux (réponse 206).
// Cloudflare Pages envoie toujours le fichier entier, et Safari (iPhone, iPad, Mac)
// refuse alors de lire la vidéo. Cette fonction découpe le fichier statique à la demande.
const FILMS = { 'film-1080.mp4': 24728587, 'film-540.mp4': 9698735 };

export async function onRequest({ request, env, params, waitUntil }) {
  const total = FILMS[params.nom];
  if (!total) return new Response('Introuvable', { status: 404 });
  const base = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800' };
  if (request.method === 'HEAD') return new Response(null, { headers: { ...base, 'Content-Length': String(total) } });
  if (request.method !== 'GET') return new Response(null, { status: 405 });

  const fichier = await env.ASSETS.fetch(new URL('/' + params.nom, request.url));
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (!m || (!m[1] && !m[2])) return new Response(fichier.body, { headers: { ...base, 'Content-Length': String(total) } });

  let debut = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]));
  let fin = m[1] && m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
  if (debut >= total || debut > fin) {
    await fichier.body.cancel();
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  }

  const { readable, writable } = new FixedLengthStream(fin - debut + 1);
  waitUntil((async () => {
    const lecteur = fichier.body.getReader(), sortie = writable.getWriter();
    let pos = 0;
    try {
      while (pos <= fin) {
        const { done, value } = await lecteur.read();
        if (done) break;
        const a = Math.max(0, debut - pos), b = Math.min(value.length, fin - pos + 1);
        if (b > a) await sortie.write(value.subarray(a, b));
        pos += value.length;
      }
      await sortie.close();
    } catch (e) { /* le visiteur a arrêté la lecture */ }
    lecteur.cancel().catch(() => {});
  })());
  return new Response(readable, { status: 206, headers: { ...base, 'Content-Range': `bytes ${debut}-${fin}/${total}`, 'Content-Length': String(fin - debut + 1) } });
}

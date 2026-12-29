// Ține pagina și sunetele pe dispozitiv, ca antrenorul să meargă și fără internet.
const C = 'antrenor-1';
const CORE = ['./', 'manifest.webmanifest', 'icon-180.png', 'vendor/osmd-3.0.0.min.js', '../doodle/doodle.css', '../doodle/engine/palette.js', '../images/fav-icon.png', 'https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap',
  'auz/pian.js', 'auz/pian1.bin', 'auz/tfjs-backend-wasm-simd.wasm', 'banda/banda.js', 'banda/lamejs.iife.js', 'orga/sunete.json?v=5', 'orga/solisti.json?v=1', 'orga/rototom.json?v=1',
  ...['A1', 'C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6', 'Ds6', 'Fs6', 'A6', 'C7'].map((n) => 'pian2/' + n + '.mp3'),
  ...['C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6', 'Ds6', 'Fs6'].map((n) => '../sunete/' + n + '.mp3')];
const keep = async (q, r) => { if (r && (r.ok || r.type === 'opaque')) { const c = await caches.open(C); await c.put(q, r.clone()); } return r; };
// partiturile clasice se aduc pe rând, după instalare
const more = async () => { try { const r = await fetch('clasice/dosare.json', { cache: 'no-cache' }); await keep('clasice/dosare.json', r.clone()); const l = (await r.json()).flatMap((d) => d.piese.map((x) => x.f).filter(Boolean)), c = await caches.open(C); for (const f of l) if (!(await c.match('clasice/' + f))) await fetch('clasice/' + f).then((x) => keep('clasice/' + f, x)).catch(() => {}); } catch (e) { /* data viitoare */ } };
self.addEventListener('install', (e) => e.waitUntil(Promise.all(CORE.map((u) => fetch(new Request(u, { mode: u.startsWith('https') ? 'no-cors' : 'same-origin' })).then((r) => keep(u, r)).catch(() => {}))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('antrenor-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim()).then(more)));
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !u.protocol.startsWith('http') || /\/raft\/|versiune\.json/.test(u.pathname) || !(u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  const saved = () => caches.match(q.mode === 'navigate' ? './' : q, { ignoreSearch: q.mode === 'navigate', ignoreVary: true });
  if (q.mode === 'navigate') { // pagina: întâi cea nouă, iar dacă rețeaua nu răspunde în 4 secunde, cea păstrată
    if (!u.pathname.startsWith(new URL('./', location).pathname)) return;
    e.respondWith((async () => { const net = fetch(q.url, { cache: 'no-cache' }).then((r) => keep('./', r)); net.catch(() => {}); try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]); } catch (x) { return (await saved()) || net; } })()); return;
  }
  e.respondWith(saved().then((r) => { const net = fetch(q).then((x) => keep(q, x)); if (r) { e.waitUntil(net.catch(() => {})); return r; } return net; }));
});

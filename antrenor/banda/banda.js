// Face fișierul din ce s-a înregistrat: WAV pe 24 de biți, fără pierderi, iar la cerere MP3 la 320 kbps.
'use strict';
const STEP = 1 << 16; // cadre citite odată
const read = async (b, from, n) => { const o = new Float32Array(2 * n); if (!b) return o; const N = b.size / 8, a = Math.max(0, from), z = Math.min(N, from + n); if (z > a) o.set(new Float32Array(await b.slice(a * 8, z * 8).arrayBuffer()), 2 * (a - from)); return o; };
const str = (v, o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
async function level(b) { // cât de tare e, doar unde se aude ceva
  const N = b.size / 8, L = []; for (let i = 0; i < N; i += STEP) { const x = await read(b, i, Math.min(STEP, N - i)); for (let j = 0; j + 9600 <= x.length; j += 9600) { let s = 0; for (let k = 0; k < 9600; k++) s += x[j + k] * x[j + k]; L.push(s / 9600); } }
  L.sort((p, q) => q - p); const t = L.slice(0, Math.max(1, L.length >> 1)); return Math.sqrt(t.reduce((p, q) => p + q, 0) / t.length) || 0;
}
async function wav({ app, mic, sr, shift = 0, gm = 1, trim }) {
  const N = Math.max(app ? app.size / 8 : 0, app ? 0 : mic ? mic.size / 8 : 0); let auto = 1; if (app && mic) { const x = await level(app), y = await level(mic); auto = y > 1e-5 && x > 1e-5 ? Math.min(60, x / y) : 1; } const g = mic && app ? auto * gm : 1;
  const mix = async (i, n) => { const x = await read(app, i, n); if (mic) { const y = await read(mic, i + shift, n); for (let k = 0; k < x.length; k++) x[k] += g * y[k]; } return x; };
  let pk = 0, a = -1, z = 0; for (let i = 0; i < N; i += STEP) { const x = await mix(i, Math.min(STEP, N - i)); for (let k = 0; k < x.length; k++) { const v = Math.abs(x[k]); if (v > pk) pk = v; if (v > 2e-4) { if (a < 0) a = i + (k >> 1); z = i + (k >> 1); } } }
  if (pk < 1e-5) return { gol: true }; const from = trim ? Math.max(0, a - Math.round(.15 * sr)) : 0, to = trim ? Math.min(N, z + Math.round(.6 * sr)) : N, n = to - from, k1 = Math.min(app ? 6 : 200, .944 / pk); // vârful la -0,5 dB
  const h = new DataView(new ArrayBuffer(68)); str(h, 0, 'RIFF'); h.setUint32(4, 60 + n * 6, true); str(h, 8, 'WAVEfmt '); h.setUint32(16, 40, true); h.setUint16(20, 0xFFFE, true); h.setUint16(22, 2, true); h.setUint32(24, sr, true); h.setUint32(28, sr * 6, true); h.setUint16(32, 6, true); h.setUint16(34, 24, true); h.setUint16(36, 22, true); h.setUint16(38, 24, true); h.setUint32(40, 3, true); [1, 0, 0, 0, 0, 0, 16, 0, 128, 0, 0, 170, 0, 56, 155, 113].forEach((v, i) => h.setUint8(44 + i, v)); str(h, 60, 'data'); h.setUint32(64, n * 6, true);
  const out = [h.buffer], fi = Math.min(Math.round(.01 * sr), n >> 2), fo = Math.min(Math.round((trim ? .4 : .02) * sr), n >> 2);
  for (let i = 0; i < n; i += STEP) { const m = Math.min(STEP, n - i), x = await mix(from + i, m), b = new Uint8Array(m * 6); for (let k = 0, o = 0; k < x.length; k++) { const q = i + (k >> 1); let e = k1; if (q < fi) e *= q / fi; if (n - q < fo) e *= (n - q) / fo; let v = Math.round(x[k] * e * 8388607); v = v > 8388607 ? 8388607 : v < -8388608 ? -8388608 : v; b[o++] = v; b[o++] = v >> 8; b[o++] = v >> 16; } out.push(b.buffer); postMessage({ gata: i / n }); }
  const w = new Blob(out, { type: 'audio/wav' }); return { wav: w, dur: n / sr, sr };
}
async function mp3({ wav: w, titlu = '', sr }) {
  if (!self.lamejs) importScripts('lamejs.iife.js'); const E = new self.lamejs.Mp3Encoder(2, sr, 320), n = (w.size - 68) / 6, out = [], S = 1152 * 40;
  if (titlu) { const t = [...titlu].flatMap((c) => { const o = []; for (let i = 0; i < c.length; i++) { const v = c.charCodeAt(i); o.push(v & 255, v >> 8); } return o; }), body = [1, 255, 254, ...t], z = body.length, fr = [84, 73, 84, 50, z >>> 24, z >>> 16 & 255, z >>> 8 & 255, z & 255, 0, 0, ...body], y = fr.length; out.push(new Uint8Array([73, 68, 51, 3, 0, 0, y >>> 21 & 127, y >>> 14 & 127, y >>> 7 & 127, y & 127, ...fr])); }
  for (let i = 0; i < n; i += S) { const m = Math.min(S, n - i), b = new Uint8Array(await w.slice(68 + i * 6, 68 + (i + m) * 6).arrayBuffer()), l = new Int16Array(m), r = new Int16Array(m); for (let k = 0, o = 0; k < m; k++) for (const c of [l, r]) { const v = ((b[o] | b[o + 1] << 8 | b[o + 2] << 16) << 8 >> 8) / 256 + Math.random() - Math.random(); o += 3; c[k] = Math.max(-32768, Math.min(32767, Math.round(v))); } const d = E.encodeBuffer(l, r); if (d.length) out.push(new Uint8Array(d)); postMessage({ gata: i / n }); }
  const d = E.flush(); if (d.length) out.push(new Uint8Array(d)); return { mp3: new Blob(out, { type: 'audio/mpeg' }) };
}
onmessage = async (e) => { try { postMessage({ ok: await (e.data.cmd === 'mp3' ? mp3 : wav)(e.data) }); } catch (x) { postMessage({ err: String(x && x.message || x) }); } };

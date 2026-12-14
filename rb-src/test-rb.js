/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
/* Tests du moteur Rubber Band sous Node (avec le vrai WASM). Usage : node rb-src/test-rb.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const bundle = fs.readFileSync(path.join(ROOT, 'src/vendor/rubberband/rb-bundle.js'), 'utf8');
const ctx = vm.createContext({ console, WebAssembly, Float32Array, Math, Promise, setTimeout, Uint8Array, Uint32Array, Buffer });
vm.runInContext(bundle + '\nthis.RbEngine=RbEngine;this.RubberBandInterface=RubberBandInterface;this.B64=RB_WASM_B64;', ctx);
const SR = 44100;
let fails = 0;
function check(name, ok, info) { console.log((ok ? 'OK   ' : 'ÉCHEC'), name, info || ''); if (!ok) fails++; }

function tone(freq, secs, harm) {
  const n = Math.round(secs * SR), a = new Float32Array(n), h = harm || [1, 0.5, 0.3, 0.15];
  for (let i = 0; i < n; i++) { let v = 0; for (let k = 0; k < h.length; k++) v += h[k] * Math.sin(2 * Math.PI * freq * (k + 1) * i / SR); a[i] = 0.3 * v / 1.5; }
  return a;
}
/* hauteur par autocorrélation (précision < 0,3 cent via interpolation) */
function pitch(x, from, len) {
  const n = len, seg = x.subarray(from, from + n);
  const minLag = Math.floor(SR / 900), maxLag = Math.floor(SR / 100);
  const ac = new Float64Array(maxLag + 2);
  for (let lag = minLag - 1; lag <= maxLag + 1; lag++) { let s = 0; for (let i = 0; i + lag < n; i++) s += seg[i] * seg[i + lag]; ac[lag] = s; }
  let best = minLag, bv = -1e9;
  for (let lag = minLag; lag <= maxLag; lag++) if (ac[lag] > bv) { bv = ac[lag]; best = lag; }
  /* préférer le plus petit lag proche du max (évite l'octave) */
  for (let lag = minLag; lag < best; lag++) if (ac[lag] > 0.95 * bv && ac[lag] >= ac[lag - 1] && ac[lag] >= ac[lag + 1]) { best = lag; break; }
  const y0 = ac[best - 1], y1 = ac[best], y2 = ac[best + 1], d = (y0 - 2 * y1 + y2);
  const off = d !== 0 ? 0.5 * (y0 - y2) / d : 0;
  return SR / (best + off);
}
const cents = (f, ref) => 1200 * Math.log2(f / ref);

async function mkRb() {
  const mod = await WebAssembly.compile(Buffer.from(ctx.B64, 'base64'));
  return await ctx.RubberBandInterface.initialize(mod);
}
function renderRT(rb, src, o) {
  const e = new ctx.RbEngine(rb, SR, o.quality || 'high');
  e.load(src, src);
  if (o.rate) e.setRate(o.rate); if (o.cents) e.setCents(o.cents);
  if (o.loop) e.setLoop(o.loop[0], o.loop[1], true);
  e.start(o.start || 0);
  const blocks = Math.ceil(o.secs * SR / 128), out = new Float32Array(blocks * 128), pos = [];
  const L = new Float32Array(128), R = new Float32Array(128);
  const t0 = process.hrtime.bigint();
  for (let b = 0; b < blocks; b++) { e.render(L, R); out.set(L, b * 128); if (b % 200 === 0) pos.push(e.positionSeconds()); }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  const res = { out, pos, ms, eng: e }; return res;
}

(async () => {
  const rb = await mkRb();
  const f0 = 440, src = tone(f0, 30);
  console.log('--- valeurs de la bibliothèque (temps réel) ---');
  { const e = new ctx.RbEngine(rb, SR, 'high'); console.log('start_delay', rb.rubberband_get_start_delay(e.state), 'start_pad', rb.rubberband_get_preferred_start_pad(e.state), 'latency', rb.rubberband_get_latency(e.state)); e.dispose(); }

  console.log('--- hauteur inchangée selon la vitesse (Haute et Normal) ---');
  for (const q of ['high', 'normal']) for (const rate of [0.9, 0.7, 0.6, 0.5, 1.25]) {
    const r = renderRT(rb, src, { rate, quality: q, secs: 8, start: 0 });
    const f = pitch(r.out, Math.round(4 * SR), 8192);
    const c = cents(f, f0);
    check(`${q} ${Math.round(rate * 100)} % : ${f.toFixed(2)} Hz`, Math.abs(c) < 3, `(${c.toFixed(2)} cents) calcul ${(r.ms / 8000 * 100).toFixed(0)} % du temps réel`);
  }
  console.log('--- transposition (+100 cents, -50 cents) à 60 % ---');
  for (const cs of [100, -50, 25]) {
    const r = renderRT(rb, src, { rate: 0.6, cents: cs, secs: 8 });
    const f = pitch(r.out, Math.round(4 * SR), 8192);
    check(`60 %, ${cs} cents`, Math.abs(cents(f, f0) - cs) < 3, `(écart ${(cents(f, f0) - cs).toFixed(2)} cents)`);
  }
  console.log('--- 100 % identique à l\'original ---');
  {
    const r = renderRT(rb, src, { rate: 1, secs: 5, start: 0 });
    let maxd = 0; for (let i = 128; i < r.out.length; i++) maxd = Math.max(maxd, Math.abs(r.out[i] - src[i]));
    check('100 % depuis 0 s (après le fondu d entrée de 3 ms) : différence maximale', maxd < 1e-6, maxd.toExponential(2));
    const r2 = renderRT(rb, src, { rate: 1, secs: 5, start: 7.3 }); const s0 = Math.round(7.3 * SR);
    let m2 = 0; for (let i = 128; i < r2.out.length; i++) m2 = Math.max(m2, Math.abs(r2.out[i] - src[s0 + i]));
    check('100 % depuis 7,3 s', m2 < 1e-6, m2.toExponential(2));
  }
  console.log('--- calage de la position (clic à 12,0 s, départ 10,0 s) ---');
  for (const rate of [0.9, 0.7, 0.6, 1]) for (const q of ['high', 'normal']) {
    const clk = new Float32Array(30 * SR); for (let i = 0; i < 40; i++) clk[12 * SR + i] = Math.sin(i / 40 * Math.PI) * (i % 2 ? -0.9 : 0.9) * 0 + (i < 20 ? 0.9 : -0.9);
    const r = renderRT(rb, clk, { rate, start: 10, secs: 5, quality: q });
    let pk = 0, pi = 0; for (let i = 0; i < r.out.length; i++) if (Math.abs(r.out[i]) > pk) { pk = Math.abs(r.out[i]); pi = i; }
    const expected = 2 / rate * SR, err = (pi - expected) / SR * 1000;
    check(`${q} ${Math.round(rate * 100)} % : clic attendu ${(expected / SR).toFixed(3)} s`, Math.abs(err) < 40, `(écart ${err.toFixed(1)} ms)`);
  }
  console.log('--- boucle A-B sans clic (A=1,0 s, B=2,03 s, vitesse 70 %) ---');
  {
    const sn = tone(330, 10, [1, 0.4]);   /* ne tombe pas sur un nombre entier de périodes */
    for (const rate of [0.7, 1]) {
      const r = renderRT(rb, sn, { rate, loop: [1.0, 2.03], start: 1.0, secs: 12, quality: 'high' });
      const o = r.out, from = Math.round(2 * SR);
      let md = 0, mi = 0; for (let i = from + 1; i < o.length; i++) { const d = Math.abs(o[i] - o[i - 1]); if (d > md) { md = d; mi = i; } }
      /* pente maximale d'un son normal : on la mesure sur la même séquence sans boucle */
      const ref = renderRT(rb, sn, { rate, start: 1.0, secs: 3, quality: 'high' }).out; let rd = 0;
      for (let i = Math.round(0.5 * SR); i < ref.length; i++) rd = Math.max(rd, Math.abs(ref[i] - ref[i - 1]));
      check(`boucle à ${Math.round(rate * 100)} % : plus grand saut ${md.toFixed(4)} (référence ${rd.toFixed(4)})`, md <= rd * 2, `à ${(mi / SR).toFixed(2)} s`);
      /* la boucle tourne bien : l'énergie reste présente jusqu'à la fin */
      let e = 0; for (let i = o.length - 44100; i < o.length; i++) e += o[i] * o[i];
      check(`boucle à ${Math.round(rate * 100)} % : son encore présent à 12 s`, e / 44100 > 0.005, (e / 44100).toFixed(4));
      const ps = r.pos.filter(p => p >= 0); check(`position toujours dans [A,B]`, ps.every(p => p >= 0.99 && p <= 2.05), ps.slice(-3).map(x => x.toFixed(2)).join(' '));
    }
  }
  console.log('--- changements en cours de lecture (vitesse, hauteur, passage 100 %) ---');
  {
    const sn = tone(440, 20); const e = new ctx.RbEngine(rb, SR, 'high'); e.load(sn, sn); e.start(0);
    const L = new Float32Array(128), R = new Float32Array(128), out = [];
    const steps = [[0, () => {}], [1, () => e.setRate(0.9)], [2, () => e.setRate(0.6)], [3, () => e.setCents(100)], [4, () => e.setCents(0)], [5, () => e.setRate(1)], [6, () => e.setRate(0.7)], [7, () => e.start(2)], [8, () => e.stop()]];
    let maxd = 0, prev = 0, blk = 0;
    for (const [sec, fn] of steps) { fn(); for (let b = 0; b < Math.round(SR / 128); b++) { e.render(L, R); for (let i = 0; i < 128; i++) { if (sec < 8 || b < 100) { maxd = Math.max(maxd, Math.abs(L[i] - prev)); } prev = L[i]; } } }
    check('aucun saut brutal (clic) pendant les changements', maxd < 0.12, 'saut max ' + maxd.toFixed(3));
    check('arrêt : silence à la fin', Math.abs(L[127]) < 1e-6);
  }
  console.log('--- fin de morceau ---');
  { const s2 = tone(440, 3); const r = renderRT(rb, s2, { rate: 0.6, secs: 8 }); check('la lecture se termine (ended)', r.eng.ended === true, 'pos ' + r.eng.positionSeconds().toFixed(2)); }
  console.log('--- export hors ligne ---');
  for (const [rate, cs] of [[0.6, 0], [0.7, 100], [0.9, 0]]) {
    const s5 = tone(440, 10); const t0 = Date.now();
    const [l, r] = await ctx.RbEngine.renderOffline(rb, s5, s5, SR, rate, cs, 'high');
    const f = pitch(l, Math.round(3 * SR), 8192), exp = Math.round(10 / rate * SR);
    check(`export ${Math.round(rate * 100)} % ${cs} c : durée ${(l.length / SR).toFixed(2)} s, ${f.toFixed(1)} Hz`, Math.abs(l.length - exp) <= 2 && Math.abs(cents(f, 440) - cs) < 3 && Math.abs(r[5000]-l[5000])<1e-6, `(${Date.now() - t0} ms)`);
  }
  console.log(fails ? `\n${fails} ÉCHEC(S)` : '\nTOUS LES TESTS PASSENT');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

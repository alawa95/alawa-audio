/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
/* Test d'intégration : lance la vraie page dans Electron (fenêtre cachée, son coupé, données jetables)
   et mesure ce qui sort du graphe audio. Usage : node_modules\.bin\electron rb-src\test-electron.js */
const { app, BrowserWindow } = require('electron');
const path = require('path'), os = require('os'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.setName('alawa-audio-test');
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'alawa-test-')));   /* ne touche pas aux données de l'appli installée */

const TEST = (process.env.DBG ? 'window.__DBG=1;' : '') + `(async () => { const out = []; try { return await (async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const $ = id => document.getElementById(id);
  const check = (name, ok, info) => out.push((ok ? 'OK    ' : 'ÉCHEC ') + name + (info ? '  ' + info : ''));
  const ctx = Tone.getContext().rawContext, SR = ctx.sampleRate;
  /* signal d'essai : 440 Hz + harmoniques + un peu de bruit reproductible */
  const N = 24 * 44100, left = new Int16Array(N); let seed = 12345;
  for (let i = 0; i < N; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; const nz = (seed / 4294967296 - 0.5) * 0.06;
    let v = 0; [1, .5, .3, .15].forEach((h, k) => v += h * Math.sin(2 * Math.PI * 440 * (k + 1) * i / 44100));
    left[i] = Math.round((0.18 * v + nz) * 32767); }
  function wav(l, sr) { const b = new ArrayBuffer(44 + l.length * 4), v = new DataView(b); const ws = (o, s) => [...s].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)));
    ws(0, 'RIFF'); v.setUint32(4, 36 + l.length * 4, true); ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, l.length * 4, true);
    for (let i = 0; i < l.length; i++) { v.setInt16(44 + i * 4, l[i], true); v.setInt16(46 + i * 4, l[i], true); } return b; }
  RB_WORKLET_SRC += '\\nclass Rec extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice()); return true; } } registerProcessor("rec-test", Rec);';
  const wavBuf = wav(left, 44100);
  const orig = (await ctx.decodeAudioData(wavBuf.slice(0))).getChannelData(0);
  const mk = () => { const d = new DataTransfer(); d.items.add(new File([wavBuf], 'essai440.wav', { type: 'audio/wav' })); return d.files; };
  $('fileInput').files = mk(); $('fileInput').dispatchEvent(new Event('change', { bubbles: true }));
  for (let i = 0; i < 100 && $('playBtn').disabled; i++) await sleep(100);
  check('morceau chargé', !$('playBtn').disabled, $('status').textContent.slice(0, 60));
  $('vol').value = 100; $('vol').dispatchEvent(new Event('input'));
  check('qualité par défaut = Haute', $('quality').value === 'high', $('quality').value);

  let chunks = [];
  let recNode = null; const recNodeTry = () => { try { recNode = Tone.getContext().createAudioWorkletNode('rec-test', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] }); return true; } catch (e) { return false; } };
  const recSrc = 'class Rec extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice()); return true; } } registerProcessor("rec-test", Rec);';
  /* la bibliothèque audio n'accepte qu'un seul module worklet : l'enregistreur de test voyage dans le même */
  for (let i = 0; i < 100 && !recNodeTry(); i++) await sleep(100);
  recNode.port.onmessage = e => chunks.push(e.data);
  Tone.connect(Tone.getDestination(), recNode);
  const flat = () => { const n = chunks.reduce((a, c) => a + c.length, 0), o = new Float32Array(n); let p = 0; chunks.forEach(c => { o.set(c, p); p += c.length; }); return o; };
  function pitch(x, from, n) { const seg = x.subarray(from, from + n), minL = Math.floor(SR / 900), maxL = Math.floor(SR / 100), ac = new Float64Array(maxL + 2);
    for (let l = minL - 1; l <= maxL + 1; l++) { let s = 0; for (let i = 0; i + l < n; i++) s += seg[i] * seg[i + l]; ac[l] = s; }
    let b = minL, bv = -1e9; for (let l = minL; l <= maxL; l++) if (ac[l] > bv) { bv = ac[l]; b = l; }
    for (let l = minL; l < b; l++) if (ac[l] > .95 * bv && ac[l] >= ac[l - 1] && ac[l] >= ac[l + 1]) { b = l; break; }
    const d = ac[b - 1] - 2 * ac[b] + ac[b + 1], off = d ? .5 * (ac[b - 1] - ac[b + 1]) / d : 0; return SR / (b + off); }
  const cents = (f, r) => 1200 * Math.log2(f / r);
  const setSpeed = v => { $('speed').value = v; $('speed').dispatchEvent(new Event('input')); };
  const rms = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / (b - a)); };

  const reload = async () => { if (!$('closeBtn').disabled) $('closeBtn').click(); await sleep(150); $('fileInput').files = mk(); $('fileInput').dispatchEvent(new Event('change', { bubbles: true })); await sleep(1500); };
  /* --- hauteur à 90, 70, 60 % --- */
  for (const q of ['high', 'normal']) {
    $('quality').value = q; $('quality').dispatchEvent(new Event('change'));
    for (const sp100 of [90, 70, 60]) {
      await reload(); setSpeed(sp100); $('playBtn').click(); await sleep(1800); chunks = []; await sleep(3500);
      const x = flat(); $('playBtn').click(); await sleep(300);
      if (q === 'high' && sp100 === 70) { let rd = 0; for (let i = SR; i < x.length; i++) rd = Math.max(rd, Math.abs(x[i] - x[i - 1])); window.__refDiff = rd; }
      const fr = pitch(x, Math.floor(x.length / 2), 8192), c = cents(fr, 440);
      check('qualité ' + q + ', ' + sp100 + ' % : ' + fr.toFixed(2) + ' Hz', Math.abs(c) < 4 && rms(x, 0, x.length) > 0.03, '(' + c.toFixed(2) + ' cents, volume ' + rms(x, 0, x.length).toFixed(3) + ')');
    }
  }
  $('quality').value = 'high'; $('quality').dispatchEvent(new Event('change'));
  /* --- changement de qualité et de vitesse EN COURS de lecture --- */
  const snap = (tag) => { const x = flat(); out.push('   . ' + tag + ' : volume ' + rms(x, 0, Math.max(1, x.length)).toFixed(3) + ', tête ' + $('head').style.left + ', bouton « ' + $('playBtn').textContent + ' »'); chunks = []; };
  await reload(); snap('après rechargement'); out.push('   . état : ' + $('status').textContent.slice(0, 90)); setSpeed(100); chunks = []; $('playBtn').click(); await sleep(100); snap('0,1 s après Lecture'); out.push('   . état : ' + $('status').textContent.slice(0, 90)); await sleep(700); snap('100 %');
  setSpeed(70); await sleep(800); snap('70 %');
  $('quality').value = 'normal'; $('quality').dispatchEvent(new Event('change')); await sleep(300); snap('qualité normale +0,3 s'); await sleep(1200); snap('qualité normale +1,5 s');
  { const x = flat(); chunks = []; await sleep(2000); const y = flat(); const fr = pitch(y, Math.floor(y.length / 2), 8192); check('changements en cours de lecture : ' + fr.toFixed(2) + ' Hz', Math.abs(cents(fr, 440)) < 4 && rms(y, 0, y.length) > 0.03); }
  $('playBtn').click(); await sleep(300); $('quality').value = 'high'; $('quality').dispatchEvent(new Event('change'));
  await reload(); chunks = []; $('playBtn').click(); await sleep(1500); snap('nouveau morceau après les changements'); $('playBtn').click(); await sleep(300);
  if (window.__DBG) return out.join('\\n');
  /* --- 100 % comparé à l'original --- */
  await reload(); setSpeed(100);
  $('vol').value = 100; $('vol').dispatchEvent(new Event('input')); await sleep(300);   /* le volume de l'appli doit être à 100 % pour que la sortie soit identique */
  chunks = []; $('playBtn').click(); await sleep(5000); const cap = flat(); $('playBtn').click(); await sleep(300);
  { const W = 4096, w0 = 30000; let bestL = -1, bv = -1e18;
    for (let L = 0; L < Math.min(cap.length - w0 - W, 120000); L++) { let s = 0; for (let i = 0; i < W; i += 2) s += orig[w0 + i] * cap[w0 + L + i]; if (s > bv) { bv = s; bestL = L; } }
    /* le décalage en échantillons de contexte : on compare sur 1 s */
    let md = 0, mi = -1, bad = 0, first = -1; for (let i = 20000; i < 20000 + SR; i++) { const d = Math.abs(cap[i + bestL] - orig[i]); if (d > md) { md = d; mi = i; } if (d > 1e-6) { bad++; if (first < 0) first = i; } }
    { let num = 0, den = 0; for (let k = 0; k < SR; k++) { const o = orig[20000 + k], c = cap[20000 + k + bestL]; num += o * c; den += o * o; } const gain = num / den; let md2 = 0; for (let k = 0; k < SR; k++) md2 = Math.max(md2, Math.abs(cap[20000 + k + bestL] / gain - orig[20000 + k]));
    check('100 % : forme identique à l original (retard ' + (bestL / SR * 1000).toFixed(0) + ' ms)', md2 < 1e-5, 'écart maximal après correction du niveau ' + md2.toExponential(2));
    check('100 % : niveau de sortie = 1 (volume de l appli à 100 %)', Math.abs(gain - 1) < 1e-6, 'niveau mesuré ' + gain.toFixed(4) + ', volume ' + $('vol').value + ', destination ' + Tone.getDestination().volume.value.toFixed(2) + ' dB'); } }

  /* --- boucle A-B à 70 %, sans clic --- */
  /* référence : plus grand saut naturel du signal ralenti à 70 % SANS boucle, sur 7 s (une fenêtre plus courte sous-estime ce maximum) */
  await reload(); setSpeed(70); chunks = []; $('playBtn').click(); await sleep(7000);
  { const rx = flat(); let rd = 0; for (let i = SR; i < rx.length; i++) rd = Math.max(rd, Math.abs(rx[i] - rx[i - 1])); window.__refDiff = rd; }
  $('playBtn').click(); await sleep(300);
  await reload();
  setSpeed(70); chunks = []; $('playBtn').click(); await sleep(900); $('setA').click(); await sleep(1700); $('setB').click();
  const head = () => parseFloat($('head').style.left) / 100 * 24; const heads = []; const t1 = Date.now();
  chunks = []; while (Date.now() - t1 < 6500) { heads.push(head()); await sleep(40); }
  const lx = flat(); $('playBtn').click(); await sleep(300);
  const hmin = Math.min(...heads), hmax = Math.max(...heads); let wraps = 0; for (let i = 1; i < heads.length; i++) if (heads[i] < heads[i - 1] - 0.3) wraps++;
  check('boucle : la tête reste entre A et B (' + hmin.toFixed(2) + ' – ' + hmax.toFixed(2) + ' s), ' + wraps + ' retours', wraps >= 2 && hmax - hmin < 2.6 && hmax - hmin > 0.5);
  { let md = 0, at = 0; for (let i = SR; i < lx.length; i++) { const d = Math.abs(lx[i] - lx[i - 1]); if (d > md) { md = d; at = i; } }
    chunks = []; $('loopBtn').click(); $('clearLoop').click(); await sleep(100); $('backBtn').click(); await sleep(100);
    check('boucle : le son continue', rms(lx, SR, lx.length) > 0.03, 'volume ' + rms(lx, SR, lx.length).toFixed(3));
    check('boucle sans clic : plus grand saut ' + md.toFixed(3) + ' contre ' + window.__refDiff.toFixed(3) + ' sans boucle à 70 %', md <= window.__refDiff * 1.5); }

  /* --- export WAV --- */
  const saved = []; const realClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download) { const nm = this.download, h = this.href; fetch(h).then(r => r.arrayBuffer()).then(b => saved.push({ name: nm, buf: b })); } else realClick.call(this); };
  async function doExport(speed, semi) {
    $('fileInput').files = mk(); $('fileInput').dispatchEvent(new Event('change', { bubbles: true })); await sleep(1500);
    setSpeed(speed); $('semi').value = semi; $('semi').dispatchEvent(new Event('input'));
    saved.length = 0; const t = Date.now(); $('exportBtn').click();
    for (let i = 0; i < 1200 && !saved.length; i++) await sleep(100);
    return { file: saved[0], ms: Date.now() - t, status: $('status').textContent };
  }
  for (const [spd, semi] of [[60, 0], [70, 1], [100, 0]]) {
    const r = await doExport(spd, semi);
    if (!r.file) { check('export ' + spd + ' % ' + semi + ' demi-tons', false, r.status); continue; }
    const ab = await ctx.decodeAudioData(r.file.buf.slice(0)), x = ab.getChannelData(0), dv = new DataView(r.file.buf);
    const sr = dv.getUint32(24, true), secs = x.length / ab.sampleRate, expect = 24 / (spd / 100);
    let ok = Math.abs(secs - expect) < 0.05;
    let info = r.file.name + ', ' + secs.toFixed(2) + ' s (attendu ' + expect.toFixed(2) + '), ' + r.ms + ' ms';
    if (spd !== 100) { const fr = pitch(x, Math.floor(x.length / 2), 8192), want = semi * 100, c = cents(fr, 440) - want; ok = ok && Math.abs(c) < 4; info += ', hauteur écart ' + c.toFixed(2) + ' cents'; }
    else { let md = 0; for (let i = 0; i < Math.min(x.length, orig.length); i++) md = Math.max(md, Math.abs(x[i] - orig[i])); ok = ok && md < 2.5 / 32768; info += ', écart max ' + (md * 32768).toFixed(2) + ' pas de 16 bits'; }
    check('export WAV ' + spd + ' % ' + semi + ' demi-ton(s)', ok, info);
  }
  return out.join('\\n');
})(); } catch (e) { return out.join('\\n') + '\\nEXCEPTION ' + (e && (e.stack || e.message || e.name) || String(e)); } })()`;

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 1100, height: 900, webPreferences: { preload: path.join(ROOT, 'preload.js'), sandbox: false, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
  win.webContents.on('console-message', (e, lvl, msg) => { if (lvl >= 2) console.log('[page]', msg.slice(0, 200)); });
  await win.loadFile(path.join(ROOT, 'src', 'index.html'));
  try { console.log(await win.webContents.executeJavaScript(TEST, true)); } catch (e) { console.log('ERREUR', e); }
  app.quit();
});

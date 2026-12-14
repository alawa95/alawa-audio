/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
/* Fabrique les échantillons d'instruments CC0 (format identique aux anciens : MIDI.Soundfont.<instrument> = {note: dataURI}).
   Sources : VSCO-2-CE et VCSL (Versilian Studios), licence CC0 1.0.
   Nécessite Node, ffmpeg (avec libmp3lame) et un accès Internet (dépôts GitHub publics ci-dessus).
   Usage : node tools/build-samples.js <dossier_travail> <dossier_sortie> [instrument...] */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const WORK = process.argv[2], OUT = process.argv[3], ONLY = process.argv.slice(4);
const tree = r => JSON.parse(cp.spawnSync('curl', ['-sS', '-m', '60', 'https://api.github.com/repos/' + r + '/git/trees/master?recursive=1'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout);
const TREES = { 'sgossner/VSCO-2-CE': tree('sgossner/VSCO-2-CE'), 'sgossner/VCSL': tree('sgossner/VCSL') };
const V = 'sgossner/VSCO-2-CE', C = 'sgossner/VCSL';
const INST = {
  violin: { repo: V, dir: 'Strings/Solo Violin/Arco Vib', filter: /_f\.wav$/, kbps: 64 },
  viola: { repo: V, dir: 'Strings/Viola Section/susvib', kbps: 64 },
  cello: { repo: V, dir: 'Strings/Cello Section/susvib', kbps: 64 },
  acoustic_bass: { repo: V, dir: 'Strings/Solo Contrabass/Pizz', kbps: 48 },
  pizzicato_strings: { repo: V, dir: 'Strings/Violin Section/Pizz', kbps: 48 },
  string_ensemble_1: { repo: V, dir: 'Strings/Violin Section/susVib', kbps: 64 },
  orchestral_harp: { repo: C, dir: 'Chordophones/Composite Chordophones/Concert Harp', filter: /_mf1\.wav$/, kbps: 48 },
  acoustic_grand_piano: { repo: C, dir: 'Chordophones/Zithers/Grand Piano, Steinway B/NoSus', filter: /Close_/, kbps: 64 },
  church_organ: { repo: C, dir: 'Aerophones/Edge-blown Aerophones/Pipe Organ/Loud', kbps: 64 },
  flute: { repo: V, dir: 'Woodwinds/Flute/susvib', kbps: 64 },
  oboe: { repo: V, dir: 'Woodwinds/Oboe/Sus', kbps: 64 },
  clarinet: { repo: V, dir: 'Woodwinds/Clarinet/susLong', kbps: 64 },
  trumpet: { repo: V, dir: 'Brass/Trumpet/sus', kbps: 64 }
};
const DRUMS = {
  kick: { repo: C, file: 'Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_mf1.wav', shift: 0, len: 1.2 },
  snare: { repo: C, file: 'Membranophones/Struck Membranophones/Snare Drum, Modern 1/Snare2_HitSN_v5_rr1_Mid.wav', shift: 0, len: 0.9 },
  hihat: { repo: C, file: 'Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v3_rr1_Mid.wav', shift: 0, len: 0.5 },
  tom1: { repo: C, file: 'Membranophones/Struck Membranophones/Tom 1/Stick/TomH_HitS_v3_rr1_Mid.wav', shift: 0, len: 1.0 },
  tom2: { repo: C, file: 'Membranophones/Struck Membranophones/Tom 2/Stick/TomL_HitS_v3_rr1_Mid.wav', shift: 0, len: 1.0 },
  tom3: { repo: C, file: 'Membranophones/Struck Membranophones/Tom 2/Stick/TomL_HitS_v3_rr1_Mid.wav', shift: -4, len: 1.2 }
};
// réglage de niveau (dB) pour retrouver le volume des anciens sons : le mixage de l'appli est calibré dessus
const ADJ = {acoustic_bass:-14.2,acoustic_grand_piano:-19,cello:-13.5,church_organ:-11,clarinet:-12.6,flute:-13,oboe:-14.3,orchestral_harp:-16.9,pizzicato_strings:-12.2,string_ensemble_1:-10.8,trumpet:-14.7,viola:-13.5,violin:-10.3};
const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const SHARP = { 'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11 };
const key = n => NAMES[n % 12] + (Math.floor(n / 12) - 1);
const url = (repo, p) => 'https://raw.githubusercontent.com/' + repo + '/master/' + p.split('/').map(encodeURIComponent).join('/');
const run = (cmd, args) => cp.spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 26 });
function fetchRange(repo, p, dest, bytes) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  for (let t = 0; t < 3; t++) {
    const r = run('curl', ['-sS', '-f', '-m', '120', '-r', '0-' + bytes, '-o', dest, url(repo, p)]);
    if (r.status === 0) return;
  }
  throw new Error('téléchargement impossible : ' + p);
}
function probe(f) {
  const r = run('ffprobe', ['-v', 'error', '-show_entries', 'stream=sample_rate,channels', '-of', 'csv=p=0', f]).stdout.trim().split(',');
  return { sr: +r[0], ch: +r[1] };
}
function peakGain(f) {
  const r = run('ffmpeg', ['-hide_banner', '-t', '3.5', '-i', f, '-af', 'volumedetect', '-f', 'null', '-']).stderr;
  const m = r.match(/max_volume: (-?[\d.]+) dB/);
  return m ? -4 - parseFloat(m[1]) : 0;
}
function render(src, outFile, d, len, kbps, gain) {
  const { sr, ch } = probe(src);
  const f = 'volume=' + gain.toFixed(2) + 'dB,asetrate=' + (sr * Math.pow(2, d / 12)).toFixed(2) + ',aresample=44100,atrim=0:' + len +
    ',afade=t=in:d=0.004,afade=t=out:st=' + (len - 0.5).toFixed(2) + ':d=0.5';
  const r = run('ffmpeg', ['-v', 'error', '-y', '-i', src, '-af', f, '-ac', String(Math.min(2, ch)), '-c:a', 'libmp3lame', '-b:a', kbps + 'k', outFile]);
  if (r.status !== 0) throw new Error('ffmpeg : ' + r.stderr);
}
const manifest = {};
const commits = {};
for (const repo of Object.keys(TREES)) {
  const r = run('curl', ['-sS', '-m', '30', 'https://api.github.com/repos/' + repo + '/commits/master']);
  commits[repo] = JSON.parse(r.stdout).sha;
}
fs.mkdirSync(OUT, { recursive: true });
const wrap = (id, obj, head) => head + 'if (typeof(MIDI) === "undefined") var MIDI = {};\nif (typeof(MIDI.Soundfont) === "undefined") MIDI.Soundfont = {};\nMIDI.Soundfont.' + id + ' = {\n' +
  Object.keys(obj).map(k => '"' + k + '": "data:audio/mp3;base64,' + obj[k] + '"').join(',\n') + '\n}\n';

for (const id of Object.keys(INST)) {
  if (ONLY.length && !ONLY.includes(id)) continue;
  const I = INST[id];
  const tree = TREES[I.repo].tree;
  const byNote = {};
  for (const e of tree) {
    if (e.type !== 'blob' || !e.path.startsWith(I.dir + '/') || !/\.wav$/i.test(e.path)) continue;
    const rel = e.path.slice(I.dir.length + 1);
    if (I.filter && !I.filter.test(rel)) continue;
    const m = path.basename(rel).match(/_([A-G]#?)(\d)(?=[_.])/);
    if (!m) continue;
    const n = (+m[2] + 1) * 12 + SHARP[m[1]];
    (byNote[n] = byNote[n] || []).push(e.path);
  }
  let notes = Object.keys(byNote).map(Number).sort((a, b) => a - b);
  if (notes.length > 26) notes = notes.filter((n, i) => i % 2 === 0 || i === notes.length - 1);
  const used = {};
  for (const n of notes) {
    const c = byNote[n].sort();
    const p = c[Math.floor((c.length - 1) / 2)];
    const dest = path.join(WORK, id, key(n) + '.wav');
    fetchRange(I.repo, p, dest, 1400000);
    used[n] = { path: p, file: dest, gain: peakGain(dest) + (ADJ[id] || 0) };
  }
  const data = {};
  const tmp = path.join(WORK, id, 'out'); fs.mkdirSync(tmp, { recursive: true });
  for (let n = 21; n <= 108; n++) {
    let s = notes[0];
    for (const x of notes) if (Math.abs(x - n) < Math.abs(s - n)) s = x;
    const outFile = path.join(tmp, key(n) + '.mp3');
    render(used[s].file, outFile, n - s, 3.1, I.kbps, used[s].gain);
    data[key(n)] = fs.readFileSync(outFile).toString('base64');
  }
  const head = '/* Échantillons CC0 pour Alawa Audio : ' + id + '. Source : ' + I.repo + ' (' + commits[I.repo] + '), dossier « ' + I.dir + ' ». Voir SAMPLES-LICENSES.md. */\n';
  fs.writeFileSync(path.join(OUT, id + '-mp3.js'), wrap(id, data, head));
  manifest[id] = { repo: I.repo, commit: commits[I.repo], dir: I.dir, notes: notes.map(n => ({ note: key(n), fichier: used[n].path.slice(I.dir.length + 1) })) };
  console.log(id, notes.length, 'notes sources →', Object.keys(data).length, 'notes', Math.round(fs.statSync(path.join(OUT, id + '-mp3.js')).size / 1024) + ' Ko');
}
if (!ONLY.length || ONLY.includes('drums')) {
  const data = {}, used = {};
  const tmp = path.join(WORK, 'drums', 'out'); fs.mkdirSync(tmp, { recursive: true });
  for (const k of Object.keys(DRUMS)) {
    const D = DRUMS[k], dest = path.join(WORK, 'drums', path.basename(D.file));
    fetchRange(D.repo, D.file, dest, 900000);
    const outFile = path.join(tmp, k + '.mp3');
    render(dest, outFile, D.shift, D.len, 96, peakGain(dest) + 2);
    data[k] = fs.readFileSync(outFile).toString('base64');
    used[k] = D.file + (D.shift ? ' (ralenti de ' + (-D.shift) + ' demi-tons)' : '');
  }
  const head = '/* Percussions CC0 pour Alawa Audio. Source : ' + C + ' (' + commits[C] + '). Voir SAMPLES-LICENSES.md. */\n';
  fs.writeFileSync(path.join(OUT, 'drums-mp3.js'), wrap('drums', data, head));
  manifest.drums = { repo: C, commit: commits[C], fichiers: used };
  console.log('drums', Object.keys(data).join(','));
}
fs.writeFileSync(path.join(WORK, ONLY.length ? 'manifest-' + ONLY.join('_') + '.json' : 'manifest.json'), JSON.stringify(manifest, null, 1));

/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
/* Fabrique src/vendor/rubberband/rb-bundle.js à partir des fichiers d'origine (inchangés) :
   index.esm.js + rubberband.wasm + notre moteur rb-src/rb-engine.js et rb-src/rb-processor.js.
   Usage : node build-rb.js */
const fs = require('fs'), path = require('path');
const vend = path.join(__dirname, 'src', 'vendor', 'rubberband');
let lib = fs.readFileSync(path.join(vend, 'index.esm.js'), 'utf8');
lib = lib.replace(/^export \{[^}]*\};?\s*$/m, '');
if (/\bexport\b\s*[{d]/.test(lib)) throw new Error('export restant dans index.esm.js');
const engine = fs.readFileSync(path.join(__dirname, 'rb-src', 'rb-engine.js'), 'utf8');
const proc = fs.readFileSync(path.join(__dirname, 'rb-src', 'rb-processor.js'), 'utf8');
const wasm = fs.readFileSync(path.join(vend, 'rubberband.wasm')).toString('base64');
const worklet = lib + '\n' + engine + '\n' + proc;
const out = '/* GÉNÉRÉ par build-rb.js — ne pas modifier à la main.\n   Rubber Band (rubberband-wasm 3.3.0, GPLv2) : voir LICENSE dans ce dossier. */\n' +
  lib + '\n' + engine + '\nvar RB_WASM_B64 = "' + wasm + '";\nvar RB_WORKLET_SRC = ' + JSON.stringify(worklet) + ';\n';
fs.writeFileSync(path.join(vend, 'rb-bundle.js'), out);
console.log('rb-bundle.js', out.length, 'octets');

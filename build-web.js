/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
/* Fabrique le dossier web-build/ (version site web / Android TWA) : à déposer sur un hébergement statique.
   Prérequis : node build-rb.js. Usage : node build-web.js
   Rien n'est envoyé nulle part : ce script écrit seulement dans web-build/. */
const fs = require('fs'), path = require('path');
const R = __dirname, OUT = path.join(R, 'web-build');
const rep = (s, a, b) => { if (!s.includes(a)) throw new Error('motif introuvable : ' + a.slice(0, 60)); return s.replace(a, b); };
let h = fs.readFileSync(path.join(R, 'lecteur-diapason.html'), 'utf8');
h = h.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">');
h = h.replace(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/tone\/14\.8\.49\/Tone\.js"><\/script>/, '<script src="vendor/Tone.js"></script>');
h = rep(h, '<style>', '<style>\nhtml, body { margin: 0; }\n[hidden] { display: none !important; }');
h = rep(h, '<script src="vendor/Tone.js"></script>', '<script src="vendor/Tone.js"></script>'); // vérifie la présence
if (!h.includes('vendor/rubberband/rb-bundle.js')) throw new Error('la page maître ne charge pas rb-bundle.js');
h = '<!doctype html>\n<html lang="fr">\n<meta charset="utf-8">\n' +
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
  '<meta name="theme-color" content="#0d0e10">\n' +
  '<meta name="description" content="Alawa Audio by Alawasoft : change la hauteur de la musique sans toucher à sa vitesse, pour jouer de votre instrument avec un enregistrement.">\n' +
  '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/icon-192.png">\n' + h + '\n</html>\n';
h = rep(h, '</style>', '@media (max-width: 640px) { nav.tools { width: 100%; justify-content: flex-start; } nav.tools .sizer { display: none; } }\n</style>');
h = h.replace(/(<input type="file" id="fileInput") accept="[^"]*"/, '$1');
h = rep(h, "$('exportBtn').hidden = !window.alawa;", "$('exportBtn').hidden = false;");
h = rep(h, '\n</html>\n', "\n<script>\nif ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {\n  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });\n}\n</script>\n</html>\n");
if (/https:\/\/(cdnjs|fonts\.g)/.test(h)) throw new Error('référence externe restante');

fs.rmSync(OUT, { recursive: true, force: true });
const cp = (a, b) => { fs.mkdirSync(path.dirname(path.join(OUT, b)), { recursive: true }); fs.copyFileSync(path.join(R, a), path.join(OUT, b)); };
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), h);
cp('src/vendor/Tone.js', 'vendor/Tone.js');
cp('src/vendor/rubberband/rb-bundle.js', 'vendor/rubberband/rb-bundle.js');
cp('src/vendor/rubberband/LICENSE', 'vendor/rubberband/LICENSE');
cp('LICENSE', 'LICENSE');
cp('THIRD-PARTY-NOTICES.md', 'THIRD-PARTY-NOTICES.md');
for (const f of fs.readdirSync(path.join(R, 'src', 'fonts'))) cp('src/fonts/' + f, 'fonts/' + f);
for (const f of fs.readdirSync(path.join(R, 'web-template', 'icons'))) cp('web-template/icons/' + f, 'icons/' + f);
cp('web-template/manifest.webmanifest', 'manifest.webmanifest');
cp('web-template/sw.js', 'sw.js');
console.log('web-build/ prêt (non déployé)');

/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
/* Fabrique src/index.html (version Windows/Electron) à partir de la page maître lecteur-diapason.html.
   Usage : node build-index.js   (ne jamais modifier src/index.html à la main) */
const fs = require('fs'), path = require('path');
let h = fs.readFileSync(path.join(__dirname, 'lecteur-diapason.html'), 'utf8');
h = h.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">');
h = h.replace(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/tone\/14\.8\.49\/Tone\.js"><\/script>/, '<script src="vendor/Tone.js"></script>');
h = h.replace('<style>', '<style>\nhtml, body { margin: 0; }\n[hidden] { display: none !important; }');
h = '<!doctype html>\n<html lang="fr">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' + h + '\n</html>\n';
if (/https:\/\/(cdnjs|fonts)/.test(h)) throw new Error('référence externe restante');
fs.writeFileSync(path.join(__dirname, 'src', 'index.html'), h);
console.log('src/index.html', h.length, 'octets');

# Alawa Audio

Alawa Audio est un lecteur de musique pour **musiciens** : il **ralentit la musique de 50 % à 125 %, sans changer la hauteur et sans dégrader le son**, et il change la hauteur sans changer la vitesse pour accorder la musique sur son instrument.

## Ce que fait l'application
- Vitesse de 50 % à 125 % sans changer la hauteur, avec le moteur **Rubber Band**. Réglage **Qualité du son** : *Haute (recommandée)* ou *Normale*.
- Transposition par demi-tons et accord fin en cents (pour s'accorder sur votre violon, oud, etc.).
- Boucle A-B sans clic, playlist avec réglage de hauteur par morceau. Sur téléphone et dans le navigateur, la playlist (morceaux, ordre, hauteur) est gardée dans la mémoire de l'appareil et retrouvée à la réouverture (limite de 150 Mo par morceau).
- Fichiers audio (mp3, wav, m4a, ogg, flac) et fichiers MIDI (avec de vrais sons d'instruments libres).
- Diapason, métronome, accordeur par le micro, enregistrement.
- Export WAV avec la vitesse et la hauteur choisies.
- Fonctionne **hors ligne**, sans compte, sans publicité, sans envoi de données.

## Versions
- **Windows** (Electron) et **site web / Android** (même page, dans un navigateur ou dans une coque Android).
- Les versions toutes prêtes à installer sont vendues 7,99 € sur Gumroad. Vous pouvez aussi les construire vous-même, gratuitement, avec ce code.

## Construire soi-même
Il faut [Node.js](https://nodejs.org/) (version récente).

```
npm install
npm run engine         # fabrique le moteur Rubber Band (src/vendor/rubberband/rb-bundle.js)
npm run page           # fabrique src/index.html à partir de lecteur-diapason.html
npm start              # lance l'application
npm run release        # fabrique l'installeur Windows dans le dossier installer/
npm run web            # fabrique le dossier web-build/ (site web, non envoyé nulle part)
npm run test:moteur    # tests du moteur (Node)
npm run test:appli     # test complet dans Electron (fenêtre cachée, son coupé)
```

La page à modifier est **`lecteur-diapason.html`** (page maître). Ne modifiez jamais à la main `src/index.html` ni `rb-bundle.js` : ils sont générés.
Les sons d'instruments sont déjà fournis dans `src/samples/`. Pour les refabriquer : `node tools/build-samples.js <dossier_travail> src/samples` (il faut ffmpeg et Internet).

## Organisation
- `lecteur-diapason.html` : la page maître (interface, logique, mode d'emploi).
- `rb-src/` : le moteur de ralentissement (`rb-engine.js`, `rb-processor.js`) et ses tests.
- `build-rb.js`, `build-index.js`, `build-web.js`, `tools/build-samples.js` : scripts de construction.
- `main.js`, `preload.js` : coque Electron pour Windows.
- `web-template/` : manifeste, icônes et service worker pour la version web.
- `src/vendor/` : Tone.js et Rubber Band (rubberband-wasm), inchangés.
- `src/samples/` : sons d'instruments CC0 (sources dans `SAMPLES-LICENSES.md`).
- `licenses/` : textes de licence des composants tiers.

## Licence
Ce programme est un logiciel libre : vous pouvez le redistribuer et/ou le modifier selon les termes de la **GNU General Public License, version 2 ou (à votre choix) toute version ultérieure**. Voir `LICENSE` (texte de la GPL version 2). Il est distribué sans aucune garantie. Les composants tiers gardent leurs licences : voir `THIRD-PARTY-NOTICES.md` et `licenses/`.

Le nom **Alawa Audio**, le nom **Alawasoft** et l'**icône** sont des marques réservées : ils ne sont pas couverts par la GPL.

## Provenance du moteur (rubberband.wasm)
Le fichier `src/vendor/rubberband/rubberband.wasm` est le fichier fourni **tel quel** par le paquet npm `rubberband-wasm` 3.3.0 (auteur : Dani Biró, https://github.com/Daninet/rubberband-wasm ; somme de contrôle npm sha1 `d46eeb217cb43864477218bc5bfe297a8140eeda`). L'auteur l'a compilé à partir de Rubber Band 3.3.0 avec emscripten (recette dans `build.sh` de son dépôt).
**Nous ne l'avons pas recompilé** : sa correspondance exacte avec le code source de Rubber Band n'est donc pas encore vérifiée par nos soins. Nous avons relu le code JavaScript du paquet (aucun accès réseau, disque, `eval`) et analysé les imports du WASM (appels système minimaux). Une recompilation depuis les sources officielles de Rubber Band (https://breakfastquay.com/rubberband/) est prévue plus tard.

© Alawasoft

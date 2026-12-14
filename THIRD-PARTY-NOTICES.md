# Mentions des composants tiers

Alawa Audio (© Alawasoft) est distribué sous licence **GNU GPL version 2 ou ultérieure** (fichier `LICENSE`).
Il utilise les composants suivants, qui gardent leur propre licence. Les textes complets sont dans le dossier `licenses/`.

## Rubber Band — ralentissement sans changer la hauteur
- **Rubber Band Library 3.3.0** : © 2007-2024 Particular Programs Ltd (Chris Cannam). Licence GNU GPL, « version 2 ou, à votre choix, toute version ultérieure » (vérifié dans les en-têtes du code officiel). https://breakfastquay.com/rubberband/
- **rubberband-wasm 3.3.0** : compilation WebAssembly de Rubber Band par Dani Biró (https://github.com/Daninet/rubberband-wasm). Licence déclarée dans son `package.json` : « GPLv2 » (sans précision « ou ultérieure »). L'ensemble distribué respecte donc au minimum la GPLv2.
- Fichiers **inchangés** dans `src/vendor/rubberband/` : `index.esm.js`, `rubberband.wasm`, `LICENSE` (texte de la GPLv2).
- Rubber Band existe aussi sous licence commerciale (Particular Programs), non utilisée ici.
- **Provenance du fichier `rubberband.wasm`** : voir le README (section « Provenance du moteur »).

## Tone.js — moteur audio du navigateur
- `src/vendor/Tone.js` (version 14.8.49), © Yotam Mann et contributeurs. Licence **MIT**. https://tonejs.github.io/

## Polices (dossier `src/fonts/`)
Polices récupérées depuis Google Fonts, licence **SIL Open Font License 1.1** (textes complets dans `licenses/`) :
- **IBM Plex Mono** — © 2017 IBM Corp. avec le nom réservé « Plex » — `licenses/OFL-1.1_IBM-Plex-Mono.txt`
- **Instrument Serif** — © 2022 The Instrument Serif Project Authors (https://github.com/Instrument/instrument-serif) — `licenses/OFL-1.1_Instrument-Serif.txt`
- **Public Sans** — © 2015 The Public Sans Project Authors (https://github.com/uswds/public-sans) — `licenses/OFL-1.1_Public-Sans.txt`

## Sons d'instruments (dossier `src/samples/`)
Échantillons **CC0 1.0** de Versilian Studios LLC : **VSCO 2 Community Edition** (Sam Gossner, Ivy Audio / Simon Dalzell) et **VCSL**.
Sources exactes, traitement appliqué et remerciements : `src/samples/SAMPLES-LICENSES.md`. Textes : `licenses/CC0-1.0_*.txt`.
Il n'y a pas de son de guitare : voir ce fichier.

## Électron
Les installeurs Windows embarquent Electron (licence MIT et licences de Chromium). Voir les licences fournies dans l'installeur.

## Nom et icône : marque réservée
Le code est sous GPL. En revanche, le nom **« Alawa Audio »**, le nom **« Alawasoft »** et l'**icône** (`build/`, `web-template/icons/`) sont des marques réservées de leur auteur : la GPL ne donne pas le droit de les utiliser pour un produit dérivé. Si vous modifiez et redistribuez le programme, changez le nom et l'icône.

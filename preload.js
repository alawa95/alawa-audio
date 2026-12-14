/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
const { contextBridge, webUtils, webFrame } = require('electron');
const fs = require('fs');

// Petit pont vers le disque : retrouver le chemin d'un fichier déposé et le relire plus tard.
contextBridge.exposeInMainWorld('alawa', {
  getPathForFile: (file) => webUtils.getPathForFile(file),
  readFile: (p) => fs.promises.readFile(p)
});

// Taille de l'affichage (zoom de la fenêtre), pilotée par les boutons A- / A+ de l'appli.
contextBridge.exposeInMainWorld('alawaView', {
  setZoom: (f) => webFrame.setZoomFactor(Math.min(2, Math.max(0.6, Number(f) || 1)))
});

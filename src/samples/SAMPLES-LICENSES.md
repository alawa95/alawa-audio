# Sons d'instruments : sources et licences

Tous les sons de ce dossier viennent de deux bibliothèques d'échantillons **libres, sous licence CC0 1.0** (domaine public), de Versilian Studios LLC.
Le texte des licences est dans le dossier `licenses/` (`CC0-1.0_VSCO-2-CE.txt` et `CC0-1.0_VCSL.txt`).

- **VSCO 2 : Community Edition** — https://github.com/sgossner/VSCO-2-CE — Sam Gossner / Versilian Studios LLC (et Ivy Audio / Simon Dalzell). Licence **CC0 1.0**.
- **VCSL (Versilian Community Sample Library)** — https://github.com/sgossner/VCSL — Versilian Studios LLC. Licence **CC0 1.0**.

**Remerciements** (demandés par les auteurs, même si la CC0 ne l'impose pas) : Versilian Studios / Sam Gossner, Ivy Audio / Simon Dalzell, et pour l'orgue Simon Dalzell (Ivy Audio, hiver 2015-16, redistribution autorisée par Versilian Studios LLC).

## Ce que nous avons fait aux sons
Pour chaque instrument, on a pris quelques notes enregistrées (environ une note sur trois), une seule nuance (la médiane), le début de chaque fichier. Les 88 notes A0 à C8 sont fabriquées en changeant la hauteur de la note enregistrée la plus proche (au plus quelques demi-tons dans la tessiture de l'instrument, davantage aux extrêmes), coupées à 3,1 s avec une fin en fondu, ajustées en volume puis encodées en MP3. Le script est `tools/build-samples.js`. Les sons obtenus restent des œuvres dérivées de sons CC0 : ils sont donc eux aussi libres.

## Source exacte par instrument

| Instrument de l'appli | Son d'origine | Dépôt | Dossier |
|---|---|---|---|
| `violin` | Violon | VSCO-2-CE @ 440300901d | `Strings/Solo Violin/Arco Vib` |
| `viola` | Alto (section) | VSCO-2-CE @ 440300901d | `Strings/Viola Section/susvib` |
| `cello` | Violoncelle (section) | VSCO-2-CE @ 440300901d | `Strings/Cello Section/susvib` |
| `acoustic_bass` | Contrebasse pizzicato | VSCO-2-CE @ 440300901d | `Strings/Solo Contrabass/Pizz` |
| `pizzicato_strings` | Cordes pizzicato (section de violons) | VSCO-2-CE @ 440300901d | `Strings/Violin Section/Pizz` |
| `string_ensemble_1` | Ensemble de cordes (section de violons, vibrato) | VSCO-2-CE @ 440300901d | `Strings/Violin Section/susVib` |
| `orchestral_harp` | Harpe de concert | VCSL @ c1ea7bcc3c | `Chordophones/Composite Chordophones/Concert Harp` |
| `acoustic_grand_piano` | Piano à queue Steinway B | VCSL @ c1ea7bcc3c | `Chordophones/Zithers/Grand Piano, Steinway B/NoSus` |
| `church_organ` | Orgue d'église | VCSL @ c1ea7bcc3c | `Aerophones/Edge-blown Aerophones/Pipe Organ/Loud` |
| `flute` | Flûte | VSCO-2-CE @ 440300901d | `Woodwinds/Flute/susvib` |
| `oboe` | Hautbois | VSCO-2-CE @ 440300901d | `Woodwinds/Oboe/Sus` |
| `clarinet` | Clarinette | VSCO-2-CE @ 440300901d | `Woodwinds/Clarinet/susLong` |
| `trumpet` | Trompette | VSCO-2-CE @ 440300901d | `Brass/Trumpet/sus` |
| `drums` | Percussions (grosse caisse, caisse claire, charleston, 3 toms) | VCSL @ c1ea7bcc3c | voir ci-dessous |

### Percussions (VCSL, CC0)
- `kick` : `Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_mf1.wav`
- `snare` : `Membranophones/Struck Membranophones/Snare Drum, Modern 1/Snare2_HitSN_v5_rr1_Mid.wav`
- `hihat` : `Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v3_rr1_Mid.wav`
- `tom1` : `Membranophones/Struck Membranophones/Tom 1/Stick/TomH_HitS_v3_rr1_Mid.wav`
- `tom2` : `Membranophones/Struck Membranophones/Tom 2/Stick/TomL_HitS_v3_rr1_Mid.wav`
- `tom3` : `Membranophones/Struck Membranophones/Tom 2/Stick/TomL_HitS_v3_rr1_Mid.wav (ralenti de 4 demi-tons)`

### Fichiers enregistrés utilisés (par note)
- **violin** : G3 = LLVln_ArcoVib_G3_f.wav ; A3 = LLVln_ArcoVib_A3_f.wav ; C4 = LLVln_ArcoVib_C4_f.wav ; E4 = LLVln_ArcoVib_E4_f.wav ; G4 = LLVln_ArcoVib_G4_f.wav ; A4 = LLVln_ArcoVib_A4_f.wav ; C5 = LLVln_ArcoVib_C5_f.wav ; E5 = LLVln_ArcoVib_E5_f.wav ; G5 = LLVln_ArcoVib_G5_f.wav ; A5 = LLVln_ArcoVib_A5_f.wav ; C6 = LLVln_ArcoVib_C6_f.wav ; E6 = LLVln_ArcoVib_E6_f.wav ; G6 = LLVln_ArcoVib_G6_f.wav ; A6 = LLVln_ArcoVib_A6_f.wav ; C7 = LLVln_ArcoVib_C7_f.wav
- **viola** : C2 = ViolaEns_susvib_C2_v1_1.wav ; D2 = ViolaEns_susvib_D2_v1_1.wav ; E2 = ViolaEns_susvib_E2_v1_1.wav ; G2 = ViolaEns_susvib_G2_v1_1.wav ; B2 = ViolaEns_susvib_B2_v1_1.wav ; D3 = ViolaEns_susvib_D3_v1_1.wav ; F3 = ViolaEns_susvib_F3_v1_1.wav ; A3 = ViolaEns_susvib_A3_v1_1.wav ; C4 = ViolaEns_susvib_C4_v1_1.wav ; E4 = ViolaEns_susvib_E4_v1_1.wav ; G4 = ViolaEns_susvib_G4_v1_1.wav ; B4 = ViolaEns_susvib_B4_v1_1.wav ; D5 = ViolaEns_susvib_D5_v1_1.wav
- **cello** : C1 = susvib_C1_v1_1.wav ; E1 = susvib_E1_v1_2.wav ; G1 = susvib_G1_v1_1.wav ; B1 = susvib_B1_v1_1.wav ; D2 = susvib_D2_v1_1.wav ; F2 = susvib_F2_v1_1.wav ; A2 = susvib_A2_v1_1.wav ; C3 = susvib_C3_v1_1.wav ; E3 = susvib_E3_v1_1.wav ; G3 = susvib_G3_v1_1.wav ; B3 = susvib_B3_v1_1.wav ; D4 = susvib_D4_v1_1.wav ; F4 = susvib_F4_v1_1.wav
- **acoustic_bass** : E0 = BKCtbss_Pizz_E0_v1_rr2.wav ; Gb0 = BKCtbss_Pizz_F#0_v1_rr2.wav ; G0 = BKCtbss_Pizz_G0_v1_rr2.wav ; Bb0 = BKCtbss_Pizz_A#0_v1_rr2.wav ; C1 = BKCtbss_Pizz_C1_v1_rr2.wav ; D1 = BKCtbss_Pizz_D1_v1_rr1.wav ; E1 = BKCtbss_Pizz_E1_v1_rr2.wav ; Gb1 = BKCtbss_Pizz_F#1_v1_rr1.wav ; Ab1 = BKCtbss_Pizz_G#1_v1_rr1.wav ; A1 = BKCtbss_Pizz_A1_v1_rr1.wav ; Db2 = BKCtbss_Pizz_C#2_v1_rr1.wav ; E2 = BKCtbss_Pizz_E2_v1_rr1.wav ; Ab2 = BKCtbss_Pizz_G#2_v1_rr1.wav ; B2 = BKCtbss_Pizz_B2_v1_rr1.wav
- **pizzicato_strings** : G2 = VlnEns_Pizz_G2_v1_rr2.wav ; A2 = VlnEns_Pizz_A2_v1_rr2.wav ; B2 = VlnEns_Pizz_B2_v1_rr2.wav ; D3 = VlnEns_Pizz_D3_v1_rr2.wav ; Gb3 = VlnEns_Pizz_F#3_v1_rr2.wav ; A3 = VlnEns_Pizz_A3_v1_rr2.wav ; C4 = VlnEns_Pizz_C4_v1_rr2.wav ; E4 = VlnEns_Pizz_E4_v1_rr2.wav ; G4 = VlnEns_Pizz_G4_v1_rr2.wav ; B4 = VlnEns_Pizz_B4_v1_rr2.wav ; D5 = VlnEns_Pizz_D5_v1_rr2.wav
- **string_ensemble_1** : G2 = VlnEns_susVib_G2_v1.wav ; A2 = VlnEns_susVib_A2_v1.wav ; B2 = VlnEns_susVib_B2_v1.wav ; D3 = VlnEns_susVib_D3_v1.wav ; Gb3 = VlnEns_susVib_F#3_v1.wav ; A3 = VlnEns_susVib_A3_v1.wav ; C4 = VlnEns_susVib_C4_v1.wav ; E4 = VlnEns_susVib_E4_v1.wav ; G4 = VlnEns_susVib_G4_v1.wav ; B4 = VlnEns_susVib_B4_v1.wav ; D5 = VlnEns_susVib_D5_v1.wav
- **orchestral_harp** : B1 = KSHarp_B1_mf1.wav ; D2 = KSHarp_D2_mf1.wav ; F2 = KSHarp_F2_mf1.wav ; A2 = KSHarp_A2_mf1.wav ; E3 = KSHarp_E3_mf1.wav ; G3 = KSHarp_G3_mf1.wav ; B3 = KSHarp_B3_mf1.wav ; D4 = KSHarp_D4_mf1.wav ; F4 = KSHarp_F4_mf1.wav ; A4 = KSHarp_A4_mf1.wav ; C5 = KSHarp_C5_mf1.wav ; E5 = KSHarp_E5_mf1.wav ; G5 = KSHarp_G5_mf1.wav ; B5 = KSHarp_B5_mf1.wav ; D6 = KSHarp_D6_mf1.wav ; F6 = KSHarp_F6_mf1.wav ; A6 = KSHarp_A6_mf1.wav ; B6 = KSHarp_B6_mf1.wav
- **acoustic_grand_piano** : Bb0 = JHPiano_NoSus_Close_A#0_vl3_rr1.wav ; D1 = JHPiano_NoSus_Close_D1_vl3_rr1.wav ; Gb1 = JHPiano_NoSus_Close_F#1_vl3_rr1.wav ; Bb1 = JHPiano_NoSus_Close_A#1_vl3_rr1.wav ; D2 = JHPiano_NoSus_Close_D2_vl3_rr1.wav ; Gb2 = JHPiano_NoSus_Close_F#2_vl3_rr1.wav ; Bb2 = JHPiano_NoSus_Close_A#2_vl3_rr1.wav ; D3 = JHPiano_NoSus_Close_D3_vl3_rr1.wav ; Gb3 = JHPiano_NoSus_Close_F#3_vl3_rr1.wav ; Bb3 = JHPiano_NoSus_Close_A#3_vl3_rr1.wav ; D4 = JHPiano_NoSus_Close_D4_vl3_rr1.wav ; Gb4 = JHPiano_NoSus_Close_F#4_vl3_rr1.wav ; Bb4 = JHPiano_NoSus_Close_A#4_vl3_rr1.wav ; D5 = JHPiano_NoSus_Close_D5_vl3_rr1.wav ; Gb5 = JHPiano_NoSus_Close_F#5_vl3_rr1.wav ; Bb5 = JHPiano_NoSus_Close_A#5_vl3_rr1.wav ; D6 = JHPiano_NoSus_Close_D6_vl3_rr1.wav ; Gb6 = JHPiano_NoSus_Close_F#6_vl3_rr1.wav ; Bb6 = JHPiano_NoSus_Close_A#6_vl3_rr1.wav ; D7 = JHPiano_NoSus_Close_D7_vl3_rr1.wav ; Gb7 = JHPiano_NoSus_Close_F#7_vl3_rr1.wav ; Ab7 = JHPiano_NoSus_Close_G#7_vl3_rr1.wav
- **church_organ** : C1 = Rode_Man3Open_C1.wav ; Eb1 = Rode_Man3Open_D#1.wav ; Gb1 = Rode_Man3Open_F#1.wav ; A1 = Rode_Man3Open_A1.wav ; C2 = Rode_Man3Open_C2.wav ; Eb2 = Rode_Man3Open_D#2.wav ; Gb2 = Rode_Man3Open_F#2.wav ; A2 = Rode_Man3Open_A2.wav ; C3 = Rode_Man3Open_C3.wav ; Eb3 = Rode_Man3Open_D#3.wav ; Gb3 = Rode_Man3Open_F#3.wav ; A3 = Rode_Man3Open_A3.wav ; C4 = Rode_Man3Open_C4.wav ; Eb4 = Rode_Man3Open_D#4.wav ; Gb4 = Rode_Man3Open_F#4.wav ; A4 = Rode_Man3Open_A4.wav ; C5 = Rode_Man3Open_C5.wav ; Eb5 = Rode_Man3Open_D#5.wav ; Gb5 = Rode_Man3Open_F#5.wav ; A5 = Rode_Man3Open_A5.wav ; C6 = Rode_Man3Open_C6.wav
- **flute** : C3 = LDFlute_susvib_C3_v1_1.wav ; E3 = LDFlute_susvib_E3_v1_1.wav ; A3 = LDFlute_susvib_A3_v1_1.wav ; C4 = LDFlute_susvib_C4_v1_1.wav ; E4 = LDFlute_susvib_E4_v1_1.wav ; A4 = LDFlute_susvib_A4_v1_1.wav ; C5 = LDFlute_susvib_C5_v1_1.wav ; E5 = LDFlute_susvib_E5_v1_1.wav ; A5 = LDFlute_susvib_A5_v1_1.wav ; C6 = LDFlute_susvib_C6_v1_1.wav
- **oboe** : Bb2 = Oboe_Sus_A#2_v1_Main.wav ; D3 = Oboe_Sus_D3_v1_Main.wav ; F3 = Oboe_Sus_F3_v1_Main.wav ; Bb3 = Oboe_Sus_A#3_v1_Main.wav ; D4 = Oboe_Sus_D4_v1_Main.wav ; F4 = Oboe_Sus_F4_v1_Main.wav ; Bb4 = Oboe_Sus_A#4_v1_Main.wav ; D5 = Oboe_Sus_D5_v1_Main.wav ; F5 = Oboe_Sus_F5_v1_Main.wav
- **clarinet** : D2 = DCClar_susLong_D2_v2_rr1_sum.wav ; F2 = DCClar_susLong_F2_v2_rr1_sum.wav ; Bb2 = DCClar_susLong_A#2_v2_rr1_sum.wav ; D3 = DCClar_susLong_D3_v2_rr1_sum.wav ; F3 = DCClar_susLong_F3_v2_rr1_sum.wav ; Bb3 = DCClar_susLong_A#3_v2_rr1_sum.wav ; D4 = DCClar_susLong_D4_v2_rr1_sum.wav ; F4 = DCClar_susLong_F4_v2_rr1_sum.wav ; Bb4 = DCClar_susLong_A#4_v2_rr1_sum.wav ; D5 = DCClar_susLong_D5_v2_rr1_sum.wav ; Gb5 = DCClar_susLong_F#5_v2_rr1_sum.wav
- **trumpet** : F2 = Sum_SHTrumpet_sus_F2_v1_rr1.wav ; A2 = Sum_SHTrumpet_sus_A2_v1_rr1.wav ; C3 = Sum_SHTrumpet_sus_C3_v1_rr1.wav ; Eb3 = Sum_SHTrumpet_sus_D#3_v1_rr1.wav ; G3 = Sum_SHTrumpet_sus_G3_v1_rr1.wav ; Bb3 = Sum_SHTrumpet_sus_A#3_v1_rr1.wav ; D4 = Sum_SHTrumpet_sus_D4_v1_rr1.wav ; F4 = Sum_SHTrumpet_sus_F4_v1_rr1.wav ; A4 = Sum_SHTrumpet_sus_A4_v1_rr1.wav ; C5 = Sum_SHTrumpet_sus_C5_v1_rr1.wav

## À savoir
- **Orgue d'église** : les notes viennent de l'orgue de Simon Dalzell (Ivy Audio) dans VCSL. Le fichier `Info.txt` de ce dossier dit : « Bearer is granted right to redistribute this sample set by Versilian Studios LLC. Credit to both original author and Versilian Studios is encouraged. » La bibliothèque VCSL est annoncée en CC0 dans son ensemble, mais cette phrase est plus faible que la CC0 : le crédit ci-dessus est donc conservé.
- **VSCO 2 CE** demande aussi (Readme.txt, copié dans `licenses/`) de ne pas vendre les échantillons eux-mêmes, et de créditer Versilian Studios / Sam Gossner. Ici les sons sont une partie d'une application, pas vendus à part, et la licence du dépôt est CC0.
- **Guitare** : aucun son de guitare nylon libre vérifié n'a été trouvé. Le fichier `acoustic_guitar_nylon-mp3.js` n'est donc pas fourni. L'application bascule alors sur un son de synthétiseur intégré pour les pistes de guitare MIDI.
- La hauteur des sons n'est pas parfaite au cent près : elle suit l'accord des enregistrements d'origine (quelques cents à une vingtaine de cents selon la note).

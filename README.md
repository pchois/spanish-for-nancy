# Spanish for Nancy · El cuerpo humano

An interactive Spanish vocabulary tool built around a human anatomical model.
Explore the body, zoom into any region, read every part in English and Spanish,
and click a label to hear its pronunciation in Spanish.

No accounts, no API keys, no npm install. Everything — illustration, audio, fonts
and code — lives in this folder and works offline.

**Live site:** <https://pchois.github.io/spanish-for-nancy/> — served by GitHub Pages from the `main` branch (root).

![Spanish for Nancy — explore view](preview.png)

*Explora: the anatomical model with the selected part, its spotlight image, both labels, respelling, example and audio controls.*

![Spanish for Nancy — organs view](preview-organs.png)

*Órganos: the cut-away organ view with the expanded organ set and the Femenino / Masculino reproductive switch.*

![Spanish for Nancy — circulation view](preview-circulation.png)

*Circulación: the arteries (red) and veins (blue) over the body, plus a magnified heart inset showing the four chambers, valves, aorta, vena cava and septum.*

![Spanish for Nancy — head and neck view](preview-cabeza.png)

*Cabeza: a sagittal cutaway of the head and neck, plus an enlarged ear inset for the eardrum, ossicles, cochlea, semicircular canals and Eustachian tube.*

![Spanish for Nancy — nervous system view](preview-nervios.png)

*Nervios: the brain, eyes, spinal cord and peripheral nerves shown in gold over a dim body silhouette; the selected part glows.*

![Spanish for Nancy — skeletal system view](preview-esqueleto.png)

*Esqueleto: the skeleton with named bones and a magnified knee inset highlighting the ligament (blue).*

![Spanish for Nancy — muscular system view](preview-musculos.png)

*Músculos: a full-body muscular figure with named muscles (coral), tendons (cream) and a magnified knee inset for the patellar tendon.*

---

## Run it

**The quickest way (Windows):** double-click `start.bat` in this folder. It starts a
tiny local server — bound to `127.0.0.1`, so only this computer can reach it — and opens
<http://localhost:5180> in your browser. Keep the black window open while you use the app;
close it when you are done.

**Or run it by hand** — open Command Prompt, paste these lines, then visit
<http://localhost:5180>:

```bat
cd /d "C:\Users\pablo\Documents\Spanish for Nancy"
python -m http.server 5180 --bind 127.0.0.1
```

You can also double-click `index.html` to open the app directly from the file;
the served version above is recommended so that every browser allows audio
playback and loading consistently. Use a current Chrome, Edge or Firefox.

---

## What's inside

### Explorar (Explore)

- **Interactive anatomical model** — 28 external body parts, 20 organ-view entries (13 internal organs plus the reproductive system), 11 circulatory entries, 9 head-and-neck structures, 4 nervous-system entries, 15 skeletal-system entries and 12 muscular-system entries — **97 parts** in total. The brain and the heart each appear in two views.
  Click any region on the model to select it; the model glides to that region.
- **Zoom & pan** — mouse wheel (zooms toward the cursor), the `− 100% +` control,
  and click-drag to pan. The reset button returns to the full figure.
- **Cuerpo / Órganos / Circulación / Cabeza / Nervios / Esqueleto / Músculos switch** — seven
  reference views, chosen from the tab bar above the model. On screens narrower
  than 1260px the tab labels collapse to icons.
  - **Cuerpo** — the outer body. Hands and feet now include *las uñas*
    (fingernails) and *las uñas de los pies* (toenails); the leg section also has
    *los isquiotibiales* (hamstrings, marked near the back of the knee) and *las
    pantorrillas* (calves, on the lower leg).
  - **Órganos** — the cut-away organ view: brain, thyroid, lungs, heart, liver,
    gallbladder, spleen, stomach, pancreas, kidneys, intestines, appendix and
    bladder. A **Femenino / Masculino** control switches the reproductive system
    between the uterus, vagina, ovaries and fallopian tubes, or the prostate,
    testicles and penis.
  - **Circulación** — the major arteries in red and veins in blue over the body,
    with a colour key (arteries = oxygenated blood, veins = blood with less
    oxygen), plus a magnified heart inset at the bottom. The heart is cut open
    to show the right and left atria (blue), the right and left ventricles,
    the valves, the septum, the aorta, the vena cava and the pulmonary vessels.
    Entries: *el corazón* (also in Órganos), *las arterias*, *las venas*, *la
    aurícula derecha*, *el ventrículo derecho*, *la aurícula izquierda*, *el
    ventrículo izquierdo*, *las válvulas cardíacas*, *la aorta*, *la vena cava*
    and *el tabique cardíaco*.
  - **Cabeza** — a sagittal cutaway of the head and neck (brain, nasal cavity,
    skull, spine, larynx and airway for context) where *la lengua*, *las
    amígdalas*, *los senos paranasales* and *el esófago* are selectable, plus an
    enlarged ear inset with the eardrum, the three ossicles, the cochlea, the
    semicircular canals and the Eustachian tube.
  - **Nervios** — the nervous system in gold over a dim body silhouette: brain,
    eyes, spinal cord and the nerves of the arms, torso and legs. The selected
    part glows. *El cerebro* also appears in Órganos.
  - **Esqueleto** — the skeleton with every major bone named: *los huesos*
    (overview), *el cráneo*, *la columna vertebral*, *la clavícula*, *el
    esternón*, *las costillas*, *el húmero*, *el radio*, *el cúbito*, *la
    pelvis*, *el fémur*, *la rótula*, *la tibia*, *el peroné* and *los
    ligamentos*. The magnified **Rodilla · Knee** inset highlights the collateral
    ligament (light blue); the patella in the inset is the main hotspot for
    *la rótula*.
  - **Músculos** — a full-body muscular figure (coral) with tendons in cream and
    a magnified knee inset. Entries: *los músculos* (overview), *los pectorales*,
    *los deltoides*, *los bíceps*, *los músculos del antebrazo*, *los
    abdominales*, *los oblicuos*, *los cuádriceps*, *los gemelos*, *los
    tendones*, *el tendón rotuliano* and *el tendón de Aquiles*.
  All views support clicking a region or using the library card.
- **Detail card** — a spotlight illustration of the selected part, the English
  label, the Spanish label with article, a syllable respelling with the stressed
  syllable in capitals, and a short example sentence with translation.
- **Pronunciation** — click the large Spanish label, the caption label, **Escuchar**
  or the small speaker buttons. **Despacio** plays a slower version. Every word,
  slow reading and example sentence is a bundled MP3 (291 clips) spoken by the
  neural voice *Salomé* (es-CO, Colombia). If a clip cannot play, the app falls back to the
  browser's Spanish text-to-speech, preferring a Colombian voice when one is installed.
- **Library** — every part as a picture card grouped by category, with live search
  in English or Spanish and category filters. Selecting a card brings the model
  into view.
- **Keyboard** — `Tab` moves through the model regions and controls; `Enter` / `Space`
  select a region; `←` / `→` step through the parts.

### Practicar (Practice)

A 10-question multiple-choice quiz drawing from all 97 parts. Questions alternate
between **Inglés → Español** and **Español → Inglés**, with four options each.
Answers get instant feedback, the correct pairing, the example sentence (with
audio), and a final score with a round summary.

---

## The vocabulary

| Category | Parts |
|---|---|
| La cabeza y la cara | la cabeza, el pelo, el ojo, la oreja, la nariz, la boca, los dientes |
| El cuello y el tronco | el cuello, el hombro, el pecho, la barriga, la cadera |
| Los brazos y las manos | el brazo, el codo, el antebrazo, la muñeca, la mano, el dedo, las uñas |
| Las piernas y los pies | el muslo, la rodilla, la pierna, el tobillo, el pie, los dedos del pie, las uñas de los pies, los isquiotibiales, las pantorrillas |
| Los órganos | el cerebro, la tiroides, los pulmones, el corazón, el hígado, la vesícula biliar, el bazo, el estómago, el páncreas, los riñones, los intestinos, el apéndice, la vejiga |
| El sistema reproductor | **Femenino:** el útero, la vagina, los ovarios, las trompas de Falopio · **Masculino:** la próstata, los testículos, el pene |
| El sistema circulatorio | el corazón, las arterias, las venas, la aurícula derecha, el ventrículo derecho, la aurícula izquierda, el ventrículo izquierdo, las válvulas cardíacas, la aorta, la vena cava, el tabique cardíaco |
| Dentro de la cabeza y el cuello | la lengua, las amígdalas, los senos paranasales, el esófago, el tímpano, los huesecillos del oído, la cóclea, los conductos semicirculares, la trompa de Eustaquio |
| El sistema nervioso | el cerebro, los ojos, los nervios, la médula espinal |
| El sistema esquelético | los huesos, el cráneo, la columna vertebral, la clavícula, el esternón, las costillas, el húmero, el radio, el cúbito, la pelvis, el fémur, la rótula, la tibia, el peroné, los ligamentos |
| El sistema muscular | los músculos, los pectorales, los deltoides, los bíceps, los músculos del antebrazo, los abdominales, los oblicuos, los cuádriceps, los gemelos, los tendones, el tendón rotuliano, el tendón de Aquiles |

Useful usage notes are included on each detail card (for example *la mano* is
feminine, *el pie → los pies*, and *la oreja* vs. *el oído*).

---

## Project structure

```
Spanish for Nancy/
├─ start.bat             one-click local server + browser launcher (Windows)
├─ index.html            app shell + inline anatomical SVG artwork and hotspots
├─ styles.css            all styling, responsive layout and animations
├─ app.js                interactions: zoom/pan, audio, quiz, library
├─ data.js               generated vocabulary data (do not edit by hand)
├─ assets/
│  ├─ favicon.svg
│  ├─ fonts/             Fraunces + Manrope (bundled locally, SIL OFL)
│  ├─ audio/             291 MP3 clips: {id}-word.mp3, -slow.mp3, -example.mp3
│  └─ parts/             97 spotlight SVG images, one per part
├─ tools/
│  ├─ content.json       source of truth for labels, tips, crop positions
│  ├─ build.py           rebuilds data.js and assets/parts/*.svg
│  ├─ build_audio.py     regenerates assets/audio/*.mp3 (optional, uses edge-tts)
│  └─ requirements.txt   edge-tts, only for audio regeneration
└─ README.md
```

### Editing the vocabulary

1. Edit `tools/content.json` (labels, respelling, example, tip, category).
2. From this folder run `python tools/build.py` — this rewrites `data.js` and
   regenerates the 97 spotlight images.
3. If you changed Spanish text and want new audio, run
   `pip install -r tools/requirements.txt` once, then `python tools/build_audio.py --force`.

---

## Pronunciation notes

The respelling uses an English-friendly system and Latin American *seseo*
(*cabeza* → «kah-BEH-sah»), with the stressed syllable in capitals and
syllables separated by dots. The audio uses *Salomé*, a Colombian Spanish neural
voice (es-CO); tips mention where Spain or Mexico differ (*z* / *c* as «th», *ll* variations).
Audio was generated for personal study use with `edge-tts`; no Microsoft key
is required at runtime because the MP3s are stored locally.

## Privacy & security

- **Nothing about you is stored or sent.** No cookies, localStorage, accounts, analytics or third-party requests; search text and quiz answers live in memory only. Fonts, audio and illustrations are bundled locally.
- **The local launcher is local-only.** `start.bat` binds Python's server to `127.0.0.1`, so it is reachable only from this computer — not from other devices on your network.
- **Strict CSP + no-referrer.** `index.html` carries a meta Content-Security-Policy that allows only the site's own scripts, styles, images, fonts and audio, blocks all network connections, frames and plugins, and sets `Referrer-Policy: no-referrer`. GitHub Pages serves the live site over HTTPS only.
- **Shared origin note.** This site shares `pchois.github.io` with Area Study Builder; browser storage is per-origin. Spanish for Nancy stores nothing, but keep every project on that origin free of untrusted scripts.

## Credits

- Anatomical illustration, interface and code: created for this project.
- Fonts: **Fraunces** and **Manrope**, SIL Open Font License.
- Audio: generated with `edge-tts` (voice `es-CO-SalomeNeural`).

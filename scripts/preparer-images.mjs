// Prépare les images du site à partir des originaux (lecture seule) :
// croquis redimensionnés et recadrés, diapos du PDF converties en images.
// Lancer : npm run images
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pdf } from 'pdf-to-img';
import sharp from 'sharp';

const NOM = 'R308_RINGENBACH_PHILIPPON_MOUILLESEAUX-LHUILLIER';
const croquis = (n) => `../${NOM}_CROQUIS/${NOM}_CROQUIS_${n}.png`;
const dest = 'src/assets';
await mkdir(`${dest}/croquis`, { recursive: true });
await mkdir(`${dest}/diapos`, { recursive: true });

// Le chemin du dossier dépasse 260 caractères : libvips échoue dessus, pas Node.
// On passe donc par des tampons mémoire pour lire et écrire.
const lire = async (n) => sharp(await readFile(croquis(n)));
const ecrire = async (img, chemin) => writeFile(chemin, await img.png({ compressionLevel: 9 }).toBuffer());

// Planches complètes (les croquis 1 à 3 ne servent qu'en recadrage, plus bas)
for (const n of [4, 5, 6, 7]) {
  await ecrire((await lire(n)).resize({ width: 1400, withoutEnlargement: true }), `${dest}/croquis/croquis-${n}.png`);
}

// Recadrage exprimé en proportions de la planche
async function recadrer(n, [x, y, w, h], nom, blanchir = false) {
  const { width, height } = await (await lire(n)).metadata();
  let img = (await lire(n)).extract({
    left: Math.round(x * width), top: Math.round(y * height),
    width: Math.round(w * width), height: Math.round(h * height),
  });
  // Le papier devient blanc : en « multiply », le dessin se pose à même la page.
  if (blanchir) img = img.linear([1.17, 1.21, 1.3], [-14, -17, -21]);
  await ecrire(img.resize({ width: 1400, withoutEnlargement: true }), `${dest}/croquis/${nom}.png`);
}
await recadrer(1, [0.02, 0.055, 0.96, 0.49], 'accueil', true);
await recadrer(2, [0.0, 0.04, 1, 0.46], 'anatomie-dos', true);
await recadrer(3, [0.035, 0.09, 0.96, 0.465], 'anatomie-plaques', true);

// Icône : la tête du premier croquis
const { width, height } = await (await lire(1)).metadata();
await ecrire((await lire(1)).extract({
  left: Math.round(0.07 * width), top: Math.round(0.065 * height),
  width: Math.round(0.34 * width), height: Math.round(0.34 * width),
}).resize(180, 180), 'public/icone.png');

// Diapos
let page = 0;
for await (const image of await pdf(await readFile(`../${NOM}_PRESENTATION/${NOM}_BILAN.pdf`), { scale: 2 })) {
  page++;
  await ecrire(sharp(image).resize({ width: 1920 }), `${dest}/diapos/diapo-${String(page).padStart(2, '0')}.png`);
}
console.log(`7 croquis et ${page} diapos préparés.`);

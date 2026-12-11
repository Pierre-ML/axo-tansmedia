# AXO, le projet impossible

Site transmédia du court métrage (MMI, R308). Astro, Tailwind CSS et JavaScript, entièrement statique.

## Travailler sur le site

```powershell
npm install
npm run dev       # http://localhost:4321
npm run build     # génère dist/
npm run preview   # relit le dist/ généré
npm run images    # régénère les images depuis les dossiers ..._CROQUIS et ..._PRESENTATION
```

`npm run images` ne fonctionne que depuis le dossier `..._SITE`, à côté des originaux (il les lit sans les modifier).

| Pour changer… | Fichier |
|---|---|
| un texte | `src/components/` (un fichier par section) |
| les couleurs, la mise en page | `src/styles/global.css` |
| le degré de dégradation d'une section | les attributs `d`, `de`, `vers` du composant (`--d` de 0 à 1) |
| les interactions (accueil, cagnotte, nuit) | `src/scripts/interactions.js` et `src/styles/interactions.css` |
| les mentions légales | `src/pages/mentions-legales.astro` |
| les repères de l'anatomie | `x` et `y` (en %) dans `Anatomie.astro` |

## Mise en ligne : Cloudflare Pages

Adresse : `axo.pierre-mouilleseaux-lhuillier.fr` (projet Pages `axo`).

Pour publier une modification, depuis le dossier du projet :

```powershell
npm run build
npx wrangler pages deploy dist --project-name axo --branch main
```

Domaine personnalisé (à faire une seule fois) : tableau de bord Cloudflare, **Workers & Pages**, `axo`, **Custom domains**. Si le DNS du domaine n'est pas chez Cloudflare, créer ensuite un CNAME `axo` vers l'adresse `.pages.dev` du projet.

Le fichier `public/_headers` gère le noindex et le cache.

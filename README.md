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

## Mise en ligne : Cloudflare Workers

Adresse : `axo.pierre-mouilleseaux-lhuillier.fr` (Worker `axo-tansmedia`, configuré dans `wrangler.jsonc`).

Chaque envoi sur la branche `main` de GitHub déclenche la compilation (`npm run build`) puis la publication (`npx wrangler deploy`) :

```powershell
git push
```

Domaine personnalisé (à faire une seule fois) : tableau de bord Cloudflare, **Workers & Pages**, `axo-tansmedia`, **Domains**.

Le fichier `public/_headers` gère le noindex et le cache.

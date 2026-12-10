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
| les repères de l'anatomie | `x` et `y` (en %) dans `Anatomie.astro` |

## Mise en ligne : choisir une des deux options

Domaine : `axo.pierre-mouilleseaux-lhuillier.fr`

### Option A : Cloudflare Pages (la plus simple)

Depuis le dossier du projet :

```powershell
npm run build
npx wrangler login
npx wrangler pages project create axo --production-branch main
npx wrangler pages deploy dist --project-name axo --branch main
```

Wrangler affiche l'adresse du projet (`axo.pages.dev`, ou avec un suffixe si le nom est pris). Ensuite :

1. Tableau de bord Cloudflare, **Workers & Pages**, projet `axo`, **Custom domains**, ajouter `axo.pierre-mouilleseaux-lhuillier.fr`.
2. Si la zone DNS est déjà chez Cloudflare, l'enregistrement est créé tout seul. Sinon, chez ton registraire :

   | Type | Nom | Valeur |
   |---|---|---|
   | CNAME | `axo` | l'adresse `.pages.dev` affichée |

   Fais l'étape 1 **avant** de créer le CNAME, sinon Cloudflare répond par une erreur 522.

Pour mettre à jour : `npm run build`, puis la commande `pages deploy`.

Le fichier `public/_headers` est pris en compte automatiquement (noindex et cache).

### Option B : ton VPS avec nginx (exemple Debian / Ubuntu)

**1. DNS** : un enregistrement `A` de nom `axo` vers l'adresse IPv4 du VPS (et `AAAA` seulement si le serveur répond en IPv6).

**2. Sur le serveur :**

```bash
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx
sudo mkdir -p /var/www/axo
sudo chown $USER:$USER /var/www/axo
```

**3. Fichier `/etc/nginx/sites-available/axo` :**

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name axo.pierre-mouilleseaux-lhuillier.fr;

    root /var/www/axo;
    index index.html;

    add_header X-Robots-Tag "noindex, nofollow" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer" always;

    gzip on;
    gzip_types text/css application/javascript image/svg+xml;

    location / {
        try_files $uri $uri/ =404;
    }

    # Les noms de fichiers contiennent une empreinte : cache long sans risque.
    location /_astro/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        add_header X-Robots-Tag "noindex, nofollow" always;
        add_header X-Content-Type-Options "nosniff" always;
    }
}
```

**4. Activer :**

```bash
sudo ln -s /etc/nginx/sites-available/axo /etc/nginx/sites-enabled/axo
sudo nginx -t && sudo systemctl reload nginx
```

**5. Envoyer le site (depuis ton PC, PowerShell, dans le dossier du projet).** Le chemin du projet dépasse 260 caractères : on copie d'abord `dist` dans un dossier court pour que `scp` ne bute pas dessus.

```powershell
npm run build
robocopy dist C:\Temp\axo-dist /MIR
scp -r C:\Temp\axo-dist\* utilisateur@IP_DU_VPS:/var/www/axo/
```

Remplace `utilisateur` et `IP_DU_VPS`.

**6. HTTPS, une fois le DNS propagé :**

```bash
sudo certbot --nginx -d axo.pierre-mouilleseaux-lhuillier.fr
```

Si ton VPS fait déjà tourner un autre serveur web (Apache, Caddy, Traefik) sur les ports 80 et 443, n'installe pas nginx : adapte la configuration à celui-ci.

## Vérifier après la mise en ligne

```powershell
curl.exe -I https://axo.pierre-mouilleseaux-lhuillier.fr
```

La réponse doit être `200` et contenir `x-robots-tag: noindex, nofollow`.

import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://axo.pierre-mouilleseaux-lhuillier.fr',
  // Sans cela, les retours à la ligne entre deux balises disparaissent du texte.
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});

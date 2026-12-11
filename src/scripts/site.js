// Tout le comportement du site. Rien n'est envoyé ni enregistré.
const racine = document.documentElement;
const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

/* ---------- Dégradation liée au défilement ---------- */
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const zones = $$('[data-d]').map((el) => ({
  el,
  d: Number(el.dataset.d),
  de: hex(el.dataset.de),
  vers: hex(el.dataset.vers),
  etape: el.dataset.etape,
}));
const entete = $('.entete');
const etapeAffichee = $('[data-etape-affichee]');
const themeColor = $('meta[name="theme-color"]');
let mesures = [];

/* ---------- Menu : rubrique en cours ---------- */
const trait = $('[data-trait]');
const liens = $$('[data-lien]');
const rubriques = new Set(liens.map((l) => l.dataset.lien));
let rubrique = '';
function marquerLien(id) {
  if (!id) return; // le seuil n'a pas d'identifiant : on garde la rubrique précédente
  const nuit = ['carnet', 'modifier', 'fin'].includes(id) ? 'revisions' : id;
  const cle = rubriques.has(nuit) ? nuit : '';
  if (cle === rubrique) return;
  rubrique = cle;
  liens.forEach((l) => {
    if (l.dataset.lien === cle) l.setAttribute('aria-current', 'location');
    else l.removeAttribute('aria-current');
  });
  placerTrait();
}
function placerTrait() {
  const actif = $('.nav [aria-current]');
  trait.style.width = actif ? `${actif.offsetWidth}px` : '0px';
  if (actif) trait.style.transform = `translateX(${actif.offsetLeft}px)`;
}
window.addEventListener('resize', placerTrait);
document.fonts.ready.then(placerTrait);

const menu = $('[data-menu]');
$('[data-ouvrir-menu]').addEventListener('click', () => menu.showModal());
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.close(); });

function mesurer() {
  mesures = zones.map((z) => ({
    ...z,
    haut: z.el.getBoundingClientRect().top + window.scrollY,
    h: z.el.offsetHeight,
  }));
  maj();
}

function maj() {
  if (!mesures.length) return;
  // Degré global : interpolé entre les milieux des sections.
  const y = window.scrollY + window.innerHeight * 0.5;
  let d = mesures[0].d;
  for (let i = 0; i < mesures.length; i++) {
    const a = mesures[i];
    const b = mesures[i + 1];
    const ca = a.haut + a.h / 2;
    if (y < ca) break;
    if (!b) { d = a.d; break; }
    const cb = b.haut + b.h / 2;
    d = a.d + (b.d - a.d) * Math.min(1, (y - ca) / (cb - ca));
  }
  racine.style.setProperty('--decay', d.toFixed(3));

  // L'en-tête reprend la couleur du fond qu'il recouvre.
  const yh = window.scrollY + entete.offsetHeight / 2;
  const z = mesures.findLast((m) => m.haut <= yh) ?? mesures[0];
  const p = Math.max(0, Math.min(1, (yh - z.haut) / z.h));
  const rvb = z.de.map((v, i) => Math.round(v + (z.vers[i] - v) * p));
  const fond = `rgb(${rvb.join(', ')})`;
  entete.style.setProperty('--fond', fond);
  entete.classList.toggle('nuit', rvb[0] * 0.3 + rvb[1] * 0.59 + rvb[2] * 0.11 < 115);
  themeColor.content = fond;

  const courante = mesures.findLast((m) => m.haut <= y) ?? mesures[0];
  if (etapeAffichee.textContent !== courante.etape) etapeAffichee.textContent = courante.etape;

  const max = racine.scrollHeight - window.innerHeight;
  racine.style.setProperty('--avance', (max > 0 ? window.scrollY / max : 0).toFixed(4));
  marquerLien(courante.el.id);
}

let attente = false;
window.addEventListener('scroll', () => {
  if (attente) return;
  attente = true;
  requestAnimationFrame(() => { attente = false; maj(); });
}, { passive: true });
new ResizeObserver(mesurer).observe(document.body);

/* ---------- Titres qui se déforment lettre par lettre ---------- */
for (const titre of $$('[data-muter]')) {
  const texte = titre.textContent.trim();
  let n = 7;
  const alea = () => (((n = (n * 73 + 41) % 997) / 997) - 0.5).toFixed(2);
  const visuel = document.createElement('span');
  visuel.setAttribute('aria-hidden', 'true');
  texte.split(' ').forEach((mot, i) => {
    if (i) visuel.append(' ');
    const m = document.createElement('span');
    m.className = 'mot';
    for (const lettre of mot) {
      const l = document.createElement('span');
      l.className = 'lettre';
      l.textContent = lettre;
      l.style.setProperty('--a', alea());
      l.style.setProperty('--b', alea());
      m.append(l);
    }
    visuel.append(m);
  });
  const lu = document.createElement('span');
  lu.className = 'sr-only';
  lu.textContent = texte;
  titre.replaceChildren(lu, visuel);
}

/* ---------- Apparitions lentes et départ d'Alex ---------- */
const vu = new IntersectionObserver((entrees) => {
  for (const e of entrees) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('visible');
    // Une fois le départ lu, l'équipe plus haut n'est plus la même.
    if (e.target.matches('[data-depart]')) document.body.classList.add('alex-parti');
    vu.unobserve(e.target);
  }
}, { threshold: 0.2 });
racine.classList.add('js');
$$('.gribouillis, [data-apparaitre], [data-depart]').forEach((el) => {
  if (!el.closest('.envahissement')) vu.observe(el);
});

/* ---------- Anatomie : relier repères et notes ---------- */
for (const planche of $$('.planche')) {
  const cibles = $$('[data-note], [data-repere]', planche);
  const activer = (i) => cibles.forEach((el) =>
    el.classList.toggle('actif', (el.dataset.note ?? el.dataset.repere) === i));
  cibles.forEach((el) => {
    const i = el.dataset.note ?? el.dataset.repere;
    el.addEventListener('pointerenter', () => activer(i));
    el.addEventListener('click', () => activer(i));
    el.addEventListener('pointerleave', () => activer(null));
  });
}

/* ---------- Carrousel ---------- */
for (const carrousel of $$('[data-carrousel]')) {
  const piste = $('.piste', carrousel);
  const total = $$('li', piste).length;
  const compteur = $('[data-compteur]', carrousel);
  const prec = $('[data-prec]', carrousel);
  const suiv = $('[data-suiv]', carrousel);
  let index = 0;

  const afficher = () => {
    compteur.textContent = `Diapo ${index + 1} sur ${total}`;
    prec.setAttribute('aria-disabled', String(index === 0));
    suiv.setAttribute('aria-disabled', String(index === total - 1));
  };
  const aller = (i) => {
    index = Math.max(0, Math.min(total - 1, i));
    piste.scrollTo({ left: index * piste.clientWidth, behavior: calme.matches ? 'instant' : 'smooth' });
    afficher();
  };
  prec.addEventListener('click', () => aller(index - 1));
  suiv.addEventListener('click', () => aller(index + 1));
  carrousel.addEventListener('keydown', (e) => {
    const cible = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: total - 1 }[e.key];
    if (cible === undefined) return;
    e.preventDefault();
    aller(cible);
  });
  // Glissement au doigt : le compteur suit une fois le défilement posé.
  let repos;
  piste.addEventListener('scroll', () => {
    clearTimeout(repos);
    repos = setTimeout(() => {
      index = Math.round(piste.scrollLeft / piste.clientWidth);
      afficher();
    }, 120);
  }, { passive: true });
  window.addEventListener('resize', () => piste.scrollTo({ left: index * piste.clientWidth, behavior: 'instant' }));
  afficher();
}

/* ---------- Fenêtre de la cagnotte ---------- */
const fenetre = $('[data-fenetre]');
$$('[data-soutenir]').forEach((b) => b.addEventListener('click', () => fenetre.showModal()));
fenetre.addEventListener('click', (e) => { if (e.target === fenetre) fenetre.close(); });

mesurer();

// Les interactions du site. Tout reste dans la page : rien n'est envoyé.
const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const rejouer = (el, classe) => { el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); };
const euros = (n) => `${Math.round(n).toLocaleString('fr-FR')} €`;

/* ---------- Accueil : missions, inclinaison, bonjour ---------- */
{
  const accueil = $('#accueil');
  const scene = $('[data-scene]');
  const bulle = $('[data-bulle]');
  for (const bouton of $$('[data-mission]')) {
    bouton.addEventListener('click', () => {
      const i = bouton.dataset.mission;
      $$('[data-mission]').forEach((b) => b.setAttribute('aria-pressed', String(b === bouton)));
      $$('[data-cible]').forEach((c) => c.classList.toggle('actif', c.dataset.cible === i));
      $('[data-mission-texte]').textContent = bouton.dataset.texte;
    });
  }
  accueil.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || calme.matches) return;
    const r = accueil.getBoundingClientRect();
    accueil.style.setProperty('--mx', `${e.clientX - r.left}px`);
    accueil.style.setProperty('--my', `${e.clientY - r.top}px`);
    scene.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    scene.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
  });
  accueil.addEventListener('pointerleave', () => {
    scene.style.removeProperty('--rx');
    scene.style.removeProperty('--ry');
  });
  const mots = ['bonjour !', 'ça chatouille', 'je peux aider ?', 'ne me change pas trop'];
  let dit = 0;
  let silence;
  const dessin = $('[data-chatouille]');
  dessin.addEventListener('click', () => {
    bulle.textContent = mots[dit++ % mots.length];
    bulle.hidden = false;
    rejouer(dessin, 'saute');
    clearTimeout(silence);
    silence = setTimeout(() => { bulle.hidden = true; }, 2600);
  });
}

/* ---------- Cagnotte ---------- */
{
  const cagnotte = $('[data-cagnotte]');
  const affichage = $('[data-total]', cagnotte);
  const jauge = $('[data-jauge]', cagnotte);
  const remplissage = $('[data-remplissage]', cagnotte);
  const financees = $('[data-financees]', cagnotte);
  const modifications = [
    'Des pattes un peu plus longues.', 'Une deuxième paire de branchies.', 'Un cou pour voir au-dessus de la fumée.',
    'Deux bras sous la poitrine.', 'Les yeux, en plus petit.', 'Une main au bout de la queue.',
    'Des bras. Encore.', 'La tête, ailleurs.',
  ];
  let total = 3214;
  let affiche = total;
  let objectif = 48000;
  let faites = 0;
  let image;

  const compter = (depart) => {
    cancelAnimationFrame(image);
    const debut = performance.now();
    const pas = (t) => {
      const p = calme.matches ? 1 : Math.max(0, Math.min(1, (t - debut) / 1000));
      affiche = depart + (total - depart) * (1 - (1 - p) ** 3);
      affichage.textContent = euros(affiche);
      if (p < 1) image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
  };
  const jauger = () => {
    const part = Math.min(100, (total / objectif) * 100);
    remplissage.style.width = `${part}%`;
    $('[data-objectif]', cagnotte).textContent = euros(objectif);
    jauge.setAttribute('aria-valuemax', objectif);
    jauge.setAttribute('aria-valuenow', total);
    jauge.setAttribute('aria-valuetext', `${euros(total)} sur ${euros(objectif)}, montant fictif`);
    $$('[data-palier]', cagnotte).forEach((p) => p.classList.toggle('atteint', part >= Number(p.dataset.palier)));
  };

  for (const bouton of $$('[data-don]', cagnotte)) {
    bouton.addEventListener('click', () => {
      const don = Number(bouton.dataset.don);
      total += don;
      // L'objectif atteint recule : le projet n'est jamais fini.
      const atteint = total >= objectif;
      while (total >= objectif) objectif *= 2;
      compter(affiche);
      jauger();
      rejouer(jauge, 'secoue');

      $('.vide', financees)?.remove();
      const li = document.createElement('li');
      li.textContent = atteint ? 'Objectif atteint. Il en faudra le double.' : modifications[faites++ % modifications.length];
      financees.prepend(li);
      while (financees.children.length > 4) financees.lastElementChild.remove();

      const r = bouton.getBoundingClientRect();
      const vole = document.createElement('span');
      vole.className = 'vole';
      vole.setAttribute('aria-hidden', 'true');
      vole.textContent = `+${euros(don)}`;
      vole.style.left = `${r.left + r.width / 3}px`;
      vole.style.top = `${r.top}px`;
      document.body.append(vole);
      setTimeout(() => vole.remove(), 1200);
    });
  }

  // À la première apparition, le montant et la jauge partent de zéro.
  if (!calme.matches) {
    remplissage.style.width = '0%';
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      compter(0);
      jauger();
    }, { threshold: 0.5 }).observe(jauge);
  }

  const nouvelles = [
    "quelqu'un regarde le dessin.", 'un voisin a promis 10 €.', 'une étudiante a partagé la page.',
    'Pierre a retiré sa part.', "quelqu'un demande si ça mord.", 'Melvyn actualise la page. Encore.',
  ];
  let n = 0;
  setInterval(() => {
    const r = cagnotte.getBoundingClientRect();
    if (calme.matches || document.hidden || r.bottom < 0 || r.top > window.innerHeight) return;
    $('[data-fil]', cagnotte).textContent = `Activité simulée : ${nouvelles[++n % nouvelles.length]}`;
  }, 3500);
}

/* ---------- Remonter les révisions ---------- */
{
  const bloc = $('[data-revisions]');
  const curseur = $('input', bloc);
  const versions = $$('[data-version]', bloc);
  const refus = $('[data-refus]', bloc);
  let retour;

  const montrer = (i) => {
    curseur.value = i;
    versions.forEach((v, k) => v.classList.toggle('active', k === i));
    $('[data-version-nom]', bloc).textContent = versions[i].dataset.nom;
    $('[data-version-texte]', bloc).textContent = versions[i].dataset.texte;
  };
  const arreter = () => { clearTimeout(retour); refus.hidden = true; };
  curseur.addEventListener('pointerdown', arreter);
  curseur.addEventListener('input', () => { arreter(); montrer(Number(curseur.value)); });
  // Revenu au début, le dessin repart tout seul vers la dernière version.
  curseur.addEventListener('change', () => {
    arreter();
    if (Number(curseur.value) !== 0 || calme.matches) return;
    const avancer = () => {
      const i = Number(curseur.value) + 1;
      refus.hidden = false;
      montrer(i);
      if (i < versions.length - 1) retour = setTimeout(avancer, 450);
    };
    retour = setTimeout(avancer, 3000);
  });
}

/* ---------- Carnet de nuit : retourner et déplacer les feuillets ---------- */
{
  const libre = window.matchMedia('(min-width: 960px) and (pointer: fine)');
  let dessus = 1;
  for (const feuillet of $$('.feuillet')) {
    const li = feuillet.parentElement;
    let depart = null;
    let dx = 0;
    let dy = 0;
    let glisse = false;
    const placer = (x, y) => {
      dx = x;
      dy = y;
      li.style.setProperty('--dx', `${x}px`);
      li.style.setProperty('--dy', `${y}px`);
    };
    feuillet.addEventListener('pointerdown', (e) => {
      glisse = false;
      li.style.zIndex = ++dessus;
      if (!libre.matches || e.button) return;
      depart = { x: e.clientX - dx, y: e.clientY - dy, px: e.clientX, py: e.clientY };
      feuillet.setPointerCapture(e.pointerId);
    });
    feuillet.addEventListener('pointermove', (e) => {
      if (!depart) return;
      if (Math.hypot(e.clientX - depart.px, e.clientY - depart.py) > 5) glisse = true;
      if (glisse) placer(e.clientX - depart.x, e.clientY - depart.y);
    });
    const lacher = () => { depart = null; };
    feuillet.addEventListener('pointerup', lacher);
    feuillet.addEventListener('pointercancel', lacher);
    // Un glissement ne retourne pas le feuillet.
    feuillet.addEventListener('click', (e) => {
      if (glisse && e.detail) return;
      feuillet.setAttribute('aria-pressed', String(feuillet.getAttribute('aria-pressed') !== 'true'));
    });
    feuillet.addEventListener('keydown', (e) => {
      const pas = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (!pas || !libre.matches) return;
      e.preventDefault();
      placer(dx + pas[0], dy + pas[1]);
    });
  }
}

/* ---------- « Faire une modification » ---------- */
{
  const atelier = $('[data-atelier]');
  const sujet = $('[data-sujet]', atelier);
  const traits = $$('.gribouillis path', atelier);
  const bruit = $('[data-deplacement]', atelier);
  const bouton = $('[data-modifier]', atelier);
  const verdicts = [
    'modification. Presque rien.', "modifications. C'est mieux, non ?", 'modifications. Les pattes bougent.',
    'modifications. Il ne sourit plus.', 'modifications. Continue.', 'modifications. Tu le reconnais ?',
    'modifications. Continue quand même.', 'modifications. Ça ressemble à rien.', 'modifications. Ça ressemble à quelque chose.',
  ];
  let n = 0;
  bouton.addEventListener('click', () => {
    n++;
    const force = Math.min(n, 12);
    bruit.setAttribute('scale', force * force * 1.4);
    sujet.style.filter = 'url(#deforme)';
    sujet.style.scale = `${1 + force * 0.012} ${1 + force * 0.02}`;
    sujet.style.rotate = `${(n % 2 ? 1 : -1) * force * 0.35}deg`;
    traits.slice(0, n * 3).forEach((t) => t.classList.add('trace'));
    $('[data-compte]', atelier).textContent = n;
    $('[data-verdict]', atelier).textContent = verdicts[Math.min(n, verdicts.length) - 1];
    rejouer(sujet.parentElement, 'secoue');
    if (n >= 9) bouton.textContent = 'Encore';
  });
  $('[data-annuler]', atelier).addEventListener('click', () => {
    $('[data-verdict]', atelier).textContent = n
      ? 'modifications. On ne peut pas annuler.'
      : "modification. Il n'y a rien à annuler. Pour l'instant.";
    rejouer(sujet.parentElement, 'secoue');
  });
}

/* ---------- Fin : la lampe ---------- */
{
  const lampe = $('[data-lampe]');
  const bouton = $('[data-lumiere]');
  const eclairer = (e) => {
    const r = lampe.getBoundingClientRect();
    lampe.style.setProperty('--lx', `${e.clientX - r.left}px`);
    lampe.style.setProperty('--ly', `${e.clientY - r.top}px`);
    lampe.classList.add('eclairee');
  };
  lampe.addEventListener('pointermove', eclairer);
  lampe.addEventListener('pointerdown', eclairer);
  lampe.addEventListener('pointerleave', () => {
    if (!lampe.classList.contains('pleine')) lampe.classList.remove('eclairee');
  });
  bouton.addEventListener('click', () => {
    const allume = lampe.classList.toggle('pleine');
    lampe.classList.toggle('eclairee', allume);
    bouton.setAttribute('aria-pressed', String(allume));
    bouton.textContent = allume ? 'Éteindre' : 'Allumer la lumière';
  });
}

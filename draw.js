// ===========================================================================
//  Logique de tirage — module pur (aucune dépendance externe).
//  Le tirage se fait SÉPARÉMENT dans chaque catégorie : les enfants entre
//  eux, les parents entre eux. Personne ne se tire soi-même.
//
//  IMPORTANT : le tirage est DÉTERMINISTE. À partir d'une même liste de
//  participants, il produit TOUJOURS le même résultat. Ainsi, même si le
//  serveur redémarre (fréquent sur l'hébergement gratuit), les attributions
//  ne changent jamais. Le "hasard" est figé par la composition de la liste :
//  modifier la liste (ajouter/retirer/changer une personne ou sa catégorie)
//  refait un tirage différent ; tout le reste le laisse identique.
// ===========================================================================

// Générateur pseudo-aléatoire déterministe (mulberry32) : à graine égale,
// même suite de nombres.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Convertit un texte (la graine) en entier 32 bits (FNV-1a).
function seedToInt(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeAssignment(names, rng) {
  if (names.length < 2) return null;
  for (let attempt = 0; attempt < 2000; attempt++) {
    const receivers = shuffle(names, rng);
    let ok = true;
    for (let i = 0; i < names.length; i++) {
      if (names[i] === receivers[i]) { ok = false; break; }
    }
    if (ok) {
      const map = {};
      names.forEach((g, i) => (map[g] = receivers[i]));
      return map;
    }
  }
  const map = {};
  names.forEach((g, i) => (map[g] = names[(i + 1) % names.length]));
  return map;
}

// Empreinte stable de la composition (noms + catégories). Sert de graine et
// permet de savoir s'il faut refaire le tirage quand la liste change.
export function configHash(participants) {
  const basis = participants
    .map((p) => `${p.name}|${p.category}`)
    .sort()
    .join("\n");
  // petit hash hexadécimal stable
  let h1 = 0x811c9dc5;
  for (let i = 0; i < basis.length; i++) {
    h1 ^= basis.charCodeAt(i);
    h1 = Math.imul(h1, 16777619);
  }
  return (h1 >>> 0).toString(16);
}

// Tirage complet, DÉTERMINISTE : un derangement par catégorie, à partir d'une
// graine dérivée de la liste (ou fournie explicitement via seedStr).
export function computeDraw(participants, seedStr) {
  const seed = seedStr || configHash(participants);
  const rng = mulberry32(seedToInt(seed));

  const byCat = {};
  for (const p of participants) (byCat[p.category] ||= []).push(p.name);

  const assignments = {};
  // ordre stable des catégories pour garantir le déterminisme
  for (const cat of Object.keys(byCat).sort()) {
    const names = byCat[cat];
    if (names.length < 2) {
      throw new Error(
        `Catégorie "${cat}" : il faut au moins 2 personnes (actuellement ${names.length}).`
      );
    }
    Object.assign(assignments, makeAssignment(names, rng));
  }
  return assignments;
}

export function validate(assignments, participants) {
  const catOf = Object.fromEntries(participants.map((p) => [p.name, p.category]));
  const issues = [];

  for (const [giver, receiver] of Object.entries(assignments)) {
    if (giver === receiver) issues.push(`❌ ${giver} se tire lui-même.`);
    else if (catOf[giver] !== catOf[receiver])
      issues.push(`❌ ${giver} (${catOf[giver]}) → ${receiver} (${catOf[receiver]}) : catégories différentes.`);
  }

  const counts = {};
  Object.values(assignments).forEach((r) => (counts[r] = (counts[r] || 0) + 1));
  for (const p of participants) {
    const c = counts[p.name] || 0;
    if (c === 0) issues.push(`❌ Personne n'offre de cadeau à ${p.name}.`);
    if (c > 1) issues.push(`❌ ${p.name} reçoit ${c} cadeaux (devrait être 1).`);
  }

  return issues;
}

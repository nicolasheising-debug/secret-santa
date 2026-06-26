// ===========================================================================
//  CONFIGURATION  —  C'EST TON FICHIER D'ADMIN. Modifie-le librement.
//  Après chaque modification, relance le serveur (npm start).
// ===========================================================================

export default {
  // Titre affiché un peu partout.
  title: "Ami invisible des Heising",

  // --- Page d'accueil -------------------------------------------------------
  // Photos affichées à l'ouverture. Mets-en autant que tu veux dans la liste,
  // séparées par des virgules. Dépose les images dans public/photos/.
  // Pour aucune photo : welcomePhotos: [],
  welcomePhotos: [
    "/photos/famille1.JPG",
    "/photos/famille2.JPG",
  ],
  welcomeText: "Tirage au sort de l'ami invisible pour Noël 2026 ! 🎄",

  // --- Accès admin ----------------------------------------------------------
  // Avec cette clé, va sur la page  .../#/admin  pour VÉRIFIER tout le tirage.
  // CHANGE cette valeur et garde-la pour toi.
  adminKey: "Nico&Nuro0404!",

  // --- Catégories -----------------------------------------------------------
  // Le tirage est fait SÉPARÉMENT dans chaque catégorie.
  //   - label : le texte affiché sur la case
  //   - emoji : affiché si aucune photo n'est donnée
  //   - photo : (optionnel) image affichée dans la case de la catégorie
  categories: [
    { id: "parents", label: "Les vieux",  emoji: "🧑‍🦳", photo: "/photos/vieux.JPG" },
    { id: "enfants", label: "Les djeuns", emoji: "🧒",   photo: "/photos/jeuns.JPG" },
  ],

  // --- Participants ---------------------------------------------------------
  // ⚠️ IMPORTANT : chaque PIN doit être DIFFÉRENT. Si deux personnes ont le
  // même PIN, elles peuvent voir le tirage l'une de l'autre. J'ai donc rendu
  // tous tes PINs uniques ci-dessous (tu peux les changer, mais garde-les tous
  // différents).
  participants: [
    { name: "Stéphane",  category: "parents", pin: "4071" },
    { name: "Viviana",   category: "parents", pin: "9382" },
    { name: "Erik",      category: "parents", pin: "1507" },
    { name: "Sandra",    category: "parents", pin: "6628" },
    { name: "Frank",     category: "parents", pin: "2935" },
    { name: "Nadine",    category: "parents", pin: "5310" },

    { name: "Nicolás",   category: "enfants", pin: "3344" },
    { name: "Tom",       category: "enfants", pin: "8120" },
    { name: "Clara",     category: "enfants", pin: "5290" },
    { name: "Charlotte", category: "enfants", pin: "7715" },
    { name: "Alice",     category: "enfants", pin: "4862" },
    { name: "Alexia",    category: "enfants", pin: "9047" },
  ],
};

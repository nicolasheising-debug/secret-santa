// ===========================================================================
//  Vérification du tirage en ligne de commande.
//    node check.js          -> valide et affiche un résumé (sans révéler).
//    node check.js --show    -> affiche en plus QUI offre à QUI (admin).
// ===========================================================================
import config from "./config.js";
import { computeDraw, validate } from "./draw.js";

const show = process.argv.includes("--show");

console.log(`\n🎄 ${config.title}\n`);

const byCat = {};
for (const p of config.participants) (byCat[p.category] ||= []).push(p.name);
for (const [cat, names] of Object.entries(byCat)) {
  console.log(`  • ${cat} : ${names.length} personnes`);
  if (names.length < 2) console.log(`    ⚠️  moins de 2 personnes : tirage impossible.`);
}

// PINs en double ?
const pins = config.participants.map((p) => String(p.pin));
const dup = [...new Set(pins.filter((p, i) => pins.indexOf(p) !== i))];
if (dup.length) console.log(`\n⚠️  PINs en double : ${dup.join(", ")} — mets des PINs différents pour chaque personne.`);

let assignments;
try {
  assignments = computeDraw(config.participants);
} catch (e) {
  console.error("\n❌ " + e.message + "\n");
  process.exit(1);
}

const issues = validate(assignments, config.participants);
console.log("");
if (issues.length === 0) {
  console.log("✅ Tirage VALIDE :");
  console.log("   - personne ne se tire soi-même ;");
  console.log("   - aucun mélange entre catégories ;");
  console.log("   - chaque personne reçoit exactement un cadeau.");
} else {
  console.log("❌ Problèmes détectés :");
  issues.forEach((i) => console.log("   " + i));
}

if (show) {
  console.log("\n— Attributions (CONFIDENTIEL) —");
  for (const [g, r] of Object.entries(assignments)) console.log(`   ${g}  →  ${r}`);
} else {
  console.log('\n(Relance avec "node check.js --show" pour voir qui offre à qui.)');
}
console.log("");

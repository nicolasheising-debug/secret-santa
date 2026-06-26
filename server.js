import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import config from "./config.js";
import { computeDraw, configHash, validate } from "./draw.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

const DRAW_FILE = path.join(__dirname, "data", "draw.json");
fs.mkdirSync(path.dirname(DRAW_FILE), { recursive: true });

function loadJSON(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return null; }
}
function saveJSON(file, obj) {
  fs.writeFileSync(file, JSON.stringify(obj, null, 2));
}

function getState() {
  const hash = configHash(config.participants);
  let state = loadJSON(DRAW_FILE);
  if (!state || state.hash !== hash) {
    const assignments = computeDraw(config.participants);
    state = { hash, assignments, revealed: {}, createdAt: Date.now() };
    saveJSON(DRAW_FILE, state);
    console.log("🎲 Nouveau tirage calculé et enregistré.");
  }
  return state;
}

// Vérification au démarrage.
try {
  const s = getState();
  const issues = validate(s.assignments, config.participants);
  if (issues.length) {
    console.warn("⚠️  Problèmes détectés dans le tirage :");
    issues.forEach((i) => console.warn("   " + i));
  }
  // Avertit si des PINs sont en double.
  const pins = config.participants.map((p) => String(p.pin));
  const dup = pins.filter((p, i) => pins.indexOf(p) !== i);
  if (dup.length) console.warn("⚠️  PINs en double détectés : " + [...new Set(dup)].join(", ") + " — mets des PINs différents pour chaque personne.");
} catch (e) {
  console.error("❌ Configuration invalide : " + e.message);
}

// --- API publique ----------------------------------------------------------
app.get("/api/config", (_req, res) => {
  let opened = [];
  try { opened = Object.keys(getState().revealed); } catch {}
  // Accepte soit welcomePhotos: [...] (liste), soit l'ancien welcomePhoto: "..."
  const welcomePhotos = Array.isArray(config.welcomePhotos)
    ? config.welcomePhotos.filter(Boolean)
    : (config.welcomePhoto ? [config.welcomePhoto] : []);
  res.json({
    title: config.title,
    welcomePhotos,
    welcomeText: config.welcomeText || "",
    categories: config.categories,
    participants: config.participants.map((p) => ({
      name: p.name,
      category: p.category,
      photo: p.photo || "",
    })),
    opened,
  });
});

app.post("/api/reveal", (req, res) => {
  const name = (req.body?.name ?? "").toString();
  const pin = (req.body?.pin ?? "").toString();

  const p = config.participants.find((x) => x.name === name);
  if (!p) return res.status(404).json({ error: "Ce prénom n'est pas dans la liste." });
  if (pin !== String(p.pin)) return res.status(401).json({ error: "Code PIN incorrect." });

  let state;
  try { state = getState(); }
  catch (e) { return res.status(500).json({ error: e.message }); }

  state.revealed[name] = Date.now();
  saveJSON(DRAW_FILE, state);
  res.json({ receiver: state.assignments[name] });
});

// --- API admin -------------------------------------------------------------
app.post("/api/admin/draw", (req, res) => {
  const key = (req.body?.key ?? "").toString();
  if (key !== String(config.adminKey)) {
    return res.status(401).json({ error: "Clé admin incorrecte." });
  }
  let state;
  try { state = getState(); }
  catch (e) { return res.status(400).json({ error: e.message }); }

  const rows = config.participants.map((p) => ({
    name: p.name,
    category: p.category,
    pin: p.pin,
    receiver: state.assignments[p.name],
    opened: !!state.revealed[p.name],
  }));
  res.json({
    title: config.title,
    rows,
    issues: validate(state.assignments, config.participants),
    createdAt: state.createdAt,
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🎅 Père Noël secret en écoute sur http://localhost:${PORT}`);
});

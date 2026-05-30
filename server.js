// Sangat — static server for the jam-pad frontend.
// Express now so there's room for a future API (saved beds, MIDI patterns); the v1 app is
// fully client-side (Tone.js + Web Audio + Web MIDI).
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_req, res) => res.json({ ok: true, app: "sangat" }));

app.listen(PORT, () => console.log(`Sangat on http://localhost:${PORT}`));

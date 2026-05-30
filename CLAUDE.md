# Sangat — AI Agent Reference

> **Sangat** (سنگت — *accompaniment; the players who sit alongside you*) is a dead-simple
> browser **jam pad** for live guitar. Sibling to Saaz: *Saaz* is the instrument, *Sangat* is
> the band that plays under you.
>
> Standalone repo, but **under the Almari umbrella.** Read this fully before making changes.

## Umbrella & identity

Sangat is a sibling project to Almari (Sania & Björn's home server) — same as shroom / LearnAI /
write. The Almari hub rules apply here too:

- **Hub:** the canonical workflow (DIP: PLAN → BUILD → SHIP → WRAP), plan files (`~/.claude/plans/`),
  and memory live in the Almari space. Non-trivial Sangat work still starts from those conventions.
- **Agent identity:** at the start of a session, confirm **Melker (Björn)** or **Dhamo (Sania)**.
  Sangat is primarily Sania's project → usually **Dhamo** 🧸.
- **Attribution:** every commit ends with a trailer on the last line — `[agent:dhamo]` or
  `[agent:melker]`. GitHub/kanban one-liners sign `_— Dhamo_` / `_— Melker_`.

## What Sangat is (and isn't)

**Is:** a browser jam pad. A tempo-synced bed (drums + bass + synth pads) you trigger, then
**play guitar over** through a Yamaha THR5A.

**Is NOT:**
- **Not a looper.** You play *to* the beat and don't record your own guitar (v1), so the app
  **never touches the guitar signal** — the THR5A makes the room sound. That deletes the hard
  half of looping (live audio capture, latency, USB-audio drivers).
- **Not Ableton.** Keep the clip grid; throw away the timeline + automation that scares people off.

## Workflow (the product's core interaction)

**Build-the-bed-then-grab-the-guitar.** Lay chords/drums on a MIDI controller (keys → synth/chord
loops, pads → drums) → put the controller down → grab the guitar and play over the bed. The keys
are a *workflow step*, not a third hand (both hands are on the guitar). Recording **MIDI** (note
timestamps, quantized by Tone.js) keeps it cheap; recording **audio** is parked.

## Stack & structure

Lean, no build step. Deliberately simpler than the Almari Express+React-CDN template — see *why* below.

```
Sangat/
├── server.js            Express static server (serves public/, room for a future API)
├── package.json         "type": module; dev = node server.js
├── public/
│   ├── index.html        app shell — loads Tone.js (CDN) + the app module
│   ├── css/theme.css     purple "groovebox" theme (own tokens; see Design)
│   └── js/
│       ├── engine.js     SangatEngine — Tone.js clock, drum kit, sequencer, quantized launch
│       └── app.js        UI: builds the panel, wires controls to the engine, keyboard shortcuts
├── spike/drums.html     the validated throwaway spike (single-file; kept for reference)
└── docs/SPEC.md         the one-pager / spec
```

- **[Tone.js](https://tonejs.github.io/)** (via CDN) does the hard part: `Tone.Transport` clock,
  `Tone.Sequence` step sequencer, `.start("@1m")`-style bar-quantized launch, synths + sampler,
  `Tone.Draw.schedule()` for drift-free UI sync. `Tone.start()` must run inside a user gesture.
- **Vanilla ES modules** for the UI — **no React, no Babel.** Why deviate from the Almari template:
  the heavy logic is the *audio engine*, the UI is a small static panel (pads + step row + knobs),
  and the spike proved vanilla is plenty. No Babel-in-browser parse cost. Revisit only if the UI
  grows enough to feel the pain.
- **Web MIDI API** (`navigator.requestMIDIAccess()`) for the controller — Chrome/Edge (not Safari).

## Roadmap

**v1 (MVP) — in progress:**
- [x] Drums: sampled… *currently synthesized in the engine* — tap-to-launch, bar-quantized. (Spike
      proved the feel; swap synth → **sampled** drums for the real sound.)
- [ ] One **synth pad** you play in on the MIDI keys (record a looping MIDI pattern).
- [ ] Header: tempo + key + master play/stop. (tempo + swing done in the engine.)

**Fast-follows (same engine):** bass loops, more grooves, drops/risers (instant one-shots),
filter/reverb knobs.

**Parked:** recording your own guitar *audio* into loops (the hard latency problem); footswitch for
hands-free launch; full pad banks; key/scale-locking the synths.

**Riskiest assumption (validated by the spike):** that jamming over a click-locked bed *feels* like
a band, not metronome practice. Try **swing 15–25%** on the backbeat/breakbeat grooves.

## Dev

```bash
npm install        # one-time (express)
npm run dev        # http://localhost:3000
```

Then plug in the THR5A and play over it. Verify visual/console changes with the preview tools
(no audio judgment from a screenshot — that's an ears test).

What to refresh vs restart:

| Edited | Action |
|---|---|
| `public/**` (html/css/js) | Browser hard refresh (⌘⇧R) |
| `server.js` | Ctrl+C, `npm run dev` again |
| `package.json` | Ctrl+C, `npm install`, `npm run dev` |

## Design

Purple **groovebox** aesthetic. Reference: Teenage Engineering **EP-133 K.O. II** / **OP-1** —
monochrome + one accent, big pads, segmented display, knobs. Own theme tokens in `theme.css` (not
the Almari `design/kit/` — standalone repo; vendoring the kit is a possible future call if we want
cross-app consistency, but for now self-contained styling keeps it light and drift-free).

## Deploy (later — not deployed yet)

Target: `sangat.almari`, via the Almari **external-repo auto-deploy pattern** (clone to
`/opt/almari/external/sangat/`, per-repo deploy key + `Host github-sangat` SSH alias, a
`deploy-sangat.sh` cron that polls `main` every 5 min and rebuilds). See Almari's CLAUDE.md
"External repos" section for the full recipe when the time comes. DNS is wildcarded
(`*.almari → 192.168.50.11`), so `sangat.almari` resolves with no dnsmasq edit.

# Sangat — spec / one-pager

> **Sangat** (سنگت — *accompaniment; the players who sit alongside you*) is a dead-simple
> browser **jam pad** for live guitar. Sibling to Saaz: *Saaz* is the instrument, *Sangat* is
> the band that plays under you.
>
> The drums-only **spike** that validated the idea lives in [`../spike/drums.html`](../spike/drums.html).
> The real app is in [`../public`](../public). Tier: **Full** (new standalone repo + app).

## The one-line goal

Let Sania loop drums/bass/synths into a tempo-synced bed and **play guitar over it** through her
THR5A — without Ableton's learning curve.

## The core reframe — it's not a looper

She plays *to* the beat (not free-jam) and deprioritized recording her own guitar. So **the app
never touches the guitar signal.** The THR5A makes the room sound; the app only plays a synced
bed she plays over. That deletes the entire hard half of looping: live audio capture, latency,
USB-audio drivers. What's left is "a metronome with good taste" — a clip grid à la GarageBand
Live Loops, *not* Ableton's timeline.

## Workflow (locked) — build-the-bed-then-grab-the-guitar

1. Lay chords/drums on a MIDI controller (keys → synth/chord loops, pads → drums).
2. Put the controller down.
3. Grab the guitar and play over the bed through the THR5A.

The keys are a *workflow step*, not a third hand — both hands are on the guitar, so keys and
guitar are never simultaneous. Recording **MIDI** (note timestamps, quantized by Tone.js) keeps
this cheap; recording **audio** is parked.

## Scope

**v1 (MVP):**
- Sampled drum grooves — tap-to-launch, quantized to the bar. *(Engine ships synthesized drums
  now; swap to sampled for the real sound.)*
- One synthesized synth pad you **play in** on the MIDI keys (records a looping MIDI pattern).
- Header: tempo + key + master play/stop.

**Fast-follows (same engine):** bass loops, more grooves, drops/risers (instant one-shots),
filter/reverb knobs.

**Parked:** recording her own guitar *audio* into loops (the hard latency problem); footswitch
for hands-free launch; full pad banks; key/scale-locking the synths.

## Sounds

| Layer | Source | Why |
|---|---|---|
| Drums | **sampled** | sounds real/pro immediately |
| Bass | **sampled** | same |
| Pads | **synthesized** (Tone.js) | tweakable, "yours", EP-133-authentic |

## Stack

- **[Tone.js](https://tonejs.github.io/)** — clock + quantize-to-bar + synths + sampler + FX.
- **Vanilla ES modules** (no React/Babel — audio-engine-heavy, simple panel UI), **Express** static
  server, **SQLite** later if saved beds/patterns need persistence.
- **Web MIDI API** for the controller. Purple groovebox UI (EP-133 / OP-1 reference).
- Deploy target: **`sangat.almari`** via the Almari external-repo auto-deploy pattern (later).

## Hardware

**Arturia MiniLab 3** (~$110) — keys-first, clean aesthetic, Web MIDI, no drivers. Footswitch
(hands-free launch while holding the guitar) = later.

## Riskiest assumption (validated by the spike)

That jamming over a click-locked bed **feels** like a band, not metronome practice. Try
**swing 15–25%** on the backbeat/breakbeat grooves.

## Next build increments

1. Swap synthesized drums → a small set of royalty-free sampled loops (licensing check).
2. One synth pad + Web MIDI: play it in on the keys → record a looping MIDI pattern.
3. Key + master-play header.
4. Deploy to `sangat.almari` (Almari external-repo pattern: deploy key, `Host github-sangat`
   alias, `deploy-sangat.sh` cron, Traefik). Add the URL to Almari's CLAUDE.md tables.

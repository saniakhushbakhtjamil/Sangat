// Sangat audio engine — Tone.js. Drums MVP; synth pads + MIDI keys are the next increments.
// Tone is loaded as a global (CDN <script> in index.html), so we read it off window.
const T = window.Tone;

// Grooves: 16 sixteenth-steps, 1 = hit. (Synthesized for now — swap to sampled for the real sound.)
export const GROOVES = {
  FOUR: { name: "four-floor",
    kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
    snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    hat:   [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0] },
  ROCK: { name: "backbeat",
    kick:  [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,0,0],
    snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    hat:   [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0] },
  BREAK: { name: "breakbeat",
    kick:  [1,0,0,0, 0,0,1,0, 0,0,1,0, 0,0,0,0],
    snare: [0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,1,0],
    hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1] },
  HALF: { name: "halftime",
    kick:  [1,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0],
    snare: [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
    hat:   [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0] },
};
export const GROOVE_ORDER = ["FOUR", "ROCK", "BREAK", "HALF"];

export class SangatEngine {
  constructor() {
    this.active = "FOUR";
    this.pending = null;        // groove queued to swap in at the next bar
    this.playing = false;
    this._seqStarted = false;
    this.onStep = null;         // (step) => void   — for the step-light UI
    this.onGroove = null;       // ()    => void   — fired when active/pending changes (bar-quantized swap)

    this._buildGraph();
    this._buildSequence();
    T.Transport.bpm.value = 92;
  }

  _buildGraph() {
    this.master = new T.Gain(0.92).connect(new T.Limiter(-1).toDestination());
    this.kick = new T.MembraneSynth({
      pitchDecay: 0.045, octaves: 5, oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: 0.42, sustain: 0, release: 0.12 },
    }).connect(this.master);
    this.snare = new T.NoiseSynth({
      noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.18, sustain: 0 },
    }).connect(new T.Filter(1400, "highpass").connect(this.master));
    this.snare.volume.value = -5;
    this.hat = new T.NoiseSynth({
      noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.035, sustain: 0 },
    }).connect(new T.Filter(8000, "highpass").connect(this.master));
    this.hat.volume.value = -16;
  }

  _buildSequence() {
    this.seq = new T.Sequence((time, step) => {
      // Bar-quantized groove swap: apply the queued groove at the top of the bar so it stays seamless.
      if (step === 0 && this.pending) {
        this.active = this.pending;
        this.pending = null;
        if (this.onGroove) T.Draw.schedule(() => this.onGroove(), time);
      }
      const g = GROOVES[this.active];
      if (g.kick[step])  this.kick.triggerAttackRelease("C1", "8n", time);
      if (g.snare[step]) this.snare.triggerAttackRelease("16n", time);
      if (g.hat[step])   this.hat.triggerAttackRelease("16n", time);
      if (this.onStep) T.Draw.schedule(() => this.onStep(step), time);
    }, [...Array(16).keys()], "16n");
  }

  async play() {
    await T.start();                                  // unlock the audio context (must be in a user gesture)
    if (!this._seqStarted) { this.seq.start(0); this._seqStarted = true; }
    T.Transport.start();
    this.playing = true;
  }

  stop() {
    T.Transport.pause();
    this.playing = false;
  }

  // Tap a groove: if stopped, start on it; if playing, queue it for the next bar.
  async selectGroove(k) {
    if (!this.playing) {
      this.active = k;
      this.pending = null;
      await this.play();
      if (this.onGroove) this.onGroove();
      return;
    }
    if (k === this.active) { this.pending = null; }
    else { this.pending = k; }
    if (this.onGroove) this.onGroove();
  }

  setTempo(bpm) { T.Transport.bpm.rampTo(bpm, 0.05); }
  setSwing(pct) { T.Transport.swing = pct / 100; T.Transport.swingSubdivision = "8n"; }
}

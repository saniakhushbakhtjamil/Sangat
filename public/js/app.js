// Sangat UI — builds the groovebox panel and wires it to the audio engine.
import { SangatEngine, GROOVES, GROOVE_ORDER } from "./engine.js";

const engine = new SangatEngine();

// ---- DOM refs ----
const stepsEl = document.getElementById("steps");
const barsEl  = document.getElementById("bars");
const padsEl  = document.getElementById("pads");
const playBtn = document.getElementById("play");
const tempo   = document.getElementById("tempo");
const swing   = document.getElementById("swing");

// ---- build the step row + bar dots ----
const cells = [...Array(16)].map((_, i) => {
  const d = document.createElement("div");
  d.className = "s" + (i % 4 === 0 ? " beat" : "");
  stepsEl.appendChild(d);
  return d;
});
const barDots = [...Array(4)].map(() => {
  const d = document.createElement("div");
  d.className = "dot";
  barsEl.appendChild(d);
  return d;
});

// ---- build the groove pads ----
const padEls = {};
GROOVE_ORDER.forEach((k, i) => {
  const b = document.createElement("button");
  b.className = "pad";
  b.innerHTML = `<span class="n">${i + 1}</span>${GROOVES[k].name}`;
  b.onclick = () => engine.selectGroove(k);
  padsEl.appendChild(b);
  padEls[k] = b;
});

// ---- engine → UI callbacks ----
engine.onStep = (step) => {
  cells.forEach((c, i) => c.classList.toggle("cur", i === step));
  barDots.forEach((d, i) => d.classList.toggle("on", i === Math.floor(step / 4)));
};
engine.onGroove = paintPads;

function paintPads() {
  GROOVE_ORDER.forEach((k) => {
    padEls[k].classList.toggle("active", k === engine.active && engine.playing);
    padEls[k].classList.toggle("queued", k === engine.pending);
  });
}

function setPlayBtn() {
  playBtn.textContent = engine.playing ? "■ STOP" : "▶ PLAY";
  playBtn.classList.toggle("on", engine.playing);
}

function clearStepLights() {
  cells.forEach((c) => c.classList.remove("cur"));
  barDots.forEach((d) => d.classList.remove("on"));
}

// ---- transport + knobs ----
playBtn.onclick = async () => {
  if (engine.playing) { engine.stop(); clearStepLights(); }
  else { await engine.play(); }
  setPlayBtn();
  paintPads();
};

tempo.oninput = () => {
  const v = +tempo.value;
  engine.setTempo(v);
  document.getElementById("bpm").textContent = v;
  document.getElementById("tval").textContent = v;
};
swing.oninput = () => {
  const v = +swing.value;
  engine.setSwing(v);
  document.getElementById("sval").textContent = v + "%";
};

// ---- keyboard: SPACE = play/stop, 1-4 = grooves ----
window.addEventListener("keydown", async (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (engine.playing) { engine.stop(); clearStepLights(); }
    else { await engine.play(); }
    setPlayBtn();
    paintPads();
    return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 4) {
    await engine.selectGroove(GROOVE_ORDER[n - 1]);
    setPlayBtn();
  }
});

paintPads();

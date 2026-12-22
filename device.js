// Gives the hero device its depth and makes it turn gently toward the pointer.
const hero = document.querySelector(".hero");
const device = document.querySelector("#device");

// Stack thin layers behind the front face so the edges look like solid plastic.
const LAYERS = 16;
for (let i = 1; i <= LAYERS; i++) {
  const layer = document.createElement("div");
  layer.className = i === LAYERS ? "device-layer device-back" : "device-layer";
  const shade = 218 - Math.round((i / LAYERS) * 34);
  layer.style.background = `rgb(${shade} ${shade - 2} ${shade - 6})`;
  layer.style.transform = `translateZ(calc(var(--depth) * ${-i / LAYERS}))`;
  device.prepend(layer);
}

// If the screen can't load, leave the e-paper blank rather than showing a broken image.
const screen = device.querySelector(".device-screen img");
const hideScreen = () => (screen.style.visibility = "hidden");
screen.addEventListener("error", hideScreen);
if (screen.complete && screen.naturalWidth === 0) hideScreen();

// Resting pose: facing the viewer.
const REST = { x: 0, y: 0 };
// How far the pointer can turn it from rest, in degrees.
const RANGE = { x: 7, y: 12 };

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const current = { ...REST };
const velocity = { x: 0, y: 0 };
const target = { ...REST };
let frame = null;
let lastTime = 0;

function render() {
  hero.style.setProperty("--tilt-x", `${current.x.toFixed(2)}deg`);
  hero.style.setProperty("--tilt-y", `${current.y.toFixed(2)}deg`);
  device.style.setProperty("--glare-x", `${30 + current.y * 2.5}%`);
  device.style.setProperty("--glare-y", `${20 - current.x * 2.5}%`);
}

// A lightly damped spring: it follows the pointer and settles with a small overshoot.
function step(time) {
  const dt = Math.min((time - lastTime) / 16.67, 3) || 1;
  lastTime = time;
  let moving = false;

  for (const axis of ["x", "y"]) {
    velocity[axis] += (target[axis] - current[axis]) * 0.05 * dt;
    velocity[axis] *= Math.pow(0.8, dt);
    current[axis] += velocity[axis] * dt;
    if (Math.abs(velocity[axis]) > 0.005 || Math.abs(target[axis] - current[axis]) > 0.01) moving = true;
  }

  render();
  frame = moving ? requestAnimationFrame(step) : null;
}

function aimAt(x, y) {
  target.x = REST.x + y * RANGE.x;
  target.y = REST.y - x * RANGE.y;
  if (!frame) {
    lastTime = performance.now();
    frame = requestAnimationFrame(step);
  }
}

render();

if (!reduceMotion) {
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    // Measure from the device's centre, so it faces the viewer when the pointer is over it.
    const box = hero.getBoundingClientRect();
    const clamp = (value) => Math.max(-1, Math.min(1, value));
    aimAt(
      clamp((event.clientX - (box.left + box.width / 2)) / (innerWidth / 2)),
      clamp((event.clientY - (box.top + box.height / 2)) / (innerHeight / 2)),
    );
  });

  document.documentElement.addEventListener("pointerleave", () => aimAt(0, 0));
}

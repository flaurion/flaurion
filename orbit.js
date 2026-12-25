const sky = document.querySelector('.sky');
const sparks = document.querySelectorAll('.orbit .spark');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

let turn = -0.85;
let target = 0;
let lastTime = 0;
let frame = 0;

// Ease toward the pointer and stop rendering once the orbits settle.
function move(time) {
  const elapsed = Math.max(0, Math.min(64, time - lastTime));
  lastTime = time;
  turn += (target - turn) * (1 - Math.exp(-elapsed / 360));
  if (Math.abs(target - turn) < 0.001) turn = target;
  sky.style.setProperty('--turn', turn);
  frame = turn === target ? 0 : requestAnimationFrame(move);
}

function aim(value) {
  if (!motion.matches) return;
  target = Math.max(-1, Math.min(1, value));
  if (!frame) {
    lastTime = performance.now();
    frame = requestAnimationFrame(move);
  }
}

function follow(event) {
  const x = event.clientX / innerWidth - 0.5;
  const y = event.clientY / innerHeight - 0.5;
  aim(1.4 * x - 0.6 * y);
}

window.addEventListener('pointermove', follow);
window.addEventListener('pointerdown', follow);
document.addEventListener('pointerleave', () => aim(0));
window.addEventListener('blur', () => aim(0));
motion.addEventListener('change', () => {
  cancelAnimationFrame(frame);
  for (const spark of sparks) spark.getAnimations().forEach(animation => animation.cancel());
  frame = turn = target = 0;
  sky.style.removeProperty('--turn');
});
aim(0);

// Send the two highlights around the ring on tap, click or keyboard input.
function sweep() {
  if (!motion.matches) return;
  for (const spark of sparks) {
    if (spark.getAnimations().length) continue;
    spark.animate(
      [{ '--lap': '0deg' }, { '--lap': '360deg' }],
      { duration: 2100, easing: 'cubic-bezier(.32, 0, .2, 1)' }
    );
  }
}

window.addEventListener('click', sweep);
window.addEventListener('keydown', event => {
  if (!event.repeat && (event.key === ' ' || event.key === 'Enter')) sweep();
});

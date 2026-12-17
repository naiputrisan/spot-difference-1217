'use strict';
/* Twin Postcards — game logic: marking, streak scoring, hints, keyboard lens,
   sound, and the staged states the screenshots are taken from. */

const $ = (id) => document.getElementById(id);
const boards = [$('boardA'), $('boardB')];
const params = new URLSearchParams(location.search);

const state = {
  level: 0,
  found: new Set(),
  mistakes: 0,
  score: 0,
  streak: 1,
  hints: 3,
  startedAt: Date.now(),
  elapsed: 0,
  finished: false,
  sound: true,
  lens: { board: 0, x: 280, y: 230, visible: false },
  ripples: [],
  hintPulse: null,
};

function level() { return LEVELS[state.level]; }
function remaining() { return level().diffs.length - state.found.size; }

function paintBoard(index) {
  const canvas = boards[index];
  const c = canvas.getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0);
  const alt = {};
  if (index === 1) for (const d of level().diffs) alt[d.key] = true;
  level().paint(c, alt);
  drawMarkers(c);
  drawRipples(c, index);
  if (state.hintPulse && Date.now() < state.hintPulse.until) drawHint(c);
  if (state.lens.visible && state.lens.board === index) drawLens(c);
}

function drawMarkers(c) {
  for (const i of state.found) {
    const d = level().diffs[i];
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,207,92,0.95)'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 + 4.5, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(194,81,44,0.9)'; c.lineWidth = 2.4; c.stroke();
    const bx = d.x + d.r * 0.62, by = d.y - d.r * 0.62;
    circ(c, bx, by, 11, '#f2a81d');
    c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2);
    c.strokeStyle = '#fff8ec'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = '#4a2c05'; c.font = 'bold 12px Verdana, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(i + 1), bx, by + 0.5);
  }
}

function drawRipples(c, board) {
  const now = Date.now();
  state.ripples = state.ripples.filter((r) => now - r.at < 650);
  for (const r of state.ripples) {
    if (r.board !== board) continue;
    const t = (now - r.at) / 650;
    c.beginPath(); c.arc(r.x, r.y, 8 + t * 34, 0, Math.PI * 2);
    c.strokeStyle = r.good ? 'rgba(255,207,92,' + (1 - t) + ')' : 'rgba(224,82,96,' + (1 - t) + ')';
    c.lineWidth = 4 - t * 2; c.stroke();
    if (!r.good) {
      seg(c, r.x - 9, r.y - 9, r.x + 9, r.y + 9, 'rgba(224,82,96,' + (1 - t) + ')', 4);
      seg(c, r.x + 9, r.y - 9, r.x - 9, r.y + 9, 'rgba(224,82,96,' + (1 - t) + ')', 4);
    }
  }
}

function drawHint(c) {
  const d = level().diffs[state.hintPulse.index];
  const t = (state.hintPulse.until - Date.now()) / 1600;
  const pulse = 1 + Math.sin(Date.now() / 130) * 0.16;
  c.beginPath(); c.arc(d.x, d.y, d.r * 1.25 * pulse, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(20,184,166,' + Math.min(1, t + 0.25) + ')';
  c.lineWidth = 4; c.setLineDash([9, 7]); c.stroke(); c.setLineDash([]);
}

function drawLens(c) {
  const { x, y } = state.lens;
  c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,248,236,0.95)'; c.lineWidth = 3.4; c.stroke();
  c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(91,58,142,0.85)'; c.lineWidth = 1.6; c.stroke();
  seg(c, x - 36, y, x - 30, y, '#fff8ec', 3); seg(c, x + 30, y, x + 36, y, '#fff8ec', 3);
  seg(c, x, y - 36, x, y - 30, '#fff8ec', 3); seg(c, x, y + 30, x, y + 36, '#fff8ec', 3);
  circ(c, x, y, 2.6, '#e05260');
}

function render() { paintBoard(0); paintBoard(1); updateHud(); }

function updateHud() {
  $('remaining').textContent = String(remaining());
  $('foundCount').textContent = state.found.size + ' / ' + level().diffs.length;
  $('pips').textContent = level().diffs.map((_, i) => (state.found.has(i) ? '●' : '○')).join(' ');
  $('mistakes').textContent = state.mistakes + (state.mistakes === 1 ? ' wrong tap' : ' wrong taps');
  $('score').textContent = String(state.score);
  $('streak').textContent = 'streak ×' + state.streak;
  $('hintsLeft').textContent = String(state.hints);
  $('captionA').textContent = level().captionA;
  $('captionB').textContent = level().captionB;
  document.querySelectorAll('.level-btn').forEach((btn, i) =>
    btn.classList.toggle('is-active', i === state.level));
}

function say(text) { $('message').textContent = text; }

/* ---- sound: tiny WebAudio chimes, no audio files ---- */
let audioCtx = null;
function tone(freq, at, dur, type, gain) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type || 'sine'; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.12, audioCtx.currentTime + at);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + at + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + at); osc.stop(audioCtx.currentTime + at + dur + 0.02);
  } catch (e) { /* sound is decoration */ }
}
const sfx = {
  found() { tone(880, 0, 0.16); tone(1318, 0.09, 0.22); },
  wrong() { tone(196, 0, 0.2, 'triangle', 0.1); },
  hint() { tone(660, 0, 0.14); tone(990, 0.1, 0.18); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3)); },
};

/* ---- marking ---- */
function mark(board, x, y) {
  if (state.finished) return;
  const diffs = level().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < Math.max(d.r, 30) && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0 && !state.found.has(best)) {
    state.found.add(best);
    const gained = 100 * state.streak;
    state.score += gained;
    state.streak = Math.min(5, state.streak + 1);
    state.ripples.push({ board, x, y, at: Date.now(), good: true });
    sfx.found();
    if (remaining() === 0) return finish();
    say('Found it — ' + diffs[best].label + '. +' + gained + ' points, ' +
        remaining() + (remaining() === 1 ? ' difference' : ' differences') + ' still hiding.');
  } else if (best >= 0) {
    say('That one is already ringed in gold — ' + remaining() + ' still hiding.');
  } else {
    state.mistakes++;
    state.streak = 1;
    state.score = Math.max(0, state.score - 25);
    state.ripples.push({ board, x, y, at: Date.now(), good: false });
    sfx.wrong();
    say('Those two agree there. −25 points; ' + remaining() + ' still hiding.');
  }
  animate();
}

function finish() {
  state.finished = true;
  state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
  const bonus = Math.max(0, 600 - state.elapsed * 2) + state.hints * 50;
  state.score += bonus;
  sfx.win();
  $('winText').textContent =
    level().name + ' — all ' + level().diffs.length + ' differences found in ' +
    fmtTime(state.elapsed) + ' with ' + state.mistakes + ' wrong taps. ' +
    'Speed and unused-hint bonus +' + bonus + '. Final score ' + state.score + '.';
  $('nextBtn').textContent = state.level < LEVELS.length - 1
    ? 'Next postcard pair →' : 'Back to the first pair →';
  $('winCard').hidden = false;
  say('Every detail accounted for — the two postcards finally agree.');
  render();
}

function fmtTime(sec) {
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

function reset(levelIndex, keepScore) {
  state.level = levelIndex;
  state.found = new Set();
  state.mistakes = 0;
  state.streak = 1;
  state.hints = 3;
  state.finished = false;
  state.startedAt = Date.now();
  state.elapsed = 0;
  state.ripples = [];
  state.hintPulse = null;
  if (!keepScore) state.score = 0;
  $('winCard').hidden = true;
  say(level().name + ': eight details disagree between these postcards. Click either one where they differ.');
  render();
}

function useHint() {
  if (state.finished) return;
  const open = level().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  if (state.hints <= 0) { say('No hints left on this pair — trust your eyes.'); return; }
  state.hints--;
  state.score = Math.max(0, state.score - 40);
  const index = open[Math.floor(Math.random() * open.length)];
  state.hintPulse = { index, until: Date.now() + 1600 };
  sfx.hint();
  say('A teal dashed ring pulses around one hiding place… (−40 points)');
  animate();
}

/* ---- animation loop only while something moves ---- */
let animating = false;
function animate() {
  if (animating) return;
  animating = true;
  const step = () => {
    render();
    const busy = state.ripples.length > 0 ||
      (state.hintPulse && Date.now() < state.hintPulse.until);
    if (busy) requestAnimationFrame(step);
    else { animating = false; render(); }
  };
  requestAnimationFrame(step);
}

/* ---- input ---- */
boards.forEach((canvas, index) => {
  canvas.addEventListener('pointerdown', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width * W;
    const y = (ev.clientY - rect.top) / rect.height * H;
    state.lens = { board: index, x, y, visible: false };
    mark(index, x, y);
  });
});
document.querySelectorAll('.level-btn').forEach((btn) =>
  btn.addEventListener('click', () => reset(Number(btn.dataset.level), true)));
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => reset(state.level, true));
$('soundBtn').addEventListener('click', toggleSound);
$('nextBtn').addEventListener('click', () => reset((state.level + 1) % LEVELS.length, true));
$('againBtn').addEventListener('click', () => reset(state.level, true));

function toggleSound() {
  state.sound = !state.sound;
  $('soundBtn').textContent = state.sound ? '♪ Sound' : '♪ Muted';
  say(state.sound ? 'Sound on.' : 'Sound off — just the postcards.');
}

document.addEventListener('keydown', (ev) => {
  const lens = state.lens;
  const step = ev.shiftKey ? 42 : 14;
  const move = (dx, dy) => {
    lens.visible = true;
    lens.x = Math.min(W - 8, Math.max(8, lens.x + dx));
    lens.y = Math.min(H - 8, Math.max(8, lens.y + dy));
    render();
  };
  switch (ev.key) {
    case 'ArrowLeft': move(-step, 0); ev.preventDefault(); break;
    case 'ArrowRight': move(step, 0); ev.preventDefault(); break;
    case 'ArrowUp': move(0, -step); ev.preventDefault(); break;
    case 'ArrowDown': move(0, step); ev.preventDefault(); break;
    case 'Tab': lens.board = 1 - lens.board; lens.visible = true; render(); ev.preventDefault(); break;
    case 'Enter': case ' ': lens.visible = true; mark(lens.board, lens.x, lens.y); ev.preventDefault(); break;
    case 'h': case 'H': useHint(); break;
    case 'r': case 'R': reset(state.level, true); break;
    case 'm': case 'M': toggleSound(); break;
    case '1': case '2': case '3': reset(Number(ev.key) - 1, true); break;
  }
});

setInterval(() => {
  if (state.finished) return;
  state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
  $('clock').textContent = fmtTime(state.elapsed);
}, 500);

/* ---- staged states for screenshots (?shot=market|garden|observatory|win) ---- */
function stage() {
  const shot = params.get('shot');
  if (!shot) { reset(0, false); return; }
  const plan = {
    market: { level: 0, found: [0, 3, 5], score: 650, streak: 4, mistakes: 1, clock: '1:24',
      msg: 'Found it — the sail lost its red stripe. +300 points, 5 differences still hiding.' },
    garden: { level: 1, found: [2, 4, 7], score: 800, streak: 4, mistakes: 2, clock: '2:07',
      msg: 'Found it — the umbrella changed colour. +300 points, 5 differences still hiding.' },
    observatory: { level: 2, found: [1, 3, 6], score: 950, streak: 5, mistakes: 1, clock: '1:48',
      msg: 'Found it — the telescope swung lower. +400 points, 5 differences still hiding.' },
    win: { level: 0, found: [0, 1, 2, 3, 4, 5, 6, 7], score: 2450, streak: 5, mistakes: 2, clock: '3:12',
      msg: 'Every detail accounted for — the two postcards finally agree.' },
  }[shot];
  if (!plan) { reset(0, false); return; }
  reset(plan.level, false);
  state.found = new Set(plan.found);
  state.score = plan.score; state.streak = plan.streak; state.mistakes = plan.mistakes;
  state.lens = { board: 1, x: 300, y: 210, visible: shot !== 'win' };
  if (shot === 'win') {
    state.finished = true;
    $('winText').textContent = 'Dawn Floating Market — all 8 differences found in 3:12 with 2 wrong taps. ' +
      'Speed and unused-hint bonus +350. Final score 2450.';
    $('winCard').hidden = false;
  }
  say(plan.msg);
  const parts = plan.clock.split(':');
  state.startedAt = Date.now() - (Number(parts[0]) * 60 + Number(parts[1])) * 1000;
  render();
  $('clock').textContent = plan.clock;
}
stage();

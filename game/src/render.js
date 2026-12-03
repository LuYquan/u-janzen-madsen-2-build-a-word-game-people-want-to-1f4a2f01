// Fadeword rendering: screens, tiles, timer bar, keyboard, HUD.
import { TOTAL_ROUNDS, START_HEARTS } from './state.js';
const $ = (id) => document.getElementById(id);
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function buildKeyboard(onKey) {
  const box = $('keyboard');
  box.textContent = '';
  for (const ch of LETTERS) {
    const b = document.createElement('button');
    b.className = 'key';
    b.textContent = ch;
    b.dataset.letter = ch;
    b.addEventListener('click', () => onKey(ch));
    box.appendChild(b);
  }
}
export function showScreen(name) {
  for (const s of ['start', 'play', 'end']) {
    $(`screen-${s}`).hidden = s !== name;
  }
}
export function renderHud(g) {
  $('hud-score').textContent = String(g.score);
  $('hud-round').textContent = `${Math.min(g.round + 1, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}`;
  $('hud-hearts').textContent = '♥'.repeat(Math.max(g.hearts, 0)) + '♡'.repeat(Math.max(START_HEARTS - g.hearts, 0));
  $('hud-rescued').textContent = String(g.rescued);
}
export function renderTiles(g) {
  const box = $('tiles');
  box.textContent = '';
  for (const t of g.tiles) {
    const d = document.createElement('div');
    d.className = `tile ${t.state}` + (t.memory ? ' memory' : '');
    d.textContent = t.state === 'faded' ? '?' : t.ch;
    box.appendChild(d);
  }
}
export function renderTimer(g) {
  const pct = g.roundMs ? Math.max(0, (g.timeLeft / g.roundMs) * 100) : 100;
  $('timer-bar').style.width = `${pct}%`;
  $('timer-text').textContent = `${Math.ceil(Math.max(g.timeLeft, 0) / 1000)}s left`;
}
export function renderMessage(g) { $('message').textContent = g.message; }
export function renderRoundLabel(g) {
  $('round-label').textContent = `ROUND ${g.round + 1} OF ${TOTAL_ROUNDS} — A ${g.word.length}-LETTER WORD`;
}
export function renderKeys(g) {
  for (const b of document.querySelectorAll('#keyboard .key')) {
    const ch = b.dataset.letter;
    const total = g.tiles.filter((t) => t.ch === ch).length;
    const locked = g.tiles.filter((t) => t.ch === ch && t.state === 'locked').length;
    b.classList.toggle('used', total > 0 && locked === total);
  }
}
export function renderEnd(g, title) {
  $('end-title').textContent = title;
  $('end-summary').textContent = `You rescued ${g.rescued} of ${TOTAL_ROUNDS} words and scored ${g.score} points.`;
  const acc = g.guesses ? Math.round((g.correct / g.guesses) * 100) : 100;
  $('end-stats').innerHTML =
    `<p>Final score: <b>${g.score}</b></p>` +
    `<p>Words rescued: <b>${g.rescued}</b> · lost: <b>${g.lost}</b></p>`;
  $('end-stats').innerHTML +=
    `<p>Typing accuracy: <b>${acc}%</b> (${g.correct} of ${g.guesses} letters)</p>` +
    `<p>Hearts left: <b>${g.hearts}</b></p>`;
  $('end-best').textContent = g.bestWord
    ? `Longest word you saved: “${g.bestWord}” (${g.bestLen} letters).`
    : 'No word rescued this time — the fade is patient. Try again!';
}









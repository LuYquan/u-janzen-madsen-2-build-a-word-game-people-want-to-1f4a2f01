// Fadeword bootstrap: screens, game loop, wiring, test hook.
import { createGame, startRound, typeLetter, tick, advance, endTitle } from './state.js';
import { buildKeyboard, showScreen, renderHud, renderTiles, renderTimer, renderMessage, renderRoundLabel, renderKeys, renderEnd } from './render.js';
import { attachInput } from './input.js';
function seedFromUrl() {
  const seed = Number(new URLSearchParams(location.search).get('seed'));
  return Number.isSafeInteger(seed) && seed > 0 ? seed : 7;
}
let game = createGame(seedFromUrl());
let advanceTimer = null;
let lastTileSig = '';
function tileSig() {
  return game.tiles.map((t) => `${t.ch}:${t.state}:${t.memory ? 1 : 0}`).join('|');
}
function renderAll() {
  renderHud(game);
  renderTiles(game);
  lastTileSig = tileSig();
  renderTimer(game);
  renderMessage(game);
  renderKeys(game);
}
function showPlay() {
  showScreen('play');
  renderRoundLabel(game);
  renderAll();
}
function startGame() {
  clearTimeout(advanceTimer);
  game = createGame(game.seed);
  startRound(game);
  showPlay();
}
function onLetter(ch) {
  const r = typeLetter(game, ch);
  if (r === 'rescued') scheduleAdvance();
  renderAll();
}
function goNext() {
  const next = advance(game);
  if (next === 'end') {
    showScreen('end');
    renderEnd(game, endTitle(game));
    renderHud(game);
  } else {
    showPlay();
  }
}
function scheduleAdvance() {
  clearTimeout(advanceTimer);
  advanceTimer = setTimeout(goNext, 1700);
}
function onEnter() {
  if (game.phase === 'start' || game.phase === 'end') {
    startGame();
  } else if (game.phase === 'rescued' || game.phase === 'lost') {
    clearTimeout(advanceTimer);
    goNext();
  }
}
buildKeyboard(onLetter);
attachInput(onLetter, onEnter);
document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-again').addEventListener('click', () => {
  game = createGame(game.seed + 1);
  startGame();
});
showScreen('start');
renderHud(game);
setInterval(() => {
  const r = tick(game, 100);
  if (r === 'lost') scheduleAdvance();
  if (game.phase === 'play') {
    renderTimer(game);
    if (tileSig() !== lastTileSig) renderTiles(game);
  }
}, 100);
// Test hook for automated playtests: read state, start, type.
window.__fadeword = {
  get game() { return game; },
  start: startGame,
  type: onLetter,
  next: goNext,
};








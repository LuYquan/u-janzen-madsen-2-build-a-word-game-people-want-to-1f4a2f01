// Fadeword game state: pure logic, no DOM. Rounds, fading, scoring.
import { pickWords } from './words.js';
export const TOTAL_ROUNDS = 8;
export const START_HEARTS = 3;
export const FADE_STEP_MS = 1500;
export function createGame(seed) {
  const words = pickWords(seed, TOTAL_ROUNDS);
  return { seed, words, round: 0, hearts: START_HEARTS, score: 0,
    rescued: 0, lost: 0, guesses: 0, correct: 0, bestWord: '',
    bestLen: 0, word: '', tiles: [], timeLeft: 0, roundMs: 0,
    fadeAt: FADE_STEP_MS, message: '', phase: 'start', over: false };
}
export function startRound(g) {
  g.word = g.words[g.round];
  g.tiles = [...g.word].map((ch) => ({ ch, state: 'shown', memory: false }));
  g.roundMs = 6000 + g.word.length * 1600;
  g.timeLeft = g.roundMs;
  g.fadeAt = FADE_STEP_MS;
  g.message = 'Type the word before it fades!';
  g.phase = 'play';
}
export function typeLetter(g, raw) {
  if (g.phase !== 'play' || g.over) return 'idle';
  const ch = String(raw).toUpperCase();
  if (!/^[A-Z]$/.test(ch)) return 'idle';
  g.guesses += 1;
  const i = g.tiles.findIndex((t) => t.state !== 'locked' && t.ch === ch);
  if (i < 0) {
    g.message = `No “${ch}” left to place — try another letter.`;
    return 'wrong';
  }
  const tile = g.tiles[i];
  const wasFaded = tile.state === 'faded';
  tile.state = 'locked';
  tile.memory = wasFaded;
  g.correct += 1;
  if (wasFaded) {
    g.score += 10;
    g.message = `Memory save! “${ch}” had faded — +10 bonus.`;
  } else {
    g.message = `Good — “${ch}” locked in.`;
  }
  if (g.tiles.every((t) => t.state === 'locked')) return rescueWord(g);
  return 'good';
}
function rescueWord(g) {
  const len = g.word.length;
  const memory = g.tiles.filter((t) => t.memory).length;
  const visible = len - memory;
  const timeBonus = Math.ceil(g.timeLeft / 1000) * 2;
  const points = 10 * len + 5 * visible + timeBonus;
  g.score += points;
  g.rescued += 1;
  if (len > g.bestLen) { g.bestLen = len; g.bestWord = g.word; }
  g.message = `Rescued! “${g.word}” +${points} points.`;
  g.phase = 'rescued';
  return 'rescued';
}
export function tick(g, dt) {
  if (g.phase !== 'play' || g.over) return 'idle';
  g.timeLeft -= dt;
  g.fadeAt -= dt;
  while (g.fadeAt <= 0) {
    const next = g.tiles.find((t) => t.state === 'shown');
    if (next) next.state = 'faded';
    g.fadeAt += FADE_STEP_MS;
  }
  if (g.timeLeft <= 0) return loseRound(g);
  return 'tick';
}
function loseRound(g) {
  g.timeLeft = 0;
  g.tiles.forEach((t) => { if (t.state !== 'locked') t.state = 'missed'; });
  g.hearts -= 1;
  g.lost += 1;
  g.message = `Too slow — the word was “${g.word}”.`;
  g.phase = 'lost';
  return 'lost';
}
export function advance(g) {
  if (g.over) return 'end';
  g.round += 1;
  if (g.round >= TOTAL_ROUNDS || g.hearts <= 0) {
    g.phase = 'end';
    g.over = true;
    return 'end';
  }
  startRound(g);
  return 'play';
}
export function endTitle(g) {
  if (g.rescued === TOTAL_ROUNDS) return 'PERFECT RESCUE!';
  if (g.rescued >= 5) return 'WORD HERO!';
  if (g.rescued >= 3) return 'FADE FIGHTER';
  return 'THE FADE WINS… THIS TIME';
}






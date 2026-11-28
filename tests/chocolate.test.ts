import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AMOUNTS,CUTS,INITIAL_CHOCO,canMove,cutBoth,describe,fits,message,moveToTray,returnFromTray,sameSize,type BarId,type ChocoState} from '../shared/chocolate';
import {lessonById} from '../shared/content';

const BARS: BarId[] = ['a', 'b'];

function reachableStates(): ChocoState[] {
  const seen = new Map([[JSON.stringify(INITIAL_CHOCO), INITIAL_CHOCO]]);
  // El Map crece mientras se recorre, así que esto explora todos los estados alcanzables.
  for (const state of seen.values()) {
    const next = [cutBoth(state), ...BARS.flatMap(bar => [moveToTray(state, bar), returnFromTray(state, bar)])];
    for (const candidate of next) {
      const key = JSON.stringify(candidate);
      if (!seen.has(key)) seen.set(key, candidate);
    }
  }
  return [...seen.values()];
}

function withTool(tool: (typeof CUTS)[number]): ChocoState {
  return {cut: {a: tool, b: tool}, tool, moved: []};
}

test('solo encajan los cortes que no parten una rebanada llena', () => {
  assert.deepEqual(CUTS.filter(cut => fits('a', cut)), [4, 8, 12]);
  assert.deepEqual(CUTS.filter(cut => fits('b', cut)), [6, 12]);
  assert.deepEqual(CUTS.filter(cut => fits('a', cut) && fits('b', cut)), [12]);
});

test('al inicio los dos pasteles encajan pero sus rebanadas no son del mismo tamaño', () => {
  assert.deepEqual(INITIAL_CHOCO, {cut: {a: 4, b: 6}, tool: null, moved: []});
  assert.ok(BARS.every(bar => canMove(INITIAL_CHOCO, bar)));
  assert.equal(sameSize(INITIAL_CHOCO), false);
  assert.equal(message(INITIAL_CHOCO).tone, 'neutral');
});

test('cutBoth cicla por los cortes, aplica el mismo a los dos pasteles y vacía la charola', () => {
  let state = moveToTray(INITIAL_CHOCO, 'a');
  assert.deepEqual(state.moved, ['a']);
  const seen: unknown[] = [];
  for (let i = 0; i < CUTS.length + 1; i++) {
    state = cutBoth(state);
    seen.push(state.tool);
    assert.deepEqual(state.cut, {a: state.tool, b: state.tool});
    assert.deepEqual(state.moved, []);
    state = moveToTray(state, 'a');
  }
  assert.deepEqual(seen, [2, 3, 4, 6, 8, 12, 2]);
  assert.deepEqual(INITIAL_CHOCO.moved, []);
});

test('los pasteles se juntan en orden, no se duplican y pueden regresar', () => {
  const both = moveToTray(moveToTray(INITIAL_CHOCO, 'b'), 'a');
  assert.deepEqual(both.moved, ['b', 'a']);
  assert.equal(moveToTray(both, 'a'), both);
  assert.deepEqual(returnFromTray(both, 'b').moved, ['a']);
  assert.equal(returnFromTray(INITIAL_CHOCO, 'a'), INITIAL_CHOCO);
});

test('con el corte 12 encajan los dos; con 4, 6 y 8 alguno no encaja y no se mueve', () => {
  const twelve = withTool(12);
  assert.ok(sameSize(twelve));
  assert.ok(BARS.every(bar => canMove(twelve, bar)));
  assert.equal(message(twelve).tone, 'good');
  for (const cut of [4, 6, 8] as const) {
    const state = withTool(cut);
    assert.ok(BARS.some(bar => !fits(bar, cut)));
    assert.equal(sameSize(state), false);
    assert.equal(message(state).tone, 'retry');
    const blocked = BARS.find(bar => !canMove(state, bar))!;
    assert.equal(moveToTray(state, blocked), state);
  }
  assert.match(message(withTool(4)).text, /fresa/);
  assert.match(message(withTool(6)).text, /chocolate/);
  assert.match(message(withTool(2)).text, /los dos/);
});

test('el mensaje distingue una charola a medias de una completa', () => {
  const twelve = withTool(12);
  assert.equal(message(moveToTray(twelve, 'a')).tone, 'neutral');
  assert.equal(message(moveToTray(moveToTray(twelve, 'a'), 'b')).tone, 'good');
  assert.equal(message(moveToTray(moveToTray(INITIAL_CHOCO, 'a'), 'b')).tone, 'retry');
});

test('ningún estado alcanzable revela el resultado ni sugiere el corte', () => {
  const states = reachableStates();
  assert.ok(states.some(s => s.tool === 12 && s.moved.length === 2));
  for (const state of states) {
    const {text} = message(state);
    assert.doesNotMatch(text, /\d|11|once|doce|incorrect/i, text);
    assert.ok(text.split(/\s+/).length <= 12, text);
    assert.doesNotMatch(describe(state), /11|once|doceavo/i);
  }
});

test('la descripción cuenta las rebanadas de cada pastel sin sumarlas', () => {
  const both = BARS.reduce(moveToTray, withTool(12));
  const pieces = BARS.map(bar => (12 * AMOUNTS[bar].n) / AMOUNTS[bar].d);
  assert.deepEqual(pieces, [9, 2]);
  assert.match(describe(both), /chocolate.*9 rebanadas llenas.*fresa.*2 rebanadas llenas.*están el pastel de chocolate y el pastel de fresa/);
});

test('las pistas de fracciones no entregan el corte ni el resultado', () => {
  const {hints} = lessonById('fracciones')!;
  assert.ok(hints.length >= 3 && hints.length <= 4);
  for (const hint of hints) assert.doesNotMatch(hint, /\d|once|doce/i, hint);
});

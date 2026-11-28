import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AMOUNTS,CUTS,INITIAL_CHOCO,canMove,describe,fits,message,moveToTray,returnFromTray,sameSize,setCut,type BarId,type ChocoState} from '../shared/chocolate';
import {lessonById} from '../shared/content';

const BARS: BarId[] = ['a', 'b'];

function reachableStates(): ChocoState[] {
  const seen = new Map([[JSON.stringify(INITIAL_CHOCO), INITIAL_CHOCO]]);
  // El Map crece mientras se recorre, así que esto explora todos los estados alcanzables.
  for (const state of seen.values()) {
    const next = BARS.flatMap(bar => [
      ...CUTS.map(cut => setCut(state, bar, cut)),
      moveToTray(state, bar),
      returnFromTray(state, bar),
    ]);
    for (const candidate of next) {
      const key = JSON.stringify(candidate);
      if (!seen.has(key)) seen.set(key, candidate);
    }
  }
  return [...seen.values()];
}

test('solo encajan los cortes que no dejan pedazos de chocolate a medias', () => {
  assert.deepEqual(CUTS.filter(cut => fits('a', cut)), [4, 8, 12]);
  assert.deepEqual(CUTS.filter(cut => fits('b', cut)), [6, 12]);
  assert.deepEqual(CUTS.filter(cut => fits('a', cut) && fits('b', cut)), [12]);
});

test('al inicio las dos barras encajan pero sus pedazos no son del mismo tamaño', () => {
  assert.deepEqual(INITIAL_CHOCO, {cut: {a: 4, b: 6}, moved: [], prediction: null});
  assert.ok(BARS.every(bar => canMove(INITIAL_CHOCO, bar)));
  assert.equal(sameSize(INITIAL_CHOCO), false);
  assert.equal(message(INITIAL_CHOCO).tone, 'neutral');
});

test('los chocolates se juntan en orden, no se duplican y pueden regresar', () => {
  const one = moveToTray(INITIAL_CHOCO, 'b');
  const both = moveToTray(one, 'a');
  assert.deepEqual(both.moved, ['b', 'a']);
  assert.equal(canMove(both, 'a'), false);
  assert.equal(moveToTray(both, 'a'), both);
  assert.deepEqual(returnFromTray(both, 'b').moved, ['a']);
  assert.equal(returnFromTray(INITIAL_CHOCO, 'a'), INITIAL_CHOCO);
  assert.deepEqual(INITIAL_CHOCO.moved, []);
});

test('cambiar el corte regresa solo esa barra y repetir el mismo corte no la mueve', () => {
  const both = moveToTray(moveToTray(INITIAL_CHOCO, 'a'), 'b');
  const changed = setCut(both, 'a', 8);
  assert.equal(changed.cut.a, 8);
  assert.deepEqual(changed.moved, ['b']);
  assert.equal(setCut(both, 'a', 4), both);
});

test('un corte que no encaja impide mover y el mensaje dice cuál barra revisar', () => {
  const milk = setCut(INITIAL_CHOCO, 'a', 6);
  assert.equal(canMove(milk, 'a'), false);
  assert.equal(moveToTray(milk, 'a'), milk);
  assert.equal(message(milk).tone, 'retry');
  assert.match(message(milk).text, /leche/);
  assert.match(message(setCut(INITIAL_CHOCO, 'b', 8)).text, /fresa/);
  assert.match(message(setCut(milk, 'b', 8)).text, /los dos/);
});

test('el mensaje distingue pedazos juntos del mismo tamaño y de tamaños distintos', () => {
  const different = moveToTray(moveToTray(INITIAL_CHOCO, 'a'), 'b');
  assert.equal(message(different).tone, 'retry');
  const equal = setCut(setCut(INITIAL_CHOCO, 'a', 12), 'b', 12);
  assert.ok(sameSize(equal));
  assert.equal(message(equal).tone, 'good');
  assert.equal(message(moveToTray(equal, 'a')).tone, 'neutral');
  assert.equal(message(moveToTray(moveToTray(equal, 'a'), 'b')).tone, 'good');
});

test('ningún estado alcanzable revela el resultado ni sugiere el corte', () => {
  const states = reachableStates();
  assert.ok(states.some(s => s.cut.a === 12 && s.cut.b === 12 && s.moved.length === 2));
  for (const state of states) {
    const {text} = message(state);
    assert.doesNotMatch(text, /\d|once|doce|incorrect/i, text);
    assert.ok(text.split(/\s+/).length < 20, text);
    assert.doesNotMatch(describe(state), /11|once|doceavo/i);
  }
});

test('la descripción cuenta los pedazos de cada chocolate sin sumarlos', () => {
  const both = (['a', 'b'] as const).reduce(moveToTray, setCut(setCut(INITIAL_CHOCO, 'a', 12), 'b', 12));
  const pieces = BARS.map(bar => (12 * AMOUNTS[bar].n) / AMOUNTS[bar].d);
  assert.deepEqual(pieces, [9, 2]);
  assert.match(describe(both), /leche.*9 pedazos llenos.*fresa.*2 pedazos llenos.*están el chocolate de leche y el chocolate de fresa/);
});

test('las pistas de fracciones no entregan el corte ni el resultado', () => {
  const {hints} = lessonById('fracciones')!;
  assert.ok(hints.length >= 3 && hints.length <= 4);
  for (const hint of hints) assert.doesNotMatch(hint, /\d|once|doce/i, hint);
});

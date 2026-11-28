// Modelo puro de la práctica de fracciones: dos barras de chocolate de la misma unidad
// que se parten por separado y se juntan en una tercera barra vacía.

export const CUTS = [2, 3, 4, 6, 8, 12] as const;
export type Cut = (typeof CUTS)[number];
export type BarId = 'a' | 'b';
export const AMOUNTS = { a: { n: 3, d: 4 }, b: { n: 1, d: 6 } } as const;

export type ChocoState = {
  cut: Record<BarId, Cut>;
  moved: BarId[];
  prediction: 'mayor' | 'menor' | null;
};

export type ChocoMessage = { text: string; tone: 'neutral' | 'retry' | 'good' };

export const INITIAL_CHOCO: ChocoState = { cut: { a: 4, b: 6 }, moved: [], prediction: null };

const BARS: BarId[] = ['a', 'b'];
const NAMES: Record<BarId, string> = { a: 'chocolate de leche', b: 'chocolate de fresa' };

/** El corte encaja si no deja ningún pedazo de chocolate a medias. */
export function fits(bar: BarId, cut: Cut): boolean {
  const { n, d } = AMOUNTS[bar];
  return (cut * n) % d === 0;
}

export function setCut(state: ChocoState, bar: BarId, cut: Cut): ChocoState {
  if (state.cut[bar] === cut) return state;
  return {
    ...state,
    cut: { ...state.cut, [bar]: cut },
    moved: state.moved.filter(id => id !== bar),
  };
}

export function canMove(state: ChocoState, bar: BarId): boolean {
  return fits(bar, state.cut[bar]) && !state.moved.includes(bar);
}

export function moveToTray(state: ChocoState, bar: BarId): ChocoState {
  if (!canMove(state, bar)) return state;
  return { ...state, moved: [...state.moved, bar] };
}

export function returnFromTray(state: ChocoState, bar: BarId): ChocoState {
  if (!state.moved.includes(bar)) return state;
  return { ...state, moved: state.moved.filter(id => id !== bar) };
}

export function sameSize(state: ChocoState): boolean {
  return BARS.every(bar => fits(bar, state.cut[bar])) && state.cut.a === state.cut.b;
}

// Ningún mensaje lleva números: así no adelanta el resultado ni el corte que conviene.
export function message(state: ChocoState): ChocoMessage {
  const broken = BARS.filter(bar => !fits(bar, state.cut[bar]));
  if (broken.length === 2) {
    return { tone: 'retry', text: 'El corte parte un pedazo en los dos chocolates. Prueba otros cortes.' };
  }
  if (broken.length === 1) {
    return { tone: 'retry', text: `El corte parte un pedazo del ${NAMES[broken[0]]}. Prueba otro corte.` };
  }
  if (state.moved.length === 2) {
    return sameSize(state)
      ? { tone: 'good', text: 'Cuenta los pedazos llenos de la barra de abajo y elige tu respuesta.' }
      : { tone: 'retry', text: 'Abajo hay pedazos de distinto tamaño. Así no puedes contarlos juntos.' };
  }
  if (state.moved.length === 1) {
    return { tone: 'neutral', text: 'Ya hay un chocolate abajo. Junta el otro y compara sus pedazos.' };
  }
  return sameSize(state)
    ? { tone: 'good', text: '¡Tus pedazos son del mismo tamaño! Ahora junta los chocolates abajo.' }
    : { tone: 'neutral', text: 'Tus pedazos tienen tamaños distintos. Prueba cortes y compara.' };
}

/** Descripción del estado para lectura en voz alta y lectores de pantalla. No suma las cantidades. */
export function describe(state: ChocoState): string {
  const bars = BARS.map(bar => {
    const cut = state.cut[bar];
    const intro = `El ${NAMES[bar]} está partido en ${cut} partes iguales`;
    if (!fits(bar, cut)) return `${intro} y el corte parte un pedazo de chocolate.`;
    const pieces = (cut * AMOUNTS[bar].n) / AMOUNTS[bar].d;
    return `${intro} y tiene ${pieces === 1 ? '1 pedazo lleno' : `${pieces} pedazos llenos`}.`;
  });
  const names = state.moved.map(bar => `el ${NAMES[bar]}`);
  const tray = names.length === 0
    ? 'La barra de abajo está vacía.'
    : `En la barra de abajo ${names.length === 1 ? 'está' : 'están'} ${names.join(' y ')}.`;
  return [...bars, tray].join(' ');
}

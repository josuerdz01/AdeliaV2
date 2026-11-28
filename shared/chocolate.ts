// Modelo puro de la práctica de fracciones: dos pasteles largos iguales y un solo cuchillo
// que corta los dos a la vez. Las rebanadas se juntan en una charola.

export const CUTS = [2, 3, 4, 6, 8, 12] as const;
export type Cut = (typeof CUTS)[number];
export type BarId = 'a' | 'b';
export const AMOUNTS = { a: { n: 3, d: 4 }, b: { n: 1, d: 6 } } as const;

export type ChocoState = {
  cut: Record<BarId, Cut>;
  tool: Cut | null;
  moved: BarId[];
};

export type ChocoMessage = { text: string; tone: 'neutral' | 'retry' | 'good' };

export const INITIAL_CHOCO: ChocoState = { cut: { a: 4, b: 6 }, tool: null, moved: [] };

const BARS: BarId[] = ['a', 'b'];
const NAMES: Record<BarId, string> = { a: 'pastel de chocolate', b: 'pastel de fresa' };

/** El corte encaja si no parte ninguna rebanada llena a la mitad. */
export function fits(bar: BarId, cut: Cut): boolean {
  const { n, d } = AMOUNTS[bar];
  return (cut * n) % d === 0;
}

/** El corte que sigue al actual: null, 2, 3, 4, 6, 8, 12 y de vuelta a 2. */
export function nextCut(tool: Cut | null): Cut {
  if (tool === null) return CUTS[0];
  return CUTS[(CUTS.indexOf(tool) + 1) % CUTS.length];
}

/** El cuchillo avanza al siguiente corte y lo aplica a los dos pasteles; la charola se vacía. */
export function cutBoth(state: ChocoState): ChocoState {
  const tool = nextCut(state.tool);
  return { cut: { a: tool, b: tool }, tool, moved: [] };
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
    return { tone: 'retry', text: 'El cuchillo parte rebanadas de los dos pasteles. Prueba otro corte.' };
  }
  if (broken.length === 1) {
    return { tone: 'retry', text: `El cuchillo parte una rebanada del ${NAMES[broken[0]]}. Prueba otro corte.` };
  }
  if (state.moved.length === 2) {
    return sameSize(state)
      ? { tone: 'good', text: 'Cuenta las rebanadas de la charola y responde.' }
      : { tone: 'retry', text: 'Las rebanadas de la charola son de distinto tamaño. Usa el cuchillo.' };
  }
  if (state.moved.length === 1) {
    return { tone: 'neutral', text: 'Ya hay un pastel en la charola. Arrastra el otro.' };
  }
  return sameSize(state)
    ? { tone: 'good', text: '¡Encajan los dos! Arrástralos a la charola.' }
    : { tone: 'neutral', text: 'Las rebanadas son de distinto tamaño. Usa el cuchillo.' };
}

/** Descripción del estado para lectura en voz alta y lectores de pantalla. No suma las cantidades. */
export function describe(state: ChocoState): string {
  const cakes = BARS.map(bar => {
    const cut = state.cut[bar];
    const intro = `El ${NAMES[bar]} está cortado en ${cut} rebanadas iguales`;
    if (!fits(bar, cut)) return `${intro} y el cuchillo parte una rebanada.`;
    const pieces = (cut * AMOUNTS[bar].n) / AMOUNTS[bar].d;
    return `${intro} y ${pieces === 1 ? 'tiene 1 rebanada llena' : `tiene ${pieces} rebanadas llenas`}.`;
  });
  const names = state.moved.map(bar => `el ${NAMES[bar]}`);
  const tray = names.length === 0
    ? 'La charola está vacía.'
    : `En la charola ${names.length === 1 ? 'está' : 'están'} ${names.join(' y ')}.`;
  return [...cakes, tray].join(' ');
}

// Respaldo 2D de los dos pasteles largos y la charola. El SVG se anuncia como imagen: los toques
// son un atajo y las mismas acciones están en los botones de .choco-controls.
import { useId } from 'react';
import { AMOUNTS, canMove, describe, fits, type BarId, type ChocoState } from '../../shared/chocolate';

type Props = {
  state: ChocoState;
  onMove: (bar: BarId) => void;
  onReturn: (bar: BarId) => void;
};

const COLORS: Record<BarId, string> = { a: '#6b5a50', b: '#d9b8ad' };
const FROSTING: Record<BarId, string> = { a: '#4a3e37', b: '#b98a86' };
const FROSTING_HEIGHT = 12;
const EMPTY = '#e8e5d6';
const LINE = '#5e6b73';
const AMBER = '#e9c27a';

const LEFT = 20;
const WIDTH = 440;
const HEIGHT = 52;
const ROWS = { a: 62, b: 152, tray: 242 };

const widthOf = (bar: BarId) => (WIDTH * AMOUNTS[bar].n) / AMOUNTS[bar].d;

/** Líneas de corte de una barra en `parts` partes, solo dentro del tramo (from, to). */
function CutLines({ parts, y, from = 0, to = WIDTH }: { parts: number; y: number; from?: number; to?: number }) {
  const positions = Array.from({ length: parts - 1 }, (_, i) => ((i + 1) * WIDTH) / parts)
    .filter(x => x > from + 0.5 && x < to - 0.5);
  return <>{positions.map(x => <line key={x} x1={LEFT + x} x2={LEFT + x} y1={y} y2={y + HEIGHT} stroke={LINE} strokeWidth="2" />)}</>;
}

/** Bizcocho con una franja de betún arriba. */
function Cake({ bar, x, y, width, onClick, cursor }: { bar: BarId; x: number; y: number; width: number; onClick?: () => void; cursor?: string }) {
  return (
    <g onClick={onClick} style={{ cursor: cursor ?? 'default' }}>
      <rect x={x} y={y} width={width} height={HEIGHT} fill={COLORS[bar]} />
      <rect x={x} y={y} width={width} height={FROSTING_HEIGHT} fill={FROSTING[bar]} />
    </g>
  );
}

function Label({ y, children }: { y: number; children: string }) {
  return <text x={LEFT} y={y - 8} fill={LINE} fontSize="15" fontWeight="700">{children}</text>;
}

function Outline({ y }: { y: number }) {
  return <rect x={LEFT} y={y} width={WIDTH} height={HEIGHT} rx="10" fill="none" stroke={LINE} strokeWidth="2" />;
}

export default function ChocolateFlat({ state, onMove, onReturn }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clip = (row: keyof typeof ROWS) => `url(#choco-${row}-${id})`;

  function sourceBar(bar: BarId, title: string) {
    const y = ROWS[bar];
    const cut = state.cut[bar];
    const here = !state.moved.includes(bar);
    const movable = canMove(state, bar);
    const pieceWidth = WIDTH / cut;
    const halfPiece = Math.floor(widthOf(bar) / pieceWidth);
    return (
      <g>
        <Label y={y}>{title}</Label>
        <g clipPath={clip(bar)}>
          <rect x={LEFT} y={y} width={WIDTH} height={HEIGHT} fill={EMPTY} />
          {here && (
            <Cake
              bar={bar} x={LEFT} y={y} width={widthOf(bar)}
              onClick={movable ? () => onMove(bar) : undefined}
              cursor={movable ? 'pointer' : 'default'}
            />
          )}
          <CutLines parts={cut} y={y} />
        </g>
        <Outline y={y} />
        {!fits(bar, cut) && (
          <rect
            x={LEFT + halfPiece * pieceWidth} y={y - 3} width={pieceWidth} height={HEIGHT + 6} rx="6"
            fill="none" stroke={AMBER} strokeWidth="3" strokeOpacity="0.8"
          />
        )}
      </g>
    );
  }

  // Los chocolates de la bandeja se acomodan de izquierda a derecha en el orden en que llegaron.
  const segments = state.moved.map((bar, index) => ({
    bar,
    start: state.moved.slice(0, index).reduce((sum, previous) => sum + widthOf(previous), 0),
  }));
  // Si todo lo de abajo tiene el mismo corte, las divisiones recorren la barra completa
  // para que se puedan contar los pedazos llenos y los vacíos.
  const sharedCut = state.moved.length > 0 && state.moved.every(bar => state.cut[bar] === state.cut[state.moved[0]])
    ? state.cut[state.moved[0]]
    : null;

  return (
    <svg className="choco-flat" viewBox="0 0 480 312" width="100%" role="img" aria-label={describe(state)}>
      <defs>
        {(['a', 'b', 'tray'] as const).map(row => (
          <clipPath key={row} id={`choco-${row}-${id}`}>
            <rect x={LEFT} y={ROWS[row]} width={WIDTH} height={HEIGHT} rx="10" />
          </clipPath>
        ))}
      </defs>
      <rect width="480" height="312" rx="18" fill="#eff6f9" />
      {sourceBar('a', 'Pastel de chocolate')}
      {sourceBar('b', 'Pastel de fresa')}
      <Label y={ROWS.tray}>Charola</Label>
      <g clipPath={clip('tray')}>
        <rect x={LEFT} y={ROWS.tray} width={WIDTH} height={HEIGHT} fill={EMPTY} />
        {segments.map(({ bar, start }) => (
          <g key={bar}>
            <Cake bar={bar} x={LEFT + start} y={ROWS.tray} width={widthOf(bar)} onClick={() => onReturn(bar)} cursor="pointer" />
            {sharedCut === null && (
              // Cada chocolate conserva el tamaño de sus pedazos, contado desde donde empieza.
              <g transform={`translate(${start} 0)`}>
                <CutLines parts={state.cut[bar]} y={ROWS.tray} to={widthOf(bar)} />
              </g>
            )}
          </g>
        ))}
        {sharedCut !== null && <CutLines parts={sharedCut} y={ROWS.tray} />}
      </g>
      <Outline y={ROWS.tray} />
    </svg>
  );
}

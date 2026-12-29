import type { LengthInput } from '../../core/types';

const VIEW_W = 1000;
const VIEW_H = 350;
const MARGIN = 60;
const GROUND_Y = 310;

export function createLengthSvg(): string {
  return `
    <svg id="length-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" class="schema-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrow-len" viewBox="0 0 10 10" refX="10" refY="5"
                markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 Z" fill="var(--accent)"/>
        </marker>
      </defs>

      <line id="len-ground" x1="20" y1="${GROUND_Y}" x2="${VIEW_W - 20}" y2="${GROUND_Y}"
            stroke="var(--border)" stroke-width="1" stroke-dasharray="4 4"/>

      <line id="len-ext-front" stroke="var(--border)" stroke-width="1" stroke-dasharray="2 3"/>
      <line id="len-ext-rear" stroke="var(--border)" stroke-width="1" stroke-dasharray="2 3"/>

      <rect id="len-trailer" rx="6" ry="6"
            fill="var(--accent)" fill-opacity="0.15"
            stroke="var(--accent)" stroke-width="1.5"/>
      <text id="len-trailer-label" font-size="13" fill="var(--fg)" text-anchor="middle"
            font-weight="600"/>

      <rect id="len-tractor-chassis"
            fill="var(--border)" stroke="var(--fg-muted)" stroke-width="1"/>
      <path id="len-tractor-cab"
            fill="var(--accent)" fill-opacity="0.25"
            stroke="var(--accent)" stroke-width="1.5"/>

      <circle id="len-kingpin" r="5" fill="var(--danger-fg)" stroke="var(--danger-fg)" stroke-width="1"/>

      <g id="len-wheel-front">
        <circle r="20" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="8" fill="var(--fg-muted)"/>
      </g>
      <g id="len-wheel-rear-1">
        <circle r="20" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="8" fill="var(--fg-muted)"/>
      </g>
      <g id="len-wheel-rear-2">
        <circle r="20" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="8" fill="var(--fg-muted)"/>
      </g>
      <g id="len-wheel-trailer-1">
        <circle r="20" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="8" fill="var(--fg-muted)"/>
      </g>
      <g id="len-wheel-trailer-2">
        <circle r="20" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="8" fill="var(--fg-muted)"/>
      </g>
      <g id="len-wheel-trailer-3">
        <circle r="20" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="8" fill="var(--fg-muted)"/>
      </g>

      <line id="len-dim-line" stroke="var(--accent)" stroke-width="1.5"
            marker-start="url(#arrow-len)" marker-end="url(#arrow-len)"/>
      <text id="len-dim-text" font-size="14" font-weight="700" fill="var(--accent)"
            text-anchor="middle"/>
    </svg>
  `;
}

export function updateLengthSvg(input: LengthInput): void {
  const svg = document.getElementById('length-svg');
  if (!svg) return;

  const fo = input.frontOverhang;
  const tb = input.tractorBase;
  const tro = input.tractorRearOverhang;
  const fwo = input.fifthWheelOffset;
  const tlen = input.trailerLength;
  const tsb = input.trailerSetback;
  const tbase = input.trailerBase;

  const trailerRear = tlen - tsb - tbase;

  const allIds = [
    'len-trailer', 'len-trailer-label', 'len-tractor-chassis', 'len-tractor-cab',
    'len-kingpin', 'len-wheel-front', 'len-wheel-rear-1', 'len-wheel-rear-2',
    'len-wheel-trailer-1', 'len-wheel-trailer-2', 'len-wheel-trailer-3',
    'len-ext-front', 'len-ext-rear', 'len-dim-line', 'len-dim-text',
  ];

  if (tb <= 0 || tlen <= 0 || trailerRear < -0.01) {
    allIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.setAttribute('visibility', 'hidden');
    });
    return;
  }

  allIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('visibility', 'visible');
  });

  const xFrontAxle = fo;
  const xRearCenter = fo + tb;
  const xKingpin = fo + tb - fwo;
  const xTractorRear = fo + tb + tro;
  const xTrailerFront = xKingpin - tsb;
  const xTrailerRear = xTrailerFront + tlen;
  const xTrailerAxles = xKingpin + tbase;

  const minReal = Math.min(0, xTrailerFront);
  const maxReal = Math.max(xTractorRear, xTrailerRear);
  const span = maxReal - minReal;
  if (span <= 0) return;

  const scale = (VIEW_W - MARGIN * 2) / span;
  const originX = MARGIN - minReal * scale;
  const sx = (m: number): number => originX + m * scale;

  // Полуприцеп
  const trailerEl = document.getElementById('len-trailer')!;
  const trailerX = sx(xTrailerFront);
  const trailerW = tlen * scale;
  trailerEl.setAttribute('x', String(trailerX));
  trailerEl.setAttribute('y', '130');
  trailerEl.setAttribute('width', String(trailerW));
  trailerEl.setAttribute('height', '120');

  const trailerLabel = document.getElementById('len-trailer-label')!;
  trailerLabel.setAttribute('x', String(trailerX + trailerW / 2));
  trailerLabel.setAttribute('y', '175');
  trailerLabel.textContent = `Полуприцеп ${tlen.toFixed(2)} м`;

  // Рама тягача
  const chassisEl = document.getElementById('len-tractor-chassis')!;
  const chassisW = xTractorRear * scale;
  chassisEl.setAttribute('x', String(sx(0)));
  chassisEl.setAttribute('y', '250');
  chassisEl.setAttribute('width', String(chassisW));
  chassisEl.setAttribute('height', '20');

  // Кабина (прямоугольник со скосом спереди сверху)
  const cabEnd = Math.min(fo + 0.6, xTractorRear);
  const cabX0 = sx(0);
  const cabX1 = sx(cabEnd);
  const cabW = cabX1 - cabX0;
  const slope = Math.min(cabW * 0.2, 25);
  const cabPath = document.getElementById('len-tractor-cab')!;
  const d = `M ${cabX0} 250 L ${cabX0} 155 L ${cabX0 + slope} 140 L ${cabX1} 140 L ${cabX1} 250 Z`;
  cabPath.setAttribute('d', d);

  // Седло
  const kingpin = document.getElementById('len-kingpin')!;
  kingpin.setAttribute('cx', String(sx(xKingpin)));
  kingpin.setAttribute('cy', '250');

  // Колёса
  const setWheel = (id: string, xMeters: number): void => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('transform', `translate(${sx(xMeters)}, ${GROUND_Y - 5})`);
  };
  setWheel('len-wheel-front', xFrontAxle);
  setWheel('len-wheel-rear-1', xRearCenter - 0.65);
  setWheel('len-wheel-rear-2', xRearCenter + 0.65);
  setWheel('len-wheel-trailer-1', xTrailerAxles - 1.35);
  setWheel('len-wheel-trailer-2', xTrailerAxles);
  setWheel('len-wheel-trailer-3', xTrailerAxles + 1.35);

  // Выносные линии
  const extFront = document.getElementById('len-ext-front')!;
  extFront.setAttribute('x1', String(sx(minReal)));
  extFront.setAttribute('x2', String(sx(minReal)));
  extFront.setAttribute('y1', '30');
  extFront.setAttribute('y2', String(GROUND_Y));

  const extRear = document.getElementById('len-ext-rear')!;
  extRear.setAttribute('x1', String(sx(maxReal)));
  extRear.setAttribute('x2', String(sx(maxReal)));
  extRear.setAttribute('y1', '30');
  extRear.setAttribute('y2', String(GROUND_Y));

  // Размерная линия
  const dimLine = document.getElementById('len-dim-line')!;
  dimLine.setAttribute('x1', String(sx(minReal)));
  dimLine.setAttribute('x2', String(sx(maxReal)));
  dimLine.setAttribute('y1', '45');
  dimLine.setAttribute('y2', '45');

  const dimText = document.getElementById('len-dim-text')!;
  dimText.setAttribute('x', String((sx(minReal) + sx(maxReal)) / 2));
  dimText.setAttribute('y', '38');
  dimText.textContent = `${span.toFixed(2)} м`;
}

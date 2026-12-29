const VW = 1000, VH = 380;
const MX = 60;
const GY = 320;
const FY = 270;
const WR = 20;

export function createChassisSvg(): string {
  return `<svg id="chassis-svg" viewBox="0 0 ${VW} ${VH}" class="schema-svg" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="arr-c" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 Z" fill="var(--accent)"/>
      </marker>
    </defs>
    <line x1="20" y1="${GY}" x2="${VW - 20}" y2="${GY}" stroke="var(--border)" stroke-width="1" stroke-dasharray="4 4"/>
    <rect id="c-cargo" fill="var(--accent)" fill-opacity="0.15" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="5 3" rx="4"/>
    <path id="c-cab" fill="var(--accent)" fill-opacity="0.25" stroke="var(--accent)" stroke-width="1.5"/>
    <rect id="c-frame" y="${FY}" height="10" fill="var(--border)" stroke="var(--fg-muted)" stroke-width="1"/>
    <g id="c-front"><circle r="${WR}" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/><circle r="7" fill="var(--fg-muted)"/></g>
    <g id="c-rear"></g>

    <line id="c-d1" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-c)" marker-end="url(#arr-c)"/>
    <text id="c-t1" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>
    <line id="c-d3" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-c)" marker-end="url(#arr-c)"/>
    <text id="c-t3" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>
    <line id="c-d4" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-c)" marker-end="url(#arr-c)"/>
    <text id="c-t4" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>
    <line id="c-d7" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-c)" marker-end="url(#arr-c)"/>
    <text id="c-t7" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>

    <g class="callout-badge" data-form="chassis" data-field="front_overhang" id="c-b1">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">1</text>
    </g>
    <g class="callout-badge" data-form="chassis" data-field="rear_overhang" id="c-b3">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">3</text>
    </g>
    <g class="callout-badge" data-form="chassis" data-field="base" id="c-b4">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">4</text>
    </g>
    <g class="callout-badge" data-form="chassis" data-field="cargo_length" id="c-b7">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">7</text>
    </g>
  </svg>`;
}

export interface ChassisSvgParams {
  frontOverhang: number;
  rearOverhang: number;
  base: number;
  cargoLength: number;
  axles: Array<{ tires: string; distance: number }>;
}

export function updateChassisSvg(p: ChassisSvgParams): void {
  const { frontOverhang: fo, rearOverhang: ro, base, cargoLength: cl, axles } = p;
  if (base <= 0) return;

  const total = fo + base + ro;
  if (total <= 0) return;

  const scale = (VW - 2 * MX) / total;
  const px = (m: number): number => MX + m * scale;

  const xFrontAxle = fo;
  const xRearCenter = fo + base;
  const xCabEnd = Math.min(fo + 0.5, total);
  const xCargoEnd = Math.min(xCabEnd + cl, total);

  const rear = axles.slice(1);
  const N = rear.length;
  const avg = N > 1
    ? rear.slice(0, N - 1).reduce((s, a) => s + a.distance, 0) / (N - 1)
    : 0;
  const rearX: number[] = [];
  for (let i = 0; i < N; i++) {
    rearX.push(xRearCenter + (i - (N - 1) / 2) * avg);
  }

  setA('c-frame', 'x', String(px(0)));
  setA('c-frame', 'width', String(px(total) - px(0)));

  const cab = document.getElementById('c-cab');
  if (cab) {
    const x0 = px(0);
    const x1 = px(xCabEnd);
    const slope = Math.min((x1 - x0) * 0.2, 18);
    const topY = 130;
    cab.setAttribute('d',
      `M ${x0} ${FY} L ${x0} ${topY + slope} L ${x0 + slope} ${topY} L ${x1} ${topY} L ${x1} ${FY} Z`
    );
  }

  setA('c-cargo', 'x', String(px(xCabEnd)));
  setA('c-cargo', 'y', '150');
  setA('c-cargo', 'width', String(Math.max(0, px(xCargoEnd) - px(xCabEnd))));
  setA('c-cargo', 'height', String(FY - 150));

  setTransform('c-front', px(xFrontAxle), GY - WR);

  const rearEl = document.getElementById('c-rear');
  if (rearEl) {
    rearEl.innerHTML = rearX.map(x => `
      <g transform="translate(${px(x)}, ${GY - WR})">
        <circle r="${WR}" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="7" fill="var(--fg-muted)"/>
      </g>`).join('');
  }

  drawDim('c-d1', 'c-t1', 'c-b1', px(0), px(xFrontAxle), 40, `${fo.toFixed(2)} м`);
  drawDim('c-d3', 'c-t3', 'c-b3', px(xRearCenter), px(total), 40, `${ro.toFixed(2)} м`);
  drawDim('c-d4', 'c-t4', 'c-b4', px(xFrontAxle), px(xRearCenter), 70, `${base.toFixed(2)} м`);
  drawDim('c-d7', 'c-t7', 'c-b7', px(xCabEnd), px(xCargoEnd), 100, `${cl.toFixed(2)} м`);
}

function setA(id: string, attr: string, v: string): void {
  document.getElementById(id)?.setAttribute(attr, v);
}
function setTransform(id: string, x: number, y: number): void {
  document.getElementById(id)?.setAttribute('transform', `translate(${x}, ${y})`);
}
function drawDim(lineId: string, textId: string, badgeId: string,
                 x1: number, x2: number, y: number, label: string): void {
  setA(lineId, 'x1', String(x1));
  setA(lineId, 'x2', String(x2));
  setA(lineId, 'y1', String(y));
  setA(lineId, 'y2', String(y));
  setA(textId, 'x', String((x1 + x2) / 2));
  setA(textId, 'y', String(y + 15));
  const text = document.getElementById(textId);
  if (text) text.textContent = label;
  const badge = document.getElementById(badgeId);
  if (badge) badge.setAttribute('transform', `translate(${(x1 + x2) / 2}, ${y - 18})`);
}

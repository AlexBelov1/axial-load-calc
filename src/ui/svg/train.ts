const VW = 1000, VH = 380;
const MX = 60;
const GY = 320;
const FY = 270;
const WR = 18;

export function createTrainSvg(): string {
  return `<svg id="train-svg" viewBox="0 0 ${VW} ${VH}" class="schema-svg" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="arr-t" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 Z" fill="var(--accent)"/>
      </marker>
    </defs>
    <line x1="20" y1="${GY}" x2="${VW - 20}" y2="${GY}" stroke="var(--border)" stroke-width="1" stroke-dasharray="4 4"/>
    <rect id="t-trailer-body" rx="6" ry="6" fill="var(--accent)" fill-opacity="0.15" stroke="var(--accent)" stroke-width="1.5"/>
    <text id="t-trailer-label" font-size="13" fill="var(--accent)" text-anchor="middle" font-weight="600">Полуприцеп</text>
    <path id="t-cab" fill="var(--accent)" fill-opacity="0.25" stroke="var(--accent)" stroke-width="1.5"/>
    <rect id="t-frame" y="${FY}" height="10" fill="var(--border)" stroke="var(--fg-muted)" stroke-width="1"/>
    <circle id="t-kingpin" r="5" fill="var(--danger-fg)" stroke="var(--danger-fg)"/>
    <g id="t-front"><circle r="${WR}" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/><circle r="6" fill="var(--fg-muted)"/></g>
    <g id="t-drive"></g>
    <g id="t-trailer-axles"></g>

    <line id="t-d1" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-t)" marker-end="url(#arr-t)"/>
    <text id="t-t1" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>
    <line id="t-d3" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-t)" marker-end="url(#arr-t)"/>
    <text id="t-t3" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>
    <line id="t-d6" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-t)" marker-end="url(#arr-t)"/>
    <text id="t-t6" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>
    <line id="t-d8" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-t)" marker-end="url(#arr-t)"/>
    <text id="t-t8" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>
    <line id="t-d11" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-t)" marker-end="url(#arr-t)"/>
    <text id="t-t11" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>
    <line id="t-d12" stroke="var(--accent)" stroke-width="1.5" marker-start="url(#arr-t)" marker-end="url(#arr-t)"/>
    <text id="t-t12" font-size="11" fill="var(--fg-muted)" text-anchor="middle"/>

    <g class="callout-badge" data-form="train" data-field="tractor_front_overhang" id="t-b1">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">1</text>
    </g>
    <g class="callout-badge" data-form="train" data-field="tractor_base" id="t-b3">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">3</text>
    </g>
    <g class="callout-badge" data-form="train" data-field="tractor_rear_overhang" id="t-b6">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">6</text>
    </g>
    <g class="callout-badge" data-form="train" data-field="fifth_wheel_offset" id="t-b7">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">7</text>
    </g>
    <g class="callout-badge" data-form="train" data-field="trailer_base" id="t-b8">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">8</text>
    </g>
    <g class="callout-badge" data-form="train" data-field="trailer_rear_overhang" id="t-b11">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">11</text>
    </g>
    <g class="callout-badge" data-form="train" data-field="trailer_length" id="t-b12">
      <circle r="10" fill="var(--accent)"/><text text-anchor="middle" dy="3" fill="var(--bg)" font-weight="700" font-size="11">12</text>
    </g>
  </svg>`;
}

export interface TrainSvgParams {
  tractorFrontOverhang: number;
  tractorBase: number;
  tractorRearOverhang: number;
  fifthWheelOffset: number;
  trailerBase: number;
  trailerRearOverhang: number;
  trailerLength: number;
  tractorAxles: Array<{ tires: string; distance: number }>;
  trailerAxles: Array<{ tires: string; distance: number }>;
}

export function updateTrainSvg(p: TrainSvgParams): void {
  const {
    tractorFrontOverhang: fo,
    tractorBase: tb,
    tractorRearOverhang: tro,
    fifthWheelOffset: fwo,
    trailerBase: tbase,
    trailerRearOverhang: trRear,
    trailerLength: tlen,
    tractorAxles,
    trailerAxles,
  } = p;

  if (tb <= 0 || tbase <= 0 || tlen <= 0) return;

  const setback = tlen - tbase - trRear;
  const xFrontAxle = fo;
  const xRearCenter = fo + tb;
  const xTractorRear = xRearCenter + tro;
  const xKingpin = xRearCenter - fwo;
  const xTrailerFront = xKingpin - setback;
  const xTrailerRear = xTrailerFront + tlen;
  const xTrailerAxles = xKingpin + tbase;

  const minX = Math.min(0, xTrailerFront);
  const maxX = Math.max(xTractorRear, xTrailerRear);
  const span = maxX - minX;
  if (span <= 0) return;

  const scale = (VW - 2 * MX) / span;
  const px = (m: number): number => MX + (m - minX) * scale;

  setA('t-frame', 'x', String(px(0)));
  setA('t-frame', 'width', String(px(xTractorRear) - px(0)));

  const cab = document.getElementById('t-cab');
  if (cab) {
    const x0 = px(0);
    const x1 = px(Math.min(fo + 0.5, xTractorRear));
    const slope = Math.min((x1 - x0) * 0.2, 18);
    const topY = 130;
    cab.setAttribute('d',
      `M ${x0} ${FY} L ${x0} ${topY + slope} L ${x0 + slope} ${topY} L ${x1} ${topY} L ${x1} ${FY} Z`
    );
  }

  setA('t-trailer-body', 'x', String(px(xTrailerFront)));
  setA('t-trailer-body', 'y', '130');
  setA('t-trailer-body', 'width', String(px(xTrailerRear) - px(xTrailerFront)));
  setA('t-trailer-body', 'height', String(FY - 130));

  setA('t-trailer-label', 'x', String((px(xTrailerFront) + px(xTrailerRear)) / 2));
  setA('t-trailer-label', 'y', String((130 + FY) / 2));

  setA('t-kingpin', 'cx', String(px(xKingpin)));
  setA('t-kingpin', 'cy', String(FY));

  setTransform('t-front', px(xFrontAxle), GY - WR);

  const drive = tractorAxles.slice(1);
  const Nd = drive.length;
  const avgD = Nd > 1
    ? drive.slice(0, Nd - 1).reduce((s, a) => s + a.distance, 0) / (Nd - 1)
    : 0;
  const driveX: number[] = [];
  for (let i = 0; i < Nd; i++) {
    driveX.push(xRearCenter + (i - (Nd - 1) / 2) * avgD);
  }
  const driveEl = document.getElementById('t-drive');
  if (driveEl) {
    driveEl.innerHTML = driveX.map(x => `
      <g transform="translate(${px(x)}, ${GY - WR})">
        <circle r="${WR}" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="6" fill="var(--fg-muted)"/>
      </g>`).join('');
  }

  const Nt = trailerAxles.length;
  const avgT = Nt > 1
    ? trailerAxles.slice(0, Nt - 1).reduce((s, a) => s + a.distance, 0) / (Nt - 1)
    : 0;
  const trailerX: number[] = [];
  for (let i = 0; i < Nt; i++) {
    trailerX.push(xTrailerAxles + (i - (Nt - 1) / 2) * avgT);
  }
  const trailerEl = document.getElementById('t-trailer-axles');
  if (trailerEl) {
    trailerEl.innerHTML = trailerX.map(x => `
      <g transform="translate(${px(x)}, ${GY - WR})">
        <circle r="${WR}" fill="var(--bg-elev)" stroke="var(--fg-muted)" stroke-width="2"/>
        <circle r="6" fill="var(--fg-muted)"/>
      </g>`).join('');
  }

  drawDim('t-d1', 't-t1', 't-b1', px(0), px(xFrontAxle), 40, `${fo.toFixed(2)} м`);
  drawDim('t-d3', 't-t3', 't-b3', px(xFrontAxle), px(xRearCenter), 40, `${tb.toFixed(2)} м`);
  drawDim('t-d6', 't-t6', 't-b6', px(xRearCenter), px(xTractorRear), 40, `${tro.toFixed(2)} м`);
  drawDim('t-d8', 't-t8', 't-b8', px(xKingpin), px(xTrailerAxles), 70, `${tbase.toFixed(2)} м`);
  drawDim('t-d11', 't-t11', 't-b11', px(xTrailerAxles), px(xTrailerRear), 100, `${trRear.toFixed(2)} м`);
  drawDim('t-d12', 't-t12', 't-b12', px(xTrailerFront), px(xTrailerRear), 130, `${tlen.toFixed(2)} м`);

  const b7 = document.getElementById('t-b7');
  if (b7) b7.setAttribute('transform', `translate(${px(xKingpin)}, ${FY - 30})`);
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

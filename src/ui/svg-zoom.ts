const STEPS = [50, 75, 100, 125, 150, 200, 250, 300] as const;
const MIN = 50;
const MAX = 300;

export interface SvgZoomOptions {
  tabKey: 'chassis' | 'train' | 'length';
}

export function initSvgZoom(wrap: HTMLElement, opts: SvgZoomOptions): void {
  const scroll = wrap.querySelector<HTMLElement>('.schema-scroll');
  const svg = wrap.querySelector<SVGSVGElement>('svg');
  const valueEl = wrap.querySelector<HTMLElement>('.zoom-value');
  if (!scroll || !svg) return;

  const KEY = `axialcalc.svgzoom.${opts.tabKey}`;

  function readZoom(): number {
    try {
      const v = parseInt(localStorage.getItem(KEY) || '100', 10);
      return STEPS.includes(v as typeof STEPS[number]) ? v : 100;
    } catch {
      return 100;
    }
  }
  function writeZoom(v: number): void {
    try { localStorage.setItem(KEY, String(v)); } catch {}
  }

  let zoom = readZoom();

  function apply(): void {
    svg.style.width = `${zoom}%`;
    if (valueEl) valueEl.textContent = `${zoom}%`;
  }

  function step(dir: -1 | 1): void {
    const idx = STEPS.indexOf(zoom as typeof STEPS[number]);
    const nextIdx = Math.max(0, Math.min(STEPS.length - 1, (idx === -1 ? 2 : idx) + dir));
    zoom = STEPS[nextIdx];
    apply();
    writeZoom(zoom);
  }

  function reset(): void {
    zoom = 100;
    apply();
    writeZoom(zoom);
    scroll.scrollLeft = 0;
    scroll.scrollTop = 0;
  }

  // Кнопки
  wrap.addEventListener('click', e => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-zoom]');
    if (!btn) return;
    const a = btn.dataset.zoom;
    if (a === 'in') step(1);
    else if (a === 'out') step(-1);
    else if (a === 'reset') reset();
  });

  // Pinch-zoom (двумя пальцами)
  let pinchStartDist = 0;
  let pinchStartZoom = 0;
  let pinching = false;

  function dist(a: Touch, b: Touch): number {
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  scroll.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      pinching = true;
      pinchStartDist = dist(e.touches[0], e.touches[1]);
      pinchStartZoom = zoom;
      lastTapTime = 0;
    }
  }, { passive: true });

  scroll.addEventListener('touchmove', e => {
    if (!pinching || e.touches.length !== 2) return;
    e.preventDefault();
    const d = dist(e.touches[0], e.touches[1]);
    const ratio = d / pinchStartDist;
    const target = Math.max(MIN, Math.min(MAX, pinchStartZoom * ratio));
    const nearest = STEPS.reduce(
      (a, b) => Math.abs(b - target) < Math.abs(a - target) ? b : a,
      100
    );
    if (nearest !== zoom) {
      zoom = nearest;
      apply();
    }
  }, { passive: false });

  // Двойной тап → зум (но не на бейджах — там клик фокусирует поле)
  let lastTapTime = 0;
  let lastTapX = 0;
  let lastTapY = 0;

  scroll.addEventListener('touchend', e => {
    if (pinching) {
      if (e.touches.length === 0) {
        pinching = false;
        writeZoom(zoom);
      }
      return;
    }
    if (e.changedTouches.length !== 1) return;

    const touch = e.changedTouches[0];
    const target = e.target as Element | null;
    const onBadge = !!(target && target.closest && target.closest('.callout-badge'));

    const now = Date.now();
    const isDouble = now - lastTapTime < 300
      && Math.abs(touch.clientX - lastTapX) < 30
      && Math.abs(touch.clientY - lastTapY) < 30;

    if (isDouble && !onBadge) {
      if (zoom >= 200) reset();
      else step(1);
      lastTapTime = 0;
    } else {
      lastTapTime = onBadge ? 0 : now;
      lastTapX = touch.clientX;
      lastTapY = touch.clientY;
    }
  });

  apply();
}

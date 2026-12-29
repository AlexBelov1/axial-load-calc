const KEY = 'axialcalc.scale.v1';

const STEPS = [80, 90, 100, 110, 120, 130, 140] as const;
type Step = typeof STEPS[number];

function readStored(): number {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return 100;
    const n = parseInt(raw, 10);
    return STEPS.includes(n as Step) ? n : 100;
  } catch {
    return 100;
  }
}

function writeStored(percent: number): void {
  try {
    localStorage.setItem(KEY, String(percent));
  } catch {}
}

function apply(percent: number): void {
  // Масштабируем всё через font-size на <html> + переводим базовый rem.
  // Но т.к. в CSS всё в px, используем zoom на body — поддерживается в Chrome/Edge/Safari,
  // Firefox с 126 версии. Работает предсказуемо в PWA standalone на Android.
  document.documentElement.style.setProperty('--ui-scale', String(percent / 100));
  const label = document.getElementById('scale-value');
  if (label) label.textContent = `${percent}%`;
}

function current(): number {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--ui-scale');
  const n = parseFloat(v);
  return isFinite(n) ? Math.round(n * 100) : 100;
}

function step(dir: -1 | 1): void {
  const cur = current();
  const idx = STEPS.indexOf(cur as Step);
  const nextIdx = Math.max(0, Math.min(STEPS.length - 1, (idx === -1 ? 2 : idx) + dir));
  const next = STEPS[nextIdx];
  apply(next);
  writeStored(next);
}

export function initScale(): void {
  const start = readStored();
  apply(start);

  document.addEventListener('click', e => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.scale-btn');
    if (!btn) return;
    const action = btn.dataset.scale;
    if (action === 'inc') step(1);
    else if (action === 'dec') step(-1);
    else if (action === 'reset') {
      apply(100);
      writeStored(100);
    }
  });
}

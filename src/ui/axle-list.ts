import { axleState, getAxleContainerId, type AxlePart } from './state';

export function renderAxleList(part: AxlePart, onChange: () => void): void {
  const container = document.getElementById(getAxleContainerId(part));
  if (!container) return;

  const axles = axleState[part];
  container.innerHTML = '';

  axles.forEach((axle, idx) => {
    const row = document.createElement('div');
    row.className = 'axle-row';

    const isLast = idx === axles.length - 1;
    const isFirst = idx === 0;
    const distanceDisabled = isLast || (isFirst && part !== 'trailer');
    const distanceLabel = (isFirst && part !== 'trailer')
      ? '— (по базе)'
      : isLast
        ? '—'
        : 'До след. оси, м';

    row.innerHTML = `
      <div class="idx">${idx + 1}</div>
      <div class="field">
        <label>Ошиновка</label>
        <select data-axle-part="${part}" data-axle-idx="${idx}" data-axle-field="tires">
          <option value="single"${axle.tires === 'single' ? ' selected' : ''}>Односкатные</option>
          <option value="dual"${axle.tires === 'dual' ? ' selected' : ''}>Двускатные</option>
        </select>
      </div>
      <div class="field">
        <label>${distanceLabel}</label>
        <input type="number" step="0.01" min="0"
          value="${distanceDisabled ? 0 : axle.distance}"
          data-axle-part="${part}" data-axle-idx="${idx}" data-axle-field="distance"
          ${distanceDisabled ? 'disabled' : ''}>
      </div>
      <button type="button" class="btn-remove-axle"
        data-remove-axle="${part}" data-axle-idx="${idx}"
        title="Удалить ось">×</button>
    `;
    container.appendChild(row);
  });

  container.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-axle-field]').forEach(el => {
    el.addEventListener('input', () => {
      const idx = Number(el.dataset.axleIdx);
      const field = el.dataset.axleField as 'tires' | 'distance';
      if (field === 'distance') {
        axleState[part][idx].distance = parseFloat(el.value) || 0;
      } else {
        axleState[part][idx].tires = el.value as 'single' | 'dual';
      }
      onChange();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-remove-axle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.axleIdx);
      if (axleState[part].length > 1) {
        axleState[part].splice(idx, 1);
        axleState[part][axleState[part].length - 1].distance = 0;
        renderAxleList(part, onChange);
        onChange();
      }
    });
  });
}

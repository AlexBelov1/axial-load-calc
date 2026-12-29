import { calcChassis } from '../core/calc-chassis';
import { renderAxleList } from './axle-list';
import { renderChassisForm, readChassisInput } from './forms/chassis';
import { renderChassisResults } from './results/chassis';
import { markStale, clearStale } from './stale';
import { axleState } from './state';

export function mountChassisTab(): void {
  const panel = document.getElementById('tab-chassis');
  if (!panel) return;

  panel.innerHTML = `
    <h2>Шасси (одиночное ТС)</h2>
    <p class="hint">Оси добавляются и удаляются кнопками. Группы сближенных осей определяются по расстоянию ≤ 2,5 м.</p>
    <div id="chassis-form-container"></div>
    <div class="actions">
      <button type="button" class="btn-recalc" data-form="chassis">Пересчитать</button>
      <span class="stale-hint" id="stale-hint-form-chassis">Данные изменились — нажмите «Пересчитать»</span>
    </div>
    <div id="results-form-chassis" class="results"></div>
  `;

  const formContainer = document.getElementById('chassis-form-container')!;
  renderChassisForm(formContainer);

  const resultsEl = document.getElementById('results-form-chassis')!;

  const recalc = (): void => {
    const input = readChassisInput();
    const result = calcChassis(input);
    renderChassisResults(resultsEl, result);
    clearStale('form-chassis');
  };

  renderAxleList('chassis', () => markStale('form-chassis'));

  formContainer.addEventListener('input', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    markStale('form-chassis');
  });

  formContainer.addEventListener('change', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    if ((t as HTMLInputElement).name === 'calc_mode') {
      recalc();
      return;
    }
    markStale('form-chassis');
  });

  formContainer.addEventListener('click', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-add-axle="chassis"]')) {
      axleState.chassis.push({ tires: 'dual', distance: 0 });
      renderAxleList('chassis', () => markStale('form-chassis'));
      markStale('form-chassis');
    }
  });

  panel.querySelector<HTMLButtonElement>('.btn-recalc')
    ?.addEventListener('click', recalc);

  recalc();
}

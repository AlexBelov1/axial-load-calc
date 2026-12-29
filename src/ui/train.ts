import { calcTrain } from '../core/calc-train';
import { renderAxleList } from './axle-list';
import { renderTrainForm, readTrainInput } from './forms/train';
import { renderTrainResults } from './results/train';
import { markStale, clearStale } from './stale';
import { axleState } from './state';

export function mountTrainTab(): void {
  const panel = document.getElementById('tab-train');
  if (!panel) return;

  panel.innerHTML = `
    <h2>Тягач + полуприцеп</h2>
    <p class="hint">Оси добавляются и удаляются кнопками. Группы сближенных осей определяются по расстоянию ≤ 2,5 м.</p>
    <div id="train-form-container"></div>
    <div class="actions">
      <button type="button" class="btn-recalc" data-form="train">Пересчитать</button>
      <span class="stale-hint" id="stale-hint-form-train">Данные изменились — нажмите «Пересчитать»</span>
    </div>
    <div id="results-form-train" class="results"></div>
  `;

  const formContainer = document.getElementById('train-form-container')!;
  renderTrainForm(formContainer);

  const resultsEl = document.getElementById('results-form-train')!;

  const recalc = (): void => {
    const input = readTrainInput();
    const result = calcTrain(input);
    renderTrainResults(resultsEl, result);
    clearStale('form-train');
  };

  renderAxleList('tractor', () => markStale('form-train'));
  renderAxleList('trailer', () => markStale('form-train'));

  formContainer.addEventListener('input', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    markStale('form-train');
  });

  formContainer.addEventListener('change', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    if ((t as HTMLInputElement).name === 'calc_mode') {
      recalc();
      return;
    }
    markStale('form-train');
  });

  formContainer.addEventListener('click', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-add-axle="tractor"]')) {
      axleState.tractor.push({ tires: 'dual', distance: 0 });
      renderAxleList('tractor', () => markStale('form-train'));
      markStale('form-train');
    }
    if (t.matches('[data-add-axle="trailer"]')) {
      axleState.trailer.push({ tires: 'single', distance: 0 });
      renderAxleList('trailer', () => markStale('form-train'));
      markStale('form-train');
    }
  });

  panel.querySelector<HTMLButtonElement>('.btn-recalc')
    ?.addEventListener('click', recalc);

  recalc();
}

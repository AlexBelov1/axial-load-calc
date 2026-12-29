import { calcTrain } from '../core/calc-train';
import { renderAxleList } from './axle-list';
import { renderTrainForm, readTrainInput } from './forms/train';
import { renderTrainResults } from './results/train';
import { createTrainSvg, updateTrainSvg } from './svg/train';
import { markStale, clearStale } from './stale';
import { axleState } from './state';

export function mountTrainTab(): void {
  const panel = document.getElementById('tab-train');
  if (!panel) return;

  panel.innerHTML = `
    <h2>Тягач + полуприцеп</h2>
    <p class="hint">Оси добавляются и удаляются кнопками. Группы сближенных осей определяются по расстоянию ≤ 2,5 м.</p>
    <div class="schema-wrap" id="train-svg-wrap">${createTrainSvg()}</div>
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

  const refreshSvg = (): void => {
    const input = readTrainInput();
    const tlen = input.trailerBase + input.trailerAxleLimitTech > 0
      ? (document.querySelector<HTMLInputElement>('#form-train [name="trailer_length"]')?.value || '13.6')
      : '13.6';
    const trRear = document.querySelector<HTMLInputElement>('#form-train [name="trailer_rear_overhang"]')?.value || '3.5';
    updateTrainSvg({
      tractorFrontOverhang: input.tractorBase > 0
        ? parseFloat((document.querySelector<HTMLInputElement>('#form-train [name="tractor_front_overhang"]')?.value || '1.4'))
        : 1.4,
      tractorBase: input.tractorBase,
      tractorRearOverhang: parseFloat((document.querySelector<HTMLInputElement>('#form-train [name="tractor_rear_overhang"]')?.value || '1.5')),
      fifthWheelOffset: input.fifthWheelOffset,
      trailerBase: input.trailerBase,
      trailerRearOverhang: parseFloat(trRear),
      trailerLength: parseFloat(tlen),
      tractorAxles: axleState.tractor,
      trailerAxles: axleState.trailer,
    });
  };

  const recalc = (): void => {
    refreshSvg();
    renderTrainResults(resultsEl, calcTrain(readTrainInput()));
    clearStale('form-train');
  };

  const onAxleChange = (): void => {
    refreshSvg();
    markStale('form-train');
  };

  renderAxleList('tractor', onAxleChange);
  renderAxleList('trailer', onAxleChange);
  refreshSvg();

  formContainer.addEventListener('input', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    const name = (t as HTMLInputElement).name;
    if ([
      'tractor_front_overhang', 'tractor_base', 'tractor_rear_overhang',
      'fifth_wheel_offset', 'trailer_base', 'trailer_rear_overhang', 'trailer_length',
    ].includes(name)) {
      refreshSvg();
    }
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
      renderAxleList('tractor', onAxleChange);
      refreshSvg();
      markStale('form-train');
    }
    if (t.matches('[data-add-axle="trailer"]')) {
      axleState.trailer.push({ tires: 'single', distance: 0 });
      renderAxleList('trailer', onAxleChange);
      refreshSvg();
      markStale('form-train');
    }
  });

  panel.addEventListener('click', e => {
    const target = e.target as Element;
    const badge = target.closest('.callout-badge') as Element | null;
    if (!badge) return;
    const field = badge.getAttribute('data-field');
    if (!field) return;
    const input = panel.querySelector<HTMLInputElement>(`[name="${field}"]`);
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  formContainer.addEventListener('focusin', e => {
    const t = e.target as HTMLInputElement;
    if (!t.name) return;
    const badge = panel.querySelector(`.callout-badge[data-field="${t.name}"]`);
    if (badge) badge.classList.add('active');
  });
  formContainer.addEventListener('focusout', e => {
    const t = e.target as HTMLInputElement;
    if (!t.name) return;
    const badge = panel.querySelector(`.callout-badge[data-field="${t.name}"]`);
    if (badge) badge.classList.remove('active');
  });

  panel.querySelector<HTMLButtonElement>('.btn-recalc')
    ?.addEventListener('click', recalc);

  recalc();
}

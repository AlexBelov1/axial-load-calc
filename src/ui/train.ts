import { initSvgZoom } from './svg-zoom';
import { calcTrain } from '../core/calc-train';
import { computeMaxCargoTrain } from '../core/max-cargo';
import { renderAxleList } from './axle-list';
import { renderTrainForm, readTrainInput } from './forms/train';
import { renderTrainResults } from './results/train';
import { createTrainSvg, updateTrainSvg } from './svg/train';
import { markStale, clearStale } from './stale';
import { axleState } from './state';
import {
  refreshVehicleList, handleDbAction, applySelectedVehicle, handleCsvUpload
} from '../storage/vehicle-db';
import { downloadJSON } from '../storage/csv';
import {
  captureDefaults, saveFormStateDebounced, restoreFormState, resetFormState
} from '../storage/form-state';

export function mountTrainTab(): void {
  const panel = document.getElementById('tab-train');
  if (!panel) return;

  panel.innerHTML = `
    <h2>Тягач + полуприцеп</h2>
    <p class="hint">Оси добавляются и удаляются кнопками. Группы сближенных осей определяются по расстоянию ≤ 2,5 м.</p>
    <div class="schema-wrap" id="train-svg-wrap">
  <div class="schema-toolbar">
    <button type="button" class="zoom-btn" data-zoom="out" aria-label="Уменьшить схему">−</button>
    <span class="zoom-value">100%</span>
    <button type="button" class="zoom-btn" data-zoom="in" aria-label="Увеличить схему">+</button>
    <button type="button" class="zoom-btn" data-zoom="reset" aria-label="Сбросить масштаб" title="Сброс">⟲</button>
  </div>
  <div class="schema-scroll">${createTrainSvg()}</div>
</div>
    <div id="train-form-container"></div>
    <div class="actions">
      <button type="button" class="btn-recalc" data-form="train">Пересчитать</button>
      <button type="button" class="btn-max" data-action="max-cargo">Максимальный груз</button>
      <button type="button" class="btn-export" data-action="export">Скачать JSON</button>
      <button type="button" class="btn-reset" data-action="reset">Сбросить</button>
      <span class="stale-hint" id="stale-hint-form-train">Данные изменились — нажмите «Пересчитать»</span>
    </div>
    <div id="results-form-train" class="results"></div>
  `;

  const formContainer = document.getElementById('train-form-container')!;
  renderTrainForm(formContainer);
  captureDefaults('train', 'form-train');
  restoreFormState('train', 'form-train');

  const resultsEl = document.getElementById('results-form-train')!;

  const refreshSvg = (): void => {
    const input = readTrainInput();
    const domValue = (name: string, def: string): number => {
      const el = document.querySelector<HTMLInputElement>(`#form-train [name="${name}"]`);
      const v = el ? parseFloat(el.value) : NaN;
      return isFinite(v) ? v : parseFloat(def);
    };
    updateTrainSvg({
      tractorFrontOverhang: domValue('tractor_front_overhang', '1.4'),
      tractorBase: input.tractorBase,
      tractorRearOverhang: domValue('tractor_rear_overhang', '1.5'),
      fifthWheelOffset: input.fifthWheelOffset,
      trailerBase: input.trailerBase,
      trailerRearOverhang: domValue('trailer_rear_overhang', '3.5'),
      trailerLength: domValue('trailer_length', '13.6'),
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
    saveFormStateDebounced('train', 'form-train');
  };

  renderAxleList('tractor', onAxleChange);
renderAxleList('trailer', onAxleChange);
refreshVehicleList('form-train');
refreshSvg();

const svgWrap = document.getElementById('train-svg-wrap');
if (svgWrap) initSvgZoom(svgWrap, { tabKey: 'train' });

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
    saveFormStateDebounced('train', 'form-train');
  });

  formContainer.addEventListener('change', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    if ((t as HTMLInputElement).name === 'calc_mode') {
      recalc();
      saveFormStateDebounced('train', 'form-train');
      return;
    }
    if ((t as HTMLSelectElement).name === 'vehicle_list') {
      applySelectedVehicle('form-train', () => {
        renderAxleList('tractor', onAxleChange);
        renderAxleList('trailer', onAxleChange);
        refreshSvg();
        recalc();
        saveFormStateDebounced('train', 'form-train');
      });
      return;
    }
    markStale('form-train');
    saveFormStateDebounced('train', 'form-train');
  });

  formContainer.addEventListener('click', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-add-axle="tractor"]')) {
      axleState.tractor.push({ tires: 'dual', distance: 0 });
      renderAxleList('tractor', onAxleChange);
      refreshSvg();
      markStale('form-train');
      saveFormStateDebounced('train', 'form-train');
    }
    if (t.matches('[data-add-axle="trailer"]')) {
      axleState.trailer.push({ tires: 'single', distance: 0 });
      renderAxleList('trailer', onAxleChange);
      refreshSvg();
      markStale('form-train');
      saveFormStateDebounced('train', 'form-train');
    }
    const dbBtn = t.closest<HTMLElement>('[data-db-action]');
    if (dbBtn) {
      const action = dbBtn.dataset.dbAction!;
      const fileInput = formContainer.querySelector<HTMLInputElement>('[data-db-file]');
      handleDbAction('form-train', action, fileInput, recalc);
    }
  });

  formContainer.addEventListener('change', async e => {
    const t = e.target as HTMLInputElement;
    if (t.matches('[data-db-file]') && t.files?.length) {
      await handleCsvUpload('form-train', t.files[0]);
      t.value = '';
    }
  });

  panel.addEventListener('click', e => {
    const target = e.target as Element;
    const badge = target.closest('.callout-badge') as Element | null;
    if (badge) {
      const field = badge.getAttribute('data-field');
      if (field) {
        const input = panel.querySelector<HTMLInputElement>(`[name="${field}"]`);
        if (input) { input.focus(); input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      }
      return;
    }
    const actionBtn = target.closest<HTMLElement>('[data-action]');
    if (!actionBtn) return;
    if (actionBtn.dataset.action === 'max-cargo') {
      const input = readTrainInput();
      const maxP = computeMaxCargoTrain(input);
      const field = document.querySelector<HTMLInputElement>('#form-train [name="cargo_mass"]');
      if (field) field.value = String(maxP);
      saveFormStateDebounced('train', 'form-train');
      recalc();
    }
    if (actionBtn.dataset.action === 'export') {
      const input = readTrainInput();
      const result = calcTrain(input);
      downloadJSON('train-result.json', { input, result, at: new Date().toISOString() });
    }
    if (actionBtn.dataset.action === 'reset') {
      if (!confirm('Сбросить все значения к дефолтным?')) return;
      resetFormState('train', 'form-train');
      renderAxleList('tractor', onAxleChange);
      renderAxleList('trailer', onAxleChange);
      refreshSvg();
      recalc();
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

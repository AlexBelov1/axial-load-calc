import { calcChassis } from '../core/calc-chassis';
import { computeMaxCargoChassis } from '../core/max-cargo';
import { renderAxleList } from './axle-list';
import { renderChassisForm, readChassisInput } from './forms/chassis';
import { renderChassisResults } from './results/chassis';
import { createChassisSvg, updateChassisSvg } from './svg/chassis';
import { markStale, clearStale } from './stale';
import { axleState } from './state';
import {
  refreshVehicleList, handleDbAction, applySelectedVehicle, handleCsvUpload
} from '../storage/vehicle-db';
import { downloadJSON } from '../storage/csv';
import {
  captureDefaults, saveFormStateDebounced, restoreFormState, resetFormState
} from '../storage/form-state';
import { initSvgZoom } from './svg-zoom';

export function mountChassisTab(): void {
  const panel = document.getElementById('tab-chassis');
  if (!panel) return;

  panel.innerHTML = `
    <h2>Шасси (одиночное ТС)</h2>
    <p class="hint">Оси добавляются и удаляются кнопками. Группы сближенных осей определяются по расстоянию ≤ 2,5 м.</p>
    <div class="schema-wrap" id="chassis-svg-wrap">
  <div class="schema-toolbar">
    <button type="button" class="zoom-btn" data-zoom="out" aria-label="Уменьшить схему">−</button>
    <span class="zoom-value">100%</span>
    <button type="button" class="zoom-btn" data-zoom="in" aria-label="Увеличить схему">+</button>
    <button type="button" class="zoom-btn" data-zoom="reset" aria-label="Сбросить масштаб" title="Сброс">⟲</button>
  </div>
  <div class="schema-scroll">${createChassisSvg()}</div>
</div>
    <div id="chassis-form-container"></div>
    <div class="actions">
      <button type="button" class="btn-recalc" data-form="chassis">Пересчитать</button>
      <button type="button" class="btn-max" data-action="max-cargo">Максимальный груз</button>
      <button type="button" class="btn-export" data-action="export">Скачать JSON</button>
      <button type="button" class="btn-reset" data-action="reset">Сбросить</button>
      <span class="stale-hint" id="stale-hint-form-chassis">Данные изменились — нажмите «Пересчитать»</span>
    </div>
    <div id="results-form-chassis" class="results"></div>
  `;

  const formContainer = document.getElementById('chassis-form-container')!;
  renderChassisForm(formContainer);
  captureDefaults('chassis', 'form-chassis');
  restoreFormState('chassis', 'form-chassis');

  const resultsEl = document.getElementById('results-form-chassis')!;

  const refreshSvg = (): void => {
    const input = readChassisInput();
    updateChassisSvg({
      frontOverhang: input.frontOverhang,
      rearOverhang: input.rearOverhang,
      base: input.base,
      cargoLength: input.cargoLength,
      axles: axleState.chassis,
    });
  };

  const recalc = (): void => {
    refreshSvg();
    renderChassisResults(resultsEl, calcChassis(readChassisInput()));
    clearStale('form-chassis');
  };

  const onAxleChange = (): void => {
    refreshSvg();
    markStale('form-chassis');
    saveFormStateDebounced('chassis', 'form-chassis');
  };

  renderAxleList('chassis', onAxleChange);
refreshVehicleList('form-chassis');
refreshSvg();

const svgWrap = document.getElementById('chassis-svg-wrap');
if (svgWrap) initSvgZoom(svgWrap, { tabKey: 'chassis' });

  formContainer.addEventListener('input', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    const name = (t as HTMLInputElement).name;
    if (['front_overhang', 'rear_overhang', 'base', 'cargo_length'].includes(name)) {
      refreshSvg();
    }
    markStale('form-chassis');
    saveFormStateDebounced('chassis', 'form-chassis');
  });

  formContainer.addEventListener('change', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    if ((t as HTMLInputElement).name === 'calc_mode') {
      recalc();
      saveFormStateDebounced('chassis', 'form-chassis');
      return;
    }
    if ((t as HTMLSelectElement).name === 'vehicle_list') {
      applySelectedVehicle('form-chassis', () => {
        renderAxleList('chassis', onAxleChange);
        refreshSvg();
        recalc();
        saveFormStateDebounced('chassis', 'form-chassis');
      });
      return;
    }
    markStale('form-chassis');
    saveFormStateDebounced('chassis', 'form-chassis');
  });

  formContainer.addEventListener('click', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-add-axle="chassis"]')) {
      axleState.chassis.push({ tires: 'dual', distance: 0 });
      renderAxleList('chassis', onAxleChange);
      refreshSvg();
      markStale('form-chassis');
      saveFormStateDebounced('chassis', 'form-chassis');
    }
    const dbBtn = t.closest<HTMLElement>('[data-db-action]');
    if (dbBtn) {
      const action = dbBtn.dataset.dbAction!;
      const fileInput = formContainer.querySelector<HTMLInputElement>('[data-db-file]');
      handleDbAction('form-chassis', action, fileInput, recalc);
    }
  });

  formContainer.addEventListener('change', async e => {
    const t = e.target as HTMLInputElement;
    if (t.matches('[data-db-file]') && t.files?.length) {
      await handleCsvUpload('form-chassis', t.files[0]);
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
      const input = readChassisInput();
      const maxP = computeMaxCargoChassis(input);
      const field = document.querySelector<HTMLInputElement>('#form-chassis [name="cargo_mass"]');
      if (field) field.value = String(maxP);
      saveFormStateDebounced('chassis', 'form-chassis');
      recalc();
    }
    if (actionBtn.dataset.action === 'export') {
      const input = readChassisInput();
      const result = calcChassis(input);
      downloadJSON('chassis-result.json', { input, result, at: new Date().toISOString() });
    }
    if (actionBtn.dataset.action === 'reset') {
      if (!confirm('Сбросить все значения к дефолтным?')) return;
      resetFormState('chassis', 'form-chassis');
      renderAxleList('chassis', onAxleChange);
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

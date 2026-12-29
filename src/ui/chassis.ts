import { calcChassis } from '../core/calc-chassis';
import { renderAxleList } from './axle-list';
import { renderChassisForm, readChassisInput } from './forms/chassis';
import { renderChassisResults } from './results/chassis';
import { createChassisSvg, updateChassisSvg } from './svg/chassis';
import { markStale, clearStale } from './stale';
import { axleState } from './state';

export function mountChassisTab(): void {
  const panel = document.getElementById('tab-chassis');
  if (!panel) return;

  panel.innerHTML = `
    <h2>Шасси (одиночное ТС)</h2>
    <p class="hint">Оси добавляются и удаляются кнопками. Группы сближенных осей определяются по расстоянию ≤ 2,5 м.</p>
    <div class="schema-wrap" id="chassis-svg-wrap">${createChassisSvg()}</div>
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
  };

  renderAxleList('chassis', onAxleChange);
  refreshSvg();

  formContainer.addEventListener('input', e => {
    const t = e.target as HTMLElement;
    if (t.matches('[data-axle-field]')) return;
    const name = (t as HTMLInputElement).name;
    if (['front_overhang', 'rear_overhang', 'base', 'cargo_length'].includes(name)) {
      refreshSvg();
    }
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
      renderAxleList('chassis', onAxleChange);
      refreshSvg();
      markStale('form-chassis');
    }
  });

  // Клик по бейджу на SVG → фокус на поле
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

  // Подсветка бейджа при фокусе на поле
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

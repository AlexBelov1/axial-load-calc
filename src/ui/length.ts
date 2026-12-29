import { calcLength } from '../core/calc-length';
import { renderLengthForm, readLengthInput, updateLengthDerived } from './forms/length';
import { renderLengthResults } from './results/length';
import { createLengthSvg, updateLengthSvg } from './svg/length';
import { markStale, clearStale } from './stale';

export function mountLengthTab(): void {
  const panel = document.getElementById('tab-length');
  if (!panel) return;

  panel.innerHTML = `
    <h2>Длина автопоезда (седельный тягач + полуприцеп)</h2>
    <p class="hint">Полная длина = расстояние от переднего бампера тягача до заднего края полуприцепа.</p>
    <div class="schema-wrap" id="length-svg-wrap">${createLengthSvg()}</div>
    <div id="length-form-container"></div>
    <div class="actions">
      <button type="button" class="btn-recalc" data-form="length">Пересчитать</button>
      <span class="stale-hint" id="stale-hint-form-length">Данные изменились — нажмите «Пересчитать»</span>
    </div>
    <div id="results-form-length" class="results"></div>
  `;

  const formContainer = document.getElementById('length-form-container')!;
  renderLengthForm(formContainer);

  const resultsEl = document.getElementById('results-form-length')!;

  const recalc = (): void => {
    const input = readLengthInput();
    updateLengthDerived();
    updateLengthSvg(input);
    const result = calcLength(input);
    renderLengthResults(resultsEl, result);
    clearStale('form-length');
  };

  formContainer.addEventListener('input', () => {
    updateLengthDerived();
    updateLengthSvg(readLengthInput());
    markStale('form-length');
  });

  panel.querySelector<HTMLButtonElement>('.btn-recalc')
    ?.addEventListener('click', recalc);

  recalc();
}

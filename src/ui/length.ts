import { calcLength } from '../core/calc-length';
import { renderLengthForm, readLengthInput, updateLengthDerived } from './forms/length';
import { renderLengthResults } from './results/length';
import { createLengthSvg, updateLengthSvg } from './svg/length';
import { markStale, clearStale } from './stale';
import {
  refreshTrailerList, handleTrailerDbAction, applySelectedTrailer,
  handleTrailerCsvUpload
} from '../storage/trailer-db';
import { downloadJSON } from '../storage/csv';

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
      <button type="button" class="btn-export" data-action="export">Скачать JSON</button>
      <span class="stale-hint" id="stale-hint-form-length">Данные изменились — нажмите «Пересчитать»</span>
    </div>
    <div id="results-form-length" class="results"></div>
  `;

  const formContainer = document.getElementById('length-form-container')!;
  renderLengthForm(formContainer);

  const resultsEl = document.getElementById('results-form-length')!;

  const refreshSvg = (): void => {
    updateLengthDerived();
    updateLengthSvg(readLengthInput());
  };

  const recalc = (): void => {
    refreshSvg();
    renderLengthResults(resultsEl, calcLength(readLengthInput()));
    clearStale('form-length');
  };

  refreshTrailerList();
  refreshSvg();

  formContainer.addEventListener('input', () => {
    refreshSvg();
    markStale('form-length');
  });

  formContainer.addEventListener('change', e => {
    const t = e.target as HTMLSelectElement;
    if (t.name === 'lt_trailer_list') {
      applySelectedTrailer(() => {
        refreshSvg();
        recalc();
      });
    }
  });

  formContainer.addEventListener('click', e => {
    const t = e.target as HTMLElement;
    const dbBtn = t.closest<HTMLElement>('[data-lt-db-action]');
    if (dbBtn) {
      const action = dbBtn.dataset.ltDbAction!;
      const fileInput = formContainer.querySelector<HTMLInputElement>('[data-lt-db-file]');
      handleTrailerDbAction(action, fileInput, recalc);
    }
  });

  formContainer.addEventListener('change', async e => {
    const t = e.target as HTMLInputElement;
    if (t.matches('[data-lt-db-file]') && t.files?.length) {
      await handleTrailerCsvUpload(t.files[0]);
      t.value = '';
    }
  });

  panel.addEventListener('click', e => {
    const target = e.target as HTMLElement;
    const actionBtn = target.closest<HTMLElement>('[data-action]');
    if (actionBtn?.dataset.action === 'export') {
      const input = readLengthInput();
      const result = calcLength(input);
      downloadJSON('length-result.json', { input, result, at: new Date().toISOString() });
    }
  });

  panel.querySelector<HTMLButtonElement>('.btn-recalc')
    ?.addEventListener('click', recalc);

  recalc();
}

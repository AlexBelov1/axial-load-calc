import { calculateAxialLoads } from './core/calc';
import type { AxialInput, AxialResult } from './core/types';
import { loadHistory, saveResult } from './storage';

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <main class="app">
      <h1>Расчёт осевых нагрузок</h1>
      <form id="form">
        <label>Масса тягача, кг
          <input name="tractorMass" type="number" min="0" step="10" value="7000" required>
        </label>
        <label>Масса полуприцепа, кг
          <input name="trailerMass" type="number" min="0" step="10" value="20000" required>
        </label>
        <button type="submit">Рассчитать</button>
      </form>
      <section id="result" hidden></section>
      <section id="history"></section>
    </main>
  `;

  const form = root.querySelector<HTMLFormElement>('#form')!;
  const resultEl = root.querySelector<HTMLElement>('#result')!;
  const historyEl = root.querySelector<HTMLElement>('#history')!;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const input: AxialInput = {
      tractorMass: Number(fd.get('tractorMass')),
      trailerMass: Number(fd.get('trailerMass'))
    };
    const result = calculateAxialLoads(input);
    renderResult(resultEl, result);
    saveResult(input, result);
    renderHistory(historyEl);
  });

  renderHistory(historyEl);
}

function renderResult(el: HTMLElement, r: AxialResult): void {
  el.hidden = false;
  el.innerHTML = `
    <h2>Результат</h2>
    <dl>
      <dt>Передняя ось тягача</dt><dd>${r.tractorFront.toFixed(0)} кг</dd>
      <dt>Задняя ось тягача</dt><dd>${r.tractorRear.toFixed(0)} кг</dd>
      <dt>Оси полуприцепа</dt><dd>${r.trailerAxle.toFixed(0)} кг</dd>
      <dt>Полная масса</dt><dd>${r.total.toFixed(0)} кг</dd>
    </dl>
    ${r.warnings.length ? `<ul class="warn">${r.warnings.map(w => `<li>${w}</li>`).join('')}</ul>` : ''}
  `;
}

function renderHistory(el: HTMLElement): void {
  const items = loadHistory();
  if (!items.length) { el.innerHTML = ''; return; }
  el.innerHTML = `
    <h2>История</h2>
    <ul>${items.map(h => `<li>${new Date(h.at).toLocaleString()} — ${h.result.total.toFixed(0)} кг</li>`).join('')}</ul>
  `;
}

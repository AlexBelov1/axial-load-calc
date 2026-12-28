import { calculateAxialLoads } from './core/calc';
import type { AxialInput, AxialResult } from './core/types';
import { loadHistory, saveResult } from './storage';

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <main class="app">
      <h1>Расчёт осевых нагрузок</h1>
      <form id="form">
        <h2>Основные параметры</h2>
        <label>Масса тягача, кг
          <input name="tractorMass" type="number" min="0" step="10" value="7000" required>
        </label>
        <label>Масса полуприцепа с грузом, кг
          <input name="trailerMass" type="number" min="0" step="10" value="20000" required>
        </label>

        <details>
          <summary>Дополнительные параметры (для точного расчёта)</summary>
          <label>База тягача (передняя ось → седло), м
            <input name="tractorWheelbase" type="number" min="2" max="6" step="0.1" value="3.8">
          </label>
          <label>Расстояние седло → тележка полуприцепа, м
            <input name="trailerLength" type="number" min="4" max="12" step="0.1" value="7.5">
          </label>
          <label>Смещение ЦТ полуприцепа от седла, м
            <input name="trailerCgOffset" type="number" min="0" step="0.1" placeholder="по умолчанию посередине">
          </label>
          <label>Класс дороги (т/ось)
            <select name="roadClass">
              <option value="11.5" selected>11,5 (магистрали)</option>
              <option value="10">10</option>
              <option value="6">6</option>
            </select>
          </label>
        </details>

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
      trailerMass: Number(fd.get('trailerMass')),
      tractorWheelbase: numOrUndef(fd.get('tractorWheelbase')),
      trailerLength: numOrUndef(fd.get('trailerLength')),
      trailerCgOffset: numOrUndef(fd.get('trailerCgOffset')),
      roadClass: parseRoadClass(fd.get('roadClass')),
    };
    const result = calculateAxialLoads(input);
    renderResult(resultEl, result);
    saveResult(input, result);
    renderHistory(historyEl);
  });

  renderHistory(historyEl);
}

function numOrUndef(v: FormDataEntryValue | null): number | undefined {
  if (v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function parseRoadClass(v: FormDataEntryValue | null): 6 | 10 | 11.5 {
  const n = Number(v);
  return n === 6 || n === 10 ? n : 11.5;
}

function renderResult(el: HTMLElement, r: AxialResult): void {
  el.hidden = false;
  const fmt = (kg: number) => `${kg.toFixed(0)} кг (${(kg / 1000).toFixed(2)} т)`;
  el.innerHTML = `
    <h2>Результат</h2>
    <dl>
      <dt>Передняя ось тягача</dt><dd>${fmt(r.tractorFront)}</dd>
      <dt>Задняя ось (тележка) тягача</dt><dd>${fmt(r.tractorRear)}</dd>
      <dt>Оси полуприцепа (суммарно)</dt><dd>${fmt(r.trailerAxle)}</dd>
      <dt>Нагрузка на седло</dt><dd>${fmt(r.kingpinLoad)}</dd>
      <dt>Полная масса</dt><dd>${fmt(r.total)}</dd>
    </dl>
    ${r.warnings.length
      ? `<ul class="warn">${r.warnings.map(w => `<li>${escapeHtml(w)}</li>`).join('')}</ul>`
      : `<p style="color: var(--accent); font-weight: 600;">✓ В пределах допустимых нагрузок</p>`}
  `;
}

function renderHistory(el: HTMLElement): void {
  const items = loadHistory();
  if (!items.length) { el.innerHTML = ''; return; }
  el.innerHTML = `
    <h2>История</h2>
    <ul>${items.map(h => `<li>${new Date(h.at).toLocaleString()} — ${(h.result.total / 1000).toFixed(2)} т</li>`).join('')}</ul>
  `;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

import type { ChassisResult } from '../../core/types';

function fmt(n: number): string {
  if (!isFinite(n)) return '—';
  return Math.round(n).toLocaleString('ru-RU');
}

function fmt2(n: number): string {
  if (!isFinite(n)) return '—';
  return (Math.round(n * 100) / 100).toLocaleString('ru-RU');
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]!));
}

export function renderChassisResults(container: HTMLElement, res: ChassisResult): void {
  const input = res.input;
  let html = '';

  if (res.allOk) {
    html += `<div class="alert alert-ok">Все ограничения соблюдены.</div>`;
  } else {
    const problems: string[] = [];
    if (!res.frontGroup.ok) {
      problems.push(
        `передняя группа: ${fmt(res.frontGroup.groupTotalKg)} кг (лимит ${fmt(res.frontGroup.groupLimitKg)} кг)`
      );
    }
    if (res.rearGroups.some(r => !r.ok)) {
      problems.push(`задние группы: превышение`);
    }
    if (!res.totalOk) {
      problems.push(`полная масса: ${fmt(res.totalMass)} кг (тех. лимит ${fmt(input.gvw)} кг)`);
    }
    html += `<div class="alert alert-danger"><b>Превышение:</b> ${escapeHtml(problems.join('; '))}.</div>`;
  }

  if (res.validMin !== null && res.validMax !== null) {
    html += `<div class="alert alert-info">Допустимый диапазон ЦМ (от переднего бампера): <b>${fmt2(res.validMin + input.frontOverhang)} – ${fmt2(res.validMax + input.frontOverhang)} м</b>. Рекомендуемое: <b>${fmt2(res.recommendedX + input.frontOverhang)} м</b>.</div>`;
  } else if (input.cargoMass > 0) {
    html += `<div class="alert alert-danger">Допустимого положения ЦМ нет при массе ${fmt(input.cargoMass)} кг.</div>`;
  }

  html += `<table><thead><tr>
    <th>Группа</th><th>Осей</th><th>Ср. расстояние</th><th>Ошиновка</th>
    <th>Лимит на группу, кг</th><th>Лимит на ось, кг</th>
    <th>Нагрузка на группу, кг</th><th>Нагрузка на ось, кг</th><th>Статус</th>
  </tr></thead><tbody>`;

  const fg = res.frontGroup;
  html += `<tr class="row-${fg.ok ? 'ok' : 'danger'}">
    <td>Передняя группа</td><td>${fg.group.size}</td>
    <td>${fg.group.avgSpacing ? fmt2(fg.group.avgSpacing) : '—'}</td>
    <td>${fg.group.mixed ? 'смешанная → односкат.' : (fg.group.effectiveTires === 'dual' ? 'двускатная' : 'односкатная')}</td>
    <td>${fmt(fg.groupLimitKg)}</td><td>${fmt(fg.legalSingleKg)}</td>
    <td>${fmt(fg.groupTotalKg)}</td><td>${fmt(fg.perAxleKg)}</td>
    <td>${fg.ok ? '✅' : '❌'}</td>
  </tr>`;

  for (const r of res.rearGroups) {
    html += `<tr class="row-${r.ok ? 'ok' : 'danger'}">
      <td>Задняя группа (${r.group.size} ос.)</td><td>${r.group.size}</td>
      <td>${r.group.avgSpacing ? fmt2(r.group.avgSpacing) : '—'}</td>
      <td>${r.group.mixed ? 'смешанная → односкат.' : (r.group.effectiveTires === 'dual' ? 'двускатная' : 'односкатная')}</td>
      <td>${fmt(r.groupLimitKg)}</td><td>${fmt(r.legalSingleKg)}</td>
      <td>${fmt(r.groupTotalKg)}</td><td>${fmt(r.perAxleKg)}</td>
      <td>${r.ok ? '✅' : '❌'}</td>
    </tr>`;
  }

  html += `</tbody></table>`;

  html += `<div class="summary">
    <p><b>Полная масса:</b> ${fmt(res.totalMass)} кг ${res.totalOk ? '✅' : '❌'} (тех. лимит ${fmt(input.gvw)} кг)</p>
    <p><b>Тип дороги:</b> ${input.roadType} т на ось</p>
    <p><b>Режим:</b> ${input.mode === 'legal' ? 'только закон.' : 'строгий (тех. + закон.)'}</p>
  </div>`;

  html += `<div class="summary totals">
    <h3>ИТОГО</h3>
    <p><span class="big">Масса груза: ${fmt(input.cargoMass)} кг</span></p>
    <p><span class="big">Центр масс груза (от переднего бампера): ${fmt2(res.recommendedX + input.frontOverhang)} м</span></p>
    <p><span class="big">Итоговый вес ТС: ${fmt(res.totalMass)} кг</span></p>
  </div>`;

  container.innerHTML = html;
}

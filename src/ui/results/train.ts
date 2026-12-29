import type { TrainResult, GroupCalc } from '../../core/types';

function fmt(n: number): string {
  if (!isFinite(n)) return '—';
  return Math.round(n).toLocaleString('ru-RU');
}

function fmt2(n: number): string {
  if (!isFinite(n)) return '—';
  return (Math.round(n * 100) / 100).toLocaleString('ru-RU');
}

function groupRow(label: string, r: GroupCalc): string {
  return `<tr class="row-${r.ok ? 'ok' : 'danger'}">
    <td>${label}</td>
    <td>${r.group.size}</td>
    <td>${r.group.avgSpacing ? fmt2(r.group.avgSpacing) : '—'}</td>
    <td>${r.group.mixed ? 'смешанная → односкат.' : (r.group.effectiveTires === 'dual' ? 'двускатная' : 'односкатная')}</td>
    <td>${fmt(r.groupLimitKg)}</td>
    <td>${fmt(r.legalSingleKg)}</td>
    <td>${fmt(r.groupTotalKg)}</td>
    <td>${fmt(r.perAxleKg)}</td>
    <td>${r.ok ? '✅' : '❌'}</td>
  </tr>`;
}

export function renderTrainResults(container: HTMLElement, res: TrainResult): void {
  const input = res.input;
  let html = '';

  if (res.allOk) {
    html += `<div class="alert alert-ok">Все ограничения соблюдены.</div>`;
  } else {
    const problems: string[] = [];
    if (!res.tractorFrontGroup.ok) {
      problems.push(`передняя группа тягача: ${fmt(res.tractorFrontGroup.groupTotalKg)} кг (лимит ${fmt(res.tractorFrontGroup.groupLimitKg)} кг)`);
    }
    if (res.tractorRearGroups.some(r => !r.ok)) {
      problems.push(`задние группы тягача: превышение`);
    }
    if (res.trailerGroups.some(r => !r.ok)) {
      problems.push(`оси полуприцепа: превышение`);
    }
    if (!res.tractorGvwOk) {
      problems.push(`полная масса тягача: ${fmt(res.tractorTotalForGvw)} кг (лимит ${fmt(input.tractorGvw)} кг)`);
    }
    if (!res.trailerGvwOk) {
      problems.push(`полная масса полуприцепа: ${fmt(res.trailerTotalForGvw)} кг (лимит ${fmt(input.trailerGvw)} кг)`);
    }
    html += `<div class="alert alert-danger"><b>Превышение:</b> ${problems.join('; ')}.</div>`;
  }

  if (res.validMin !== null && res.validMax !== null) {
    html += `<div class="alert alert-info">Допустимый диапазон ЦМ груза (от седла): <b>${fmt2(res.validMin)} – ${fmt2(res.validMax)} м</b>. Рекомендуемое: <b>${fmt2(res.recommendedA)} м</b>.</div>`;
  } else if (input.cargoMass > 0) {
    html += `<div class="alert alert-danger">Допустимого положения ЦМ нет при массе ${fmt(input.cargoMass)} кг.</div>`;
  }

  html += `<table><thead><tr>
    <th>Группа</th><th>Осей</th><th>Ср. расстояние</th><th>Ошиновка</th>
    <th>Лимит на группу, кг</th><th>Лимит на ось, кг</th>
    <th>Нагрузка на группу, кг</th><th>Нагрузка на ось, кг</th><th>Статус</th>
  </tr></thead><tbody>`;

  html += groupRow('Тягач — передняя группа', res.tractorFrontGroup);
  for (const r of res.tractorRearGroups) {
    html += groupRow(`Тягач — задняя группа (${r.group.size} ос.)`, r);
  }
  for (const r of res.trailerGroups) {
    html += groupRow(`Полуприцеп — группа (${r.group.size} ос.)`, r);
  }

  html += `</tbody></table>`;

  html += `<div class="summary">
    <p><b>Нагрузка на седло:</b> ${fmt(res.kingpinLoad)} кг <i>(снаряж. ${fmt(input.trailerKerbKingpin)} + груз ${fmt(res.cargoOnKingpin)})</i></p>
    <p><b>Полная масса тягача с седлом:</b> ${fmt(res.tractorTotalForGvw)} кг ${res.tractorGvwOk ? '✅' : '❌'} (тех. лимит ${fmt(input.tractorGvw)} кг)</p>
    <p><b>Полная масса полуприцепа:</b> ${fmt(res.trailerTotalForGvw)} кг ${res.trailerGvwOk ? '✅' : '❌'} (тех. лимит ${fmt(input.trailerGvw)} кг)</p>
    <p><b>Тип дороги:</b> ${input.roadType} т на ось</p>
    <p><b>Режим:</b> ${input.mode === 'legal' ? 'только закон.' : 'строгий (тех. + закон.)'}</p>
  </div>`;

  html += `<div class="summary totals">
    <h3>ИТОГО</h3>
    <p><span class="big">Масса груза: ${fmt(input.cargoMass)} кг</span></p>
    <p><span class="big">Центр масс груза (от седла): ${fmt2(res.recommendedA)} м</span></p>
    <p><span class="big">Итоговый вес автопоезда: ${fmt(res.totalMass)} кг</span></p>
    <p><b>Нагрузка на седло:</b> ${fmt(res.kingpinLoad)} кг</p>
  </div>`;

  html += `<div class="alert alert-info" style="margin-top:12px">
    <b>Справочно — максимальная масса автопоездов (ПП РФ № 2200, Прил. 1):</b><br>
    • 3 оси (2-осный тягач + 1-осный п/п): до 25 т<br>
    • 4 оси (2+2 или 3+1): до 32–36 т<br>
    • 5 осей (2+3 или 3+2): до 40 т<br>
    • 6 осей (3+3): до 44 т<br>
    <small>Реальная допустимая масса — минимум из: (а) технической массы автопоезда по ОТТС, (б) суммы осевых лимитов по таблице ПП 2200, (в) специальных ограничений по маршруту.</small>
  </div>`;

  container.innerHTML = html;
}

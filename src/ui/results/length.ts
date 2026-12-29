import type { LengthResult } from '../../core/types';

function fmt2(n: number): string {
  if (!isFinite(n)) return '—';
  return (Math.round(n * 100) / 100).toLocaleString('ru-RU');
}

export function renderLengthResults(container: HTMLElement, res: LengthResult): void {
  let html = '';

  if (res.errors.length > 0) {
    html += `<div class="alert alert-danger">${res.errors.map(e => escape(e)).join('<br>')}</div>`;
    container.innerHTML = html;
    return;
  }

  html += `<div class="summary totals">
    <h3>Итого — полная длина автопоезда</h3>
    <p><span class="big">${fmt2(res.totalLength)} м</span></p>
  </div>`;

  if (res.withinLimit) {
    html += `<div class="alert alert-ok" style="margin-top:12px">
      Полная длина в пределах типового лимита 20 м для автопоездов (ПП РФ № 2200, Прил. 2).
    </div>`;
  } else {
    html += `<div class="alert alert-warn" style="margin-top:12px">
      <b>Внимание:</b> длина ${fmt2(res.totalLength)} м превышает типовой лимит 20 м
      для автопоездов (ПП РФ № 2200, Прил. 2). Потребуется специальное разрешение
      на перевозку крупногабаритного ТС.
    </div>`;
  }

  if (res.frontPastTractor) {
    html += `<div class="alert alert-warn">
      Полуприцеп выступает впереди тягача. Проверьте видимость и углы обзора водителя.
    </div>`;
  }

  if (!res.rearPastTractor) {
    html += `<div class="alert alert-info">
      Задний край тягача — самая задняя точка автопоезда (полуприцеп короче).
    </div>`;
  }

  html += `<div class="summary">
    <p><b>Разбивка длины:</b></p>
    <p>• Передний бампер тягача → седло: <b>${fmt2(res.kingpinFromFront)} м</b></p>
    <p>• Седло → задний край полуприцепа: <b>${fmt2(res.trailerEffectiveLength)} м</b></p>
    <p>• Задний свес тягача (от центра задних осей): <b>${fmt2(res.input.tractorRearOverhang)} м</b></p>
    <p>• Задний свес полуприцепа (от центра осей): <b>${fmt2(res.trailerRearOverhang)} м</b></p>
  </div>`;

  html += `<div class="alert alert-info" style="margin-top:12px">
    <b>Типовые лимиты длины автопоездов (ПП РФ № 2200, Прил. 2):</b><br>
    • Одиночное ТС: до 12 м<br>
    • Автопоезд с полуприцепом: до 20 м<br>
    • Автопоезд с прицепом: до 20 м<br>
    • Специальные категории (автовозы, контейнеровозы, длинномеры): по спецразрешению<br>
    <small>Точные значения см. в актуальной редакции ПП РФ № 2200.</small>
  </div>`;

  container.innerHTML = html;
}

function escape(s: string): string {
  return s.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]!));
}

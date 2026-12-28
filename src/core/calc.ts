import type { AxialInput, AxialResult } from './types';
import { LIMITS } from './limits';

/**
 * ЗАГЛУШКА.
 * Замени содержимое на реальные формулы из исходного
 * axial-load-calc/www/index.html (блок <script>).
 *
 * Пока считает пропорционально — чтобы приложение работало end-to-end.
 */
export function calculateAxialLoads(input: AxialInput): AxialResult {
  const total = input.tractorMass + input.trailerMass;

  // TODO: реальное распределение по осям через моменты
  const tractorFront = total * 0.35;
  const tractorRear = total * 0.40;
  const trailerAxle = total * 0.25;

  const warnings: string[] = ['Формулы-заглушка: замени в src/core/calc.ts'];

  if (tractorFront > LIMITS.tractorFront) warnings.push('Превышена нагрузка на переднюю ось тягача');
  if (tractorRear > LIMITS.tractorRear) warnings.push('Превышена нагрузка на заднюю ось тягача');
  if (trailerAxle > LIMITS.trailerAxle) warnings.push('Превышена нагрузка на оси полуприцепа');
  if (total > LIMITS.totalMass) warnings.push('Превышена полная масса автопоезда');

  return {
    tractorFront,
    tractorRear,
    trailerAxle,
    total,
    ok: warnings.length === 1, // только про заглушку — тогда ок
    warnings
  };
}

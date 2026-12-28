import type { AxialInput, AxialResult } from './types';
import { getAxleLimit, LIMITS } from './limits';

/**
 * Расчёт осевых нагрузок автопоезда (тягач + полуприцеп).
 *
 * Модель:
 *  1. Полуприцеп рассматривается как балка на двух опорах: седло и тележка.
 *     Реакция на тележке:  R_t = M_trailer * x_cg / L_trailer
 *     Реакция на седле:    R_s = M_trailer - R_t
 *     где x_cg — расстояние от седла до ЦТ полуприцепа,
 *         L_trailer — расстояние от седла до оси тележки.
 *
 *  2. Тягач рассматривается как балка на двух опорах: передняя ось и задняя
 *     (тележка). На него действуют: собственный вес (в ЦТ, принимаем посередине
 *     базы) и реакция седла R_s.
 *     Реакция на передней оси:  F_front = (M_tractor * b/2 + R_s * b_rear) / b
 *     Реакция на задней оси:    F_rear  = M_tractor + R_s - F_front
 *     где b — база тягача, b_rear — расстояние от передней оси до седла
 *     (принимаем b_rear ≈ b * 0.75, если не задано).
 *
 *  3. Проверка по лимитам ПП 2200 (упрощённо: для 11,5 т/ось).
 */
export function calculateAxialLoads(input: AxialInput): AxialResult {
  const {
    tractorMass,
    trailerMass,
    tractorWheelbase = 3.8,      // м, типовая база седельного тягача 4x2
    trailerLength = 7.5,          // м, типовое расстояние седло–тележка
    trailerCgOffset,
    roadClass = 11.5,
  } = input;

  // 1. Распределение массы полуприцепа
  const L = trailerLength;
  const xCg = trailerCgOffset ?? L / 2; // если ЦТ не задан — посередине
  const trailerOnAxles = (trailerMass * xCg) / L;   // R_t
  const kingpinLoad = trailerMass - trailerOnAxles; // R_s

  // 2. Распределение нагрузки на тягач
  const b = tractorWheelbase;
  // Принимаем, что ЦТ тягача — посередине базы (упрощение).
  // Расстояние от передней оси до седла: обычно ~0.75 базы.
  const bRear = b * 0.75;

  const tractorFront =
    (tractorMass * (b / 2) + kingpinLoad * bRear) / b;
  const tractorRear = tractorMass + kingpinLoad - tractorFront;

  const total = tractorMass + trailerMass;

  // 3. Проверка лимитов
  const warnings: string[] = [];
  const frontLimit = getAxleLimit('single', undefined, roadClass);
  // Для задней оси тягача: если это сдвоенная ось (типично для 4x2), лимит tandem.
  // Здесь упрощение: считаем заднюю ось сдвоенной.
  const rearLimit = getAxleLimit('tandem', 1.0, roadClass);
  // Полуприцеп: 3-осная тележка (типично), лимит tridem.
  const trailerLimit = getAxleLimit('tridem', 1.3, roadClass);

  if (tractorFront > frontLimit * 1000) {
    warnings.push(
      `Передняя ось тягача: ${ (tractorFront/1000).toFixed(2) } т > лимит ${frontLimit} т`
    );
  }
  if (tractorRear > rearLimit * 1000) {
    warnings.push(
      `Задняя ось (тележка) тягача: ${ (tractorRear/1000).toFixed(2) } т > лимит ${rearLimit} т`
    );
  }
  if (trailerOnAxles > trailerLimit * 1000) {
    warnings.push(
      `Оси полуприцепа: ${ (trailerOnAxles/1000).toFixed(2) } т > лимит ${trailerLimit} т`
    );
  }
  const totalLimit = (tractorWheelbase < 4 ? LIMITS.totalMass5 : LIMITS.totalMass6) * 1000;
  if (total > totalLimit) {
    warnings.push(
      `Полная масса: ${ (total/1000).toFixed(2) } т > лимит ${totalLimit/1000} т`
    );
  }

  // Информационное предупреждение о допущениях
  if (trailerCgOffset === undefined) {
    warnings.push('ЦТ полуприцепа принят посередине (уточните положение груза для точности)');
  }

  return {
    tractorFront,
    tractorRear,
    trailerAxle: trailerOnAxles,
    kingpinLoad,
    total,
    ok: warnings.length === 0,
    warnings,
  };
}

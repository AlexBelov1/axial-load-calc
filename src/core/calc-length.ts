import type { LengthInput, LengthResult } from './types';

const DEFAULT_MAX_LENGTH = 20;
const TOLERANCE = 0.01;

export function calcLength(
  input: LengthInput,
  maxLength: number = DEFAULT_MAX_LENGTH
): LengthResult {
  const trailerRearOverhang =
    input.trailerLength - input.trailerSetback - input.trailerBase;

  const errors: string[] = [];
  if (input.tractorBase <= 0 || input.trailerLength <= 0) {
    errors.push('Проверьте размеры: база тягача и длина полуприцепа должны быть > 0');
  }
  if (trailerRearOverhang < -TOLERANCE) {
    errors.push(
      `Размеры полуприцепа не сходятся: задний свес получается ${trailerRearOverhang.toFixed(2)} м. ` +
      `Длина (${input.trailerLength.toFixed(2)} м) должна быть ≥ сумме свеса вперёд (${input.trailerSetback.toFixed(2)} м) и базы (${input.trailerBase.toFixed(2)} м).`
    );
  }

  const kingpinFromFront = input.tractorBase - input.fifthWheelOffset;
  const trailerEffectiveLength = input.trailerLength - input.trailerSetback;
  const trailerFrontX = kingpinFromFront - input.trailerSetback;
  const trailerRearX = trailerFrontX + input.trailerLength;
  const tractorRearX = input.tractorBase + input.tractorRearOverhang;
  const minX = Math.min(0, trailerFrontX);
  const maxX = Math.max(tractorRearX, trailerRearX);
  const totalLength = maxX - minX;

  return {
    input,
    trailerRearOverhang,
    totalLength,
    kingpinFromFront,
    trailerEffectiveLength,
    withinLimit: totalLength <= maxLength + TOLERANCE,
    frontPastTractor: trailerFrontX < 0,
    rearPastTractor: trailerRearX > tractorRearX,
    errors,
  };
}

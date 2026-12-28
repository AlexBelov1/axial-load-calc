import type { ChassisInput, TrainInput } from './types';
import { calcChassis } from './calc-chassis';
import { calcTrain } from './calc-train';

const CM_STEP = 0.05;
const BINARY_ITER = 30;
const TOLERANCE_KG = 0.5;

export function computeMaxCargoChassis(input: ChassisInput): number {
  const baseSafe = input.base > 0 ? input.base : 4.5;
  const base = calcChassis(input);
  const rearAxleCount = base.rearGroups.reduce((s, g) => s + g.group.size, 0);

  function canLoad(P: number): boolean {
    for (let x = 0; x <= baseSafe + 1e-6; x += CM_STEP) {
      const frontTotal = input.kerbFront + P * (baseSafe - x) / baseSafe;
      const rearTotal = input.kerbRear + P * x / baseSafe;
      const perFrontAxle = frontTotal / Math.max(1, base.frontGroup.group.size);
      const perRearAxle = rearAxleCount > 0 ? rearTotal / rearAxleCount : 0;
      if (frontTotal > base.frontGroup.groupLimitKg + TOLERANCE_KG) continue;
      if (perFrontAxle > base.frontGroup.legalSingleKg + TOLERANCE_KG) continue;
      let ok = true;
      for (const rr of base.rearGroups) {
        if (perRearAxle > rr.legalSingleKg + TOLERANCE_KG) { ok = false; break; }
        if (perRearAxle * rr.group.size > rr.groupLimitKg + TOLERANCE_KG) { ok = false; break; }
      }
      if (!ok) continue;
      if (input.mode === 'strict' && input.kerbMass + P > input.gvw + TOLERANCE_KG) continue;
      return true;
    }
    return false;
  }

  if (!canLoad(0)) return 0;
  let hi = input.mode === 'strict' ? (input.gvw - input.kerbMass) : 100000;
  if (hi <= 0) return 0;
  let lo = 0;
  for (let i = 0; i < BINARY_ITER; i++) {
    const mid = (lo + hi) / 2;
    if (canLoad(mid)) lo = mid; else hi = mid;
  }
  return Math.floor(lo / 10) * 10;
}

export function computeMaxCargoTrain(input: TrainInput): number {
  const trBase = input.tractorBase > 0 ? input.tractorBase : 3.6;
  const tlBase = input.trailerBase > 0 ? input.trailerBase : 8.5;
  const base = calcTrain(input);
  const trRearCount = base.tractorRearGroups.reduce((s, g) => s + g.group.size, 0);
  const trailerCount = input.trailerAxles.length;

  function canLoad(P: number): boolean {
    for (let a = 0; a <= tlBase + 1e-6; a += CM_STEP) {
      const cargoOnKingpin = P * (tlBase - a) / tlBase;
      const cargoOnTrailerAxles = P * a / tlBase;
      const kingpinLoad = input.trailerKerbKingpin + cargoOnKingpin;
      const trailerAxlesTotal = input.trailerKerbAxles + cargoOnTrailerAxles;
      const perTrailerAxle = trailerCount > 0 ? trailerAxlesTotal / trailerCount : 0;
      let ok = true;
      for (const rr of base.trailerGroups) {
        if (perTrailerAxle > rr.legalSingleKg + TOLERANCE_KG) { ok = false; break; }
        if (perTrailerAxle * rr.group.size > rr.groupLimitKg + TOLERANCE_KG) { ok = false; break; }
      }
      if (!ok) continue;
      const kpOnFront = kingpinLoad * Math.max(0, input.fifthWheelOffset) / trBase;
      const kpOnDrive = kingpinLoad - kpOnFront;
      const tractorFrontTotal = input.tractorKerbFront + kpOnFront;
      const tractorDriveTotal = input.tractorKerbDrive + kpOnDrive;
      if (tractorFrontTotal > base.tractorFrontGroup.groupLimitKg + TOLERANCE_KG) continue;
      if (tractorFrontTotal / Math.max(1, base.tractorFrontGroup.group.size) > base.tractorFrontGroup.legalSingleKg + TOLERANCE_KG) continue;
      const perDriveAxle = trRearCount > 0 ? tractorDriveTotal / trRearCount : 0;
      let ok2 = true;
      for (const rr of base.tractorRearGroups) {
        if (perDriveAxle > rr.legalSingleKg + TOLERANCE_KG) { ok2 = false; break; }
        if (perDriveAxle * rr.group.size > rr.groupLimitKg + TOLERANCE_KG) { ok2 = false; break; }
      }
      if (!ok2) continue;
      if (input.mode === 'strict') {
        if (input.tractorKerbMass + kingpinLoad > input.tractorGvw + TOLERANCE_KG) continue;
        if (input.trailerKerbMass + P > input.trailerGvw + TOLERANCE_KG) continue;
      }
      return true;
    }
    return false;
  }

  if (!canLoad(0)) return 0;
  let hi = input.mode === 'strict' ? (input.trailerGvw - input.trailerKerbMass) : 100000;
  if (hi <= 0) return 0;
  let lo = 0;
  for (let i = 0; i < BINARY_ITER; i++) {
    const mid = (lo + hi) / 2;
    if (canLoad(mid)) lo = mid; else hi = mid;
  }
  return Math.floor(lo / 10) * 10;
}

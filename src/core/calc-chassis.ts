import type { Axle, ChassisInput, ChassisResult, GroupCalc } from './types';
import { buildAxleGroups } from './grouping';
import { getGroupLegalLimit, getSingleAxleLegalLimit } from './limits';

const CM_STEP = 0.05;
const TOLERANCE_KG = 0.5;

export function calcChassis(input: ChassisInput): ChassisResult {
  const baseSafe = input.base > 0 ? input.base : 4.5;

  const axlesForGrouping: Axle[] = input.axles.map((a, i) =>
    i === 0 ? { ...a, distance: baseSafe } : a
  );
  const groups = buildAxleGroups(axlesForGrouping);
  const frontGroup = groups[0];
  const rearGroups = groups.slice(1);

  const frontLegalKg = getGroupLegalLimit(
    input.roadType, frontGroup.size, frontGroup.avgSpacing, frontGroup.effectiveTires
  ) * 1000;
  const frontSingleLegalKg = getSingleAxleLegalLimit(
    input.roadType, frontGroup.effectiveTires
  ) * 1000;
  const frontGroupLimitKg = input.mode === 'legal'
    ? frontLegalKg
    : Math.min(frontLegalKg, input.frontLimitTech);

  const rearCalcs = rearGroups.map(g => {
    const legalKg = getGroupLegalLimit(
      input.roadType, g.size, g.avgSpacing, g.effectiveTires
    ) * 1000;
    const singleKg = getSingleAxleLegalLimit(input.roadType, g.effectiveTires) * 1000;
    const limitKg = input.mode === 'legal'
      ? legalKg
      : Math.min(legalKg, input.rearLimitTech);
    return { group: g, legalKg, singleKg, limitKg };
  });

  const rearAxleCount = rearGroups.reduce((s, g) => s + g.size, 0);

  function loadsAt(x: number) {
    const frontTotal = input.kerbFront + input.cargoMass * (baseSafe - x) / baseSafe;
    const rearTotal = input.kerbRear + input.cargoMass * x / baseSafe;
    const perFrontAxle = frontGroup.size > 0 ? frontTotal / frontGroup.size : 0;
    const perRearAxle = rearAxleCount > 0 ? rearTotal / rearAxleCount : 0;
    return { frontTotal, perFrontAxle, rearTotal, perRearAxle };
  }

  function isValid(x: number): boolean {
    const l = loadsAt(x);
    if (l.frontTotal > frontGroupLimitKg + TOLERANCE_KG) return false;
    if (l.perFrontAxle > frontSingleLegalKg + TOLERANCE_KG) return false;
    for (const rc of rearCalcs) {
      if (l.perRearAxle > rc.singleKg + TOLERANCE_KG) return false;
      if (l.perRearAxle * rc.group.size > rc.limitKg + TOLERANCE_KG) return false;
    }
    return true;
  }

  let validMin: number | null = null;
  let validMax: number | null = null;
  for (let x = 0; x <= baseSafe + 1e-6; x += CM_STEP) {
    if (isValid(x)) {
      if (validMin === null) validMin = x;
      validMax = x;
    }
  }

  const recommendedX = validMin !== null && validMax !== null
    ? (validMin + validMax) / 2
    : baseSafe / 2;

  const final = loadsAt(recommendedX);

  const frontCalc: GroupCalc = {
    group: frontGroup,
    legalGroupKg: frontLegalKg,
    legalSingleKg: frontSingleLegalKg,
    groupLimitKg: frontGroupLimitKg,
    groupTotalKg: final.frontTotal,
    perAxleKg: final.perFrontAxle,
    ok: final.frontTotal <= frontGroupLimitKg + TOLERANCE_KG
      && final.perFrontAxle <= frontSingleLegalKg + TOLERANCE_KG,
  };

  const rearCalcsResult: GroupCalc[] = rearCalcs.map(rc => {
    const groupTotal = final.perRearAxle * rc.group.size;
    return {
      group: rc.group,
      legalGroupKg: rc.legalKg,
      legalSingleKg: rc.singleKg,
      groupLimitKg: rc.limitKg,
      groupTotalKg: groupTotal,
      perAxleKg: final.perRearAxle,
      ok: final.perRearAxle <= rc.singleKg + TOLERANCE_KG
        && groupTotal <= rc.limitKg + TOLERANCE_KG,
    };
  });

  const totalMass = input.kerbMass + input.cargoMass;
  const totalOk = totalMass <= input.gvw + TOLERANCE_KG;
  const allOk = frontCalc.ok && rearCalcsResult.every(r => r.ok) && totalOk;

  return {
    input,
    frontGroup: frontCalc,
    rearGroups: rearCalcsResult,
    validMin,
    validMax,
    recommendedX,
    totalMass,
    totalOk,
    allOk,
  };
}

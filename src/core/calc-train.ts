import type { Axle, TrainInput, TrainResult, GroupCalc } from './types';
import { buildAxleGroups } from './grouping';
import { getGroupLegalLimit, getSingleAxleLegalLimit } from './limits';

const CM_STEP = 0.05;
const TOLERANCE_KG = 0.5;

export function calcTrain(input: TrainInput): TrainResult {
  const trBase = input.tractorBase > 0 ? input.tractorBase : 3.6;
  const tlBase = input.trailerBase > 0 ? input.trailerBase : 8.5;

  const tractorForGrouping: Axle[] = input.tractorAxles.map((a, i) =>
    i === 0 ? { ...a, distance: trBase } : a
  );
  const tractorGroups = buildAxleGroups(tractorForGrouping);
  const tractorFrontGroup = tractorGroups[0];
  const tractorRearGroups = tractorGroups.slice(1);
  const trailerGroups = buildAxleGroups(input.trailerAxles);

  const trFrontLegal = getGroupLegalLimit(
    input.roadType, tractorFrontGroup.size, tractorFrontGroup.avgSpacing, tractorFrontGroup.effectiveTires
  ) * 1000;
  const trFrontSingle = getSingleAxleLegalLimit(
    input.roadType, tractorFrontGroup.effectiveTires
  ) * 1000;
  const trFrontLimit = input.mode === 'legal'
    ? trFrontLegal
    : Math.min(trFrontLegal, input.tractorFrontLimitTech);

  const trRearCalcs = tractorRearGroups.map(g => {
    const legalKg = getGroupLegalLimit(
      input.roadType, g.size, g.avgSpacing, g.effectiveTires
    ) * 1000;
    const singleKg = getSingleAxleLegalLimit(input.roadType, g.effectiveTires) * 1000;
    const limitKg = input.mode === 'legal'
      ? legalKg
      : Math.min(legalKg, input.tractorDriveLimitTech);
    return { group: g, legalKg, singleKg, limitKg };
  });

  const trlCalcs = trailerGroups.map(g => {
    const legalKg = getGroupLegalLimit(
      input.roadType, g.size, g.avgSpacing, g.effectiveTires
    ) * 1000;
    const singleKg = getSingleAxleLegalLimit(input.roadType, g.effectiveTires) * 1000;
    const limitKg = input.mode === 'legal'
      ? legalKg
      : Math.min(legalKg, input.trailerAxleLimitTech);
    return { group: g, legalKg, singleKg, limitKg };
  });

  const trRearCount = tractorRearGroups.reduce((s, g) => s + g.size, 0);
  const trailerCount = input.trailerAxles.length;

  function loadsAt(a: number) {
    const cargoOnKingpin = input.cargoMass * (tlBase - a) / tlBase;
    const cargoOnTrailerAxles = input.cargoMass * a / tlBase;
    const kingpinLoad = input.trailerKerbKingpin + cargoOnKingpin;
    const trailerAxlesTotal = input.trailerKerbAxles + cargoOnTrailerAxles;
    const perTrailerAxle = trailerCount > 0 ? trailerAxlesTotal / trailerCount : 0;
    const kpOnFront = kingpinLoad * Math.max(0, input.fifthWheelOffset) / trBase;
    const kpOnDrive = kingpinLoad - kpOnFront;
    const tractorFrontTotal = input.tractorKerbFront + kpOnFront;
    const tractorDriveTotal = input.tractorKerbDrive + kpOnDrive;
    const perTractorRearAxle = trRearCount > 0 ? tractorDriveTotal / trRearCount : 0;
    return {
      cargoOnKingpin, cargoOnTrailerAxles, kingpinLoad,
      trailerAxlesTotal, perTrailerAxle,
      kpOnFront, kpOnDrive,
      tractorFrontTotal, tractorDriveTotal, perTractorRearAxle,
    };
  }

  function isValid(a: number): boolean {
    const l = loadsAt(a);
    for (const rc of trlCalcs) {
      if (l.perTrailerAxle > rc.singleKg + TOLERANCE_KG) return false;
      if (l.perTrailerAxle * rc.group.size > rc.limitKg + TOLERANCE_KG) return false;
    }
    if (l.tractorFrontTotal > trFrontLimit + TOLERANCE_KG) return false;
    if (l.tractorFrontTotal / Math.max(1, tractorFrontGroup.size) > trFrontSingle + TOLERANCE_KG) return false;
    for (const rc of trRearCalcs) {
      if (l.perTractorRearAxle > rc.singleKg + TOLERANCE_KG) return false;
      if (l.perTractorRearAxle * rc.group.size > rc.limitKg + TOLERANCE_KG) return false;
    }
    return true;
  }

  let validMin: number | null = null;
  let validMax: number | null = null;
  for (let a = 0; a <= tlBase + 1e-6; a += CM_STEP) {
    if (isValid(a)) {
      if (validMin === null) validMin = a;
      validMax = a;
    }
  }

  const recommendedA = validMin !== null && validMax !== null
    ? (validMin + validMax) / 2
    : tlBase / 2;

  const final = loadsAt(recommendedA);

  const trFrontCalc: GroupCalc = {
    group: tractorFrontGroup,
    legalGroupKg: trFrontLegal,
    legalSingleKg: trFrontSingle,
    groupLimitKg: trFrontLimit,
    groupTotalKg: final.tractorFrontTotal,
    perAxleKg: final.tractorFrontTotal / Math.max(1, tractorFrontGroup.size),
    ok: final.tractorFrontTotal <= trFrontLimit + TOLERANCE_KG
      && final.tractorFrontTotal / Math.max(1, tractorFrontGroup.size) <= trFrontSingle + TOLERANCE_KG,
  };

  const trRearCalcsResult: GroupCalc[] = trRearCalcs.map(rc => {
    const groupTotal = final.perTractorRearAxle * rc.group.size;
    return {
      group: rc.group,
      legalGroupKg: rc.legalKg,
      legalSingleKg: rc.singleKg,
      groupLimitKg: rc.limitKg,
      groupTotalKg: groupTotal,
      perAxleKg: final.perTractorRearAxle,
      ok: final.perTractorRearAxle <= rc.singleKg + TOLERANCE_KG
        && groupTotal <= rc.limitKg + TOLERANCE_KG,
    };
  });

  const trlCalcsResult: GroupCalc[] = trlCalcs.map(rc => {
    const groupTotal = final.perTrailerAxle * rc.group.size;
    return {
      group: rc.group,
      legalGroupKg: rc.legalKg,
      legalSingleKg: rc.singleKg,
      groupLimitKg: rc.limitKg,
      groupTotalKg: groupTotal,
      perAxleKg: final.perTrailerAxle,
      ok: final.perTrailerAxle <= rc.singleKg + TOLERANCE_KG
        && groupTotal <= rc.limitKg + TOLERANCE_KG,
    };
  });

  const tractorTotalForGvw = input.tractorKerbMass + final.kingpinLoad;
  const trailerTotalForGvw = input.trailerKerbMass + input.cargoMass;
  const tractorGvwOk = tractorTotalForGvw <= input.tractorGvw + TOLERANCE_KG;
  const trailerGvwOk = trailerTotalForGvw <= input.trailerGvw + TOLERANCE_KG;

  const allOk = trFrontCalc.ok
    && trRearCalcsResult.every(r => r.ok)
    && trlCalcsResult.every(r => r.ok)
    && tractorGvwOk
    && trailerGvwOk;

  return {
    input,
    tractorFrontGroup: trFrontCalc,
    tractorRearGroups: trRearCalcsResult,
    trailerGroups: trlCalcsResult,
    kingpinLoad: final.kingpinLoad,
    cargoOnKingpin: final.cargoOnKingpin,
    cargoOnTrailerAxles: final.cargoOnTrailerAxles,
    validMin,
    validMax,
    recommendedA,
    tractorTotalForGvw,
    trailerTotalForGvw,
    tractorGvwOk,
    trailerGvwOk,
    totalMass: input.tractorKerbMass + input.trailerKerbMass + input.cargoMass,
    allOk,
  };
}

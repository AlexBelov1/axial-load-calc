export type TireType = 'single' | 'dual';
export type RoadType = '6' | '10' | '11.5';
export type CalcMode = 'strict' | 'legal';

export interface Axle {
  tires: TireType;
  /** Расстояние до следующей оси, м. Для последней — 0 */
  distance: number;
}

export interface AxleGroup {
  axles: Axle[];
  size: number;
  avgSpacing: number | null;
  effectiveTires: TireType;
  mixed: boolean;
}

export interface GroupCalc {
  group: AxleGroup;
  legalGroupKg: number;
  legalSingleKg: number;
  groupLimitKg: number;
  groupTotalKg: number;
  perAxleKg: number;
  ok: boolean;
}

export interface ChassisInput {
  frontOverhang: number;
  rearOverhang: number;
  base: number;
  cargoLength: number;
  axles: Axle[];
  roadType: RoadType;
  kerbMass: number;
  kerbFront: number;
  kerbRear: number;
  gvw: number;
  frontLimitTech: number;
  rearLimitTech: number;
  cargoMass: number;
  mode: CalcMode;
}

export interface ChassisResult {
  input: ChassisInput;
  frontGroup: GroupCalc;
  rearGroups: GroupCalc[];
  validMin: number | null;
  validMax: number | null;
  recommendedX: number;
  totalMass: number;
  totalOk: boolean;
  allOk: boolean;
}

export interface TrainInput {
  tractorBase: number;
  fifthWheelOffset: number;
  trailerBase: number;
  tractorAxles: Axle[];
  trailerAxles: Axle[];
  tractorKerbMass: number;
  tractorKerbFront: number;
  tractorKerbDrive: number;
  tractorGvw: number;
  tractorFrontLimitTech: number;
  tractorDriveLimitTech: number;
  trailerKerbMass: number;
  trailerKerbKingpin: number;
  trailerKerbAxles: number;
  trailerGvw: number;
  trailerAxleLimitTech: number;
  cargoMass: number;
  roadType: RoadType;
  mode: CalcMode;
}

export interface TrainResult {
  input: TrainInput;
  tractorFrontGroup: GroupCalc;
  tractorRearGroups: GroupCalc[];
  trailerGroups: GroupCalc[];
  kingpinLoad: number;
  cargoOnKingpin: number;
  cargoOnTrailerAxles: number;
  validMin: number | null;
  validMax: number | null;
  recommendedA: number;
  tractorTotalForGvw: number;
  trailerTotalForGvw: number;
  tractorGvwOk: boolean;
  trailerGvwOk: boolean;
  totalMass: number;
  allOk: boolean;
}

export interface LengthInput {
  frontOverhang: number;
  tractorBase: number;
  tractorRearOverhang: number;
  fifthWheelOffset: number;
  trailerLength: number;
  trailerSetback: number;
  trailerBase: number;
}

export interface LengthResult {
  input: LengthInput;
  trailerRearOverhang: number;
  totalLength: number;
  kingpinFromFront: number;
  trailerEffectiveLength: number;
  withinLimit: boolean;
  frontPastTractor: boolean;
  rearPastTractor: boolean;
  errors: string[];
}

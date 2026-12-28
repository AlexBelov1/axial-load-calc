export interface AxialInput {
  tractorMass: number; // кг, тягач без груза
  trailerMass: number; // кг, полуприцеп с грузом
}

export interface AxialResult {
  tractorFront: number; // кг, передняя ось тягача
  tractorRear: number;  // кг, задняя ось тягача
  trailerAxle: number;  // кг, суммарно на оси полуприцепа
  total: number;        // кг, полная масса
  ok: boolean;
  warnings: string[];
}

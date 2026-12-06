/**
 * Open-delta (V-V) bank: two single-phase transformers feeding a balanced
 * three-phase load, and its closure into a full delta by adding a third unit.
 *
 * Each winding carries the full line current and sees the full line voltage,
 * so with the load S [VA] at line voltage U:
 *
 *   I_line = S/(√3·U)            unit apparent power = U·I_line = S/√3
 *
 * The two units run at power-factor angles φ+30° and φ−30° (φ = load angle,
 * positive inductive). Their sum is the load:
 *   P = S_u·[cos(φ+30°) + cos(φ−30°)] = S·cosφ
 *   Q = S_u·[sin(φ+30°) + sin(φ−30°)] = S·sinφ
 */

const SQRT3 = Math.sqrt(3);
const D30 = Math.PI / 6;

/** Rated power each unit needs to carry a balanced load S in V-V: S/√3. */
export const requiredUnitPower = (S: number) => S / SQRT3;

/** Maximum balanced load of a V-V bank: √3 times the smaller unit rating. */
export const openDeltaCapacity = (SnA: number, SnB = SnA) =>
  SQRT3 * Math.min(SnA, SnB);

/** Maximum balanced load of a closed delta with three equal units. */
export const closedDeltaCapacity = (Sn: number) => 3 * Sn;

/** Fraction of the installed power (2·Sn) a V-V bank can deliver: √3/2 ≈ 0.866. */
export const openDeltaUtilization = SQRT3 / 2;

/** V-V capacity over closed-delta capacity of three equal units: 1/√3 ≈ 0.577. */
export const openDeltaToDeltaRatio = 1 / SQRT3;

export interface UnitOperation {
  /** apparent power of the unit [VA] */
  S: number;
  /** angle between its voltage and current [rad] */
  angle: number;
  P: number;
  Q: number;
  cosPhi: number;
}

/**
 * Operating point of each unit for a balanced load S at angle φ
 * (positive = inductive). Unit 1 works at φ+30°, unit 2 at φ−30°.
 */
export function openDeltaOperation(S: number, phi: number) {
  const Su = requiredUnitPower(S);
  const make = (angle: number): UnitOperation => ({
    S: Su,
    angle,
    P: Su * Math.cos(angle),
    Q: Su * Math.sin(angle),
    cosPhi: Math.cos(angle),
  });
  return { unit1: make(phi + D30), unit2: make(phi - D30) };
}

/** Line current of the balanced load [A]. */
export const lineCurrent = (S: number, U: number) => S / (SQRT3 * U);

/**
 * Simplex lap winding (imbricado simple progresivo), double layer, diametral
 * coil pitch, with one commutator bar per coil.
 *
 * Z slots, 2p poles, two coil sides per slot (top and bottom layer), so
 * K = Z coils and Z bars. Pole pitch in slots: yS = Z/(2p) (must be an
 * integer). Coil c has its top side in slot c and its bottom side in slot
 * c + yS, and it connects bar c to bar c + 1 (progressive).
 *
 * Geometry of the developed view (slot s at position s, in slot units): pole k
 * occupies [k·yS, (k+1)·yS], so the slots at multiples of yS lie on a
 * geometric neutral axis. Poles alternate N, S, …
 *
 * Emf direction (seen from outside, N pole in front of the page so B goes
 * into it; conductors moving to the right): v × B points up (toward the back
 * end, away from the commutator) under N and down under S; moving left
 * reverses it. The top conductor of a coil is traversed upward (bar c → back
 * end) and the bottom one downward (→ bar c+1), so a coil whose top side is
 * under N adds +e to the potential of bar c+1 over bar c. A coil with both
 * sides at neutral has no emf and is the one short-circuited by a brush.
 */

export interface WindingParams {
  slots: number;
  /** number of poles (2p) */
  poles: number;
  /** direction in which the conductors move in the developed view */
  rotation: "right" | "left";
  firstPoleNorth: boolean;
}

export type PoleKind = "N" | "S" | "neutral";

export interface Coil {
  index: number;
  topSlot: number;
  bottomSlot: number;
  startBar: number;
  endBar: number;
  topPole: PoleKind;
  bottomPole: PoleKind;
  /** emf of the coil in units of e_coil: +1, −1, or 0 (commutating) */
  emfSign: -1 | 0 | 1;
  commutating: boolean;
}

export interface Brush {
  /** the two bars it touches (the commutating coil's bars) */
  bars: [number, number];
  polarity: "+" | "−";
  /** center position in slot units */
  x: number;
}

export interface Winding {
  slots: number;
  bars: number;
  poles: number;
  /** pole pitch in slots */
  poleSlots: number;
  coils: Coil[];
  /** bar potentials, in units of e_coil, lowest at 0 */
  potentials: number[];
  brushes: Brush[];
  /** number of parallel paths 2a = 2p for a simplex lap winding */
  branches: number;
  /** coils of each branch that carry emf (between two commutating coils) */
  activePerBranch: number;
  branchCoils: number[][];
  /** x position of each bar in slot units */
  barX: number[];
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

export function lapWinding(p: WindingParams): Winding {
  const { slots: Z, poles, rotation, firstPoleNorth } = p;
  if (poles < 2 || poles % 2 !== 0) throw new Error("poles must be even");
  if (Z % poles !== 0)
    throw new Error("slots must be a multiple of the number of poles");
  const yS = Z / poles;
  const dir = rotation === "right" ? 1 : -1;

  const poleOf = (slot: number): PoleKind => {
    if (slot % yS === 0) return "neutral";
    const k = Math.floor(slot / yS);
    const north = (k % 2 === 0) === firstPoleNorth;
    return north ? "N" : "S";
  };

  const coils: Coil[] = Array.from({ length: Z }, (_, c) => {
    const bottomSlot = mod(c + yS, Z);
    const topPole = poleOf(c);
    const bottomPole = poleOf(bottomSlot);
    // top conductor: emf up under N (+1), down under S (−1), times rotation
    const side = (pole: PoleKind, up: boolean) =>
      pole === "neutral" ? 0 : (pole === "N") === up ? 1 : -1;
    const total = (side(topPole, true) + side(bottomPole, false)) / 2;
    const emfSign = (dir * total) as -1 | 0 | 1;
    return {
      index: c,
      topSlot: c,
      bottomSlot,
      startBar: c,
      endBar: mod(c + 1, Z),
      topPole,
      bottomPole,
      emfSign,
      commutating: topPole === "neutral" && bottomPole === "neutral",
    };
  });

  // bar potentials around the commutator
  const V = new Array<number>(Z).fill(0);
  for (let c = 0; c < Z - 1; c++) V[c + 1] = V[c]! + coils[c]!.emfSign;
  const lowest = Math.min(...V);
  const potentials = V.map((v) => v - lowest);
  const highest = Math.max(...potentials);

  const barX = Array.from({ length: Z }, (_, b) => mod(b + yS / 2 - 0.5, Z));

  const brushes: Brush[] = coils
    .filter((c) => c.commutating)
    .map((c) => {
      const v = potentials[c.startBar]!;
      return {
        bars: [c.startBar, c.endBar] as [number, number],
        polarity: v === highest ? ("+" as const) : ("−" as const),
        x: mod(c.index + yS / 2, Z),
      };
    });

  // coils between consecutive commutating coils form a branch
  const commIdx = coils.filter((c) => c.commutating).map((c) => c.index);
  const branchCoils = commIdx.map((start, i) => {
    const end = commIdx[(i + 1) % commIdx.length]!;
    const list: number[] = [];
    for (let c = mod(start + 1, Z); c !== end; c = mod(c + 1, Z)) list.push(c);
    return list;
  });

  return {
    slots: Z,
    bars: Z,
    poles,
    poleSlots: yS,
    coils,
    potentials,
    brushes,
    branches: poles,
    activePerBranch: yS - 1,
    branchCoils,
    barX,
  };
}

/** Generated emf E = p·Z·Φ·n/(60·a); Z total conductors, a pairs of parallel paths. */
export const generatedEmf = (
  pairsOfPoles: number,
  conductors: number,
  parallelPairs: number,
  fluxPerPole: number,
  rpm: number,
) => (pairsOfPoles * conductors * fluxPerPole * rpm) / (60 * parallelPairs);

/**
 * Isometric projection of the zoomed compartment scene (same maths as the design artboard), used
 * for the parts that move: the roof vents and the energy screen.
 */
type Point3 = readonly [number, number, number];

const SCALE = 50;
const ROOF_HEIGHT = 4.9;
const ROOF_SLOPE = Math.atan(0.45);
const FLAP = 1.0;
/** Compartment depth in scene units; the energy screen closes over this. */
const DEPTH = 8;
const SCREEN_X: readonly [number, number] = [10.4, 20.4];
const SCREEN_Z = 3.8;

export function project([x, y, z]: Point3): [number, number] {
  return [SCALE * (0.94 * x - 0.5 * y), SCALE * (0.26 * x + 0.36 * y - 0.95 * z)];
}

export function points(list: readonly Point3[]): string {
  return list
    .map((p) => {
      const [x, y] = project(p);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

/** Ten vent flaps (two roof spans × five), opened `pct` % of their 50° travel. Keys match the scene: vents.vSKp / vents.vSKc. */
export function ventBindings(pct: number): Record<string, string> {
  const angle = ((pct / 100) * 50 * Math.PI) / 180 - ROOF_SLOPE;
  const out: Record<string, string> = {};
  [2, 6].forEach((ridge, span) => {
    for (let k = 0; k < 5; k++) {
      const xa = 10.4 + 0.7 + k * 1.95;
      const xb = xa + 1.2;
      const fy = ridge + FLAP * Math.cos(angle);
      const fz = ROOF_HEIGHT + FLAP * Math.sin(angle);
      out[`vents.v${span}${k}p`] = points([
        [xa, ridge, ROOF_HEIGHT],
        [xb, ridge, ROOF_HEIGHT],
        [xb, fy, fz],
        [xa, fy, fz],
      ]);
      out[`vents.v${span}${k}c`] =
        pct > 0
          ? points([
              [xb, ridge, ROOF_HEIGHT],
              [xb, fy, fz],
              [xb, ridge + FLAP * Math.cos(ROOF_SLOPE), ROOF_HEIGHT - FLAP * Math.sin(ROOF_SLOPE)],
            ])
          : '0,0 0,0 0,0';
    }
  });
  return out;
}

/** Energy screen drawn `pct` % closed, plus its leading edge. */
export function screenBindings(pct: number): Record<string, string> {
  const c = (pct / 100) * DEPTH;
  const [x0, x1] = SCREEN_X;
  const e1 = project([x0, c, SCREEN_Z]);
  const e2 = project([x1, c, SCREEN_Z]);
  return {
    screenPts: points([
      [x0, 0, SCREEN_Z],
      [x1, 0, SCREEN_Z],
      [x1, c, SCREEN_Z],
      [x0, c, SCREEN_Z],
    ]),
    'screenEdge.x1': e1[0].toFixed(1),
    'screenEdge.y1': e1[1].toFixed(1),
    'screenEdge.x2': e2[0].toFixed(1),
    'screenEdge.y2': e2[1].toFixed(1),
  };
}

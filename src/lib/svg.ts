/**
 * Rounds an SVG coordinate to 2 decimals. Node and the browser can differ in
 * the last digit of sin, cos, exp or hypot, and a server-rendered attribute
 * that differs from the client one causes a hydration mismatch. Rounding the
 * coordinates makes both renders identical.
 */
export const r2 = (x: number) => Math.round(x * 100) / 100;

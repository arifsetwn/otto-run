import { Quaternion, Euler, Vector3 } from "three";
const rad = Math.PI / 180;
export function roll(beta: number, gamma: number, angle: number) {
  // Project screen-right onto world up. Heading cancels out.
  const q = new Quaternion().setFromEuler(
    new Euler(beta * rad, gamma * rad, 0, "ZXY"),
  );
  return (
    -Math.asin(
      new Vector3(
        Math.cos(angle * rad),
        -Math.sin(angle * rad),
        0,
      ).applyQuaternion(q).z,
    ) / rad
  );
}
export class Tilt {
  center = 0;
  active = false;
  filtered = 0;
  last = 0;
  reset(samples: number[], now: number) {
    this.center = samples.reduce((a, b) => a + b, 0) / samples.length;
    this.active = false;
    this.filtered = 0;
    this.last = now;
  }
  update(value: number, now: number, sensitivity = 1) {
    this.filtered +=
      (value - this.center - this.filtered) *
      (1 - Math.exp(-(now - this.last) / 45));
    this.last = now;
    const v = this.filtered * sensitivity;
    this.active = this.active ? Math.abs(v) > 5 : Math.abs(v) >= 7;
    return this.active ? Math.sign(v) * Math.min(1, (Math.abs(v) - 5) / 20) : 0;
  }
}
export function freshAxis(axis: number, age: number) {
  return age > 250 ? 0 : axis;
}

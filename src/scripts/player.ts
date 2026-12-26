import { ease, type Point } from './poses.ts';

export function local(svg: SVGSVGElement, point: Point) {
  const matrix = svg.getScreenCTM()!;
  const scale = Math.hypot(matrix.a, matrix.b);
  const { x, y } = new DOMPoint(point.x, point.y).matrixTransform(matrix.inverse());
  return {
    x, y,
    near(cx: number, cy: number, w: number, h: number) {
      return Math.hypot(Math.max(0, Math.abs(x - cx) - w), Math.max(0, Math.abs(y - cy) - h)) <= 48 / scale;
    },
    on(cx: number, cy: number) {
      return Math.max(Math.abs(x - cx), Math.abs(y - cy)) <= 22 / scale;
    },
  };
}

export interface Actor {
  visible: boolean;
  readonly performing: boolean;
  pause(value: boolean): void;
  reset(): void;
  tick(now: number): boolean;
}

export interface Station {
  actor: Actor;
  view: Element;
  idle(): void;
  tap(x?: number): void;
}

type Pose = Record<string, number>;
type Action = 'near' | 'idle' | 'leave' | 'tap' | 'still';

export class Player<P extends Pose> implements Actor {
  visible = false;
  action: Action = 'still';
  private startTime = 0;
  private paused = 0;
  private previous = 0;
  private duration = 0;
  private pose: Pose;
  private from: Pose;
  private velocity: Pose = {};
  private carry: Pose = {};
  private poseAt!: (t: number) => P;
  private target: Point | null = null;
  private attention = 0;
  private eyes = { x: 0, y: 0 };
  private lean = { x: 0, y: 0 };
  private echo = false;

  constructor(
    private schedule: () => void,
    private rest: P,
    private draw: (p: P) => void,
    private near: (t: number, eyes: Point, lean: Point, echo: boolean) => P,
    private arrival: number,
    private departure: number,
  ) {
    this.pose = this.from = rest;
  }

  get performing() {
    return this.action === 'idle' || this.action === 'tap';
  }

  get elapsed() {
    return (this.paused || performance.now()) - this.startTime;
  }

  private begin(action: Action, duration: number) {
    this.startTime = this.paused || performance.now();
    this.duration = duration;
    this.from = this.pose;
    this.carry = this.startTime - this.previous < 60 ? { ...this.velocity } : {};
    this.action = action;
    this.schedule();
  }

  play(action: 'idle' | 'tap', duration: number, poseAt: (t: number) => P) {
    this.poseAt = poseAt;
    this.begin(action, duration);
  }

  release() {
    if (this.target) this.begin('near', this.arrival);
    else this.begin('leave', this.departure);
  }

  aim(point: Point | null, echo = false) {
    const change = !!this.target !== !!point || this.echo !== echo;
    if (point && !this.target) {
      this.eyes = { ...point };
      this.lean = { ...point };
    }
    this.target = point;
    this.echo = echo;
    if (change && this.action !== 'tap') this.release();
    if (point) this.schedule();
  }

  pause(value: boolean) {
    if (value) this.paused ||= performance.now();
    else if (this.paused) {
      this.startTime += performance.now() - this.paused;
      this.paused = this.previous = 0;
      if (this.action !== 'still') this.schedule();
    }
  }

  reset() {
    this.target = null;
    this.attention = 0;
    this.echo = false;
    this.action = 'still';
    this.pose = this.rest;
    this.previous = 0;
    this.velocity = {};
    this.draw(this.rest);
  }

  tick(now: number) {
    if (this.paused || !this.visible || this.action === 'still') return false;
    const t = Math.max(0, now - this.startTime);
    const dt = Math.max(0, now - this.previous);
    let moving = false;
    const change = Math.min(36, dt) / 120;
    this.attention = this.target ? Math.min(1, this.attention + change) : Math.max(0, this.attention - change);
    if (this.target) {
      for (const point of [this.eyes, this.lean]) {
        const amount = 1 - Math.exp(-Math.min(36, dt) / (point === this.eyes ? 23 : 57));
        point.x += (this.target.x - point.x) * amount;
        point.y += (this.target.y - point.y) * amount;
        if (Math.hypot(this.target.x - point.x, this.target.y - point.y) < 0.08) Object.assign(point, this.target);
        else moving = true;
      }
    }

    const next = this.action === 'leave' ? { ...this.rest }
      : this.action === 'near' ? this.near(t, this.eyes, this.lean, this.echo)
      : this.poseAt(t);
    const values: Pose = next;
    if (this.performing && this.attention && t > this.duration - this.departure) {
      const held = this.near(this.arrival, this.eyes, this.lean, this.echo);
      const weight = ease(this.attention) * ease(1 - (this.duration - t) / this.departure);
      for (const key in next) values[key] += (held[key] - this.rest[key]) * weight;
    }
    for (const key in next) {
      const gaze = /[lr][xy]$/.test(key);
      const lid = /left$|right$/.test(key);
      const fade = lid ? Math.min(70, this.departure / 2.25) : key.startsWith('bubble') ? 85
        : this.action === 'leave' ? this.departure : gaze ? 56 : 114;
      if (this.from !== this.rest && t < fade) {
        const u = t / fade;
        const delta = (this.carry[key] || 0) * t * (1 - u) ** 2;
        values[key] = this.from[key] + (values[key] - this.from[key]) * ease(u) + delta;
      }
      if (dt) this.velocity[key] = (values[key] - this.pose[key]) / dt;
    }
    this.draw(next);
    this.pose = next;
    this.previous = now;
    if (t < this.duration) return true;
    if (this.action === 'near') return moving;
    if (this.performing && this.attention > 0 && this.attention < 1) return true;
    if (this.target) {
      this.action = 'near';
      return moving;
    }
    this.action = 'still';
    this.pose = this.rest;
    return false;
  }
}

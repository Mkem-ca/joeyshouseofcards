import { puppeteer, type gaze } from './draw.ts';
import { approach, channels, ease, idle, jump, raspberry, rest, type Actor, type Point, type Pose } from './poses.ts';

type Action = 'idle' | 'near' | 'tap' | 'leave' | 'still';

function follow(point: Point, target: Point, elapsed: number, delay: number) {
  const amount = 1 - Math.exp(-elapsed / delay);
  point.x += (target.x - point.x) * amount;
  point.y += (target.y - point.y) * amount;
  if (Math.hypot(target.x - point.x, target.y - point.y) < 0.12) {
    Object.assign(point, target);
    return false;
  }
  return true;
}

export class Monster {
  readonly draw;
  readonly big;
  visible = false;
  private paused = 0;
  private action: Action = 'still';
  private started = 0;
  private offset = 0;
  private previous = 0;
  private pose = { ...rest };
  private velocity = { ...rest };
  private from = { ...rest };
  private carry = { ...rest };
  private interrupted = false;
  private repeat: number | null = null;
  private second = false;
  private target: Point | null = null;
  private attention = 0;
  private eyes = { x: 0, y: 0 };
  private lean = { x: 0, y: 0 };
  private tip = { x: 0, y: 0 };

  constructor(
    readonly name: Actor,
    private schedule: () => void,
    eyes?: ReturnType<typeof gaze>,
  ) {
    this.big = name === 'big';
    this.draw = puppeteer(name, eyes);
  }

  get performing() {
    return this.action === 'idle' || this.action === 'tap';
  }

  private start(action: Action, now: number, offset = 0) {
    this.from = this.pose;
    this.carry = { ...this.velocity };
    this.interrupted = this.action !== 'still' && channels.some((k) => this.from[k] !== rest[k]);
    if (!this.previous || now - this.previous > 64) for (const k of channels) this.carry[k] = 0;
    this.action = action;
    this.started = (this.paused || now) - offset;
    this.offset = offset;
    this.repeat = null;
    this.schedule();
  }

  perform(action: 'tap' | 'idle') {
    const now = performance.now();
    if (this.action === 'tap') {
      if (!this.second && this.repeat === null) this.repeat = now - this.started;
      return;
    }
    this.second = false;
    this.start(action, now);
  }

  aim(point: Point | null) {
    if (point && !this.target) {
      if (this.action !== 'tap' || !this.attention) {
        this.eyes = { ...point };
        this.lean = { ...point };
        this.tip = { ...point };
      }
      if (this.action !== 'tap') this.start('near', performance.now());
    } else if (!point && this.action === 'near') {
      this.start('leave', performance.now());
    }
    this.target = point;
    if (point) this.schedule();
  }

  pause(value: boolean) {
    if (value) {
      this.paused ||= performance.now();
    } else if (this.paused) {
      this.started += performance.now() - this.paused;
      this.paused = 0;
      this.previous = 0;
      if (this.action !== 'still') this.schedule();
    }
  }

  reset() {
    this.target = null;
    this.attention = 0;
    this.action = 'still';
    this.pose = { ...rest };
    this.previous = 0;
    this.draw(rest);
  }

  tick(now: number) {
    if (this.paused || !this.visible || this.action === 'still') return false;
    const dt = Math.max(0, now - this.previous);
    let t = Math.max(0, now - this.started);
    let tracking = false;
    const delta = Math.min(dt, 32);
    this.attention = this.target ? Math.min(1, this.attention + delta / 120) : Math.max(0, this.attention - delta / 120);
    if (this.target) {
      tracking = follow(this.eyes, this.target, delta, 24);
      tracking = follow(this.lean, this.target, delta, 56) || tracking;
      tracking = follow(this.tip, this.lean, delta, 49) || tracking;
    }

    const leave = this.big ? 170 : 155;
    const arrival = this.big ? 365 : 345;
    let duration: number, pose: Pose;
    if (this.action === 'near') {
      duration = arrival;
      pose = approach(this.name, t, this.eyes, this.lean, this.tip);
    } else if (this.action === 'leave') {
      duration = leave;
      pose = { ...rest };
    } else if (this.action === 'idle') {
      duration = this.big ? 740 : 990;
      pose = idle(this.name, t);
    } else {
      if (!this.big && this.repeat !== null && t >= 616) {
        this.start('tap', now, this.repeat < 625 ? 149 : 65);
        this.second = true;
        t = this.offset;
      }
      const end = this.big ? 880 : 965;
      duration = this.big ? Math.max(end, (this.repeat ?? 0) + 362) : end;
      pose = this.big ? raspberry(t, this.repeat) : jump(t);
    }
    const end = this.action === 'idle' ? duration : this.big ? 880 : 965;
    if (this.performing && this.attention && t > end - 175) {
      const held = approach(this.name, arrival, this.eyes, this.lean, this.tip);
      const weight = ease(this.attention) * ease((t - end + 175) / 175);
      for (const k of channels) {
        pose[k] += (held[k] - rest[k]) * weight;
      }
    }

    const elapsed = t - this.offset;
    for (const k of channels) {
      const gaze = k === 'lx' || k === 'ly' || k === 'rx' || k === 'ry';
      const lid = k === 'left' || k === 'right';
      const fade = this.action === 'leave' ? leave : this.offset === 149 ? 38 : gaze ? 60 : lid ? 65 : k.startsWith('bubble') ? 90 : 126;
      if (elapsed < fade && this.interrupted) {
        const u = elapsed / fade;
        const weight = ease(u);
        const delta = this.carry[k] * elapsed * (1 - u) ** 2;
        pose[k] = this.from[k] * (1 - weight) + pose[k] * weight + delta;
      }
      if (dt > 0) this.velocity[k] = (pose[k] - this.pose[k]) / dt;
    }
    this.pose = pose;
    this.previous = now;
    this.draw(pose);
    if (t < duration || (this.performing && this.attention > 0 && this.attention < 1)) return true;
    this.action = this.target ? 'near' : 'still';
    return tracking;
  }
}

import { gaze, keepInk, puppeteer } from './draw.ts';
import { clothesline } from './pegs.ts';
import { ending } from './ending.ts';
import { journey } from './ride.ts';
import { inspection } from './inspection.ts';
import { sill } from './sill.ts';
import { binder } from './binder.ts';
import { programme } from './interval.ts';
import type { Station } from './player.ts';
import { approach, channels, ease, idle, jump, raspberry, rest, type Actor, type Point, type Pose } from './poses.ts';

const svg = document.querySelector<SVGSVGElement>('.house')!;
const house = svg.querySelector<SVGGElement>('#house')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)');
type Action = 'idle' | 'near' | 'tap' | 'leave' | 'still';

let frame = 0;
let pointer: Point | null = null;
let finger: Point | null = null;
let lifted = 0;

function schedule() {
  if (!frame && !reduced.matches && !document.hidden) frame = requestAnimationFrame(paint);
}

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

class Monster {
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

  constructor(readonly name: Actor) {
    this.big = name === 'big';
    this.draw = puppeteer(name, this.big ? upstairsEyes : undefined);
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
    schedule();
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
    if (point) schedule();
  }

  pause(value: boolean) {
    if (value) {
      this.paused ||= performance.now();
    } else if (this.paused) {
      this.started += performance.now() - this.paused;
      this.paused = 0;
      this.previous = 0;
      if (this.action !== 'still') schedule();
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

const upstairsEyes = gaze('big');
const big = new Monster('big');
const little = new Monster('little');
const pair = [big, little];
const opening = pair.map((actor) => {
  const body = svg.querySelector<SVGGElement>('#' + actor.name + '-body')!;
  const bounds = body.getBBox();
  const view = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  for (const key of ['x', 'y', 'width', 'height'] as const) view.setAttribute(key, String(bounds[key]));
  view.setAttribute('fill', 'none');
  house.append(view);
  return {
    actor, view, body,
    idle: () => actor.perform('idle'),
    tap: () => actor.perform('tap'),
  };
});
const line = clothesline(schedule);
const pool = sill(schedule);
const album = binder(schedule);
const viewing = inspection(line, reduced, schedule, visibility);
const ride = journey(viewing?.wire, schedule, reduced, album.station, opening, visibility);
const foot = ending(ride, album, reduced, schedule, visibility);
const scenes = [opening, line.stations, [ride.station], [pool.station], [album.station], [foot.station]];
const cast: Station[] = scenes.flat();
const curtain = programme(scenes, reduced);
keepInk(svg);

function paint() {
  frame = 0;
  if (reduced.matches || document.hidden) return;
  const now = performance.now();
  if (viewing?.dialog.open) return;
  if (viewing?.wire.paint(now)) schedule();
  if (foot.tick(now, pointer ?? finger)) schedule();
  for (const station of cast) {
    if (ride.available(station) && station.actor.tick(now)) schedule();
  }
  const seen = pointer ?? finger;
  if (ride.available(opening[0]) && big.visible && upstairsEyes.tick(now, seen)) schedule();
  const reading = !ride.available(opening[0]) && !foot.active() && album.station.actor.visible
    && !document.getElementById('album-big-seat')!.hasAttribute('display');
  if (reading && album.look.tick(now, seen)) schedule();
}

function proximity() {
  if (reduced.matches || viewing?.dialog.open) return;
  if (big.visible || album.station.actor.visible) schedule();
  foot.aim(pointer);
  line.aim(pointer);
  pool.aim(pointer);
  if (ride.available(album.station)) album.aim(pointer);
  const matrix = pointer && ride.available(opening[0]) && house.getScreenCTM();
  if (!pointer || !matrix) {
    big.aim(null);
    little.aim(null);
    return;
  }
  const local = new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse());
  const { x, y } = local;
  const halo = 48 / Math.hypot(matrix.a, matrix.b);
  const distance = (cx: number, cy: number, w: number, h: number) =>
    Math.hypot(Math.max(0, Math.abs(x - cx) - w), Math.max(0, Math.abs(y - cy) - h));
  const upstairs = Math.min(distance(441, 259, 91, 80), distance(404, 366, 179, 37), distance(456, 453, 26, 47));
  const downstairs = Math.min(distance(520, 585, 55, 42), distance(545, 640, 99, 20));
  big.aim(upstairs <= halo && upstairs <= downstairs ? { x, y } : null);
  little.aim(ride.available(opening[1]) && downstairs <= halo && downstairs < upstairs ? { x, y } : null);
}

function leave() {
  pointer = null;
  proximity();
}

document.addEventListener('pointermove', (event) => {
  if (reduced.matches || !fine.matches || event.pointerType === 'touch' || !event.isPrimary) return;
  pointer = { x: event.clientX, y: event.clientY };
  proximity();
});
document.documentElement.addEventListener('pointerleave', leave);

function touch(event: TouchEvent) {
  clearTimeout(lifted);
  const { clientX: x, clientY: y } = event.touches[0];
  finger = { x, y };
  schedule();
}

function lift(event: TouchEvent) {
  if (event.touches.length) return;
  clearTimeout(lifted);
  lifted = window.setTimeout(() => {
    finger = null;
    schedule();
  }, 1200);
}

document.addEventListener('touchstart', touch, { passive: true });
document.addEventListener('touchmove', touch, { passive: true });
document.addEventListener('touchend', lift, { passive: true });
document.addEventListener('touchcancel', lift, { passive: true });
window.addEventListener('blur', leave);
window.addEventListener('scroll', () => {
  press = null;
  proximity();
}, { passive: true });
window.addEventListener('resize', proximity);

let press: { station: Station; x: number; y: number; id: number } | null = null;
document.addEventListener('pointerdown', (event) => {
  press = null;
  if (reduced.matches || !event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return;
  if (event.pointerType === 'touch' && pointer) leave();
  const target = event.target;
  if (target.closest('a, dialog')) return;
  const station = target.closest('.opening') ? opening.find(({ actor, body }) => {
    if (!ride.available(actor.big ? opening[0] : opening[1])) return false;
    if (body.contains(target)) return true;
    const center = new DOMPoint(actor.big ? 441 : 522, actor.big ? 271 : 584).matrixTransform(body.getScreenCTM()!);
    return Math.abs(event.clientX - center.x) <= 22 && Math.abs(event.clientY - center.y) <= 22;
  }) : line.hit(target, event.clientX, event.clientY)
    ?? foot.hit(target, event.clientX, event.clientY)
    ?? pool.hit(target, event.clientX, event.clientY)
    ?? (ride.available(album.station) ? album.hit(target, event.clientX, event.clientY) : undefined);
  if (station) press = { station, x: event.clientX, y: event.clientY, id: event.pointerId };
});
document.addEventListener('pointercancel', () => { press = null; });
document.addEventListener('pointerup', (event) => {
  if (press && press.id === event.pointerId && Math.hypot(press.x - event.clientX, press.y - event.clientY) < 9) {
    curtain.tap(press.station, press.x);
  }
  press = null;
});

const inFrame = new Set<Element>();
const threshold = 0.45;

function visibility() {
  for (const { actor } of cast) actor.pause(!actor.visible || document.hidden || !!viewing?.dialog.open);
  if (!big.visible) upstairsEyes.reset();
  if (!album.station.actor.visible) album.look.reset();
  const onStage = cast.filter((s) => inFrame.has(s.view) && ride.available(s) && (s !== foot.station || foot.atRest()));
  curtain.update(viewing?.dialog.open ? new Set() : new Set(onStage.map((s) => s.view)));
}

ride.begin();
foot.begin();
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const { actor } = cast.find((station) => station.view === entry.target)!;
    actor.visible = entry.isIntersecting && entry.intersectionRatio > 0;
    if (entry.intersectionRatio >= threshold) inFrame.add(entry.target);
    else inFrame.delete(entry.target);
  }
  visibility();
  if (pointer) proximity();
}, { threshold: [0, 0.01, threshold] });
for (const { view } of cast) observer.observe(view);
new IntersectionObserver((entries) => {
  document.documentElement.classList.toggle('at-the-foot', entries.at(-1)!.intersectionRatio >= 0.3);
}, { threshold: 0.3 }).observe(document.querySelector('.finale')!);
const prints = document.querySelector('.prints');
if (prints)
  new IntersectionObserver((entries) => {
    document.documentElement.classList.toggle('on-the-line', entries.at(-1)!.isIntersecting);
  }, { rootMargin: innerWidth < 600 ? '-50% 0px' : '0px 0px -100%' }).observe(prints);
document.addEventListener('visibilitychange', visibility);
reduced.addEventListener('change', () => {
  pointer = finger = press = null;
  upstairsEyes.reset();
  album.look.reset();
  for (const { actor } of cast) actor.reset();
  visibility();
});

const photos = document.querySelectorAll<HTMLImageElement>('.print img');
const fetchAll = () => photos.forEach((photo) => { photo.loading = 'eager'; });
if (document.readyState === 'complete') fetchAll();
else window.addEventListener('load', fetchAll, { once: true });

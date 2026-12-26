import { binder } from './binder.ts';
import { gaze, keepInk } from './draw.ts';
import { ending } from './ending.ts';
import { inspection } from './inspection.ts';
import { programme } from './interval.ts';
import { Monster } from './monster.ts';
import { clothesline } from './pegs.ts';
import type { Station } from './player.ts';
import type { Point } from './poses.ts';
import { journey } from './ride.ts';
import { sill } from './sill.ts';

const svg = document.querySelector<SVGSVGElement>('.house')!;
const house = svg.querySelector<SVGGElement>('#house')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)');

let frame = 0;
let pointer: Point | null = null;
let finger: Point | null = null;
let lifted = 0;

function schedule() {
  if (!frame && !reduced.matches && !document.hidden) frame = requestAnimationFrame(paint);
}

const bodies = ['big', 'little'].map((name) => svg.querySelector<SVGGElement>('#' + name + '-body')!);
const boxes = bodies.map((body) => body.getBBox());
const upstairsEyes = gaze('big');
const big = new Monster('big', schedule, upstairsEyes);
const little = new Monster('little', schedule);
const pair = [big, little];
const opening = pair.map((actor, i) => {
  const body = bodies[i];
  const view = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  for (const key of ['x', 'y', 'width', 'height'] as const) view.setAttribute(key, String(boxes[i][key]));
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
photos.forEach((photo) => {
  const original = () => {
    const sizes = [400, 640, 960].map((edge) => `${photo.src.replace('960.jpg', `${edge}.webp`)} ${edge * 0.75}w`);
    photo.srcset = sizes.join(', ');
  };
  if (photo.complete && !photo.naturalWidth) original();
  else photo.addEventListener('error', original, { once: true });
});
const fetchAll = () => photos.forEach((photo) => { photo.loading = 'eager'; });
if (document.readyState === 'complete') fetchAll();
else window.addEventListener('load', fetchAll, { once: true });

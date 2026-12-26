import { curve, ease } from './poses.ts';
import { displayCase } from './sleeve.ts';
import { rigging, type Line } from './wire.ts';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const plain = (e: MouseEvent) => !e.button && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
const once = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && e.repeat) e.preventDefault();
};

export function inspection(line: Line, reduced: MediaQueryList, schedule: () => void, changed: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>('.inspection')!;
  if (!dialog || !dialog.showModal) return;
  const page = document.documentElement;
  const inPage = navigator.maxTouchPoints > 0 && CSS.supports('-webkit-touch-callout', 'none');
  const background = document.querySelectorAll<HTMLElement>('header, main, footer');
  if (inPage) {
    dialog.classList.add('in-page');
    dialog.setAttribute('aria-modal', 'true');
  }
  const wire = rigging(line, schedule, reduced);
  const stage = displayCase(dialog);
  const button = dialog.querySelector<HTMLButtonElement>('.put-back')!;
  const reading = dialog.querySelector<HTMLDivElement>('.reading')!;
  const wash = dialog.querySelector<HTMLElement>('.wash')!;
  const burst = dialog.querySelector<HTMLElement>('.burst-case')!;
  const loose = dialog.querySelector<HTMLElement>('.loose')!;
  const pop = dialog.querySelector<SVGSVGElement>('.pop')!;
  const cord = Array.from(dialog.querySelectorAll<SVGPathElement>('.pulled path'));
  let initialTurn = 0,
    initialTilt = 0;
  type Mount = (typeof wire.mounts)[number];
  let current: Mount | null = null,
    next: Mount | null = null;
  let origin: ReturnType<typeof measure>;
  let fit: ReturnType<typeof stage.fit>;
  let start = 0,
    release = 0,
    weight = 0,
    returning = 0,
    caught = 0,
    drag = 0,
    spring = 0,
    pull = 0;
  let held = false,
    holdTimer = 0,
    ignoreUntil = 0,
    touchUntil = 0,
    dragging = false,
    leaving = false;
  let touch: { x: number; y: number; time: number } | null = null;
  let frame = 0,
    incident = 0,
    dragStart = 0,
    place = 0;

  function measure() {
    const m = current!;
    const bounds = m.anchor.getBoundingClientRect(),
      around = dialog.getBoundingClientRect();
    const photo = m.paper.querySelector('img')!;
    const x = bounds.left - around.left + bounds.width / 2,
      y = bounds.top - around.top - m.dy;
    const unit = bounds.width / (line.columns() === 2 ? 174 : 332);
    const pin = unit * (line.columns() === 2 ? 0.662 : 1);
    const depth = photo.offsetTop + photo.offsetHeight / 2;
    const focal = fit.stacked
      ? Math.min(fit.w - 101 * fit.s, Math.max(51 * fit.s, x))
      : Math.min(fit.x - 57 * fit.s, Math.max(61 * fit.s, x));
    const high = fit.stacked ? Math.min(fit.y - 48 * fit.s, 64 * fit.s) : Math.min(fit.top - 55 * fit.s, 92 * fit.s);
    const size = Math.max(0.4, Math.min(fit.s * (fit.stacked ? 0.765 : 1), high / 80));
    const widths = fit.stacked ? [10, 6, 5] : [15, 8, 7];
    cord.forEach((path, i) => path.setAttribute('stroke-width', String(widths[i] * fit.s)));
    cord[2].setAttribute('stroke-dasharray', fit.stacked ? '6 7' : '9 10');
    return { x, y, pin, unit, focal, high, size, depth, width: photo.offsetWidth };
  }

  const kept = (): number | undefined => history.state?.place;

  function leave(top: number) {
    place = top;
    leaving = true;
    history.back();
  }

  function stay() {
    const top = place;
    requestAnimationFrame(() => {
      if (Math.abs(scrollY - top) > 1) scrollTo({ top, behavior: 'instant' });
    });
  }

  function restore() {
    if (!current) return;
    const m = current,
      peg = line.pegs[m.index],
      wanted = next;
    current = next = null;
    cancelAnimationFrame(frame);
    frame = 0;
    held = dragging = false;
    touch = null;
    m.paper.after(peg.view);
    peg.view.style.removeProperty('transform');
    peg.grip(0, 0, 1, 0, 0, 0, 1);
    peg.actor.reset();
    m.paper.style.opacity = m.paper.style.transform = '';
    if (m.run) m.run.style.opacity = '';
    wire.select(-1);
    if (dialog.open) dialog.close();
    if (inPage) for (const element of background) element.inert = false;
    page.classList.remove('inspecting');
    document.body.style.width = '';
    m.paper.classList.toggle('quiet', dialog.classList.contains('pointer-take'));
    m.paper.focus({ preventScroll: true });
    changed();
    schedule();
    if (wanted) take(wanted);
    else if (kept() !== undefined) leave(scrollY);
  }

  function draw(now: number) {
    if (!current) return;
    const m = current;
    const peg = line.pegs[m.index];
    const scroll = reading.scrollTop;
    const elapsed = reduced.matches ? release + 1400 : Math.max(0, now - start);
    const t = elapsed - release;
    const back = returning ? now - returning : -1;
    if (returning && (back >= 625 || reduced.matches)) return restore();
    const home = back >= 0;
    const returnToWire = ease(back / 289);
    const run = home ? caught : t;
    const k = home ? 1 - returnToWire : 1;
    const approach = ease((run - 34) / 470);
    const travel = approach * (home ? 1 - ease(back / 258) : 1);
    const open = ease((run - 8) / 66) * (1 - ease((back - 225) / 64));
    const flash = ease((run - 25) / 78) * (1 - ease((back - 198) / 77));
    const hit = curve(back, 225, 0, 289, 1, 318, 0.88, 366, 0);
    const dip = weight * origin.pin;
    const initial = mix(incident, dip, ease((run + release) / release));
    const sag = run <= 0 ? initial : dip * curve(run, 0, 1, 69, -0.87, 146, -0.39, 243, 0.18, 395, 0);
    const offset = home ? sag * k + dip * curve(back, 0, 0, 210, -0.17, 289, 0.68, 374, -0.26, 481, 0.08, 625, 0) : sag;
    const hinge = ease((run - 78) / 354) * (home ? 1 - ease(back / 206) : 1);
    const x = mix(origin.x, origin.focal, hinge);
    const y = mix(origin.y, origin.high, hinge) + offset;
    const size = mix(origin.pin, origin.size, hinge);
    const pullBack = curve(run, -release, 0, 0, -22, 69, -30, 146, -14, 286, -20, 504, -18);
    const clenched = curve(run, -release, 0, 0, 1, 50, 0);
    const jaw = 1 - clenched * 0.4 * k + curve(back, 203, 0, 289, -0.37, 374, 0.21, 512, -0.04, 625, 0);
    const lever = home ? mix(pullBack, curve(back, 0, -18, 226, -27, 289, 12, 374, -8, 625, 0), ease(back / 140)) : pullBack;
    const turn =
      curve(run, -release, initialTurn, 0, 0, 69, -13, 146, -3, 298, -9, 504, -7) * k + curve(back, 223, 0, 374, 8, 625, 0);
    const lid = curve(run, -80, 0, -8, 1, 10, 1, 55, 0) * k + hit;
    peg.grip(turn, lever, jaw, lid, open, Math.max(hit, (1 - open) * clenched * k), origin.x < fit.w / 2 ? 1 : -1);
    peg.view.style.transform = `translate(${x - 50 * size}px,${y - 80 * size}px) scale(${size})`;
    pop.style.transform = `translate(${x - 100 * size}px,${y - 100 * size}px) scale(${size})`;
    pop.style.opacity = String(flash);
    const stretch = Math.min(x, fit.w - x, 200 * fit.s);
    const lineY = y - 5 * size;
    const depth = (fit.stacked ? 19 : 72) * fit.s;
    const path = `M-10 ${lineY - depth} C${x * 0.44} ${lineY + depth * 0.63} ${x - stretch * 0.6} ${lineY - depth * 0.16} ${x} ${lineY} C${x + stretch * 0.6} ${lineY + depth * 0.16} ${x + (fit.w - x) * 0.5} ${lineY + depth * 0.6} ${fit.w + 10} ${lineY - depth}`;
    for (const p of cord) {
      p.setAttribute('d', path);
      p.style.opacity = String(hinge);
    }
    m.lift = offset * (1 - hinge);
    wire.detach(hinge);
    wire.paint(now);
    const flight =
      (home
        ? mix(curve(run, 0, 0, 69, 63, 146, 109), curve(back, 0, 62, 226, 35, 289, 0), ease(back / 200))
        : curve(run, 0, 0, 69, 63, 146, 109)) * origin.pin;
    const angle =
      mix(m.tilt + initialTilt * (1 - ease((run + release) / release)), 4, ease(run / 100)) * k +
      (home ? m.tilt * (1 - k) + curve(back, 231, 0, 374, -1.4, 625, 0) : 0);
    const rad = (angle * Math.PI) / 180;
    const sourceX = origin.x - Math.sin(rad) * origin.depth;
    const sourceY = origin.y + m.lift + flight + Math.cos(rad) * origin.depth;
    const fade = ease(travel * 10);
    m.paper.style.transform = `translateY(${flight}px) rotate(${angle}deg)`;
    m.paper.style.opacity = String(1 - fade);
    if (m.run) m.run.style.opacity = String(1 - fade);
    wash.style.opacity = String(0.79 * ease(travel * 3));
    burst.style.opacity = String(ease((travel - 0.07) * 2.5));
    burst.style.transform = 'scale(' + (0.68 + travel * 0.32) + ')';
    button.style.opacity = String(ease((travel - 0.43) * 2));
    const overshoot = home ? 0 : curve(run, 260, 0, 410, 0.024, 504, 0);
    const scale = mix(origin.width / fit.width, 1, travel) + overshoot;
    if (spring) drag = pull * (1 - ease((now - spring) / 165));
    stage.fold(
      travel,
      mix(sourceX, fit.x + fit.width / 2, travel),
      mix(sourceY + scroll, fit.y + fit.height / 2, travel),
      scale,
      angle * (1 - travel),
      drag * k,
      run - 504,
      back,
    );
    if (spring && now - spring >= 165) spring = 0;
    if (!reduced.matches && (home || t < 965 || spring)) kick();
  }

  function kick() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw(performance.now());
      });
  }

  function hang() {
    if (!current || returning) return;
    held = false;
    returning = performance.now();
    caught = returning - start - release;
    if (reduced.matches) restore();
    else kick();
  }

  function placeDialog() {
    dialog.style.top = visualViewport!.pageTop - visualViewport!.offsetTop + 'px';
    dialog.style.height = page.clientHeight + 'px';
  }

  function resize() {
    wire.measure();
    if (!current) return;
    const { top, bottom } = current.anchor.getBoundingClientRect();
    if (top < 0 || bottom > page.clientHeight) current.anchor.scrollIntoView({ block: 'center' });
    if (inPage) placeDialog();
    place = scrollY;
    fit = stage.fit();
    origin = measure();
    draw(performance.now());
  }

  function take(m: Mount, hold = false, keyboard = false) {
    if (current) return;
    current = m;
    place = scrollY;
    if (kept() === undefined) history.pushState({ place }, '');
    held = hold;
    incident = m.dy;
    initialTilt = m.angle;
    const body = line.pegs[m.index].view.querySelector('[id$="-body"]')!;
    initialTurn = Number(body.getAttribute('transform')?.match(/rotate\(([-.\d]+)/)?.[1] ?? 0);
    wire.select(m.index);
    weight = m.index ? 31 - 1.8 * (m.index - 1) : 34;
    release = m.index ? 146 - 5.4 * (m.index - 1) : 176;
    drag = spring = returning = 0;
    stage.load(m.paper);
    document.body.style.width = `min(100%, 100vw - ${innerWidth - document.body.offsetWidth}px)`;
    page.classList.add('inspecting');
    dialog.classList.toggle('pointer-take', !keyboard);
    if (inPage) {
      placeDialog();
      for (const element of background) element.inert = true;
      dialog.show();
    } else dialog.showModal();
    reading.scrollTop = 0;
    stage.action.focus({ preventScroll: true });
    fit = stage.fit();
    if (keyboard) {
      const { action, caption } = stage;
      reading.scrollTop = caption.offsetTop + action.offsetTop + action.offsetHeight + 20 * fit.s - fit.h;
    }
    origin = measure();
    const peg = line.pegs[m.index];
    peg.actor.reset();
    loose.append(peg.view);
    changed();
    start = performance.now();
    ignoreUntil = start + (reduced.matches ? 300 : release + 504);
    draw(start);
  }

  for (const m of wire.mounts) {
    m.paper.setAttribute('aria-haspopup', 'dialog');
    for (const type of ['blur', 'keydown']) m.paper.addEventListener(type, () => m.paper.classList.remove('quiet'));
    m.paper.addEventListener('click', (e) => {
      if (!plain(e) || performance.now() < touchUntil) return;
      e.preventDefault();
      const keyboard = !e.detail || e.pointerType === '';
      if (keyboard || performance.now() >= ignoreUntil) take(m, false, keyboard);
    });
    m.paper.addEventListener('keydown', once);
    m.paper.addEventListener('pointerdown', (e) => {
      if (!plain(e) || !e.isPrimary || e.pointerType !== 'mouse') return;
      holdTimer = window.setTimeout(() => take(m, true), 320);
    });
    m.paper.addEventListener('pointerleave', () => clearTimeout(holdTimer));
    m.paper.addEventListener('dragstart', () => clearTimeout(holdTimer));
    m.paper.addEventListener('contextmenu', (e) => {
      clearTimeout(holdTimer);
      if ('pointerType' in e && e.pointerType === 'touch') touchUntil = performance.now() + 700;
    });
  }
  function releaseHold(e: Event) {
    clearTimeout(holdTimer);
    if (e.timeStamp - start < 700) held = false;
    if (held) {
      ignoreUntil = performance.now() + 330;
      hang();
    }
  }
  document.addEventListener('pointerup', releaseHold, true);
  document.addEventListener('pointercancel', releaseHold, true);
  window.addEventListener('blur', releaseHold);
  window.addEventListener('scroll', () => clearTimeout(holdTimer), { passive: true });
  window.addEventListener('resize', resize);
  if (inPage) {
    const follow = () => {
      if (!current || returning || Math.abs(visualViewport!.scale - 1) > 0.01) return;
      if (Math.abs(dialog.offsetTop - scrollY) > 1) resize();
    };
    visualViewport!.addEventListener('resize', follow);
    window.addEventListener('scroll', follow, { passive: true });
  }
  document.fonts.ready.then(resize);
  reduced.addEventListener('change', resize);
  window.addEventListener('pageshow', () => {
    resize();
    const top = kept();
    if (!current && top !== undefined) leave(top);
  });
  window.addEventListener('popstate', (e) => {
    const own = leaving;
    leaving = false;
    if (own || current) stay();
    if (!current || kept() !== undefined) return;
    if (own) history.pushState({ place }, '');
    else if (e.hasUAVisualTransition) restore();
    else hang();
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    hang();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) restore();
  });
  dialog.addEventListener('mousedown', (e) => {
    if (e.timeStamp < ignoreUntil && !button.contains(e.target as Node)) e.preventDefault();
    else if (returning && e.timeStamp - returning > 250 && e.detail === 1 && plain(e))
      next =
        wire.mounts.find(({ paper }) => {
          const { left, right, top, bottom } = paper.getBoundingClientRect();
          return e.clientX > left && e.clientX < right && e.clientY > top && e.clientY < bottom;
        }) ?? null;
  });
  dialog.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    if (returning || (!button.contains(e.target) && (e.timeStamp < ignoreUntil || e.detail > 1))) {
      e.preventDefault();
      return;
    }
    if (!e.target.closest('a,.caption')) hang();
  });
  dialog.addEventListener('keydown', (e) => {
    dialog.classList.remove('pointer-take');
    if (inPage && e.key === 'Escape') {
      e.preventDefault();
      hang();
    }
    once(e);
    if (e.key !== 'Tab') return;
    e.preventDefault();
    (document.activeElement === stage.action ? button : stage.action).focus();
  });
  dialog.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1 || reading.scrollTop > 0 || (visualViewport?.scale ?? 1) > 1) {
        touch = null;
        if (drag) {
          spring = performance.now();
          pull = drag;
          kick();
        }
        return;
      }
      const p = e.touches[0];
      touch = { x: p.clientX, y: p.clientY, time: e.timeStamp };
    },
    { passive: true },
  );
  dialog.addEventListener(
    'touchmove',
    (e) => {
      if (!touch || returning || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touch.x;
      const dy = e.touches[0].clientY - touch.y;
      if (!dragging && (dy < 0 || Math.abs(dx) > dy)) {
        touch = null;
        return;
      }
      if (e.cancelable) e.preventDefault();
      if (!dragging) {
        dragging = true;
        dragStart = drag;
        spring = 0;
      }
      drag = reduced.matches ? 0 : Math.max(0, dragStart + dy);
      kick();
    },
    { passive: false },
  );
  const finish = (e: TouchEvent) => {
    if (touch && dragging) {
      const dy = e.changedTouches[0].clientY - touch.y;
      const dt = e.timeStamp - touch.time;
      if (e.type === 'touchend' && (dy > 72 || (dy > 24 && dy > dt * 0.55))) hang();
      else if (drag) {
        spring = performance.now();
        pull = drag;
        kick();
      }
      ignoreUntil = performance.now() + 300;
    }
    dragging = false;
    touch = null;
  };
  dialog.addEventListener('touchend', finish);
  dialog.addEventListener('touchcancel', finish);
  return { dialog, wire };
}

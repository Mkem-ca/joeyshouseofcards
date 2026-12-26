import type { Station } from './player.ts';

const first = 1500;
const interval = 4000;

export function programme(groups: Station[][], reduced: MediaQueryList) {
  const scenes = groups.map((members) => ({ members, index: 0, quiet: false }));
  const cast = groups.flat();
  let visible: Station[] = [];
  let next = scenes[0];
  let timer = 0;

  function advance() {
    const index = scenes.indexOf(next);
    for (let offset = 1; offset <= scenes.length; offset++) {
      const scene = scenes[(index + offset) % scenes.length];
      if (scene.members.some((member) => visible.includes(member))) {
        next = scene;
        return;
      }
    }
  }

  function beat() {
    if (reduced.matches || document.hidden || !visible.length) return;
    for (const { actor } of cast) {
      if (!actor.visible && actor.performing) actor.reset();
    }
    const scene = next;
    const members = scene.members;
    for (let i = 0; i < members.length; i++) {
      const member = members[scene.index];
      scene.index = (scene.index + 1) % members.length;
      const quiet = scene.quiet;
      if (!scene.index && scene === scenes[0]) scene.quiet = !quiet;
      if (!visible.includes(member)) continue;
      if (quiet) member.idle();
      else member.tap();
      if (scene !== scenes[0]) scene.quiet = !quiet;
      break;
    }
    advance();
  }

  function update(inFrame: Set<Element>) {
    const before = visible;
    visible = reduced.matches || document.hidden ? [] : cast.filter((member) => inFrame.has(member.view));
    if (!visible.length) {
      clearTimeout(timer);
      return;
    }
    const entered = scenes.filter((scene) => scene.members.some((m) => visible.includes(m))
      && !scene.members.some((m) => before.includes(m) && visible.includes(m)));
    for (const scene of entered) {
      scene.index = 0;
      scene.quiet = false;
    }
    if (!entered.length && next.members.some((m) => visible.includes(m))) return;
    next = entered[0] ?? scenes.find((scene) => scene.members.some((m) => visible.includes(m)))!;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      beat();
      timer = window.setInterval(beat, interval);
    }, first);
  }

  function tap(station: Station, x: number) {
    clearTimeout(timer);
    station.tap(x);
    const scene = scenes.find((s) => s.members.includes(station))!;
    scene.index = (scene.members.indexOf(station) + 1) % scene.members.length;
    scene.quiet = scene !== scenes[0] || scene.index === 0;
    next = scene;
    advance();
    if (visible.length) timer = window.setInterval(beat, interval);
  }

  return { update, tap };
}

export function remember<T>(keep: number, ask: () => Promise<T>) {
  let last: { answer: Promise<T>; until: number } | undefined;
  return () => {
    if (last && Date.now() < last.until) return last.answer;
    const latest = { answer: ask(), until: Date.now() + keep };
    last = latest;
    latest.answer.catch(() => {
      if (last === latest) last = undefined;
    });
    return latest.answer;
  };
}

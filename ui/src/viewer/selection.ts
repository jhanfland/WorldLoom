/** Returns the selected ids after picking an object. Extending adds it, or takes it back out. */
export function select(selected: readonly string[], id: string, extend: boolean): string[] {
  if (!extend) return [id];
  return selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id];
}

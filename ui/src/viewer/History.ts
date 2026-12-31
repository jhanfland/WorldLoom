const MAX_STEPS = 10;

/**
 * A value with undo and redo. Every step returns a new History, so it can be held in React state.
 *
 * It keeps whole values, which is cheap when each version shares its unchanged parts with the last.
 */
export class History<T> {
  constructor(
    readonly present: T,
    private readonly past: readonly T[] = [],
    private readonly future: readonly T[] = [],
  ) {}

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }

  change(next: T): History<T> {
    return new History(next, [...this.past, this.present].slice(-MAX_STEPS));
  }

  undo(): History<T> {
    const [previous] = this.past.slice(-1);
    if (previous === undefined) return this;
    return new History(previous, this.past.slice(0, -1), [this.present, ...this.future]);
  }

  redo(): History<T> {
    const [next, ...later] = this.future;
    if (next === undefined) return this;
    return new History(next, [...this.past, this.present], later);
  }
}

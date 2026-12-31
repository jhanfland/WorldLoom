import { expect, it } from "vitest";
import { History } from "./History";

it("steps back and forward through changes", () => {
  const history = new History("a").change("b").change("c");
  expect(history.undo().present).toBe("b");
  expect(history.undo().undo().present).toBe("a");
  expect(history.undo().undo().redo().redo().present).toBe("c");
});

it("goes back and forward at most 10 steps", () => {
  let history = new History(0);
  for (let value = 1; value <= 12; value++) history = history.change(value);

  for (let step = 0; step < 10; step++) history = history.undo();
  expect(history.present).toBe(2);
  expect(history.canUndo).toBe(false);

  for (let step = 0; step < 10; step++) history = history.redo();
  expect(history.present).toBe(12);
  expect(history.canRedo).toBe(false);
});

it("forgets undone changes after a new one", () => {
  const history = new History("a").change("b").undo().change("c");
  expect(history.canRedo).toBe(false);
  expect(history.undo().present).toBe("a");
});

it("stays the same when there is nothing to undo or redo", () => {
  const history = new History("a");
  expect(history.undo()).toBe(history);
  expect(history.redo()).toBe(history);
});

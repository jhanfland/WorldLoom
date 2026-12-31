import { expect, it } from "vitest";
import { select } from "./selection";

it("replaces the selection by default", () => {
  expect(select(["chair", "lamp"], "table", false)).toEqual(["table"]);
  expect(select(["chair", "lamp"], "chair", false)).toEqual(["chair"]);
});

it("adds to the selection when extending", () => {
  expect(select([], "chair", true)).toEqual(["chair"]);
  expect(select(["chair"], "lamp", true)).toEqual(["chair", "lamp"]);
});

it("takes an object back out when extending onto it again", () => {
  expect(select(["chair", "lamp"], "chair", true)).toEqual(["lamp"]);
});

import { expect, it } from "vitest";
import { sharesUsage } from "./usage";

it("measures by default, except in Europe, and always respects the choice", () => {
  expect(sharesUsage(null, "America/Chicago")).toBe(true);
  expect(sharesUsage(null, "Europe/Madrid")).toBe(false);
  expect(sharesUsage(null, "Atlantic/Canary")).toBe(false);
  expect(sharesUsage(true, "Europe/Madrid")).toBe(true);
  expect(sharesUsage(false, "America/Chicago")).toBe(false);
});

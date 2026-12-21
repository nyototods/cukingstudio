import { crankSteps, fillDistance } from "@/console/math";
import { initialState, reduce, type ConsoleEvent, type ConsoleState } from "@/console/state";

const run = (s: ConsoleState, type: ConsoleEvent["type"], now: number) => reduce(s, { type, now }, 6);

test("sleeps at 20s, not before", () => {
  expect(run(initialState(0), "tick", 19_999).mood).toBe("grumpy");
  expect(run(initialState(0), "tick", 20_000).mood).toBe("asleep");
});
test("activity wakes it", () => expect(run(initialState(0, "asleep"), "activity", 1).mood).toBe("grumpy"));
test("five quick pokes annoy it, then it recovers", () => {
  let s = initialState(0);
  for (const t of [0, 1, 2, 3, 4]) s = run(s, "poke", t);
  expect(s.mood).toBe("annoyed");
  expect(run(s, "tick", 1_504).mood).toBe("grumpy");
});
test("slow pokes are fine", () => {
  let s = initialState(0);
  for (const t of [0, 1e3, 2e3, 3e3, 4e3]) s = run(s, "poke", t);
  expect(s.mood).toBe("grumpy");
});
test("activity does not calm an annoyed cat early", () => {
  let s = initialState(0);
  for (const t of [0, 1, 2, 3, 4]) s = run(s, "poke", t);
  expect(run(s, "activity", 100).mood).toBe("annoyed");
});
test("project wraps both ways", () => {
  expect(run(initialState(0), "prev", 1).projectIndex).toBe(5);
  expect(run({ ...initialState(0), projectIndex: 5 }, "next", 1).projectIndex).toBe(0);
});
test("project view closes", () => {
  const s = run(initialState(0), "next", 0);
  expect(s.view).toBe("project");
  expect(run(s, "tick", 4_000).view).toBe("face");
});
test("happy after copy, then grumpy again", () => {
  const s = run(initialState(0, "asleep"), "emailCopied", 1);
  expect(s.mood).toBe("happy");
  expect(run(s, "tick", 2_001).mood).toBe("grumpy");
});
test("unchanged tick keeps the same object", () => {
  const s = initialState(0);
  expect(run(s, "tick", 10)).toBe(s);
});
test("crank", () => {
  expect(crankSteps(0, 1.5)).toBe(0);
  expect(crankSteps(0, 1.6)).toBe(1);
  expect(crankSteps(0.1, -0.1)).toBe(-1);
});
test("camera fills viewport", () => {
  expect(fillDistance(1.6, 1, 40, 1.6)).toBeCloseTo(1.3737, 3);
  expect(fillDistance(1.6, 1, 40, 2)).toBeCloseTo(1.099, 3);
});

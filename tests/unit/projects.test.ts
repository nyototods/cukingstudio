import { getNextProject, getProject, missingForPublish, projects } from "@/content/projects";

test("project order", () =>
  expect(projects.map((p) => p.slug)).toEqual(["purwakala", "blockhub", "lapakinstan", "tonera", "moda", "sebyswap", "financer"]));
test("next wraps", () => expect(getNextProject("financer").slug).toBe("purwakala"));
test("unknown slug", () => expect(getProject("nope")).toBeUndefined());
test("every project has images", () => {
  for (const p of projects) {
    expect(p.images.cover.src).toContain(`/work/${p.slug}/`);
    expect(p.images.full.length).toBeGreaterThan(0);
  }
});
test("blocks unknown credits", () =>
  expect(missingForPublish([{ ...projects[0], role: null, credits: null }])).toEqual(["purwakala: role", "purwakala: credits"]));
test("shared projects say so, and nothing is missing for publishing", () => {
  expect(missingForPublish(projects)).toEqual([]);
  expect(projects.filter((p) => p.credits === "friend").map((p) => p.slug)).toEqual(["tonera", "moda", "financer"]);
});
test("solo work passes with empty credits", () =>
  expect(missingForPublish([{ ...projects[0], role: "UI design", credits: [] }])).toEqual([]));

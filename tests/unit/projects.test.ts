import { getNextProject, getProject, missingForPublish, projects } from "@/content/projects";

test("project order", () =>
  expect(projects.map((p) => p.slug)).toEqual(["blockhub", "lapakinstan", "tonera", "moda", "sebyswap", "financer"]));
test("next wraps", () => expect(getNextProject("financer").slug).toBe("blockhub"));
test("unknown slug", () => expect(getProject("nope")).toBeUndefined());
test("every project has images", () => {
  for (const p of projects) {
    expect(p.images.cover.src).toContain(`/work/${p.slug}/`);
    expect(p.images.full.length).toBeGreaterThan(0);
  }
});
test("blocks unknown credits", () =>
  expect(missingForPublish([{ ...projects[0], role: null, credits: null }])).toEqual(["blockhub: role", "blockhub: credits"]));
test("work with friends still needs Dan's role", () => {
  expect(missingForPublish([{ ...projects[0], role: null, credits: "friends" }])).toEqual(["blockhub: role"]);
  expect(projects.filter((p) => p.credits === "friends").map((p) => p.slug)).toEqual(["tonera", "moda", "financer"]);
});
test("solo work passes with empty credits", () =>
  expect(missingForPublish([{ ...projects[0], role: "UI design", credits: [] }])).toEqual([]));

import { missingForPublish, projects } from "../src/content/projects";

const missing = missingForPublish(projects);
if (missing.length) {
  console.error(`Not ready to publish. Fill these in src/content/projects.ts:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
console.log("Credits are complete. Ready to publish.");
